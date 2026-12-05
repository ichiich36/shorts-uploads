"""Sound design for 'How Your Body Works - Part 2: The Lungs'.  python3 sfx.py voice.mp3 -> mix.wav"""
import math, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import lfilter
import render as E
SR = 48000
N = int(math.ceil(E.DUR * SR)) + SR
FX = np.zeros((N, 2)); MU = np.zeros((N, 2))
rng = np.random.default_rng(4)
def tt(d): return np.arange(int(d * SR)) / SR
def add(buf, sig, t0, g=1.0, pan=0.0):
    i0 = int(round(t0 * SR))
    if i0 < 0:
        sig, i0 = sig[-i0:], 0
    if i0 >= N or len(sig) == 0: return
    sig = sig[:N - i0] * g; a = (pan + 1) * math.pi / 4
    buf[i0:i0 + len(sig), 0] += sig * math.cos(a); buf[i0:i0 + len(sig), 1] += sig * math.sin(a)
def lp(x, fc):
    a = math.exp(-2 * math.pi * fc / SR); return lfilter([1 - a], [1, -a], x)
def hp(x, fc):
    return x - lp(x, fc)
def thump(f0=95, f1=48, dec=0.09):
    t = tt(0.3); fr = f1 + (f0 - f1) * np.exp(-t / 0.03); ph = 2 * np.pi * np.cumsum(fr) / SR
    return np.sin(ph) * np.exp(-t / dec) + 0.4 * np.sin(2 * ph) * np.exp(-t / 0.05) + 0.25 * lp(rng.standard_normal(len(t)), 1800) * np.exp(-t / 0.015)
def swell(d, fc):
    t = tt(d); n = lp(rng.standard_normal(len(t)), fc); return n / (np.abs(n).max() + 1e-9) * np.sin(np.pi * t / d) ** 1.5
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def pluck(f, d=0.5):
    t = tt(d); return (np.sin(2*np.pi*f*t) + 0.35*np.sin(4*np.pi*f*t) + 0.12*np.sin(6*np.pi*f*t)) * np.exp(-t/0.22) * np.minimum(1, t/0.004)
def pad(fs, d):
    t = tt(d); return sum(np.sin(2*np.pi*f*t) for f in fs) / len(fs) * np.minimum(1, t/0.6) * np.minimum(1, (d-t)/0.6)
def zap(d=0.35, f0=180):
    t = tt(d); f = f0 * (1 + 2.5 * np.exp(-t / 0.05)); ph = 2 * np.pi * np.cumsum(f) / SR
    s = 0.5 * np.sign(np.sin(ph)) + 0.5 * hp(rng.standard_normal(len(t)), 2500) * (rng.random(len(t)) < 0.08)
    return lp(s, 6000) * np.exp(-t / (d * 0.4))
def bubble(f=900):
    t = tt(0.09); fr = f * (1 + 0.8 * t / 0.09); ph = 2 * np.pi * np.cumsum(fr) / SR
    return np.sin(ph) * np.exp(-t / 0.03) * np.minimum(1, t / 0.003)
def breath(d, fc=1400):
    t = tt(d); n = hp(lp(rng.standard_normal(len(t)), fc), 250); return n / (np.abs(n).max() + 1e-9) * np.sin(np.pi * t / d) ** 2
def click():
    t = tt(0.05); return hp(rng.standard_normal(len(t)), 2000) * np.exp(-t / 0.006)
def sweep(f0, f1, d):
    t = tt(d); f = f0 * (f1 / f0) ** (t / d); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.sin(np.pi * t / d) ** 0.7
def boing(f=200, d=0.6):
    t = tt(d); f_ = f * (1 + 0.35 * np.sin(2 * np.pi * 9 * t) * np.exp(-t / 0.2)); ph = 2 * np.pi * np.cumsum(f_) / SR
    return np.sin(ph) * np.exp(-t / 0.18) * np.minimum(1, t / 0.005)
def ping(f=1200, d=0.7):
    t = tt(d); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * np.exp(-t / 0.18) * np.minimum(1, t / 0.003)
def buzz(f=110, d=0.28):
    t = tt(d); return lp(np.sign(np.sin(2 * np.pi * f * t)), 1800) * np.minimum(1, t / 0.01) * np.minimum(1, (d - t) / 0.03)
# music bed (same as the car series)
beat = 0.5; ch = [[57,60,64,69],[53,57,60,65],[48,52,55,60],[55,59,62,67]]
t0, bar = 0.0, 0
while t0 < E.DUR:
    c = ch[bar % 4]
    add(MU, pad([hz(m-12) for m in c[:3]], 4*beat+0.4), t0, 0.1)
    for k in range(8):
        add(MU, pluck(hz(c[[0,1,2,3,2,1,2,3][k]]+12)), t0+k*beat/2, 0.07, 0.3 if k % 2 else -0.3)
    add(MU, thump(70, 40, 0.12), t0, 0.14); add(MU, thump(70, 40, 0.12), t0+2*beat, 0.12)
    t0 += 4*beat; bar += 1
