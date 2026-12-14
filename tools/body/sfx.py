"""Sound design for 'How Your Body Works - Part 8: Sleep'.  python3 sfx.py voice.mp3 -> mix.wav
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
# A: sleep hook
add(FX, S('ui/sparkle', k=0), 0.3, 0.1)
add(FX, cut(S('cartoon/slide_down', k=0), 1.2), E.ws('A', 'but'), 0.1)
add(FX, S('cartoon/boing', k=1), E.ws('A', 'so'), 0.16)
# B: cycles
for j in range(5):
    add(FX, ping(900 + 120 * j, 0.25), E.ws('B', 'cycles') + 0.5 * j, 0.05, -0.3 + 0.15 * j)
add(FX, cut(S('clock', k=1), 1.0), E.ws('B', '90'), 0.1)
# C: light sleep, heart slows
add(FX, thump(110, 55, 0.08), E.ws('C', 'heart'), 0.25)
add(FX, thump(100, 55, 0.08), E.ws('C', 'heart') + 0.8, 0.2)
add(FX, thump(90, 55, 0.08), E.ws('C', 'heart') + 1.8, 0.15)
add(FX, whoosh(0.5), E.ws('C', 'cools'), 0.08)
# D: deep waves, growth
add(FX, swell(1.5, 500), E.ws('D', 'huge'), 0.12)
add(FX, chime(), E.ws('D', 'growth'), 0.12)
# E: clean
add(FX, whoosh(0.8), E.ws('E', 'fluid'), 0.12)
add(FX, S('ui/success', k=0), E.ws('E', 'waste'), 0.14)
# F: REM
for j in range(8):
    add(FX, click(), E.ws('F', 'dart') + 0.15 * j, 0.06, -0.4 + 0.1 * j)
add(FX, pop(), E.ws('F', 'rem'), 0.16)
add(FX, S('ui/sparkle', k=1), E.ws('F', 'dream'), 0.12)
# G: muscles off
add(FX, thump(100, 50, 0.1), E.ws('G', 'switches'), 0.3)
add(FX, pop(), E.ws('G', 'muscles'), 0.15)
# H: memories
for j in range(5):
    add(FX, ping(1200 + 150 * j, 0.25), E.ws('H', 'replays') + 0.55 * j + 1.2, 0.07)
add(FX, S('ui/success', k=1), E.ws('H', 'learn'), 0.14)
# K
add(FX, pluck(520), E.NEXT_K, 0.1)
add(FX, thump(80, 60, 0.12), E.RIVER_K, 0.25)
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
