"""Sound design for 'How Your Body Works - Part 6: The Stomach'.  python3 sfx.py voice.mp3 -> mix.wav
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
add(FX, thump(130, 60, 0.15), E.PART_S - 0.05, 0.5)                     # title slam
for ts in (E.T['B'], E.T['C'], E.T['D'], E.T['E'], E.T['F'], E.T['G'], E.T['H'], E.T['I'], E.T['K']):
    add(FX, swell(0.5, 3000), ts - 0.4, 0.1)
# A: bubbling acid, pH counter ticks, steak, "made of meat", why?
for j, t0 in enumerate((0.0, 2.3, 4.6)):
    add(FX, cut(S('water', k=j, pitch=0.8), 2.2), t0, 0.08, -0.3 + 0.3 * j)
for j in range(15):
    add(FX, click(), 0.12 * j, 0.06, 0.4)
for j in range(4):
    add(FX, bubble(700 + 150 * j), E.DIG_A + 0.15 * j, 0.12, -0.2)
add(FX, thump(90, 45, 0.12), E.MADE_A, 0.35); add(FX, thump(90, 45, 0.12), E.MEAT2_A, 0.3)
add(FX, S('cartoon/boing', k=1), E.WHY_A, 0.18)
# B: stretchy (boing), muscle, empty (deflate), cup, food drops in, 1 liter
add(FX, S('cartoon/boing', k=0), E.STRETCH_B, 0.2)
add(FX, thump(110, 55, 0.08), E.MUSC_B, 0.25)
add(FX, cut(S('cartoon/slide_down', k=0), 1.0), E.EMPTY_B - 0.05, 0.1)
add(FX, pop(), E.CUP_B, 0.18)
for j, (dx, d0, col) in enumerate(E.DROPS_B):
    add(FX, cut(S('water', k=j), 0.5), E.AFTER_B + d0 + 0.7, 0.14, -0.3 + 0.2 * j)
add(FX, chime(), E.N1_B, 0.13)
# C: each squeeze wave sloshes, 3 dings, churning, washing machine
per = 1.35
for n in range(int(E.T['C'] / per), int(E.T['D'] / per) + 1):
    tw = n * per + 1.1
    if E.T['C'] - 0.2 < tw < E.T['D']:
        add(FX, cut(S('water', pitch=0.7), 0.7), tw, 0.07, -0.4)
for j in range(3):
    add(FX, ping(1500 + 200 * j, 0.3), E.N3_C + 0.12 * j, 0.06)
add(FX, whoosh(0.6), E.CHURN_C - 0.1, 0.12)
add(FX, cut(S('water', k=2), 1.0), E.WASH_C, 0.12); add(FX, whoosh(0.5), E.WASH_C + 0.2, 0.08)
# D: acid drips, 1.5 litres, per day, HCl, pH 2, germs popped
for j in range(12):
    add(FX, bubble(800 + 60 * (j % 5)), E.MAKES_D + 0.18 * j, 0.06, -0.4 + 0.08 * j)
add(FX, cut(S('water', k=0), 1.2), E.N15_D, 0.1)
add(FX, chime(), E.DAY_D, 0.12)
add(FX, zap(0.4), E.HCL_D, 0.1)
add(FX, thump(120, 55, 0.1), E.N2_D, 0.3)
for gx, d0 in E.GERMS:
    add(FX, pop(), E.KILLS_D + d0, 0.25, (gx - 540) / 400)
add(FX, S('ui/sparkle', k=0), E.KILLS_D + 0.1, 0.08)
# E: pepsin arrives, snips the protein, pieces drift apart, chyme
for j in range(3):
    add(FX, pluck(700 + 100 * j), E.PEPSIN_E - 0.1 + 0.15 * j, 0.1, -0.4 + 0.4 * j)
    add(FX, click(), E.CUTS_E + 0.12 * j, 0.3, -0.4 + 0.4 * j)
    add(FX, cut(S('paper', k=j % 2, pitch=1.4), 0.3), E.CUTS_E + 0.12 * j, 0.15)
add(FX, whoosh(0.5), E.APART_E - 0.2, 0.1)
add(FX, cut(S('water', k=1, pitch=0.6), 1.5), E.BECOMES_E, 0.12)
add(FX, chime(), E.CHYME_E, 0.12)
# F: safe (shield), made switched off (click), turns on in the acid (sparkles), away from the cells
add(FX, S('ui/success', k=0), E.SAFE_F, 0.14)
add(FX, thump(110, 55, 0.08), E.FIRST_F, 0.25)
for j in range(5):
    add(FX, pop(), E.MADE_F - 0.1 + 0.1 * j, 0.1)
    add(FX, zap(0.3), E.TURNS_F - 0.1 + 0.16 * j + 0.55, 0.07, -0.4 + 0.2 * j)
add(FX, click(), E.SWITCH_F, 0.35); add(FX, click(), E.OFF_F + 0.05, 0.25)
add(FX, whoosh(0.5), E.AWAY_F - 0.1, 0.1)
add(FX, chime(), E.CELLS_F, 0.12)
# G: mucus coats the wall, bicarbonate pumped, acid neutralized at the surface
add(FX, thump(110, 55, 0.08), E.SECOND_G, 0.25)
add(FX, swell(0.9, 1500), E.THICK_G - 0.2, 0.14)
for j in range(8):
    add(FX, bubble(500 + 40 * j), E.PUMP_G + 0.15 * j, 0.06, -0.3 + 0.08 * j)
for j in range(7):
    add(FX, ping(2000 + 120 * j, 0.25), E.NEUT_G + 0.22 * j, 0.03, -0.4 + 0.12 * j)
add(FX, chime(), E.SURF_G, 0.13)
# H: renewing (riser), day counter ticks, all new
add(FX, thump(110, 55, 0.08), E.THIRD_H, 0.25)
add(FX, cut(S('riser', k=2), 2.0), E.RENEW_H - 0.3, 0.08)
add(FX, cut(S('clock', k=1), E.DAYS_H - E.CELLS_H + 0.3), E.CELLS_H - 0.2, 0.12)
add(FX, S('ui/success', k=1), E.DAYS_H, 0.13)
# I: ring of muscle, exit, squirts into the small intestine
add(FX, thump(100, 50, 0.1), E.RING_I, 0.3)
add(FX, whoosh(0.4), E.EXIT_I - 0.1, 0.08)
for j, o in enumerate(E.OPENS):
    add(FX, cut(S('water', k=j), 0.45), o + 0.12, 0.13, -0.4)
    add(FX, bubble(600), o + 0.1, 0.1, -0.4)
add(FX, cut(S('cartoon/slide_down', k=1), 1.0), E.SMALL_I - 0.1, 0.07)
# K: teaser eyes (image flips), follow
add(FX, pluck(hz(72) if 'hz' in globals() else 520), E.NEXT_K, 0.1)
add(FX, ping(1200, 0.5), E.EYES_K, 0.06)
add(FX, S('ui/sparkle', k=1), E.IMAGE_K, 0.07)
add(FX, cut(S('cartoon/slide_down', k=0), 0.9), E.UPSIDE_K, 0.09)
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
