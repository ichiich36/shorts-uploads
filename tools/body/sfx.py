"""Sound design for 'How Your Body Works - Part 4: The Muscles'.  python3 sfx.py voice.mp3 -> mix.wav"""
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
# A: the arm curls from frame 0, the counter runs to 600+, push x / pull ok, the door swings open
for k in range(3):
    add(FX, thump(78, 42, 0.1), 0.05 + 1.25 * k, 0.28, -0.4); add(FX, swell(0.45, 900), 0.02 + 1.25 * k, 0.07, -0.4)
for j in range(int((E.N600_A + 0.1) / 0.07)):
    add(FX, click(), 0.03 + 0.07 * j, 0.05 + 0.002 * j, 0.2)
add(FX, pluck(hz(81), 0.6) + 0.6 * pluck(hz(88), 0.6), E.N600_A + 0.15, 0.15)
add(FX, thump(90, 45, 0.1), E.PUSH_A - 0.03, 0.35); add(FX, buzz(98, 0.3), E.PUSH_A, 0.07)
add(FX, thump(80, 40, 0.12), E.PULL_A - 0.15, 0.35); add(FX, swell(0.5, 1200), E.PULL_A - 0.2, 0.07)
add(FX, pluck(hz(79), 0.6) + 0.6 * pluck(hz(84), 0.6), E.PULL_A, 0.14)
add(FX, sweep(220, 900, 1.2), E.SO_A - 0.1, 0.05)
add(FX, swell(0.6, 1500), E.PUSH2_A - 0.45, 0.06)
add(FX, thump(70, 40, 0.15), E.OPEN_A - 0.08, 0.35); add(FX, sweep(190, 110, 0.8), E.OPEN_A - 0.05, 0.05)
add(FX, pluck(hz(76), 0.5) + 0.5 * pluck(hz(80), 0.5), E.OPEN_A + 0.15, 0.1)
# B: muscle -> bundle of long fibers -> threads side by side
add(FX, pluck(hz(74), 0.5), E.MUSCLE_B, 0.12)
add(FX, swell(0.6, 2500), E.BUNDLE_B - 0.3, 0.09)
for j in range(7):
    add(FX, pluck(hz(76 + 2 * (j % 4)), 0.25), E.BUNDLE_B - 0.05 + 0.05 * j, 0.05, -0.6 + 0.2 * j)
add(FX, sweep(300, 700, 0.5), E.LONG_B - 0.1, 0.05)
add(FX, pluck(hz(79), 0.5), E.FIBERS_B, 0.12)
add(FX, swell(0.6, 2500), E.INSIDE_B - 0.3, 0.09)
for j in range(6):
    add(FX, bubble(1100 + 120 * j), E.TINY_B + 0.08 * j, 0.05, -0.4 + 0.16 * j)
add(FX, click(), E.SIDE_B, 0.15, -0.4); add(FX, click(), E.SIDE2_B, 0.15, 0.4)
add(FX, pluck(hz(83), 0.5), E.SIDE2_B, 0.1)
# C: brain -> nerve -> thick threads grab thin ones and pull, again and again
add(FX, pluck(hz(76), 0.5), E.BRAIN_C, 0.1, -0.5)
add(FX, zap(0.3, 300), E.SIGNAL_C - 0.1, 0.07, -0.5); add(FX, sweep(400, 1300, 1.0), E.SIGNAL_C - 0.05, 0.04, -0.3)
add(FX, thump(100, 50, 0.08), E.NERVE_C + 0.3, 0.35); add(FX, zap(0.2, 500), E.NERVE_C + 0.3, 0.06)
add(FX, pluck(hz(74), 0.4), E.THICK_C, 0.1)
for j in range(4):
    add(FX, click(), E.GRAB_C + 0.03 * j, 0.12, -0.5 + 0.33 * j)
add(FX, pluck(hz(79), 0.4), E.THIN_C, 0.1)
for j, ts in enumerate(E.STROKES):
    add(FX, thump(95 + 4 * j, 48, 0.08), ts, 0.32); add(FX, click(), ts + 0.02, 0.12)
