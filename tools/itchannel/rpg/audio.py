"""Chiptune bed + SFX cues (events.json) mixed under the voiceover. python3 audio.py episodes/NN_name [atempo]  -> <episode>/mix.wav"""
import json, subprocess, numpy as np
SR = 48000; DUR = 30.0; N = int(SR * DUR)
def tt(d): return np.arange(int(SR * d)) / SR
def sq(f, d, duty=0.5, v=0.3):
    t = tt(d); return v * np.where((t * f) % 1 < duty, 1.0, -1.0)
def tri(f, d, v=0.3):
    t = tt(d); return v * (4 * np.abs((t * f) % 1 - 0.5) - 1)
def noise(d, v=0.3, step=1):
    r = np.random.default_rng(1).uniform(-1, 1, int(SR * d) // step + 1)
    return v * np.repeat(r, step)[:int(SR * d)]
def env(x, a=0.002, r=None):
    n = len(x); e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    e *= np.linspace(1, 0, n) ** (1.5 if r is None else r); return x * e
def sweep(f0, f1, d, v=0.3, duty=0.5):
    t = tt(d); ph = np.cumsum(np.linspace(f0, f1, len(t))) / SR; return v * np.where(ph % 1 < duty, 1.0, -1.0)
def seq(notes, nd, v=0.25, duty=0.5):
    return np.concatenate([env(sq(f, nd, duty, v), r=0.6) for f in notes])
def mf(m): return 440 * 2 ** ((m - 69) / 12)
SFX = {
 "blip": env(sq(1320, 0.035, 0.25, 0.18)),
 "select": seq([mf(76), mf(83)], 0.07, 0.25),
 "mosaic": env(sweep(200, 1800, 0.4, 0.14, 0.125), r=0.5),
 "fall": env(sweep(1400, 300, 0.45, 0.12, 0.25), r=0.3),
 "thud": env(noise(0.18, 0.5, 24) + tri(70, 0.18, 0.5), r=2.5),
 "step": env(noise(0.04, 0.2, 40), r=3),
 "open": env(sweep(300, 900, 0.12, 0.15, 0.25)),
 "lock": env(sq(1760, 0.03, 0.5, 0.1)),
 "stamp": env(noise(0.25, 0.6, 16) + tri(55, 0.25, 0.6), r=2),
 "gate": env(noise(0.6, 0.25, 64) + sq(45, 0.6, 0.5, 0.12), a=0.05, r=0.8),
 "syn": seq([mf(84), mf(88)], 0.06, 0.18, 0.25),
 "toss": env(sweep(500, 1500, 0.3, 0.12, 0.25)),
 "item": np.concatenate([seq([mf(72), mf(76), mf(79), mf(84)], 0.08, 0.22), env(sq(mf(84), 0.4, 0.5, 0.22), r=1)]),
 "pop": env(sweep(600, 1500, 0.06, 0.18, 0.25)),
 "ding": seq([mf(88), mf(95)], 0.06, 0.16, 0.25),
 "unfurl": env(noise(0.45, 0.18, 6), a=0.1, r=1),
 "whistle": np.concatenate([env(np.sin(2*np.pi*np.cumsum(np.linspace(f0, f1, int(SR*0.22)))/SR) * 0.25, a=0.03, r=0.7)
                            for f0, f1 in ((1500, 2100), (1800, 1500))]),
 "poof": env(noise(0.25, 0.3, 4), r=1.5),
 "dash": env(sweep(400, 2000, 0.2, 0.13, 0.125)),
 "build": np.concatenate([env(noise(0.05, 0.25, 30) + tri(90 + 10 * k, 0.05, 0.3), r=2) for k in range(14)]),
 "tick": env(sq(2200, 0.02, 0.5, 0.08)),
 "sweep": env(sweep(200, 1200, 1.2, 0.08, 0.25), a=0.2, r=0.6),
 "snap": env(noise(0.05, 0.35, 8) + sq(900, 0.05, 0.25, 0.15), r=3),
 "type": np.concatenate([env(sq(1320 + 80 * (k % 3), 0.03, 0.25, 0.15)) for k in range(10)]),
 "pan": env(sweep(150, 600, 0.8, 0.07, 0.25), a=0.3, r=0.5),
 "fire": env(noise(4.0, 0.06, 90), a=0.4, r=0.2) * (1 + 0.6 * np.sin(np.arange(int(SR*4)) / SR * 23)),
 "fanfare": np.concatenate([seq([mf(72), mf(72), mf(72)], 0.09, 0.22), env(sq(mf(72), 0.25, 0.5, 0.22), r=1),
                            env(sq(mf(68), 0.25, 0.5, 0.22), r=1), env(sq(mf(70), 0.25, 0.5, 0.22), r=1),
                            env(sq(mf(72), 0.9, 0.5, 0.24) + sq(mf(76), 0.9, 0.25, 0.14), a=0.01, r=1.2)]),
}
fx = np.zeros(N)
import sys, os
EP = sys.argv[1]
for t, name, vol in json.load(open(os.path.join(EP, "events.json"))):
    s = SFX[name] * vol; i = int(t * SR); j = min(N, i + len(s)); fx[i:j] += s[:j - i]
# music: 120 bpm, bars of 2 s. Am F C G ... ends on C
prog = [57, 53, 48, 55] * 3 + [57, 53, 55]
mus = np.zeros(N); beat = 0.5
for b, root in enumerate(prog):
    t0 = b * 2.0
    triad = [root, root + (3 if root == 57 else 4), root + 7]
    for k in range(4):  # bass, quarter notes
        s = env(tri(mf(root - 12), beat * 0.9, 0.35), r=0.5); i = int((t0 + k * beat) * SR); mus[i:i + len(s)] += s
    for k in range(16):  # arpeggio 8th-triplet-ish 16ths
        f = mf(triad[k % 3] + 12 + (12 if k % 6 >= 3 else 0))
        s = env(sq(f, 0.11, 0.25, 0.07), r=1.2); i = int((t0 + k * 0.125) * SR); mus[i:i + len(s)] += s
    for k in range(8):
        s = env(noise(0.03, 0.08 if k % 2 else 0.05, 2), r=3); i = int((t0 + k * 0.25) * SR); mus[i:i + len(s)] += s
end = env(sq(mf(60), 3.4, 0.5, 0.09) + sq(mf(64), 3.4, 0.25, 0.07) + sq(mf(67), 3.4, 0.125, 0.06) + tri(mf(36), 3.4, 0.35), a=0.01, r=1.0)
i = int(26.6 * SR); mus[i:i + len(end)] = mus[i:i + len(end)] * 0.3 + end[:N - i]
mus[-int(0.3*SR):] *= np.linspace(1, 0, int(0.3*SR))
# voiceover
raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", os.path.join(EP, "vo.wav"), "-af", "atempo=%s" % (sys.argv[2] if len(sys.argv) > 2 else "1.0"), "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"],
                     capture_output=True, check=True).stdout
vo = np.frombuffer(raw, np.float32).astype(float)
v = np.zeros(N); v[:min(N, len(vo))] = vo[:N]
vo_env = np.convolve(np.abs(v), np.ones(4800) / 4800, "same")
duck = 1 - 0.6 * np.clip(vo_env / 0.03, 0, 1)
# Ali 22.12.2026: background much quieter, voice stays (music ~24 dB, effects ~18 dB below the voice)
mix = v * 1.0 + mus * 0.12 * duck + fx * 0.28 * (1 - 0.3 * (duck < 0.7))
mix /= max(1.0, np.abs(mix).max() / 0.95)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", os.path.join(EP, "mix.wav")], input=mix.astype(np.float32).tobytes(), check=True)
print("ok", len(vo) / SR)
