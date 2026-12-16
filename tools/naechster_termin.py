#!/usr/bin/env python3
"""Nächster freier Buffer-Termin für die täglichen Läufe Zen, Spiel (COLOR BATTLE), Autos, Body.

    python3 tools/naechster_termin.py zen|spiel|autos|body [--tage 14]

Liest AKTIV und Uhrzeit aus PLAN_EINSTELLUNGEN.md (GitHub main, sonst lokal), fragt Buffer (Key aus der Env, nie ausgeben)
nach allen Posts der nächsten Tage und gibt aus:
  BELEGT <Datum> ...                         (an dem Tag steht schon ein TikTok-Post um diese Uhrzeit)
  FREI <Datum> <Uhr> -> --due-at <ISO> [--networks tiktok,instagram]
Ein Termin gilt als belegt, wenn ±90 min um die Uhrzeit ein TikTok-Post (scheduled/sending/sent) liegt.
YouTube nimmt pro Kanal nur 1 Post pro Tag: steht an dem Tag schon ein YouTube-Post, wird --networks tiktok,instagram vorgeschlagen.
Zen und Spiel teilen sich das Tech-Konto (Zen vormittags, Spiel nachmittags).
Exit-Code 0 = aktiv, 2 = AKTIV=nein.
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
K = {  # kanal: (Präfix AKTIV, Variable Uhrzeit, Standard, Key-Envs)
    "zen": ("TECH", "TECH_ZEN_UHR", "10:00", ["BUFFER_KEY_TECH"]),
    "spiel": ("TECH", "TECH_UHR", "17:00", ["BUFFER_KEY_TECH"]),
    "autos": ("AUTOS", "AUTOS_UHR", "18:38", ["BUFFER_KEY_FACTPULSE", "BUFFER_KEY_AUTOS"]),
    "body": ("BODY", "BODY_UHR", "19:31", ["BUFFER_KEY_TINY", "BUFFER_KEY_BODY"]),
}


def plan_text():
    try:
        with urllib.request.urlopen(RAW, timeout=20) as r:
            return r.read().decode("utf-8")
    except Exception:
        p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "PLAN_EINSTELLUNGEN.md")
        return open(p, encoding="utf-8").read() if os.path.exists(p) else ""


def gql(key, query, variables=None):
    req = urllib.request.Request("https://api.buffer.com", json.dumps({"query": query, "variables": variables or {}}).encode(),
                                 {"Authorization": "Bearer " + key, "Content-Type": "application/json"})
    r = json.loads(urllib.request.urlopen(req, timeout=60).read())
    if r.get("errors"):
        raise RuntimeError(json.dumps(r["errors"], ensure_ascii=False)[:800])
    return r["data"]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("kanal", choices=list(K))
    ap.add_argument("--tage", type=int, default=14)
    a = ap.parse_args()
    pre, var, default, keys = K[a.kanal]
    text = plan_text()
    m = re.search(rf"(?m)^\s*{pre}_AKTIV\s*=\s*(\w+)", text)
    aktiv = not (m and m.group(1).lower() in ("nein", "no", "aus", "0", "false"))
    m = re.search(rf"(?<![A-Z_]){var}\s*=\s*(\d{{1,2}})[:.](\d{{2}})", text)
    uhr = dt.time(int(m.group(1)), int(m.group(2))) if m else dt.time.fromisoformat(default)
    now = dt.datetime.now(TZ)
    print(f"{a.kanal}: AKTIV={'ja' if aktiv else 'nein'}, UHR={uhr:%H:%M} (jetzt {now:%d.%m. %H:%M})")
    if not aktiv:
        print("AKTIV=nein -> nichts posten, nichts bauen, Ali kurz melden.")
        sys.exit(2)
    key = next((os.environ[k] for k in keys if os.environ.get(k)), None)
    if not key:
        raise SystemExit(f"{keys[0]} fehlt in der Umgebung.")
    start = dt.datetime.combine(now.date(), dt.time(0), TZ)
    end = start + dt.timedelta(days=a.tage)
    q = """query($o: OrganizationId!, $s: DateTime!, $e: DateTime!) { posts(first: 100, input: {organizationId: $o,
           filter: {status: [scheduled, sending, sent], dueAt: {start: $s, end: $e}}}) {
           edges { node { id status dueAt channelService text } } } }"""
    posts = []
    for o in gql(key, "query { account { organizations { id } } }")["account"]["organizations"]:
        for e in gql(key, q, {"o": o["id"], "s": start.isoformat(), "e": end.isoformat()})["posts"]["edges"]:
            n = e["node"]
            n["t"] = dt.datetime.fromisoformat(n["dueAt"].replace("Z", "+00:00")).astimezone(TZ)
            posts.append(n)
    first = None
    for i in range(a.tage):
        day = now.date() + dt.timedelta(days=i)
        slot = dt.datetime.combine(day, uhr, TZ)
        if slot < now + dt.timedelta(minutes=20):
            continue
        tt = [p for p in posts if p["channelService"] == "tiktok" and abs(p["t"] - slot) <= dt.timedelta(minutes=90)]
        yt = [p for p in posts if p["channelService"] == "youtube" and p["t"].date() == day]
        if tt:
            print(f"BELEGT {day:%d.%m.} {tt[0]['t']:%H:%M} {tt[0]['status']}: {tt[0]['text'][:60]!r}")
            continue
        nets = " --networks tiktok,instagram" if yt else ""
        print(f"FREI {day:%d.%m.} {uhr:%H:%M} -> --due-at {slot.isoformat(timespec='seconds')}{nets}"
              + (f"   (YouTube an dem Tag schon belegt {yt[0]['t']:%H:%M})" if yt else ""))
        first = first or day
        break
    if not first:
        print(f"Kein freier Termin in den nächsten {a.tage} Tagen.")


if __name__ == "__main__":
    main()
