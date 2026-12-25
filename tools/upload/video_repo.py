#!/usr/bin/env python3
"""Fertige Videos ins öffentliche Repo ichiich36/shorts-videos legen und die Adresse für Buffer liefern.

shorts-uploads (Code, Handbücher, Pläne) wird privat, Buffer braucht aber eine öffentliche Adresse (Ali, 22.12.2026).
buffer_post.py und buffer_swap_video.py rufen das hier selbst auf: Adressen aus shorts-uploads werden automatisch
umgeschrieben. Am Ablauf ändert sich nichts (Video wie immer nach videos/ auf main, dann einplanen).

  python3 tools/upload/video_repo.py videos/<Datei>.mp4     # nur hochladen, gibt die neue Adresse aus

Fehlt der Zugriff: add_repo(owner="ichiich36", repo="shorts-videos", access="push"), dann noch einmal.
Nur fertige Videos in dieses Repo legen, nie Code, Texte oder Schlüssel.
"""
import os
import re
import subprocess
import sys
import tempfile
import time
import urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
REPO = "https://github.com/ichiich36/shorts-videos"
RAW = "https://raw.githubusercontent.com/ichiich36/shorts-videos/main/"
ALT = re.compile(r"^https://raw\.githubusercontent\.com/ichiich36/shorts-uploads/(.+?)/(videos/.+\.mp4)$")
MAX = 100 * 1000 * 1000  # GitHub nimmt keine Datei über 100 MB


def git(*args, cwd, data=None):
    r = subprocess.run(["git", *args], cwd=cwd, input=data, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if r.returncode:
        raise RuntimeError(f"git {args[0]}: {r.stderr.decode(errors='replace').strip()[-300:]}")
    return r.stdout


def groesse(url):
    """Größe der Datei hinter url, None wenn nicht öffentlich ladbar."""
    try:
        with urllib.request.urlopen(urllib.request.Request(url, method="HEAD"), timeout=30) as r:
            return int(r.headers.get("Content-Length") or 0)
    except Exception:  # noqa: BLE001
        return None


def hochladen(daten, name):
    """Legt die Bytes als <name> auf main von shorts-videos ab und wartet, bis sie öffentlich ladbar sind."""
    if len(daten) >= MAX:
        raise RuntimeError(f"{name} ist {len(daten) / 1e6:.0f} MB groß, erlaubt sind unter 100 MB")
    with tempfile.TemporaryDirectory() as tmp:
        git("init", "-q", "-b", "main", cwd=tmp)
        git("remote", "add", "origin", REPO, cwd=tmp)
        git("config", "remote.origin.promisor", "true", cwd=tmp)
        git("config", "remote.origin.partialclonefilter", "blob:none", cwd=tmp)
        blob = git("hash-object", "-w", "--stdin", cwd=tmp, data=daten).decode().strip()
        stamm, endung = os.path.splitext(name)
        for versuch in range(5):  # andere Kanäle laden evtl. gleichzeitig hoch
            eltern = []
            if git("ls-remote", "origin", "refs/heads/main", cwd=tmp):
                git("fetch", "-q", "--depth", "1", "--filter=blob:none", "origin", "main", cwd=tmp)
                git("read-tree", "FETCH_HEAD", cwd=tmp)
                eltern = ["-p", git("rev-parse", "FETCH_HEAD", cwd=tmp).decode().strip()]
            da = {}
            for z in git("ls-files", "-s", "-z", cwd=tmp).decode().split("\0"):
                if z:
                    da[z.split("\t", 1)[1]] = z.split()[1]
            if da.get(name, blob) != blob:  # Name belegt: nie überschreiben, sonst ändern sich eingeplante Posts
                name = f"{stamm}_{blob[:8]}{endung}"
            if da.get(name) == blob:
                break
            git("update-index", "--add", "--cacheinfo", f"100644,{blob},{name}", cwd=tmp)
            baum = git("write-tree", "--missing-ok", cwd=tmp).decode().strip()
            commit = git("-c", "user.name=Claude", "-c", "user.email=noreply@anthropic.com",
                         "commit-tree", baum, *eltern, "-m", f"Video {name}", cwd=tmp).decode().strip()
            try:
                git("push", "-q", "origin", f"{commit}:refs/heads/main", cwd=tmp)
                break
            except RuntimeError:
                if versuch == 4:
                    raise
                time.sleep(2 + 3 * versuch)
    url = RAW + name
    for _ in range(30):
        if groesse(url) == len(daten):
            return url
        time.sleep(5)
    raise RuntimeError(f"{url} ist nach dem Hochladen nicht öffentlich ladbar")


def oeffentlich(url):
    """Adresse aus shorts-uploads -> Adresse in shorts-videos (lädt das Video bei Bedarf hoch). Andere bleiben gleich."""
    m = ALT.match(url)
    if not m:
        return url
    zweig, pfad = m.groups()
    try:
        try:
            git("fetch", "-q", "origin", zweig, cwd=ROOT)
            daten = git("show", f"FETCH_HEAD:{pfad}", cwd=ROOT)
        except RuntimeError as e:
            raise RuntimeError(f"{pfad} nicht auf {zweig} gefunden, erst committen und pushen ({e})")
        neu = hochladen(daten, os.path.basename(pfad))
        print(f"Video-Adresse: {neu}")
        return neu
    except (RuntimeError, OSError) as e:
        hilfe = 'Zugriff holen: add_repo(owner="ichiich36", repo="shorts-videos", access="push").'
        if groesse(url):  # Übergang: solange shorts-uploads noch öffentlich ist, geht die alte Adresse
            print(f"ACHTUNG: shorts-videos ging nicht ({e}). Nehme die alte Adresse, die nur noch bis 27.12.2026 geht. {hilfe}")
            return url
        raise SystemExit(f"Nichts eingeplant, Video nicht öffentlich ablegbar: {e}\n{hilfe}")


def postfertig(url):
    """Bricht ab, wenn das Video hinter url nicht 1440x2560 und passend für Buffer ist (QUALITAET.md Punkt 13)."""
    from hochskalieren import maengel
    try:
        fehler = maengel(url)
    except (subprocess.CalledProcessError, OSError, KeyError, IndexError) as e:
        raise SystemExit(f"Nichts eingeplant, Video nicht prüfbar (ffprobe): {e}")
    if fehler:
        raise SystemExit("Nichts eingeplant, Video ist nicht postfertig: " + "; ".join(fehler)
                         + "\nErst: python3 tools/upload/hochskalieren.py <fertig.mp4> videos/<Name>.mp4, dann diese Datei nehmen.")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    with open(sys.argv[1], "rb") as f:
        print(hochladen(f.read(), os.path.basename(sys.argv[1])))
