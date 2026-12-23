#!/usr/bin/env python3
"""Baut die Live-Seite „Kanal-Agenten“ (Artifact 3fbee72e-11ac-49b1-8151-e4defff28f0b) neu.
  python3 tools/agenten/seite/build.py /home/user/agenten-seite
Aufbau (Ali 22.12.2026): 1. Kanäle als Karteikarten mit festem Bild (karten/, siehe karten.sh), 2. Heute nur mit Bildern,
3. Nächste Tage + letzte 7 Tage. Kein Video läuft von allein, es startet erst nach dem Tippen auf Play (sonst ruckelt die Seite).
Holt Plan, Status, Views und Links aus Buffer, rechnet die Videos klein und schreibt index.html + v/:
  v/<name>.jpg = Standbild, v/<name>-v.mp4 = ganzes Video mit Ton (360 px breit), v/karte-<kanal>-<md5>.jpg = Kartenbild.
Fertige Dateien werden wiederverwendet (Name enthält die Größe des Originals, neue Fassung = neue Datei).
Texte, Farben, Titel-Korrekturen („titel“) und Bild-Sekunden („bild_sek“) stehen in agenten.json.
Am Ende stehen in dateien.json alle Dateien für publish_files (mode "replace", base_version von get_artifact).
"""
import datetime as dt, hashlib, json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
D = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(D, "..", "..", ".."))
sys.path.insert(0, os.path.dirname(D))
from post_kontrolle import AGENTEN, TZ, gql  # noqa: E402

OUT = os.path.abspath(sys.argv[1])
VD = os.path.join(OUT, "v")
os.makedirs(VD, exist_ok=True)
GRENZE = 60 * 2**20  # publish_files nimmt höchstens 64 MiB pro Aufruf
CFG = json.load(open(os.path.join(D, "agenten.json")))
Q = """query($o: OrganizationId!, $s: DateTime!, $e: DateTime!) { posts(first: 100, input: {organizationId: $o,
  filter: {status: [scheduled, sending, sent, error], dueAt: {start: $s, end: $e}}}) {
  edges { node { status dueAt channelService text externalLink metrics { name value } assets { source } } } } }"""


def titel(datei):
    """HowCarsWork_Part24_ColdBattery.mp4 -> Cold Battery"""
    s = re.sub(r"\.mp4$", "", datei)
    s = re.sub(r"^(HowItWasBuilt|HowCarsWork|HowPlanesWork|HowBodyWorks|IT|Short_Zen|Short|Vergleich)_(Part)?\d+_(Color_Battle_\d+_)?", "", s)
    s = re.sub(r"(_(3D|2D|Holo|Day|RPG|HD|nomusic|v\d+))+$", "", s)
    if s in CFG["titel"]:
        return CFG["titel"][s]
    return re.sub(r"(?<=[a-z])(?=[A-Z])", " ", s.replace("_", " "))


def ff(*args):
    return subprocess.run(["ffmpeg", "-v", "error", "-y", *args], capture_output=True)


def bild(name, daten):
    f = f"v/{name}-{hashlib.md5(daten).hexdigest()[:6]}.jpg"
    open(os.path.join(OUT, f), "wb").write(daten)
    return f


def medien(auftrag):
    datei, url, kanal = auftrag
    lokal = os.path.join(ROOT, "videos", datei)
    if not os.path.exists(lokal):
        lokal = os.path.join("/tmp", datei)
        if subprocess.run(["curl", "-sSfL", "-o", lokal, url]).returncode:
            return datei, {}
    name = re.sub(r"\W+", "_", datei[:-4]) + "-" + hashlib.md5(open(lokal, "rb").read()).hexdigest()[:6]
    sek = CFG["bild_sek"].get(datei, CFG["bild_sek"].get(kanal, CFG["bild_sek"]["_"]))
    out = {}
    r = ff("-ss", str(sek), "-i", lokal, "-frames:v", "1", "-vf", "scale=360:-2", "-q:v", "4", "-f", "mjpeg", "-")
    if r.stdout:
        out["b"] = bild(name, r.stdout)
    ziel = os.path.join(VD, name + "-v.mp4")
    if not os.path.exists(ziel):
        r = ff("-i", lokal, "-c:v", "libx264", "-preset", "fast", "-crf", "31", "-pix_fmt", "yuv420p", "-vf", "scale=360:-2,fps=24",
               "-c:a", "aac", "-ac", "1", "-b:a", "48k", "-movflags", "+faststart", "-f", "mp4", ziel + ".teil")
        if r.returncode:
            print(f"{datei}: {r.stderr.decode()[:200]}", file=sys.stderr)
            return datei, out
        os.replace(ziel + ".teil", ziel)
    out["v"] = f"v/{name}-v.mp4"
    return datei, out


def ideen(kanal):
    s = open(os.path.join(ROOT, "channels", "agenten", kanal + ".md")).read()
    out = []
    for z in re.findall(r"^- \[ \] (.+)$", s, re.M):
        z = re.sub(r"\s*\(Quelle:.*$", "", re.sub(r"^\(als Nächstes[^)]*\)\s*", "", z))
        out.append(z.split(" – ")[0].strip())
    return out[:5]


