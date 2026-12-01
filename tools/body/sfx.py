"""Sound design for 'How Your Body Works - Part 1: The Heart'.  python3 sfx.py voice.mp3 -> mix.wav"""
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
    if i0 < 0 or i0 >= N: return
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
def lub(): return thump(62, 34, 0.11)
def dub(): return thump(84, 44, 0.075)
def beep(f=1000, d=0.12):
    t = tt(d); return np.sin(2 * np.pi * f * t) * np.minimum(1, t / 0.005) * np.minimum(1, (d - t) / 0.02)
def zap(d=0.35, f0=180):
    """electric spark: buzzy square wave with a falling pitch + crackle"""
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
# intro + title: heartbeat (lub-dub on every beat, extra strong on "beat")
tr = E.HB_T0 + 0.27 * E.HB_T
while tr < E.T['B'] - 0.3:
    if tr > 0:
        g = 1.6 if abs(tr - E.BEAT_A) < 0.1 else 1.0
        add(FX, lub(), tr + 0.03, 0.5 * g); add(FX, dub(), tr + 0.33, 0.38 * g)
    tr += E.HB_T
add(FX, swell(2.6, 1800), 0.0, 0.08)                                      # counter rush
add(FX, pluck(hz(81), 0.6) + 0.6 * pluck(hz(88), 0.6), E.DAY_A, 0.16)
add(FX, thump(150, 70, 0.1), E.ONE_A - 0.05, 0.3)
# B: muscle, fist, four chambers, atria, ventricles
add(FX, pluck(hz(69), 0.4), E.MUSCLE_B, 0.12)
add(FX, thump(180, 80, 0.06), E.FIST_B, 0.3); add(FX, pluck(hz(76), 0.4), E.FIST_B + 0.03, 0.1, 0.4)
add(FX, swell(0.7, 2500), E.FOUR_B - 0.1, 0.14)
add(FX, pluck(hz(72), 0.5) + 0.6 * pluck(hz(76), 0.5), E.CHAMB_B, 0.14)
add(FX, pluck(hz(74), 0.4), E.ATRIA_B, 0.12, -0.5); add(FX, pluck(hz(74), 0.4), E.ATRIA_B + 0.1, 0.12, 0.5)
add(FX, pluck(hz(67), 0.4), E.VENT_B, 0.12, -0.5); add(FX, pluck(hz(67), 0.4), E.VENT_B + 0.1, 0.12, 0.5)
# C: blood from the body, low oxygen, pump to the lungs
add(FX, swell(1.2, 900), E.COMING_C - 0.2, 0.12, -0.4)
add(FX, pluck(hz(55), 0.6), E.LOW_C, 0.18, -0.3)
add(FX, lub(), E.PUMPS_C + 0.05, 0.5)
add(FX, swell(0.8, 2200), E.PUMPS_C + 0.1, 0.12)
add(FX, pluck(hz(76), 0.4), E.LUNGS_C, 0.12, -0.5); add(FX, pluck(hz(79), 0.4), E.LUNGS_C + 0.08, 0.12, 0.5)
add(FX, breath(1.1), E.LUNGS_C, 0.07)
# D: gas exchange bubbles, back to the left side
for j in range(6):
    add(FX, bubble(700 + 90 * j), E.CARBON_D + 0.18 * j, 0.1, -0.6 if j % 2 else 0.6)
for j in range(5):
    add(FX, bubble(1300 + 120 * j), E.OXY_D + 0.16 * j, 0.09, -0.6 if j % 2 else 0.6)
add(FX, pluck(hz(79), 0.6) + 0.6 * pluck(hz(83), 0.6), E.FLOWS_D, 0.14, 0.4)
# E: thickest wall, push, aorta, whole body
add(FX, pluck(hz(64), 0.5), E.THICK_E, 0.14, 0.4)
add(FX, lub(), E.PUSH_E + 0.05, 0.6); add(FX, swell(0.8, 2600), E.PUSH_E + 0.1, 0.14, 0.3)
add(FX, pluck(hz(76), 0.4), E.AORTA_E, 0.12, 0.4)
add(FX, pluck(hz(81), 0.7) + 0.6 * pluck(hz(85), 0.7) + 0.4 * pluck(hz(88), 0.7), E.WHOLE_E, 0.16)
# F: valves, one-way doors, snap shut, lub dub
add(FX, pluck(hz(72), 0.4), E.VALVES_F, 0.12)
add(FX, click(), E.ONEWAY_F, 0.25); add(FX, swell(0.6, 3000), E.ONEWAY_F, 0.08)
add(FX, thump(240, 110, 0.04), E.DOORS_F + 0.35, 0.3); add(FX, pluck(hz(50), 0.4), E.DOORS_F + 0.4, 0.12)
add(FX, thump(260, 120, 0.04), E.SNAP_F, 0.4); add(FX, click(), E.SNAP_F, 0.3)
add(FX, lub(), E.LUB_F, 0.85)
add(FX, dub(), E.DUB_F, 0.75)
# G: signal, SA node, spark, atria, ventricles, monitor beeps
add(FX, pluck(hz(71), 0.5), E.SIGNAL_G, 0.12)
add(FX, zap(0.3, 220), E.SINO_G, 0.12)
add(FX, pluck(hz(83), 0.5), E.PACE_G, 0.12)
add(FX, zap(0.45, 160), E.SPARK_G - 0.05, 0.18)
add(FX, thump(90, 45, 0.1), E.TOP_G + 0.35, 0.35); add(FX, beep(880, 0.1), E.TOP_G + 0.35, 0.05)
add(FX, lub(), E.BOTTOM_G + 0.05, 0.8); add(FX, beep(1000, 0.14), E.BOTTOM_G + 0.05, 0.08)
add(FX, dub(), E.BOTTOM_G + 0.4, 0.5)
# H: five liters, one minute, all the blood
add(FX, swell(2.0, 700), E.FIVE_H - 0.2, 0.14, 0.4)                     # pouring
for j in range(4):
    add(FX, click(), E.EVERY_H + 0.25 * j, 0.12, 0.4)                   # stopwatch ticks
add(FX, pluck(hz(76), 0.5), E.FIVE_H, 0.12, 0.4)
add(FX, pluck(hz(81), 0.6), E.MINUTE_H, 0.12, 0.4)
add(FX, pluck(hz(69), 0.8) + 0.6 * pluck(hz(76), 0.8) + 0.4 * pluck(hz(81), 0.8), E.ALL_H, 0.18, -0.3)
# K: lungs teaser, breathing, counter, follow
t_b = E.T['K'] - 0.15
while t_b < E.DUR - 0.5:
    add(FX, breath(0.8), t_b, 0.06); t_b += 1.7
add(FX, swell(1.0, 2000), E.TWENTY_K - 0.1, 0.1)
add(FX, pluck(hz(79), 0.4), E.DAY_K, 0.12)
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
