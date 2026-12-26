#!/usr/bin/env python3
"""Daten und Dateien für die Seite „Kanal-Agenten“ (Artifact 3fbee72e-11ac-49b1-8151-e4defff28f0b).
  python3 tools/agenten/seite/build.py --live                    frischt nur die Daten auf, die die Seite beim Öffnen selbst holt
  python3 tools/agenten/seite/build.py /home/user/agenten-seite  dasselbe und zusätzlich die Seite selbst zum Hochladen
Die Seite liest LIVE/daten.json und die Bilder und Videos daneben aus den Projektdateien (seit 23.12.2026, Ali: „warum muss ich es
überhaupt selbst updaten“). --live läuft nach jedem Einplanen von allein mit (tools/upload/seite_live.py), hochladen ist dafür nicht nötig.
Hochladen muss man nur nach Änderungen an tpl.html. Was in index.html steckt, ist der Ersatz, falls die Projektdateien nicht erreichbar sind.
Aufbau (Ali 22.12.2026): 1. Kanäle als Karteikarten mit festem Bild (karten/, siehe karten.sh), 2. Heute nur mit Bildern,
3. Nächste Tage + letzte 7 Tage. Kein Video läuft von allein, es startet erst nach dem Tippen auf Play (sonst ruckelt die Seite).
Holt Plan, Status, Views und Links aus Buffer und rechnet die Videos klein (360 px breit): v/<name>-<sekunde>.jpg = Standbild,
v/<name>-v.mp4 = ganzes Video mit Ton, v/karte-<kanal>-<md5>.jpg = Kartenbild. Fertige Dateien werden wiederverwendet (der Name enthält
den Fingerabdruck des Originals, neue Fassung = neue Datei).
Texte, Farben, Titel-Korrekturen („titel“) und Bild-Sekunden („bild_sek“) stehen in agenten.json.
Beim Hochladen stehen in dateien.json alle Dateien für publish_files (mode "replace", base_version von get_artifact).
"""
import datetime as dt, hashlib, json, os, re, shutil, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
D = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(D, "..", "..", ".."))
sys.path.insert(0, os.path.dirname(D))
from post_kontrolle import AGENTEN, TZ, gql  # noqa: E402

NUR_LIVE = sys.argv[1] == "--live"
OUT = "/tmp/agenten-seite-live" if NUR_LIVE else os.path.abspath(sys.argv[1])
PROJEKT = "/mnt/project-files/"
LIVE = os.path.join(PROJEKT, "agenten-seite", "live") if os.path.isdir(PROJEKT) else None
if LIVE:
    os.makedirs(os.path.join(LIVE, "v"), exist_ok=True)
elif NUR_LIVE:
    sys.exit("FEHLER: Projektdateien nicht erreichbar")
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
    s = re.sub(r"^(HowItWasBuilt|HowCarsWork|HowPlanesWork|HowBodyWorks|IT|Duel|Gus|Short_Zen|Short|Vergleich)_(Part)?\d+_(Color_Battle_\d+_)?", "", s)
    s = re.sub(r"(_(3D|2D|Holo|Day|RPG|HD|nomusic|1440p|v\d+))+$", "", s)
    if s in CFG["titel"]:
        return CFG["titel"][s]
    return re.sub(r"(?<=[a-z])(?=[A-Z])", " ", s.replace("_", " "))


def ff(*args):
    return subprocess.run(["ffmpeg", "-v", "error", "-y", *args], capture_output=True)


def schreibe(ziel, daten):
    """Erst daneben, dann umbenennen: Die Seite liest nie eine halbe Datei."""
    neben = f"{ziel}.{os.getpid()}.teil"
    with open(neben, "wb") as f:
        f.write(daten)
    os.replace(neben, ziel)


def ablegen(f):
    """Datei liegt danach in LIVE und, wenn die Seite hochgeladen werden soll, auch in OUT. False = gibt es noch nirgends."""
    orte = [os.path.join(o, f) for o in ([OUT] if not NUR_LIVE else []) + ([LIVE] if LIVE else [])]
    quelle = next((o for o in [*orte, os.path.join(OUT, f)] if os.path.exists(o)), None)
    if not quelle:
        return False
    for o in orte:
        if not os.path.exists(o):
            shutil.copyfile(quelle, o + ".teil")
            os.replace(o + ".teil", o)
    return True


def karte(kanal):
    daten = open(os.path.join(D, "karten", kanal + ".jpg"), "rb").read()
    f = f"v/karte-{kanal}-{hashlib.md5(daten).hexdigest()[:6]}.jpg"
    if not ablegen(f):
        schreibe(os.path.join(OUT, f), daten)
        ablegen(f)
    return f


