"""Sound design for 'How Cars Work - Part 6: Steering'.  python3 sfx.py voice.mp3 -> mix.wav"""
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
def engine(f_start, f_end, d, rough=0.0):
    t = tt(d); f = f_start + (f_end - f_start) * (t / d) ** 1.3
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = 0.6 * np.sin(ph) + 0.3 * np.sin(2 * ph) + 0.2 * np.sign(np.sin(0.5 * ph)) * 0.5
    s += rough * lp(rng.standard_normal(len(t)), 2500)
    return s * np.minimum(1, t / 0.1) * np.minimum(1, (d - t) / 0.15)
def squeal(d=0.6, f0=1250):
    """tyre / brake squeal: wobbling tone + filtered hiss, soft attack and release"""
    t = tt(d); f = f0 * (1 + 0.025 * np.sin(2 * np.pi * 13 * t)) * (1 - 0.08 * t / d)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = 0.55 * np.sin(ph) + 0.2 * np.sin(2 * ph) + 0.35 * hp(lp(rng.standard_normal(len(t)), 5000), 900)
    return s * np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.2)
def crackle(d=0.5, n=14):
    out = np.zeros(int(d * SR))
    for _ in range(n):
        i = rng.integers(0, len(out) - 600)
        b = hp(rng.standard_normal(500), 3000) * np.exp(-np.arange(500) / 80)
        out[i:i + 500] += b * rng.uniform(0.4, 1.0)
    return out
# music bed (same as the earlier parts)
beat = 0.5; ch = [[57,60,64,69],[53,57,60,65],[48,52,55,60],[55,59,62,67]]
t0, bar = 0.0, 0
while t0 < E.DUR:
    c = ch[bar % 4]
    add(MU, pad([hz(m-12) for m in c[:3]], 4*beat+0.4), t0, 0.1)
    for k in range(8):
        add(MU, pluck(hz(c[[0,1,2,3,2,1,2,3][k]]+12)), t0+k*beat/2, 0.07, 0.3 if k % 2 else -0.3)
    add(MU, thump(70, 40, 0.12), t0, 0.14); add(MU, thump(70, 40, 0.12), t0+2*beat, 0.12)
    t0 += 4*beat; bar += 1
add(FX, thump(130, 60, 0.15), E.PART_S - 0.05, 0.5)                    # title slam
for ts in (E.T['B'], E.T['C'], E.T['D'], E.T['E'], E.T['F'], E.T['G'], E.T['H'], E.T['K']):
    add(FX, swell(0.5, 3000), ts - 0.4, 0.12)
def drip(f0=1400):
    t = tt(0.12); f = f0 * (1 + 1.2 * t / 0.12); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t / 0.03)
def click(f=2300):
    t = tt(0.03); return (0.5 * np.sin(2 * np.pi * f * t) + 0.5 * hp(rng.standard_normal(len(t)), 2500)) * np.exp(-t / 0.006)
def whine(d, f0, f1):
    t = tt(d); f = f0 + (f1 - f0) * np.minimum(1, t / 0.6); ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph)) * np.minimum(1, t / 0.1) * np.minimum(1, (d - t) / 0.2)
def boing(f0=150):
    t = tt(0.4); f = f0 * (1 + 0.6 * np.exp(-t / 0.05)) * (1 + 0.04 * np.sin(2 * np.pi * 22 * t)); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t / 0.12) * np.minimum(1, t / 0.01)
def ticks(fn, t0, t1, teeth=12, g=0.05):
    prev = None
    for x in np.arange(t0, t1, 0.004):
        n = math.floor(fn(x) * teeth / (2 * math.pi))
        if prev is not None and n != prev:
            add(FX, click(), x, g, 0.1)
        prev = n
