"""Frischt nach dem Einplanen die Daten der Seite „Kanal-Agenten“ auf. Darf das Posten nie stören: Fehler werden nur gemeldet."""
import os
import subprocess
import sys

BUILD = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "agenten", "seite", "build.py")


def auffrischen():
    if not os.path.isdir("/mnt/project-files/"):
        return
    try:
        r = subprocess.run([sys.executable, BUILD, "--live"], capture_output=True, text=True, timeout=240)
        print("Agenten-Seite:", ((r.stdout + r.stderr).strip().splitlines() or ["keine Ausgabe"])[-1])
    except Exception as e:  # noqa: BLE001
        print(f"Agenten-Seite nicht aufgefrischt ({type(e).__name__}), der Post ist davon nicht betroffen")
