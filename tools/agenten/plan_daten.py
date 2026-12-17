#!/usr/bin/env python3
"""Buffer-Plan aller Kanal-Agenten als JSON (für die Live-Seite „Kanal-Agenten“).
  python3 tools/agenten/plan_daten.py > plan.json   # heute 00:00 bis +7 Tage, Europe/Berlin
Ein Eintrag pro Termin (Netzwerke im Abstand <10 min zusammengefasst):
  {"t": "2026-12-17T16:57", "s": "sent|scheduled|sending|error", "n": {"tiktok": "sent", ...}, "p": 23}
"p" = Teil-Nummer aus dem Post-Text („Part 23“ / „Teil 23“), fehlt wenn das Video keinen Teil hat.
"""
import datetime as dt, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from post_kontrolle import AGENTEN, TZ, posts  # noqa: E402

heute = dt.datetime.now(TZ).replace(hour=0, minute=0, second=0, microsecond=0)
out = {"stand": dt.datetime.now(TZ).strftime("%Y-%m-%dT%H:%M"), "plan": {}}
for name, keys in AGENTEN:
    key = next((os.environ[k] for k in keys if os.environ.get(k)), None)
    slots = []
    if key:
        try:
            for p in posts(key, heute, heute + dt.timedelta(days=8)):
                t = dt.datetime.fromisoformat(p["dueAt"].replace("Z", "+00:00")).astimezone(TZ)
                if slots and (t - slots[-1]["_t"]).total_seconds() < 600:
                    slots[-1]["n"][p["channelService"]] = p["status"]
                else:
                    slots.append({"_t": t, "t": t.strftime("%Y-%m-%dT%H:%M"), "n": {p["channelService"]: p["status"]}})
                m = re.search(r"\b(?:Part|Teil)\s+(\d+)", p.get("text") or "", re.I)
                if m and "p" not in slots[-1]:
                    slots[-1]["p"] = int(m.group(1))
        except Exception as ex:  # noqa: BLE001
            print(f"{name}: {ex}", file=sys.stderr)
    for s in slots:
        st = set(s["n"].values())
        s["s"] = "error" if "error" in st else "sent" if st == {"sent"} else "sending" if "sending" in st else "scheduled"
        del s["_t"]
    out["plan"][name.lower()] = slots
print(json.dumps(out, ensure_ascii=False))
