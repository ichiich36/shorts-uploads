"""Cuts the six sentences out of the raw Gemini take, equal level per sentence, 0.4 s pauses. Prints the sentence starts."""
import subprocess
import numpy as np
SR = 48000; CUT = [(18.30, 21.90), (22.18, 26.40), (26.84, 31.68), (32.17, 36.24), (36.78, 41.35), (41.72, 45.40)]
raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", "vo_raw.wav", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
v = np.frombuffer(raw, np.float32).astype(float); out = [np.zeros(int(.12 * SR))]; at = .12; T = 0.09
for a, b in CUT:
    x = v[int(a * SR):int(b * SR)].copy(); f = int(.015 * SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    r = np.sqrt(np.convolve(x * x, np.ones(4800) / 4800, "same")); x *= T / r[r > r.max() * .1].mean()
    print("%.2f" % at, end=" "); out += [x, np.zeros(int(.38 * SR))]; at += len(x) / SR + .38
y = np.concatenate(out); print("end %.2f" % at, "peak %.2f" % np.abs(y).max())
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "vo.wav"], input=np.clip(y, -1, 1).astype(np.float32).tobytes(), check=True)
