#!/usr/bin/env python3
"""Baut die Live-Seite „Kanal-Agenten“ (Artifact 3fbee72e-11ac-49b1-8151-e4defff28f0b) neu.
  python3 tools/agenten/seite/build.py /home/user/agenten-seite/index.html
Look „C“ (Ali 22.12.2026: „ja, ist super, ich nehme das“): echte Video-Bilder, Kanalfarben, Handy zuerst.
Holt den Buffer-Plan (ein Eintrag pro Video), schneidet je ein Standbild aus dem Video und setzt alles in tpl.html ein.
Texte, Farben, Titel-Korrekturen („titel“), Bild-Sekunden („bild_sek“) und Pausen („pause“) stehen in agenten.json.
Danach mit publish_files (slug oben, base_version von get_artifact) hochladen; Datei muss unter /home/user liegen.
"""
import base64, datetime as dt, json, os, re, subprocess, sys
D = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(D, "..", "..", ".."))
sys.path.insert(0, os.path.dirname(D))
from post_kontrolle import AGENTEN, TZ, gql  # noqa: E402

CFG = json.load(open(os.path.join(D, "agenten.json")))
Q = """query($o: OrganizationId!, $s: DateTime!, $e: DateTime!) { posts(first: 100, input: {organizationId: $o,
  filter: {status: [scheduled, sending, sent, error], dueAt: {start: $s, end: $e}}}) {
  edges { node { status dueAt channelService text assets { source } } } } }"""


def titel(datei):
    """HowCarsWork_Part24_ColdBattery.mp4 -> Cold Battery"""
    s = re.sub(r"\.mp4$", "", datei)
    s = re.sub(r"^(HowItWasBuilt|HowCarsWork|HowPlanesWork|HowBodyWorks|IT|Short|Vergleich)_(Part)?\d+_", "", s)
    s = re.sub(r"(_(3D|2D|Holo|Day|RPG|HD|v\d+))+$", "", s)
    if s in CFG["titel"]:
        return CFG["titel"][s]
    return re.sub(r"(?<=[a-z])(?=[A-Z])", " ", s.replace("_", " "))


def bild(datei, url, kanal):
    sek = CFG["bild_sek"].get(datei, CFG["bild_sek"].get(kanal, CFG["bild_sek"]["_"]))
    lokal = os.path.join(ROOT, "videos", datei)
    r = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(sek), "-i", lokal if os.path.exists(lokal) else url, "-frames:v", "1",
                        "-vf", "scale=360:-2", "-q:v", "4", "-f", "mjpeg", "-"], capture_output=True)
    if not r.stdout:
        print(f"kein Bild: {datei}", file=sys.stderr)
        return ""
    return "data:image/jpeg;base64," + base64.b64encode(r.stdout).decode()


def ideen(kanal):
    s = open(os.path.join(ROOT, "channels", "agenten", kanal + ".md")).read()
    out = []
    for z in re.findall(r"^- \[ \] (.+)$", s, re.M):
        z = re.sub(r"\s*\(Quelle:.*$", "", re.sub(r"^\(als Nächstes[^)]*\)\s*", "", z))
        out.append(z.split(" – ")[0].strip())
    return out[:5]


jetzt = dt.datetime.now(TZ)
heute = jetzt.replace(hour=0, minute=0, second=0, microsecond=0)
bilder, fehler = {}, []
for a in CFG["agents"]:
    keys = next(k for n, k in AGENTEN if n.lower() == a["id"])
    key = next((os.environ[k] for k in keys if os.environ.get(k)), None)
    vids = {}
    try:
        if not key:
            raise RuntimeError("kein Buffer-Key")
        for o in gql(key, "query { account { organizations { id } } }")["account"]["organizations"]:
            v = {"o": o["id"], "s": (heute - dt.timedelta(days=4)).isoformat(), "e": (heute + dt.timedelta(days=8)).isoformat()}
            for x in gql(key, Q, v)["posts"]["edges"]:
                p = x["node"]
                url = (p["assets"] or [{}])[0].get("source") or ""
                datei = url.split("?")[0].rsplit("/", 1)[-1]
                m = re.search(r"\b(?:Part|Teil)\s+(\d+)", p["text"] or "", re.I)
                e = vids.setdefault(datei or p["text"], {"h": titel(datei) if datei else (p["text"] or "")[:40], "p": m and int(m[1]), "i": datei, "n": {}, "_u": url})
                t = dt.datetime.fromisoformat(p["dueAt"].replace("Z", "+00:00")).astimezone(TZ).strftime("%Y-%m-%dT%H:%M")
                e["n"][p["channelService"]] = [t, p["status"]]
    except Exception as ex:  # noqa: BLE001
        fehler.append(a["name"])
        a["fehler"] = True
        print(f"{a['name']}: {ex}", file=sys.stderr)
    liste = []
    for e in vids.values():
        zeiten = [z[0] for z in e["n"].values()]
        if max(zeiten) < heute.strftime("%Y-%m-%dT%H:%M"):
            continue
        e["t"] = min([z[0] for n, z in e["n"].items() if n != "youtube"] or zeiten)
        bilder[e["i"]] = bilder.get(e["i"]) or bild(e["i"], e.pop("_u"), a["id"])
        e.pop("_u", None)
        liste.append(e)
    a["v"] = sorted(liste, key=lambda e: e["t"])
    a["ideen"] = [] if a.get("ideen_aus") else ideen(a["id"])
    if a.get("pausenbild"):
        bilder[a["pausenbild"]] = bild(a["pausenbild"], "", a["id"])

js = lambda o: json.dumps(o, ensure_ascii=False).replace("<", "\\u003c")  # noqa: E731
s = open(os.path.join(D, "tpl.html")).read()
s = s.replace("__DATA__", js({"stand": jetzt.strftime("%Y-%m-%dT%H:%M"), "agents": CFG["agents"], "aufgaben": CFG["aufgaben"]})).replace("__BILDER__", js(bilder))
out = sys.argv[1]
os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
open(out, "w").write(s)
print("ok", out, f"{len(s) // 1024} KB,", sum(len(a["v"]) for a in CFG["agents"]), "Videos", "FEHLER: " + ", ".join(fehler) if fehler else "")
sys.exit(1 if fehler else 0)
