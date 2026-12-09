# Findet das Gemini-Stoergeraeusch am Dateiende und gibt die Schnittzeit aus: python3 glitch.py stimme.mp3
# (Bei Video 01 kam nach dem letzten Wort 0,2 s Vollaussteuerungs-Rauschen.) Ausgabe: Sprech-Abschnitte + VCUT.
import sys, subprocess, numpy as np
a = np.frombuffer(subprocess.run(["ffmpeg", "-loglevel", "error", "-i", sys.argv[1], "-ac", "1", "-ar", "24000", "-f", "s16le", "-"],
                                 capture_output=True).stdout, np.int16).astype(float) / 32768
fr = 240; rms = np.array([np.sqrt((a[i:i + fr] ** 2).mean()) for i in range(0, len(a) - fr, fr)]); db = 20 * np.log10(rms + 1e-9)
clip = np.array([np.mean(np.abs(np.diff(np.sign(a[i:i + fr]))) > 0) for i in range(0, len(a) - fr, fr)])  # Nulldurchgangsrate: Rauschen ~0.5, Sprache <0.2
speech = db > -38; segs = []; i = 0
while i < len(speech):
    if speech[i]:
        j = i
        while j < len(speech) and (speech[j] or (j + 12 < len(speech) and speech[j:j + 12].any())): j += 1
        segs.append((i * .01, j * .01, clip[i:j].mean())); i = j
    else: i += 1
# Stoergeraeusch = sehr laut (RMS > 0.35) oder am Ende kurz + hohe Nulldurchgangsrate. Ein „s“-Laut mitten im Satz hat auch zcr > .3, ist aber leise.
lvl = [float(np.sqrt((a[int(s * 24000):int(e * 24000)] ** 2).mean())) for s, e, _ in segs]
bad = [l > .35 or (j == len(segs) - 1 and c > .3 and e - s < .3) for j, ((s, e, c), l) in enumerate(zip(segs, lvl))]
for (s, e, c), l, b in zip(segs, lvl, bad): print(f"{s:6.2f} - {e:6.2f}  zcr={c:.2f} rms={l:.2f}" + ("  <-- STOERGERAEUSCH" if b else ""))
good = [s for s, b in zip(segs, bad) if not b]
print("VCUT", round(min(good[-1][1] + .08, next((s[0] for s, b in zip(segs, bad) if b and s[0] > good[-1][1]), 1e9) - .01), 2) if good else len(a) / 24000)
