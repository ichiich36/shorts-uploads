#!/usr/bin/env python3
"""Post-Kontrolle aller Kanal-Agenten: zeigt pro Kanal, was im Zeitraum bei Buffer gesendet,
eingeplant oder fehlgeschlagen ist (je Netzwerk), und markiert Lücken.

  python3 tools/agenten/post_kontrolle.py            # gestern (Europe/Berlin)
  python3 tools/agenten/post_kontrolle.py --tage 7   # die letzten 7 Tage
  python3 tools/agenten/post_kontrolle.py --vor 3    # die nächsten 3 Tage (Einplanungen)
Keys aus BUFFER_KEY_* (nie ausgeben).
"""
import argparse, datetime as dt, json, os, urllib.request
from zoneinfo import ZoneInfo

TZ = ZoneInfo("Europe/Berlin")
AGENTEN = [("Bau", ["BUFFER_KEY_HOWITWASBUILT", "BUFFER_KEY_BAU"]), ("Autos", ["BUFFER_KEY_FACTPULSE", "BUFFER_KEY_AUTOS"]),
           ("Flugzeug", ["BUFFER_KEY_FLY"]), ("Tech", ["BUFFER_KEY_TECH"]), ("Body", ["BUFFER_KEY_TINY", "BUFFER_KEY_BODY"]),
           ("IT", ["BUFFER_KEY_LITWITHIN", "BUFFER_KEY_LIT"])]
NETZE = ["tiktok", "youtube", "instagram"]


def gql(key, q, v=None):
    req = urllib.request.Request("https://api.buffer.com", json.dumps({"query": q, "variables": v or {}}).encode(),
                                 {"Authorization": "Bearer " + key, "Content-Type": "application/json"})
    r = json.loads(urllib.request.urlopen(req, timeout=60).read())
    if r.get("errors"):
        raise RuntimeError(json.dumps(r["errors"], ensure_ascii=False)[:400])
    return r["data"]


def posts(key, s, e):
    orgs = gql(key, "query { account { organizations { id } } }")["account"]["organizations"]
    q = """query($o: OrganizationId!, $s: DateTime!, $e: DateTime!) { posts(first: 100, input: {organizationId: $o,
      filter: {status: [scheduled, sending, sent, error], dueAt: {start: $s, end: $e}}}) {
      edges { node { id status dueAt channelService externalLink text error { message } } } } }"""
    out = []
    for o in orgs:
        out += [x["node"] for x in gql(key, q, {"o": o["id"], "s": s.isoformat(), "e": e.isoformat()})["posts"]["edges"]]
    return sorted(out, key=lambda p: p["dueAt"])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--tage", type=int, default=1)
    ap.add_argument("--vor", type=int, default=0)
    a = ap.parse_args()
    heute = dt.datetime.now(TZ).replace(hour=0, minute=0, second=0, microsecond=0)
    s, e = (heute, heute + dt.timedelta(days=a.vor + 1)) if a.vor else (heute - dt.timedelta(days=a.tage), heute)
    print(f"Zeitraum {s:%d.%m. %H:%M} – {e:%d.%m. %H:%M} (Europe/Berlin)")
    probleme = 0
    for name, keys in AGENTEN:
        key = next((os.environ[k] for k in keys if os.environ.get(k)), None)
        if not key:
            print(f"\n## {name}: kein Buffer-Key in der Umgebung"); probleme += 1; continue
        try:
            ps = posts(key, s, e)
        except Exception as ex:  # noqa: BLE001
            print(f"\n## {name}: Buffer-Fehler {ex}"); probleme += 1; continue
        print(f"\n## {name}: {len(ps)} Posts")
        tage = {}
        for p in ps:
            t = dt.datetime.fromisoformat(p["dueAt"].replace("Z", "+00:00")).astimezone(TZ)
            tage.setdefault(t.date(), {})[p["channelService"]] = p
            err = (p.get("error") or {}).get("message") or ""
            flag = "  <-- PROBLEM" if p["status"] == "error" or (p["status"] == "sending" and not a.vor) else ""
            probleme += bool(flag)
            print(f"  {t:%d.%m. %H:%M} {p['channelService']:<9} {p['status']:<9} {p.get('externalLink') or ''} {err[:120]}{flag}")
        if not a.vor:
            d = s.date()
            while d < e.date():
                fehlt = [n for n in NETZE if n not in tage.get(d, {})]
                if fehlt:
                    print(f"  {d:%d.%m.}: kein Post für {', '.join(fehlt)}  <-- prüfen (Tageslimit oder nicht geplant?)"); probleme += 1
                d += dt.timedelta(days=1)
    print(f"\nPROBLEME: {probleme}")


if __name__ == "__main__":
    main()
