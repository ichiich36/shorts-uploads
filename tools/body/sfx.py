"""Sound design for 'How Your Body Works - Part 7: The Eyes'.  python3 sfx.py voice.mp3 -> mix.wav
Real recordings from tools/audio (sfxlib), no synth sounds."""
import math, os, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import lfilter
import render as E
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
import sfxlib as A
SR = 48000
N = int(math.ceil(E.DUR * SR)) + SR
FX = np.zeros((N, 2)); MU = np.zeros((N, 2))
globals().update(A.compat(SR))
def add(buf, sig, t0, g=1.0, pan=0.0):
    i0 = int(round(t0 * SR))
    sig = np.asarray(sig, np.float64)
    if i0 < 0:
        sig, i0 = sig[-i0:], 0
    if i0 >= N or len(sig) == 0: return
    sig = sig[:N - i0] * g; a = (pan + 1) * math.pi / 4
    buf[i0:i0 + len(sig), 0] += sig * math.cos(a); buf[i0:i0 + len(sig), 1] += sig * math.sin(a)
def cut(x, d):
    x = np.asarray(x, np.float64)[:int(d * SR)].copy(); f = min(len(x), int(0.08 * SR))
    if f: x[-f:] *= np.linspace(1, 0, f)
    return x
def S(cat, k=None, pitch=1.0): return A.sfx(cat, k=k, sr=SR, pitch=pitch)
bed = A.music('upbeat', N / SR, sr=SR, k=0)
MU[:, 0] += bed * 0.15; MU[:, 1] += bed * 0.15
add(FX, thump(130, 60, 0.15), E.PART_S - 0.05, 0.5)
for ts in (E.T['B'], E.T['C'], E.T['D'], E.T['E'], E.T['F'], E.T['G'], E.T['H'], E.T['K']):
    add(FX, swell(0.5, 3000), ts - 0.4, 0.1)
# A: eye pulse, rays, flip, who?
add(FX, S('ui/sparkle', k=0), 0.3, 0.1)
for j in range(6):
    add(FX, click(), 0.3 + 0.25 * j, 0.05, 0.3)
add(FX, cut(S('cartoon/slide_down', k=0), 1.2), E.UPS_A, 0.12)
add(FX, S('cartoon/boing', k=1), E.WHO_A, 0.18)
# B: light enters, pupil shrinks, widens
add(FX, whoosh(0.4), E.CORNEA_B - 0.2, 0.1)
add(FX, ping(1500, 0.3), E.PUPIL_B, 0.07)
add(FX, S('ui/success', k=0), E.SHRINK_B, 0.08)
add(FX, cut(S('cartoon/slide_down', k=1), 0.7), E.WIDEN_B, 0.08)
# C: lens bends, muscles squeeze, flatten
add(FX, ping(1100, 0.4), E.LENS_C, 0.07)
add(FX, thump(110, 55, 0.08), E.SQZ_C, 0.25)
add(FX, pop(), E.CLOSE_C, 0.15)
add(FX, whoosh(0.4), E.FLAT_C, 0.1)
# D: focus, retina, upside down
add(FX, cut(S('riser', k=2), 1.5), E.FOC_D - 0.4, 0.07)
add(FX, chime(), E.RET_D, 0.12)
add(FX, cut(S('cartoon/slide_down', k=0), 1.0), E.UPS_D, 0.1)
# E: rods and cones count
add(FX, cut(S('clock', k=1), 1.0), E.N120_E, 0.1)
add(FX, chime(), E.N6_E, 0.12)
add(FX, S('ui/sparkle', k=1), E.COLOR_E, 0.1)
# F: signal, nerve fibers
add(FX, zap(0.4), E.TURNS_F, 0.1)
add(FX, cut(S('clock', k=1), 1.4), E.N1_F, 0.1)
for j in range(6):
    add(FX, ping(1800 + 100 * j, 0.2), E.OPTIC_F + 0.18 * j, 0.04, -0.3 + 0.12 * j)
# G: no cells, blind spot, fills
add(FX, thump(100, 50, 0.1), E.NOCELL_G, 0.3)
add(FX, S('ui/error', k=0) if False else pop(), E.BLIND_G, 0.2)
add(FX, S('ui/success', k=0), E.FILLS_G, 0.14)
# H: flip back
add(FX, whoosh(0.6), E.FLIP_H, 0.12)
add(FX, chime(), E.NORMAL_H, 0.1)
add(FX, S('ui/success', k=1), E.UPR_H, 0.14)
# K: sleep teaser, follow
add(FX, pluck(520), E.NEXT_K, 0.1)
add(FX, swell(1.2, 600), E.SLEEP_K - 0.2, 0.1)
add(FX, pluck(660), E.FOLLOW_S - 0.45, 0.1, -0.4); add(FX, pluck(880), E.FOLLOW_S - 0.3, 0.1, 0.4)
add(FX, S('ui/success', k=0), E.FOLLOW_S, 0.18)
voice = np.zeros(N)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
v = np.frombuffer(raw, np.float32).astype(np.float64)
v = v / (np.sqrt(np.mean(v[np.abs(v) > 0.01] ** 2)) + 1e-9) * 0.16
n = min(len(v), N); voice[:n] += v[:n]
a = math.exp(-1 / (0.12 * SR)); env = lfilter([1 - a], [1, -a], np.abs(voice))
duck = (1 - 0.55 * np.clip(env / 0.05, 0, 1))[:, None]
mix = voice[:, None] + FX * (0.6 + 0.4 * duck) + MU * duck
mix = mix[:int(math.ceil(E.DUR * SR))]
f = int(0.4 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
mix = mix / max(1.0, np.abs(mix).max() / 0.95)
wavfile.write('mix.wav', SR, (mix * 32767).astype(np.int16)); print('wrote mix.wav', round(len(mix) / SR, 2))
