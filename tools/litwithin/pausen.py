# Längere Pausen in eine zu schnelle Gemini-Stimme einfügen (nur Stille an Satzgrenzen, Stimme bleibt unverändert):
# python3 pausen.py stimme.mp3 VCUT out.mp3 0.45 t1 t2 ...   (t = Zeitpunkte mitten in den Pausen, in s; danach align.py neu laufen lassen)
import sys, subprocess, numpy as np
src, vcut, out, add = sys.argv[1], float(sys.argv[2]), sys.argv[3], float(sys.argv[4])
ts = sorted(float(t) for t in sys.argv[5:]); SR = 24000
a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True).stdout, np.int16)[:int(vcut * SR)]
parts, last = [], 0
for t in ts:
    i = int(t * SR)
    w = a[max(i - 1200, 0):i + 1200].astype(float); j = max(i - 1200, 0) + int(np.argmin(np.convolve(np.abs(w), np.ones(240), "same")))   # leiseste Stelle
    parts += [a[last:j], np.zeros(int(add * SR), np.int16)]; last = j
parts.append(a[last:])
b = np.concatenate(parts)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", "-b:a", "192k", out], input=b.tobytes(), check=True)
print("ok", round(len(b) / SR, 2), "s")