add(FX, swell(1.0, 1500), E.TEAM_C - 0.2, 0.08)
# D: the shorter fiber pulls on the bone
add(FX, sweep(900, 400, 0.6), E.SHORTER_D - 0.05, 0.05)
add(FX, thump(85, 45, 0.1), E.PULLS_D, 0.35)
add(FX, click(), E.BONE_W, 0.2); add(FX, thump(160, 90, 0.05), E.BONE_W, 0.3)
add(FX, pluck(hz(79), 0.5), E.BONE_W + 0.05, 0.1)
# E: muscles work in pairs
add(FX, pluck(hz(74), 0.4), E.PAIRS_E, 0.1, -0.3); add(FX, pluck(hz(78), 0.4), E.PAIRS_E + 0.3, 0.1, 0.3)
add(FX, pluck(hz(76), 0.4), E.BICEPS_E, 0.1)
add(FX, thump(85, 45, 0.1), E.PULLS_E, 0.35); add(FX, swell(0.7, 1200), E.PULLS_E - 0.1, 0.07)
add(FX, ping(1200, 0.6), E.ELBOW_E, 0.05)
add(FX, sweep(300, 800, 0.6), E.STRAIGHT_E, 0.04)
add(FX, pluck(hz(81), 0.4), E.TRICEPS_E, 0.1)
add(FX, thump(85, 45, 0.1), E.PULLS2_E, 0.35); add(FX, swell(0.7, 1200), E.PULLS2_E - 0.1, 0.07)
add(FX, pluck(hz(83), 0.5), E.WAY_E, 0.1)
# F: the push is a pull on the other side of the joint
add(FX, thump(80, 42, 0.12), E.PUSH_F - 0.05, 0.4); add(FX, sweep(190, 110, 0.8), E.PUSH_F + 0.05, 0.05)
add(FX, pluck(hz(79), 0.6) + 0.6 * pluck(hz(84), 0.6), E.PUSH_F + 0.1, 0.13)
add(FX, pluck(hz(76), 0.4), E.PULL_F, 0.1)
add(FX, ping(1400, 0.7), E.OTHER_F, 0.05); add(FX, pluck(hz(81), 0.6) + 0.6 * pluck(hz(88), 0.6), E.JOINT_F, 0.13)
# G: a few fibers for a pencil, thousands for a heavy bag
for j in range(8):
    add(FX, pluck(hz(72 + 2 * j), 0.3), E.TEAMWORK_G - 0.15 + 0.11 * j, 0.06, -0.7 + 0.2 * j)
add(FX, pluck(hz(88), 0.3), E.PENCIL_G, 0.1, -0.5)
for j in range(4):
    add(FX, zap(0.06, 700 + 60 * j), E.FEW_G + 0.15 * j, 0.03, -0.5)
add(FX, thump(60, 35, 0.15), E.BAG_G, 0.35, 0.5)
for j in range(26):
    add(FX, zap(0.06, 600 + 40 * (j % 8)), E.THOUS_G + (E.JOIN_G + 0.4 - E.THOUS_G) * j / 26, 0.02 + 0.03 * j / 26, -0.6 if j % 2 else 0.6)
add(FX, swell(1.6, 1800), E.THOUS_G - 0.1, 0.1)
add(FX, pluck(hz(81), 0.8) + 0.6 * pluck(hz(85), 0.8) + 0.4 * pluck(hz(88), 0.8), E.JOIN_G + 0.2, 0.15)
# H: every pull makes heat; cold -> shivering
add(FX, thump(85, 45, 0.1), E.PULL_H, 0.3)
add(FX, swell(1.2, 700), E.HEAT_H - 0.2, 0.12)
add(FX, breath(1.2, 4000), E.COLD_H - 0.2, 0.08); add(FX, ping(2200, 0.8), E.COLD_H, 0.05)
for j in range(10):
    add(FX, buzz(70 + 10 * (j % 2), 0.07), E.SHIVER_H + 0.075 * j, 0.06, -0.3 if j % 2 else 0.3)
add(FX, swell(1.0, 900), E.WARM_H - 0.2, 0.1); add(FX, pluck(hz(76), 0.6) + 0.6 * pluck(hz(83), 0.6), E.WARM_H + 0.2, 0.12)
# I: no orders needed - the heart beats on its own, the gut keeps food moving
add(FX, pluck(hz(74), 0.4), E.NEVER_I, 0.1)
add(FX, buzz(98, 0.25), E.WAIT_I, 0.06); add(FX, thump(90, 45, 0.08), E.WAIT_I, 0.25)
k = 0
while E.BEATS_I - 0.05 + 0.833 * k < E.T['K'] - 0.2:
    tb = E.BEATS_I - 0.05 + 0.833 * k
    add(FX, thump(80, 42, 0.09), tb, 0.3, -0.4); add(FX, thump(95, 50, 0.07), tb + 0.2, 0.2, -0.4)
    k += 1
for j in range(8):
    add(FX, bubble(500 + 80 * (j % 4)), E.GUT_I - 0.1 + 0.13 * j, 0.07, 0.5)
add(FX, pluck(hz(79), 0.5), E.MOVING_I, 0.1, 0.4)
# K: teaser bones (knock knock), alive, follow
add(FX, swell(1.2, 2500), E.NEXT_K - 0.2, 0.1)
for dt in (0.0, 0.18):
    add(FX, click(), E.BONES_K + dt, 0.25); add(FX, thump(170, 100, 0.04), E.BONES_K + dt, 0.3)
add(FX, pluck(hz(74), 0.6) + 0.6 * pluck(hz(78), 0.6), E.BONES_K + 0.05, 0.12)
add(FX, pluck(hz(76), 0.5), E.SKEL_K, 0.1)
for j in range(5):
    add(FX, ping(1800 + 250 * j, 0.5), E.ALIVE_K + 0.08 * j, 0.03, -0.4 + 0.2 * j)
add(FX, pluck(hz(81), 0.8) + 0.6 * pluck(hz(88), 0.8), E.FOLLOW_S, 0.25)
add(FX, pluck(hz(76), 0.4), E.FOLLOW_S - 0.45, 0.1, -0.5); add(FX, pluck(hz(83), 0.4), E.FOLLOW_S - 0.33, 0.1, 0.5)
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