def fingerabdruck(url):
    kopf = subprocess.run(["curl", "-sSfIL", "--retry", "2", "-m", "30", url], capture_output=True, text=True).stdout
    m = re.findall(r"^etag:\s*(\S+)", kopf, re.I | re.M)
    return hashlib.md5(m[-1].encode()).hexdigest()[:6] if m else None


def medien(auftrag):
    datei, url, kanal = auftrag
    kurz = fingerabdruck(url)
    if not kurz:
        return datei, {}
    name = re.sub(r"\W+", "_", datei[:-4]) + "-" + kurz
    sek = CFG["bild_sek"].get(datei, CFG["bild_sek"].get(kanal, CFG["bild_sek"]["_"]))
    out = {"b": f"v/{name}-{sek}.jpg", "v": f"v/{name}-v.mp4"}
    fehlt = [k for k in out if not ablegen(out[k])]
    if not fehlt:
        return datei, out
    lokal = os.path.join("/tmp", f"{name}.orig.mp4")
    if subprocess.run(["curl", "-sSfL", "--retry", "2", "-o", lokal, url]).returncode:
        return datei, {k: f for k, f in out.items() if k not in fehlt}
    for k in fehlt:
        ziel = os.path.join(OUT, out[k])
        if k == "b":
            r = ff("-ss", str(sek), "-i", lokal, "-frames:v", "1", "-vf", "scale=360:-2", "-q:v", "4", "-f", "mjpeg", ziel + ".teil")
        else:
            r = ff("-i", lokal, "-c:v", "libx264", "-preset", "fast", "-crf", "31", "-pix_fmt", "yuv420p", "-vf", "scale=360:-2,fps=24",
                   "-c:a", "aac", "-ac", "1", "-b:a", "48k", "-movflags", "+faststart", "-f", "mp4", ziel + ".teil")
        if r.returncode or not os.path.getsize(ziel + ".teil"):
            print(f"{datei}: {r.stderr.decode()[:200]}", file=sys.stderr)
            del out[k]
            continue
        os.replace(ziel + ".teil", ziel)
        ablegen(out[k])
    os.remove(lokal)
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
    a["bild"] = karte(a["id"])
    a["ideen"] = [] if a.get("ideen_aus") else ideen(a["id"])

if fehler:  # lieber den alten Stand stehen lassen als einen halben zeigen
    sys.exit("FEHLER: " + ", ".join(fehler))
with ThreadPoolExecutor(2) as ex:
    med = dict(ex.map(medien, auftraege.values()))
daten = {"stand": jetzt.strftime("%Y-%m-%dT%H:%M"), "agents": CFG["agents"], "aufgaben": CFG["aufgaben"]}
karten = [a["bild"] for a in CFG["agents"]]
if LIVE:
    schreibe(os.path.join(LIVE, "daten.json"), json.dumps({"daten": daten, "medien": med}, ensure_ascii=False).encode())
    behalten = {*karten, *(f for m in med.values() for f in m.values())}
    for f in os.listdir(os.path.join(LIVE, "v")):  # eine offene Seite kann noch alte Dateien brauchen
        weg = os.path.join(LIVE, "v", f)
        if "v/" + f not in behalten and time.time() - os.path.getmtime(weg) > 3 * 86400:
            os.remove(weg)
if NUR_LIVE:
    print("ok, Live-Daten aufgefrischt", daten["stand"])
    sys.exit()

groesse = lambda f: os.path.getsize(os.path.join(OUT, f))  # noqa: E731
summe = sum(groesse(b) for b in karten + [m["b"] for m in med.values() if "b" in m])
for datei in sorted(med, key=lambda d: min(e["t"] for a in CFG["agents"] for e in a["v"] if e["i"] == d)):
    m = med[datei]
    if "v" in m and summe + groesse(m["v"]) > GRENZE:
        print(f"ohne ganzes Video (Platz): {datei}", file=sys.stderr)
        del m["v"]
    elif "v" in m:
        summe += groesse(m["v"])

js = lambda o: json.dumps(o, ensure_ascii=False).replace("<", "\\u003c")  # noqa: E731
s = open(os.path.join(D, "tpl.html")).read()
open(os.path.join(OUT, "index.html"), "w").write(s.replace("__DATA__", js(daten)).replace("__MEDIEN__", js(med)))
nutzt = ["index.html"] + sorted(karten + [m[k] for m in med.values() for k in "bv" if k in m])
for f in os.listdir(VD):
    if "v/" + f not in nutzt:
        os.remove(os.path.join(VD, f))
json.dump([{"as": f, "path": os.path.join(OUT, f)} for f in nutzt], open(os.path.join(OUT, "dateien.json"), "w"), indent=0)
print("ok", OUT, len(nutzt), "Dateien,", summe // 2**20, "MiB")
