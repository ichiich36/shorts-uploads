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
for s, e, c in segs: print(f"{s:6.2f} - {e:6.2f}  zcr={c:.2f}" + ("  <-- STOERGERAEUSCH" if c > .3 else ""))
good = [s for s in segs if s[2] <= .3]
print("VCUT", round(good[-1][1] + .08, 2) if good else len(a) / 24000)
