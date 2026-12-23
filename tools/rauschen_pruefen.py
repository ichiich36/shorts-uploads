#!/usr/bin/env python3
"""Findet kurze laute Rauschstöße im Ton (Fehler in Autos Teil 27, 23.12.2026: 0,18 s Rauschen direkt nach dem letzten Wort).

    python3 tools/rauschen_pruefen.py <voice.mp3 oder voice.wav> [weitere Dateien, auch fertige .mp4]

Zuerst die reine Stimme prüfen, vor dem Mischen. Im fertigen .mp4 können gewollte laute Effekte (Einsturz, Wind, Aufprall) auch
auslösen: dann anhören, ob an der Stelle ein Effekt sitzt.

Ursache: Die KI-Stimme hängt manchmal ein Stück Rauschen an das Ende der Aufnahme. Es ist breitbandig (alle Tonhöhen gleich stark)
und lauter als die Sprache davor. Zischlaute wie s und sch sind leiser oder nur in den hohen Tönen und lösen nicht aus.
Ende mit OK (0) oder FEHLER (1). Bei FEHLER nicht posten: Ende der Aufnahme mit strip_tail() aus tools/cars_fogin/vo.py abschneiden, neu mischen, neu prüfen.
"""
import subprocess
import sys

import numpy as np

SR = 44100
SCHRITT, FENSTER = int(SR * .01), int(SR * .02)
FLACH = .12      # 0 = reiner Ton, 1 = weißes Rauschen; Sprache liegt meist unter 0,05
LAUTER = 1.5     # dB über der lauten Sprache (90. Perzentil)
MINDEST = 5      # so viele 10-ms-Fenster in höchstens 0,25 s


def pruefe(datei):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', datei, '-vn', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32)
    if len(x) < SR:
        raise ValueError('kein oder zu kurzer Ton')
    f = np.fft.rfftfreq(FENSTER, 1 / SR)
    band = (f > 150) & (f < 11000)
    teile = np.lib.stride_tricks.sliding_window_view(x, FENSTER)[::SCHRITT]
    s = np.abs(np.fft.rfft(teile * np.hanning(FENSTER)))[:, band] ** 2 + 1e-13
    db = 20 * np.log10(np.sqrt((teile ** 2).mean(1)) + 1e-6)
    flach = np.exp(np.log(s).mean(1)) / s.mean(1)
    sprache = np.percentile(db, 90)
    gruppen = []
    for i in np.where((flach > FLACH) & (db > sprache + LAUTER))[0]:
        if gruppen and i - gruppen[-1][0] <= 25:
            gruppen[-1].append(i)
        else:
            gruppen.append([i])
    return sprache, [(g[0] / 100, g[-1] / 100 + .02, db[g].max(), len(g)) for g in gruppen if len(g) >= MINDEST]


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    schlecht = False
    for datei in sys.argv[1:]:
        sprache, treffer = pruefe(datei)
        for a, b, laut, _ in treffer:
            print(f'FEHLER {datei}: Rauschen {a:.2f}–{b:.2f} s, {laut:.0f} dB (laute Sprache {sprache:.0f} dB). Anhören, nicht posten.')
        if not treffer:
            print(f'OK {datei}')
        schlecht |= bool(treffer)
    sys.exit(schlecht)


if __name__ == '__main__':
    main()
