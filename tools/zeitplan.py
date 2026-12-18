#!/usr/bin/env python3
"""Liest Alis Plan-Einstellungen (PLAN_EINSTELLUNGEN.md) und sagt, wann ein Kanal posten soll.

    python3 tools/zeitplan.py bau            # Einstellungen + freie Termine heute/morgen
    python3 tools/zeitplan.py lit --anpassen # eingeplante Posts auf geänderte Uhrzeit verschieben
    python3 tools/zeitplan.py flug --datei PLAN_EINSTELLUNGEN.md   # andere Datei statt main

Kanäle: bau, lit, flug, tech, autos, body. Zeitzone Europe/Berlin.
Liest die Datei standardmäßig von GitHub main (so gilt Alis Änderung sofort, auch für Läufe auf anderen Branches
oder im Repo ichiich36/fly), sonst die lokale Datei. Fragt Buffer (Key aus der Env, nie ausgeben), welche Posts
heute/morgen schon gesendet oder eingeplant sind, und gibt pro freiem Termin aus:
  FREI <Datum> <Uhr> -> SOFORT                      (Termin ist jetzt oder vorbei: ohne Zeitangabe posten)
  FREI <Datum> <Uhr> -> --due-at <ISO-Zeit>         (mit dieser Zeit in Buffer einplanen)
Exit-Code 0 = Kanal aktiv, 2 = AKTIV=nein (nichts posten, nichts bauen).
"""
import argparse
import datetime as dt
import json
import os
import re
import sys
import urllib.request
from zoneinfo import ZoneInfo

TZ = ZoneInfo("Europe/Berlin")
RAW = "https://raw.githubusercontent.com/ichiich36/shorts-uploads/main/PLAN_EINSTELLUNGEN.md"
ALIAS = {"flugzeug": "flug", "fly": "flug", "aeropulse": "flug", "cars": "autos", "factpulse": "autos",
         "tiny": "body", "tinytales": "body", "howitwasbuilt": "bau", "litwithin": "lit"}
KEYS = {"bau": ["BUFFER_KEY_HOWITWASBUILT", "BUFFER_KEY_BAU"], "lit": ["BUFFER_KEY_LITWITHIN", "BUFFER_KEY_LIT"],
        "flug": ["BUFFER_KEY_FLY", "BUFFER_KEY_FLUG"], "tech": ["BUFFER_KEY_TECH"],
        "autos": ["BUFFER_KEY_FACTPULSE", "BUFFER_KEY_AUTOS"], "body": ["BUFFER_KEY_TINY", "BUFFER_KEY_BODY"]}
DEFAULT = {"bau": "16:57", "lit": "17:07", "flug": "18:17", "tech": "17:37", "autos": "18:38", "body": "19:31"}
GROUP_GAP = dt.timedelta(minutes=70)   # Posts eines Videos auf TikTok/YouTube/Instagram liegen zeitlich beieinander (YouTube kann bis 60 min später liegen)
YT_GAP = dt.timedelta(hours=24, minutes=10)  # YouTube: nur 1 Upload in 24 h pro Kanal (QUALITAET.md Punkt 7)
YT_MAX_LATE = dt.timedelta(minutes=60)
TOLERANCE = dt.timedelta(minutes=3)


def load_text(path):
    if path:
        return open(path, encoding="utf-8").read()
    try:
        with urllib.request.urlopen(RAW, timeout=20) as r:
            return r.read().decode("utf-8")
    except Exception as e:  # offline/kein Zugriff: lokale Datei
        here = os.path.dirname(os.path.abspath(__file__))
        local = next((f for f in (os.path.join(here, "..", "PLAN_EINSTELLUNGEN.md"), os.path.join(here, "PLAN_EINSTELLUNGEN.md"))
                      if os.path.exists(f)), None)
        if local:
            print(f"Hinweis: main nicht lesbar ({e}), nehme lokale Datei.")
            return open(local, encoding="utf-8").read()
        print(f"Hinweis: PLAN_EINSTELLUNGEN.md nicht gefunden ({e}), nehme Standardwerte.")
        return ""


