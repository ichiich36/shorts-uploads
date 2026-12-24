import sys, subprocess, re, numpy as np, wave
from pocketsphinx import Decoder
f = sys.argv[1]; d = float(sys.argv[2]) if len(sys.argv) > 2 else .6
o = subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", f"silencedetect=noise=-38dB:d={d}", "-f", "null", "-"], capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", o)]; en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", o)]
w = wave.open(f); sr = w.getframerate(); y = np.frombuffer(w.readframes(w.getnframes()), np.int16); T = len(y) / sr
bounds = [0.0] + en; ends = st + [T]
dec = Decoder(samprate=sr, lm=None) if False else Decoder(samprate=sr)
for a, b in zip(bounds, ends):
    if b - a < .25: continue
    seg = y[int(a * sr):int(b * sr)]
    dec.start_utt(); dec.process_raw(seg.tobytes(), full_utt=True); dec.end_utt()
    print(f"{a:6.2f}-{b:6.2f}  {dec.hyp().hypstr if dec.hyp() else ''}")
