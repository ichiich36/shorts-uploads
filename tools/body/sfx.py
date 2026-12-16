"""Sound design for 'How Your Body Works - Part 9: Blood'.  python3 sfx.py voice.mp3 -> mix.wav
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
# A: blood hook
for j in range(6):
    add(FX, thump(110, 55, 0.08), 0.1 + j * 0.77, 0.22)
add(FX, S('ui/sparkle', k=0), E.ws('A', 'liters'), 0.1)
add(FX, whoosh(0.4), E.ws('A', 'so'), 0.1)
add(FX, click(), E.ws('A', 'cut'), 0.2)
add(FX, S('cartoon/boing', k=1), E.ws('A', 'drain'), 0.14)
# B: jug + magnifier
add(FX, swell(1.2, 800), E.T['B'], 0.1)
add(FX, pop(), E.ws('B', 'liters'), 0.15)
add(FX, whoosh(0.5), E.ws('B', 'closer'), 0.1)
add(FX, S('ui/sparkle', k=1), E.ws('B', 'cells'), 0.12)
# C: red cells + oxygen
add(FX, pop(), E.ws('C', 'disc'), 0.15)
add(FX, chime(), E.ws('C', 'hemoglobin'), 0.1)
add(FX, ping(1100, 0.3), E.ws('C', 'grabs'), 0.08)
add(FX, whoosh(0.8), E.ws('C', 'grabs') + 0.3, 0.08)
add(FX, ping(900, 0.3), E.ws('C', 'drops'), 0.08)
# D: marrow factory
for j in range(8):
    add(FX, pop(), E.ws('D', '2') + 0.25 * j, 0.06, -0.4 + 0.1 * j)
add(FX, S('ui/success', k=0), E.ws('D', 'second'), 0.12)
# E: white cells
add(FX, S('cartoon/slide_down', k=0), E.ws('E', 'squeeze'), 0.1)
add(FX, pop(), E.ws('E', 'germs') + 0.6, 0.15)
add(FX, pop(), E.ws('E', 'germs') + 0.9, 0.12)
# F: platelets
add(FX, click(), E.ws('F', 'cut'), 0.25)
add(FX, whoosh(0.7), E.ws('F', 'rush'), 0.12)
add(FX, thump(120, 60, 0.1), E.ws('F', 'plug'), 0.3)
# G: clot
for j in range(5):
    add(FX, pluck(500 + 80 * j), E.ws('G', 'weave') + 0.3 * j, 0.06)
add(FX, thump(100, 50, 0.1), E.ws('G', 'clot'), 0.3)
add(FX, S('ui/success', k=1), E.ws('G', 'stops'), 0.14)
# H: plasma
add(FX, swell(1.0, 1500), E.T['H'], 0.1)
for j, key in enumerate(('water', 'salt', 'sugar', 'heat')):
    add(FX, ping(900 + 150 * j, 0.25), E.ws('H', key), 0.07)
# K
add(FX, pluck(520), E.NEXT_K, 0.1)
add(FX, thump(80, 60, 0.12), E.ARMY_K, 0.25)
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