# hook: car rolling through a turn, the two angles, WHY?
add(FX, engine(50, 58, E.PART_S + 0.3), 0.0, 0.05)
add(FX, pluck(hz(76), 0.4), 0.03, 0.1, -0.3); add(FX, pluck(hz(79), 0.4), 0.18, 0.1, 0.4)
add(FX, pluck(hz(81), 0.8) + 0.6 * pluck(hz(88), 0.8), E.TURN_A, 0.18)
# rack and pinion
add(FX, pluck(hz(72), 0.4), E.STEERING_B, 0.12)
add(FX, swell(0.5, 2000), E.SHAFT_S - 0.1, 0.1)
add(FX, thump(220, 90, 0.05), E.PINION_B, 0.3); add(FX, pluck(hz(79), 0.4), E.PINION_B, 0.12)
add(FX, pluck(hz(74), 0.4), E.TOOTHED_S, 0.1); add(FX, thump(160, 70, 0.08), E.RACK_B, 0.3)
add(FX, swell(0.6, 2500), E.TURN_C - 0.1, 0.1)
ticks(E.sa_c, E.TURN_C - 0.2, E.T['D'])
add(FX, pluck(hz(79), 0.4), E.SPINS_S, 0.12)
add(FX, pluck(hz(76), 0.4), E.SLIDES_S, 0.12, 0.3); add(FX, swell(0.5, 1500), E.SLIDES_S - 0.1, 0.08)
add(FX, thump(120, 60, 0.1), E.TIE_S, 0.3)
add(FX, pluck(hz(72), 0.3), E.PUSH_S, 0.1, -0.5); add(FX, pluck(hz(74), 0.3), E.PULL_S, 0.1, 0.5)
add(FX, pluck(hz(81), 0.6) + 0.6 * pluck(hz(88), 0.6), E.PIVOT_S, 0.18)
# geared slow: half a turn and back, then 15 deg -> 1 deg
add(FX, swell(1.8, 1800), E.SLOW_S - 0.25, 0.08)
add(FX, pluck(hz(79), 0.5), E.FIFTEEN_S, 0.14, -0.4)
add(FX, pluck(hz(67), 0.5), E.ONE_D, 0.14, 0.4); add(FX, thump(150, 70, 0.08), E.ONE_D, 0.25)
add(FX, pluck(hz(84), 0.6) + 0.6 * pluck(hz(91), 0.6), E.EASY_S - 0.1, 0.14)
# power steering: heavy when parking, sensor signal, motor whine, help
add(FX, pluck(hz(72), 0.4), E.PARKING_S, 0.12)
add(FX, thump(90, 40, 0.16), E.FORCE_S + 0.2, 0.4)
add(FX, whine(E.HELPS_S - E.ELECTRIC_S, 300, 380), E.ELECTRIC_S, 0.02, 0.3)
add(FX, pluck(hz(79), 0.4), E.ELECTRIC_S, 0.12, 0.3)
add(FX, pluck(hz(76), 0.4), E.SENSOR_S, 0.12, -0.4)
for j in range(int((E.T['F'] - E.TWIST_S) * 1.6)):
    add(FX, drip(1800), E.TWIST_S + j / 1.6 + 0.55, 0.05, 0.2)
add(FX, whine(E.T['F'] - E.HELPS_S + 0.3, 380, 900), E.HELPS_S - 0.25, 0.035, 0.3)
add(FX, pluck(hz(81), 0.6) + 0.6 * pluck(hz(88), 0.6), E.HELPS_S, 0.16); add(FX, thump(130, 60, 0.1), E.HELPS_S, 0.3)
# shared centre, inner 35 / outer 27, scrub
add(FX, swell(0.8, 2500), E.TRICK_S - 0.3, 0.12); add(FX, pluck(hz(83), 0.5), E.TRICK_S, 0.12)
add(FX, squeal(0.7, 1100), E.TURN_F, 0.02)
add(FX, swell(0.9, 2000), E.CIRCLE_S - 0.25, 0.1)
add(FX, pluck(hz(76), 0.5) + 0.6 * pluck(hz(83), 0.5), E.CENTER_S, 0.16); add(FX, thump(130, 60, 0.08), E.CENTER_S, 0.25)
add(FX, pluck(hz(72), 0.4), E.INNER_F, 0.1, -0.4); add(FX, pluck(hz(69), 0.4), E.SMALLER_S, 0.1, -0.4)
add(FX, pluck(hz(79), 0.4), E.MORE_S, 0.12, -0.4)
add(FX, pluck(hz(81), 0.5), E.T35_S, 0.14, -0.4); add(FX, pluck(hz(76), 0.5), E.T27_S, 0.14, 0.4)
add(FX, pluck(hz(50), 0.6), E.SAME_G, 0.2)
add(FX, squeal(1.0, 1400), E.SCRUB_S - 0.1, 0.07, 0.4); add(FX, crackle(0.8, 18), E.SCRUB_S, 0.06, 0.4)
# angled arms, solved automatically, Ackermann, horse carriages, 1818
add(FX, pluck(hz(74), 0.4), E.ANGLED_S, 0.1); add(FX, thump(160, 70, 0.08), E.ARMS_S, 0.25)
add(FX, swell(0.9, 2500), E.AUTO_S - 0.1, 0.1)
add(FX, pluck(hz(79), 0.6) + 0.7 * pluck(hz(83), 0.6) + 0.6 * pluck(hz(86), 0.6), E.AUTO_S + 0.85, 0.16)
add(FX, pluck(hz(81), 0.8) + 0.6 * pluck(hz(88), 0.8), E.ACKER_S, 0.18)
for j, dt in enumerate((0.0, 0.17, 0.42, 0.59)):
    add(FX, thump(420 + 60 * (j % 2), 260, 0.025), E.HORSE_S + dt, 0.09, -0.5)
add(FX, thump(90, 40, 0.16), E.E1818_S, 0.4); add(FX, pluck(hz(76), 0.6), E.E1818_S, 0.1)
# teaser: suspension, bump, the body keeps bouncing
add(FX, swell(0.6, 2500), E.SUSP_S - 0.1, 0.1); add(FX, pluck(hz(72), 0.4), E.SUSP_S, 0.1)
add(FX, engine(55, 62, E.DUR - E.T['K']), E.T['K'] - 0.1, 0.04)
add(FX, pluck(hz(50), 0.5), E.SHOCK_S, 0.15)
add(FX, thump(100, 45, 0.15), E.T_HIT, 0.45)
n = 0
while E.T_HIT + n / E.F_B < E.DUR - 0.5:
    add(FX, boing(), E.T_HIT + n / E.F_B + 0.1, 0.07); n += 1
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