def settings(text, kanal):
    vals = {}
    for line in text.splitlines():
        m = re.match(r"\s*([A-Z_]+)\s*=\s*(.*?)\s*$", line)
        if m:
            vals[m.group(1)] = m.group(2).split("#")[0].strip()
    p = kanal.upper() + "_"
    aktiv = vals.get(p + "AKTIV", "ja").lower() not in ("nein", "no", "aus", "0", "false")
    n_raw = vals.get(p + "POSTS_PRO_TAG", vals.get(p + "VIDEOS_PRO_TAG", "1"))
    try:
        n = max(0, int(re.findall(r"\d+", n_raw)[0]))
    except IndexError:
        print(f"Warnung: {p}POSTS_PRO_TAG = '{n_raw}' ist keine Zahl, nehme 1.")
        n = 1
    times = []
    for h, m in re.findall(r"(\d{1,2})[:.](\d{2})", vals.get(p + "UHR", DEFAULT[kanal])):
        if int(h) < 24 and int(m) < 60:
            times.append(dt.time(int(h), int(m)))
    times = sorted(set(times)) or [dt.time.fromisoformat(DEFAULT[kanal])]
    if len(times) < n:  # zu wenige Uhrzeiten: weitere im Abstand von 3 h
        print(f"Warnung: {n} Posts pro Tag, aber nur {len(times)} Uhrzeit(en). Ergänze im Abstand von 3 Stunden.")
        while len(times) < n:
            last = dt.datetime.combine(dt.date.today(), times[-1]) + dt.timedelta(hours=3)
            times.append(min(last.time(), dt.time(23, 30)) if last.date() == dt.date.today() else dt.time(23, 30))
    if n > 2:
        print("Warnung: YouTube nimmt über Buffer höchstens 2 Posts pro Tag; ab dem 3. nur TikTok + Instagram (--networks tiktok,instagram).")
    return aktiv, n, times[:n]


def buffer_key(kanal):
    for k in KEYS[kanal]:
        if os.environ.get(k):
            return k, os.environ[k]
    return KEYS[kanal][0], None


def gql(key, query, variables=None):
    req = urllib.request.Request("https://api.buffer.com",
                                 json.dumps({"query": query, "variables": variables or {}}).encode(),
                                 {"Authorization": "Bearer " + key, "Content-Type": "application/json"})
    r = json.loads(urllib.request.urlopen(req, timeout=60).read())
    if r.get("errors"):
        raise RuntimeError(json.dumps(r["errors"], ensure_ascii=False)[:800])
    return r["data"]


def buffer_posts(key, start, end):
    orgs = gql(key, "query { account { organizations { id } } }")["account"]["organizations"]
    q = """query($o: OrganizationId!, $s: DateTime!, $e: DateTime!) { posts(first: 100, input: {organizationId: $o,
           filter: {status: [scheduled, sending, sent], dueAt: {start: $s, end: $e}}}) {
           edges { node { id status dueAt channelService } } } }"""
    out = []
    for o in orgs:
        d = gql(key, q, {"o": o["id"], "s": start.isoformat(), "e": end.isoformat()})
        for e in d["posts"]["edges"]:
            n = e["node"]
            n["t"] = dt.datetime.fromisoformat(n["dueAt"].replace("Z", "+00:00")).astimezone(TZ)
            out.append(n)
    return sorted(out, key=lambda p: p["t"])


def yt_hint(key, slot):
    """YouTube-Zeit für einen Termin: mindestens 24 h 10 min nach dem letzten YouTube-Post (gesendet oder eingeplant)."""
    try:
        ps = [p for p in buffer_posts(key, slot - dt.timedelta(days=3), slot) if p["channelService"] == "youtube"]
    except Exception as e:
        print(f"  YOUTUBE: Buffer nicht abfragbar ({e})")
        return
    if not ps:
        print("  YOUTUBE: wie die anderen (kein YouTube-Post in den 3 Tagen davor)")
        return
    need = max(p["t"] for p in ps) + YT_GAP
    need = (need + dt.timedelta(seconds=59)).replace(second=0, microsecond=0)
    t = max(slot, need)
    if t - slot > YT_MAX_LATE:
        print(f"  YOUTUBE: heute aussetzen (frühestens {t:%H:%M}), nur --networks tiktok,instagram")
    elif t == slot:
        print("  YOUTUBE: wie die anderen")
    else:
        print(f"  YOUTUBE: getrennt posten: --networks tiktok,instagram --due-at {slot.isoformat(timespec='seconds')} "
              f"und --networks youtube --due-at {t.isoformat(timespec='seconds')}")


