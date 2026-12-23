#!/usr/bin/env python3
"""Prüft, ob eine KI-Stimme sofort mit dem Text beginnt oder die Regieanweisung mit vorliest (Fehler in Teil 26, 23.12.2026).

    pip install pocketsphinx          # einmal pro Container, läuft ohne Internet und ohne Schlüssel
    python3 tools/stimme_pruefen.py <voice.mp3 oder fertiges .mp4> "<die ersten 2 bis 3 Sätze des englischen Textes>"

Ende mit OK (0) oder FEHLER (1). Bei FEHLER nicht posten: den Anfang vor dem ersten Wort des Textes abschneiden, Zeiten neu berechnen
(align.py) und neu prüfen. Die Erkennung ist grob, einzelne falsche Wörter sind normal.
"""
import re
import subprocess
import sys

SEK = 14
REGIE = {'profile', 'director', 'directors', 'notes', 'style', 'transcript', 'unhurried', 'articulation', 'pacing', 'narrator', 'confident', 'scene', 'expert', 'curious'}
ZAHL = {'20': 'twenty', '30': 'thirty', '25': 'twenty five', '26': 'twenty six', '27': 'twenty seven', '40': 'forty', '50': 'fifty', '100': 'hundred', '1000': 'thousand'}


def worte(s):
    out = []
    for w in re.findall(r"[a-z0-9']+", s.lower()):
        out += ZAHL.get(w, w).replace("'", '').split()
    return out


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    try:
        from pocketsphinx import Decoder
    except ImportError:
        sys.exit('pip install pocketsphinx fehlt')
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-t', str(SEK), '-vn', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'],
                         capture_output=True, check=True).stdout
    d = Decoder(loglevel='FATAL')
    d.start_utt()
    d.process_raw(raw, full_utt=True)
    d.end_utt()
    gehoert = worte(re.sub(r'\(\d\)', '', d.hyp().hypstr if d.hyp() else ''))
    text = set(worte(sys.argv[2]))
    lang = [w for w in gehoert if len(w) > 3]
    treffer = sum(w in text for w in lang) / max(1, len(lang))
    regie = sorted({w for w in gehoert[:40] if w in REGIE and w not in text})
    print('gehört:', ' '.join(gehoert))
    print(f'Wörter aus dem Text: {treffer:.0%}, Regie-Wörter: {", ".join(regie) or "keine"}')
    if len(regie) >= 2 or treffer < 0.25:
        print('FEHLER: Die Aufnahme beginnt wohl nicht mit dem Text. Nicht posten, Anfang anhören oder abschneiden.')
        sys.exit(1)
    print('OK: Die Aufnahme beginnt mit dem Text.')


if __name__ == '__main__':
    main()