add(FX, thump(130, 60, 0.15), E.PART_S - 0.05, 0.5)                     # title slam
for ts in (E.T['B'], E.T['C'], E.T['D'], E.T['E'], E.T['F'], E.T['G'], E.T['H'], E.T['K']):
    add(FX, swell(0.5, 3000), ts - 0.4, 0.12)
# A + title: breathing in sync with the drawing (intro cycle offset -0.6 s, title cycle offset 0, period 2.4 s)
for n in range(-1, 4):
    ti, te = -0.6 + 2.4 * n, 0.6 + 2.4 * n
    if te < E.PART_S - 0.15:
        add(FX, breath(1.15, 1700), ti, 0.10); add(FX, breath(1.15, 900), te, 0.07)
for n in range(2, 4):
    ti, te = 2.4 * n, 1.2 + 2.4 * n
    if E.PART_S - 0.15 <= ti < E.T['B'] - 0.3:
        add(FX, breath(1.15, 1700), ti, 0.08)
    if E.PART_S - 0.15 <= te < E.T['B'] - 0.3:
        add(FX, breath(1.15, 900), te, 0.06)
add(FX, swell(2.6, 1800), 0.0, 0.08)                                      # counter rush
add(FX, buzz(98, 0.25), E.CANT_A, 0.05)
add(FX, pluck(hz(76), 0.5) + 0.6 * pluck(hz(81), 0.5), E.HOW_A, 0.14)
add(FX, pluck(hz(81), 0.6) + 0.6 * pluck(hz(88), 0.6), E.DAY_A, 0.16)
# B: the diaphragm
add(FX, pluck(hz(72), 0.6) + 0.6 * pluck(hz(76), 0.6) + 0.4 * pluck(hz(79), 0.6), E.DIA_B, 0.15)
add(FX, swell(0.8, 2400), E.DOME_B - 0.1, 0.1)
add(FX, pluck(hz(69), 0.4), E.MUSCLE_B, 0.1)
# C: breathing in
add(FX, thump(85, 42, 0.12), E.TIGHT_C, 0.45)
add(FX, sweep(420, 200, 0.9), E.FLAT_C, 0.05)
add(FX, pluck(hz(67), 0.4), E.DOWN_C, 0.1)
add(FX, pluck(hz(74), 0.4), E.LIFT_C, 0.12, -0.5); add(FX, pluck(hz(79), 0.4), E.LIFT_C + 0.12, 0.12, 0.5)
add(FX, pluck(hz(83), 0.4), E.OUT_C, 0.1)
add(FX, swell(0.9, 2000), E.CHEST_C - 0.1, 0.12)
add(FX, pluck(hz(76), 0.4), E.BIGGER_C, 0.1)
add(FX, sweep(700, 260, 0.6), E.DROPS_C, 0.06, -0.5)
add(FX, breath(1.3, 3000), E.AIR_C - 0.15, 0.2)                           # whoosh: air rushes in
add(FX, pluck(hz(79), 0.6) + 0.6 * pluck(hz(83), 0.6), E.AIR_C + 0.3, 0.12)
# D: breathing out
add(FX, thump(70, 40, 0.1), E.RELAX_D, 0.25); add(FX, sweep(220, 380, 0.6), E.RELAX_D, 0.04)
add(FX, boing(190, 0.6), E.SPRING_D, 0.12)
add(FX, breath(1.7, 1100), E.PUSH_D - 0.4, 0.16)
# E: the airway tree
add(FX, breath(0.9, 2400), E.WINDPIPE_E - 0.2, 0.08)
add(FX, pluck(hz(72), 0.4), E.SPLITS_E, 0.12, -0.5); add(FX, pluck(hz(72), 0.4), E.SPLITS_E + 0.1, 0.12, 0.5)
add(FX, pluck(hz(76), 0.4), E.BRONCHI_E, 0.1)
for g in range(2, 9):
    tg = E.SMALLER_E - 0.15 + (g - 2) * (E.BRANCHES_E + 0.45 - E.SMALLER_E) / 7
    add(FX, pluck(hz(72 + 2 * g), 0.3), tg, 0.08, -0.4 if g % 2 else 0.4)
