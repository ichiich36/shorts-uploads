"""Sound design for 'How Your Body Works - Part 3: The Brain'.  python3 sfx.py voice.mp3 -> mix.wav"""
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
# A: the brain crackles from frame 0, 2 % vs 20 %, energy flows in
for j in range(int((E.PART_S - 0.2) / 0.21)):
    add(FX, zap(0.07, 620 + 70 * (j % 5)), 0.03 + 0.21 * j + 0.04 * (j % 3), 0.022 + 0.012 * (j * 0.21 > E.WHAT_A), -0.5 if j % 2 else 0.5)
add(FX, pluck(hz(76), 0.5), E.BRAIN_A, 0.1)
add(FX, pluck(hz(72), 0.5) + 0.5 * pluck(hz(76), 0.5), E.P2_A, 0.14, -0.5)
add(FX, swell(1.8, 2200), E.BURNS_A - 0.2, 0.09, 0.4)
add(FX, pluck(hz(79), 0.6) + 0.6 * pluck(hz(84), 0.6), E.P20_A, 0.16, 0.5)
add(FX, sweep(220, 900, 1.3), E.WHAT_A - 0.1, 0.05)
add(FX, pluck(hz(81), 0.6) + 0.6 * pluck(hz(88), 0.6), E.POWER_A, 0.14)
# B: 86 billion neurons, they never stop talking
add(FX, swell(1.3, 1800), E.N86_B - 0.35, 0.1)
add(FX, pluck(hz(81), 0.7) + 0.6 * pluck(hz(85), 0.7) + 0.4 * pluck(hz(88), 0.7), E.BILLION_B + 0.3, 0.15)
add(FX, pluck(hz(74), 0.5) + 0.5 * pluck(hz(79), 0.5), E.NEURONS_B, 0.12)
for j in range(16):
    add(FX, zap(0.07, 700 + 45 * (j % 7)), E.NEVER_B + 0.11 * j + 0.04 * (j % 3), 0.03, -0.6 if j % 2 else 0.6)
# C: dendrites pick up signals, the axon sends them on
add(FX, pluck(hz(72), 0.5), E.BRANCH_C, 0.12, -0.5)
for j in range(6):
    add(FX, bubble(950 + 110 * j), E.PICK_C + 0.16 * j, 0.06, -0.6)
add(FX, sweep(300, 640, 0.6), E.WIRE_C - 0.2, 0.05)
add(FX, pluck(hz(79), 0.5), E.AXON_C, 0.12, 0.3)
for n in range(3):
    ts = E.SENDS_C - 0.2 + 0.8 * n
    if ts < E.ELEC_D - 0.3:
        add(FX, zap(0.22, 320), ts, 0.05, 0.4)
# D: the electrical pulse races down the axon
add(FX, zap(0.6, 150), E.ELEC_D - 0.2, 0.08)
n = 0
while E.PULSE_D - 0.1 + 0.95 * n < E.SYN_S:
    ts = E.PULSE_D - 0.1 + 0.95 * n
    add(FX, sweep(480, 1500, 0.55), ts, 0.04, -0.4 + 0.8 * min(1.0, n / 4)); add(FX, zap(0.1, 520), ts, 0.04)
    n += 1
add(FX, pluck(hz(81), 0.6) + 0.6 * pluck(hz(86), 0.6), E.N270_D + 0.25, 0.15)
# E: the synapse
add(FX, swell(0.8, 4000), E.T['E'] - 0.1, 0.12)
add(FX, pluck(hz(76), 0.4), E.GAP_E, 0.1); add(FX, pluck(hz(79), 0.5), E.SYN_E, 0.12)
add(FX, thump(90, 45, 0.1), E.CANT_E, 0.4); add(FX, buzz(98, 0.25), E.CANT_E + 0.05, 0.06)
for j in range(6):
    add(FX, bubble(700 + 90 * j), E.CHEM_E + 0.25 + 0.13 * j, 0.09, -0.3 + 0.12 * j)
for j in range(5):
    add(FX, bubble(1300 + 120 * j), E.ACROSS_E - 0.3 + 0.07 * j, 0.06, 0.4)