def groups_of(posts):
    gs = []
    for p in posts:
        if gs and p["t"] - gs[-1][-1]["t"] <= GROUP_GAP:
            gs[-1].append(p)
        else:
            gs.append([p])
    return gs


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("kanal")
    ap.add_argument("--datei", help="lokale PLAN_EINSTELLUNGEN.md statt GitHub main")
    ap.add_argument("--anpassen", action="store_true", help="eingeplante Posts auf die eingestellte Uhrzeit verschieben")
    ap.add_argument("--jetzt", help=argparse.SUPPRESS)  # nur zum Testen: 2026-12-10T20:00
    a = ap.parse_args()
    kanal = ALIAS.get(a.kanal.lower(), a.kanal.lower())
    if kanal not in DEFAULT:
        raise SystemExit(f"Unbekannter Kanal '{a.kanal}'. Erlaubt: {', '.join(DEFAULT)}")

    aktiv, n, times = settings(load_text(a.datei), kanal)
    now = dt.datetime.fromisoformat(a.jetzt).replace(tzinfo=TZ) if a.jetzt else dt.datetime.now(TZ)
    print(f"EINSTELLUNG {kanal}: AKTIV={'ja' if aktiv else 'nein'}, POSTS_PRO_TAG={n}, "
          f"UHR={', '.join(t.strftime('%H:%M') for t in times) or '-'} (Europe/Berlin, jetzt {now:%d.%m. %H:%M})")
    if not aktiv:
        print("AKTIV=nein -> heute nichts posten und nichts bauen. Ali kurz melden.")
        sys.exit(2)
    if n == 0:
        print("POSTS_PRO_TAG=0 -> heute nichts posten.")
        return

    days = [now.date(), now.date() + dt.timedelta(days=1)]
    keyname, key = buffer_key(kanal)
    posts = None
    if key:
        try:
            start = dt.datetime.combine(days[0], dt.time(0), TZ)
            posts = buffer_posts(key, start, start + dt.timedelta(days=2))
        except Exception as e:
            print(f"Warnung: Buffer nicht abfragbar ({e}). Log/Warteschlange des Handbuchs zählen.")
    else:
        print(f"Warnung: {keyname} fehlt in der Umgebung. Log/Warteschlange des Handbuchs zählen.")

    moves = []
    for day in days:
        slots = [dt.datetime.combine(day, t, TZ) for t in times]
        gs = [g for g in groups_of(posts or []) if g[0]["t"].date() == day]
        free = list(slots)
        for g in gs:  # jede Post-Gruppe (ein Video) dem nächstgelegenen freien Termin zuordnen
            if not free:
                break
            s = min(free, key=lambda x: abs(x - g[0]["t"]))
            free.remove(s)
            if abs(g[0]["t"] - s) > TOLERANCE and all(p["status"] == "scheduled" for p in g):
                moves.append((g, s))
        label = "heute" if day == days[0] else "morgen"
        if posts is not None:
            print(f"BUFFER {label} {day:%d.%m.}: {len(gs)} von {n} gepostet/eingeplant"
                  + "".join(f"\n  {g[0]['t']:%H:%M} {g[0]['status']} ({', '.join(p['channelService'] for p in g)})" for g in gs))
            if len(gs) > n:
                print(f"ZUVIEL {day:%d.%m.}: {len(gs)} Posts, eingestellt sind {n}. Nichts weiter posten; Ali fragen, ob eingeplante gelöscht werden sollen.")
        late = 0
        for s in free:
            if s <= now + dt.timedelta(minutes=3):
                if late:  # mehrere verpasste Termine nicht gleichzeitig posten: je 2 h Abstand
                    t = (now + dt.timedelta(hours=2 * late)).replace(second=0, microsecond=0)
                    print(f"FREI {s:%d.%m. %H:%M} (verpasst) -> --due-at {t.isoformat(timespec='seconds')}")
                else:
                    print(f"FREI {s:%d.%m. %H:%M} -> SOFORT (ohne --due-at posten{', Termin verpasst' if s < now - TOLERANCE else ''})")
                late += 1
            else:
                print(f"FREI {s:%d.%m. %H:%M} -> --due-at {s.isoformat(timespec='seconds')}")
            if key:
                yt_hint(key, s)

    for g, s in moves:
        print(f"ABWEICHUNG: eingeplant {g[0]['t']:%d.%m. %H:%M}, eingestellt {s:%H:%M} ({', '.join(p['id'] for p in g)})")
        if a.anpassen:
            m = ("mutation($i: EditPostInput!) { editPost(input: $i) { ... on PostActionSuccess { post { id dueAt } } "
                 "... on MutationError { message } } }")
            for p in g:
                try:
                    r = gql(key, m, {"i": {"id": p["id"], "dueAt": s.isoformat(), "mode": "customScheduled",
                                           "schedulingType": "automatic"}})["editPost"]
                    print(f"  {p['channelService']}: " + (f"verschoben auf {s:%H:%M}" if "post" in r else f"FEHLER {r.get('message')}"))
                except Exception as e:
                    print(f"  {p['channelService']}: FEHLER {e}")
    if moves and not a.anpassen:
        print("-> mit --anpassen auf die neue Uhrzeit verschieben.")


if __name__ == "__main__":
    main()