add(FX, pluck(hz(79), 0.8) + 0.6 * pluck(hz(83), 0.8) + 0.4 * pluck(hz(86), 0.8), E.TREE_E, 0.15)
# F: zoom into the air sacs, 480 million, capillaries, one cell thick
add(FX, swell(0.7, 4000), E.T['F'] - 0.3, 0.12)
add(FX, swell(1.4, 1800), E.N480_F - 0.35, 0.1)
add(FX, pluck(hz(81), 0.7) + 0.6 * pluck(hz(85), 0.7) + 0.4 * pluck(hz(88), 0.7), E.MILLION_F + 0.2, 0.15)
add(FX, pluck(hz(74), 0.5), E.ALV_F, 0.12)
add(FX, swell(1.0, 1200), E.WRAPPED_F - 0.1, 0.1, -0.3)
add(FX, pluck(hz(64), 0.5), E.BLOOD_F, 0.1)
add(FX, click(), E.WALLS_F - 0.2, 0.25); add(FX, pluck(hz(88), 0.4), E.CELL_F, 0.1, 0.5)
# G: gas exchange
for j in range(6):
    add(FX, bubble(1200 + 110 * j), E.OXY_G + 0.16 * j, 0.09, -0.6 if j % 2 else 0.6)
for j in range(5):
    add(FX, bubble(650 + 70 * j), E.CARBON_G + 0.18 * j, 0.1, -0.6 if j % 2 else 0.6)
add(FX, breath(1.3, 1000), E.LEAVE_G - 0.2, 0.13)
# H: what makes you breathe?
add(FX, pluck(hz(76), 0.4), E.WHAT_H, 0.1); add(FX, pluck(hz(81), 0.5), E.WHAT_H + 0.25, 0.1)
add(FX, sweep(180, 520, 1.3), E.RISING_H - 0.1, 0.05, 0.4)
add(FX, pluck(hz(84), 0.5) + 0.5 * pluck(hz(88), 0.5), E.CARBON_H, 0.12, 0.4)
add(FX, buzz(104, 0.28), E.NOT_H, 0.06, 0.6)
add(FX, zap(0.35, 200), E.BRAINSTEM_H, 0.1, -0.4)
add(FX, ping(1250, 0.7), E.SENSES_H, 0.07, -0.4)
for n in range(0, 4):
    ts = E.KEEPS_H - 0.2 + n * E.BR_H
    if ts < E.T['K'] - 0.3:
        add(FX, zap(0.2, 260), ts - 0.45, 0.06, -0.3); add(FX, breath(0.85, 1500), ts, 0.08)
add(FX, pluck(hz(76), 0.9) + 0.5 * pluck(hz(83), 0.9), E.EVEN_H, 0.1)
add(FX, pluck(hz(79), 0.7), E.SLEEP_H, 0.08); add(FX, pluck(hz(76), 0.7), E.SLEEP_H + 0.25, 0.07)
# K: teaser brain
add(FX, swell(1.2, 2500), E.NEXT_K - 0.2, 0.1)
for j in range(14):
    add(FX, zap(0.08, 700 + 40 * j), E.NEXT_K + 0.25 * j + 0.07 * (j % 3), 0.025, -0.5 if j % 2 else 0.5)
add(FX, pluck(hz(74), 0.6) + 0.6 * pluck(hz(78), 0.6), E.BRAIN_K, 0.13)
add(FX, thump(140, 60, 0.12), E.BOSS_K - 0.05, 0.4)
add(FX, pluck(hz(69), 0.8) + 0.6 * pluck(hz(76), 0.8) + 0.4 * pluck(hz(81), 0.8), E.BOSS_K, 0.15)
add(FX, pluck(hz(76), 0.4), E.ALL_K, 0.1, -0.5); add(FX, pluck(hz(83), 0.4), E.ALL_K + 0.12, 0.1, 0.5)
add(FX, pluck(hz(81), 0.8) + 0.6*pluck(hz(88), 0.8), E.FOLLOW_S, 0.25)
voice = np.zeros(N)
for path, t0 in ((sys.argv[1], 0.0),):
    raw = subprocess.run(['ffmpeg','-v','error','-i',path,'-ac','1','-ar',str(SR),'-f','f32le','-'], capture_output=True, check=True).stdout
    v = np.frombuffer(raw, np.float32).astype(np.float64)
    v = v / (np.sqrt(np.mean(v[np.abs(v) > 0.01]**2)) + 1e-9) * 0.16
    i0 = int(t0 * SR); n = min(len(v), N - i0); voice[i0:i0+n] += v[:n]
a = math.exp(-1/(0.12*SR)); env = lfilter([1-a], [1, -a], np.abs(voice))
duck = (1 - 0.55*np.clip(env/0.05, 0, 1))[:, None]
mix = voice[:, None] + FX*(0.6+0.4*duck) + MU*duck
mix = mix[:int(math.ceil(E.DUR*SR))]
f = int(0.4*SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
mix = mix / max(1.0, np.abs(mix).max()/0.95)
wavfile.write('mix.wav', SR, (mix*32767).astype(np.int16)); print('wrote mix.wav', round(len(mix)/SR, 2))