add(FX, zap(0.3, 260), E.ACROSS_E - 0.1, 0.08, 0.5)
add(FX, pluck(hz(79), 0.7) + 0.6 * pluck(hz(83), 0.7), E.ACROSS_E, 0.13, 0.5)
# F: one neuron -> thousands, 100 trillion connections, most energy -> signaling
for j, r in enumerate(range(0, len(E.HUB_ORDER), 5)):
    t0 = E.LINKS_F - 0.1 + (E.OTHERS_F + 0.2 - E.LINKS_F) * (r / len(E.HUB_ORDER)) ** 0.8
    add(FX, pluck(hz(67 + 2 * (j % 8)), 0.3), t0, 0.06, -0.6 if j % 2 else 0.6)
add(FX, swell(1.5, 1800), E.OVER_F - 0.25, 0.1)
add(FX, pluck(hz(81), 0.8) + 0.6 * pluck(hz(85), 0.8) + 0.4 * pluck(hz(88), 0.8), E.CONN_F + 0.3, 0.15)
for j in range(22):
    add(FX, zap(0.06, 640 + 50 * (j % 6)), E.SIGNALING_F - 0.1 + 0.11 * j, 0.025, -0.6 if j % 2 else 0.6)
add(FX, sweep(200, 700, 0.8), E.MOST_F - 0.15, 0.05)
add(FX, pluck(hz(76), 0.6) + 0.5 * pluck(hz(83), 0.6), E.MOST_F + 0.5, 0.12)
# G: different areas, different jobs
for j in range(6):
    add(FX, pluck(hz(72 + 2 * j), 0.35), E.AREAS_G - 0.05 + 0.14 * j, 0.08, -0.5 + 0.2 * j)
add(FX, pluck(hz(76), 0.5), E.FRONT_G, 0.12, -0.5)
for j in range(3):
    add(FX, click(), E.PLANS_G + 0.25 * j, 0.18, -0.5)
add(FX, pluck(hz(79), 0.5), E.BACK_G, 0.12, 0.5); add(FX, sweep(400, 1100, 0.7), E.BACK_G + 0.05, 0.04, 0.2)
add(FX, pluck(hz(83), 0.5), E.CEREB_G, 0.12, 0.5); add(FX, boing(200, 0.6), E.BAL_G, 0.09, 0.5)
add(FX, pluck(hz(86), 0.5), E.STEM_G, 0.12)
add(FX, breath(0.8, 1500), E.BREATH_G, 0.1, -0.4); add(FX, breath(0.8, 900), E.BREATH_G + 0.8, 0.07, -0.4)
k = 0
while E.HEART_G + 0.208 + 0.833 * k < E.T['H'] - 0.2:
    tb = E.HEART_G + 0.208 + 0.833 * k
    add(FX, thump(80, 42, 0.09), tb - 0.06, 0.3, -0.2); add(FX, thump(95, 50, 0.07), tb + 0.2, 0.2, -0.2)
    k += 1
# H: the wiring crosses over, left brain -> right arm
add(FX, swell(0.8, 2400), E.WIRING_H - 0.2, 0.1)
add(FX, pluck(hz(74), 0.5) + 0.6 * pluck(hz(81), 0.5), E.CROSS_H + 0.25, 0.13)
add(FX, pluck(hz(76), 0.5), E.LEFT_H, 0.12, -0.5)
for n in range(4):
    ts = E.MOVES_H - 0.35 + 0.8 * n
    if ts < E.T['K'] - 0.3:
        add(FX, zap(0.22, 380), ts, 0.06, -0.3); add(FX, sweep(500, 1300, 0.45), ts + 0.1, 0.03, 0.3)
add(FX, swell(0.6, 3000), E.RIGHT_H - 0.1, 0.12, 0.6); add(FX, pluck(hz(83), 0.6), E.RIGHT_H + 0.3, 0.12, 0.6)
# K: teaser muscles (a thought becomes a move) + follow
add(FX, swell(1.2, 2500), E.NEXT_K - 0.2, 0.1)
add(FX, pluck(hz(74), 0.6) + 0.6 * pluck(hz(78), 0.6), E.MUSCLES_K, 0.13)
add(FX, zap(0.3, 300), E.THOUGHT_K - 0.15, 0.07, -0.5); add(FX, sweep(400, 1200, 0.9), E.THOUGHT_K - 0.1, 0.04, -0.3)
add(FX, thump(110, 50, 0.12), E.MOVE_K - 0.05, 0.45); add(FX, pluck(hz(69), 0.8) + 0.6 * pluck(hz(76), 0.8), E.MOVE_K, 0.14)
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