jetzt = dt.datetime.now(TZ)
heute = jetzt.replace(hour=0, minute=0, second=0, microsecond=0)
H = heute.strftime("%Y-%m-%dT%H:%M")
auftraege, fehler = {}, []
for a in CFG["agents"]:
    keys = next(k for n, k in AGENTEN if n.lower() == a["id"])
    key = next((os.environ[k] for k in keys if os.environ.get(k)), None)
    vids = {}
    try:
        if not key:
            raise RuntimeError("kein Buffer-Key")
        for o in gql(key, "query { account { organizations { id } } }")["account"]["organizations"]:
            v = {"o": o["id"], "s": (heute - dt.timedelta(days=7)).isoformat(), "e": (heute + dt.timedelta(days=8)).isoformat()}
            for x in gql(key, Q, v)["posts"]["edges"]:
                p = x["node"]
                url = (p["assets"] or [{}])[0].get("source") or ""
                datei = url.split("?")[0].rsplit("/", 1)[-1]
                m = re.search(r"\b(?:Part|Teil)\s+(\d+)", p["text"] or "", re.I)
                # nach dem Text gruppieren: nach dem Senden liefert Buffer eigene Dateinamen statt der GitHub-URL
                e = vids.setdefault(re.sub(r"\W+", "", p["text"] or "")[:60] or datei, {"p": m and int(m[1]), "n": {}, "i": "", "_u": ""})
                # bei getauschten Fassungen (_v2) zählt die Datei des spätesten Posts
                if not e["i"] or ("githubusercontent" in url and p["dueAt"] >= e.get("_d", "")):
                    e["_d"] = p["dueAt"] if "githubusercontent" in url else ""
                    e.update(i=datei, _u=url, h=titel(datei) if "githubusercontent" in url else re.split(r"[.!?#]", p["text"] or "")[0][:60])
                t = dt.datetime.fromisoformat(p["dueAt"].replace("Z", "+00:00")).astimezone(TZ).strftime("%Y-%m-%dT%H:%M")
                views = next((int(z["value"]) for z in p["metrics"] or [] if z["name"] in ("Views", "Video Views")), None)
                link = p["externalLink"] if (p["externalLink"] or "").startswith("https://") else None
                e["n"][p["channelService"]] = [t, p["status"], views, link]
    except Exception as ex:  # noqa: BLE001
        fehler.append(a["name"])
        print(f"{a['name']}: {ex}", file=sys.stderr)
    for e in vids.values():
        zeiten = [z[0] for z in e["n"].values()]
        e["t"] = min([z[0] for n, z in e["n"].items() if n != "youtube"] or zeiten)
        e["_z"] = max(zeiten)
    a["v"] = sorted(vids.values(), key=lambda e: e["t"])
    for e in [e for e in a["v"] if e["_z"] >= H] or a["v"][-1:]:
        if e["i"]:
            auftraege[e["i"]] = (e["i"], e["_u"], a["id"])
    for e in a["v"]:
        del e["_u"], e["_z"], e["_d"]
    a["bild"] = bild("karte-" + a["id"], open(os.path.join(D, "karten", a["id"] + ".jpg"), "rb").read())
    a["ideen"] = [] if a.get("ideen_aus") else ideen(a["id"])

if fehler:  # lieber die alte Seite stehen lassen als eine halbe zeigen
    sys.exit("FEHLER: " + ", ".join(fehler))
with ThreadPoolExecutor(2) as ex:
    med = dict(ex.map(medien, auftraege.values()))
groesse = lambda f: os.path.getsize(os.path.join(OUT, f))  # noqa: E731
summe = sum(groesse(b) for b in [a["bild"] for a in CFG["agents"]] + [m["b"] for m in med.values() if "b" in m])
for datei in sorted(med, key=lambda d: min(e["t"] for a in CFG["agents"] for e in a["v"] if e["i"] == d)):
    m = med[datei]
    if "v" in m and summe + groesse(m["v"]) > GRENZE:
        print(f"ohne ganzes Video (Platz): {datei}", file=sys.stderr)
        del m["v"]
    elif "v" in m:
        summe += groesse(m["v"])

js = lambda o: json.dumps(o, ensure_ascii=False).replace("<", "\\u003c")  # noqa: E731
s = open(os.path.join(D, "tpl.html")).read()
s = s.replace("__DATA__", js({"stand": jetzt.strftime("%Y-%m-%dT%H:%M"), "agents": CFG["agents"], "aufgaben": CFG["aufgaben"]})).replace("__MEDIEN__", js(med))
open(os.path.join(OUT, "index.html"), "w").write(s)
nutzt = ["index.html"] + sorted([a["bild"] for a in CFG["agents"]] + [m[k] for m in med.values() for k in "bv" if k in m])
for f in os.listdir(VD):
    if "v/" + f not in nutzt:
        os.remove(os.path.join(VD, f))
json.dump([{"as": f, "path": os.path.join(OUT, f)} for f in nutzt], open(os.path.join(OUT, "dateien.json"), "w"), indent=0)
print("ok", OUT, len(nutzt), "Dateien,", summe // 2**20, "MiB")
