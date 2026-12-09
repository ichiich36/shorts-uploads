"""Sound design for 'How Your Body Works - Part 5: The Bones'.  python3 sfx.py voice.mp3 -> mix.wav"""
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
for ts in (E.T['B'], E.T['C'], E.T['D'], E.T['E'], E.T['F'], E.T['G'], E.T['H'], E.T['I'], E.T['K']):
    add(FX, swell(0.5, 3000), ts - 0.4, 0.12)
def chime(t0, g=0.14, m=81):
    add(FX, pluck(hz(m), 0.6) + 0.6 * pluck(hz(m + 7), 0.6), t0, g)
def knock(t0, g=0.3):
    add(FX, thump(180, 110, 0.04), t0, g); add(FX, click(), t0, 0.12)
# A: skeleton, years counter, dead stone -> alive (heartbeat), new
for j in range(int((E.YEARS_A + 0.5) / 0.3)):
    add(FX, ping(1700, 0.15), j * 0.3, 0.02, 0.3)
knock(E.DEAD_A); knock(E.STONE_A, 0.35)
add(FX, thump(70, 40, 0.15), E.ALIVE_A, 0.45); add(FX, thump(70, 40, 0.12), E.ALIVE_A + 0.28, 0.35)
chime(E.ALIVE_A + 0.1, 0.15, 84)
add(FX, thump(120, 60, 0.1), E.N10_A, 0.25); add(FX, sweep(500, 1400, 0.5), E.NEW_A - 0.1, 0.04); chime(E.NEW_A, 0.12, 86)
# B: 300 -> 206, grow, fuse
add(FX, pluck(hz(76), 0.4), E.BORN_B, 0.11)
add(FX, thump(120, 55, 0.1), E.N300_B, 0.28)
add(FX, sweep(200, 500, 1.4), E.GROW_B, 0.04)
for j in range(10):
    knock(E.FUSE_B + j * (E.N206_B - E.FUSE_B) / 10, 0.12)
add(FX, thump(130, 60, 0.12), E.N206_B, 0.32); chime(E.N206_B, 0.14, 84)
# C: cut open, shell, honeycomb
add(FX, sweep(1200, 300, 0.4), E.SOLID_C - 0.05, 0.05); add(FX, buzz(98, 0.25), E.SOLID_C + 0.1, 0.05)
knock(E.HARD_C, 0.3); add(FX, pluck(hz(74), 0.4), E.SHELL_C, 0.11)
add(FX, swell(0.6, 2500), E.HONEY_C - 0.3, 0.09); chime(E.HONEY_C, 0.12, 79)
add(FX, thump(110, 55, 0.08), E.STRONG_C, 0.25); add(FX, ping(1500, 0.5), E.LIGHT_C, 0.05)
# D: collagen + calcium, bend, press
add(FX, pluck(hz(74), 0.5), E.COLL_D, 0.12)
for j in range(12):
    add(FX, ping(1800 + 60 * j, 0.15), E.CALC_D - 0.1 + 0.05 * j, 0.025, -0.4 + j / 15)
chime(E.CRYS_D, 0.12, 83)
add(FX, boing(180, 0.8), E.BEND_D, 0.12)
add(FX, thump(70, 35, 0.15), E.CRUSH_D - 0.1, 0.4); chime(E.CRUSH_D + 0.2, 0.13, 84)
# E: living cells dissolve, build, every day
add(FX, pluck(hz(76), 0.4), E.LIVING_E, 0.11)
for i in range(3):
    add(FX, bubble(500 + 80 * i), E.DISS_E + 0.5 * i, 0.12, -0.4 + 0.4 * i)
    add(FX, sweep(300, 120, 0.6), E.DISS_E + 0.5 * i, 0.03)
    for q in range(4):
        add(FX, click(), E.BUILD_E + 0.5 * i + 0.15 * q, 0.08, -0.4 + 0.4 * i)
chime(E.FRESH_E, 0.12, 79); add(FX, thump(120, 55, 0.08), E.DAY_E, 0.25); chime(E.DAY_E, 0.13, 84)
# F: marrow factory, millions per second
add(FX, sweep(1000, 300, 0.5), E.DEEP_F, 0.04)
add(FX, pluck(hz(72), 0.5), E.MARROW_F, 0.12)
add(FX, thump(110, 55, 0.08), E.FACT_F, 0.25)
for j in range(int((E.T['G'] - E.FACT_F) / 0.12)):
    add(FX, bubble(700 + 200 * (j % 5)), E.FACT_F + 0.12 * j, 0.05, -0.3 + 0.15 * (j % 5))
add(FX, swell(1.0, 2500), E.MILL_F - 0.2, 0.08)
add(FX, thump(130, 60, 0.12), E.SEC_F, 0.32); chime(E.SEC_F, 0.15, 86)
# G: crack, clot, bridge, new bone
add(FX, thump(160, 70, 0.06), E.BREAK_G - 0.05, 0.45); add(FX, hp(rng.standard_normal(int(0.12 * SR)), 2000) * np.exp(-tt(0.12) / 0.03), E.BREAK_G - 0.05, 0.3)
add(FX, pluck(hz(69), 0.5), E.REPAIR_G, 0.1)
add(FX, bubble(400), E.CLOT_G, 0.15); add(FX, pluck(hz(72), 0.4), E.CLOT_G, 0.1)
add(FX, swell(0.6, 1500), E.CART_G - 0.2, 0.08); add(FX, pluck(hz(76), 0.4), E.CART_G, 0.1)
knock(E.HARD_G, 0.3); chime(E.HARD_G + 0.05, 0.14, 84)
# H: calcium bank, blood needs it, release
add(FX, pluck(hz(74), 0.4), E.STORE_H, 0.11)
for j in range(6):
    add(FX, ping(2000 + 100 * j, 0.15), E.CALC_H + 0.06 * j, 0.025)
add(FX, thump(90, 45, 0.1), E.NEEDS_H, 0.25)
for j in range(5):
    add(FX, bubble(900 + 120 * j), E.REL_H + 0.15 * j, 0.08, 0.3)
chime(E.REL_H + 0.8, 0.12, 79)
# I: smallest vs biggest
add(FX, ping(2400, 0.4), E.STIR_I, 0.05); add(FX, pluck(hz(88), 0.4), E.STIR_I, 0.08)
add(FX, pluck(hz(84), 0.3), E.RICE_I, 0.08)
add(FX, thump(100, 50, 0.1), E.THIGH_I, 0.3); add(FX, pluck(hz(64), 0.6), E.THIGH_I, 0.11)
chime(E.QUART_I, 0.14, 81)
# K: teaser stomach (bubbles), follow
add(FX, swell(0.6, 2500), E.NEXT_K - 0.2, 0.1); add(FX, pluck(hz(72), 0.4), E.NEXT_K, 0.1)
for j in range(10):
    add(FX, bubble(500 + 70 * j), E.STOM_K + 0.2 * j, 0.06)
add(FX, pluck(hz(76), 0.4), E.FOLLOW_S - 0.45, 0.1, -0.4); add(FX, pluck(hz(79), 0.4), E.FOLLOW_S - 0.3, 0.1, 0.4)
add(FX, pluck(hz(81), 0.8) + 0.6 * pluck(hz(88), 0.8), E.FOLLOW_S, 0.25)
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
