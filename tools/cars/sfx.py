"""Sound design for 'How Cars Work - Part 17: Engine Oil'.  python3 sfx.py voice.mp3 -> mix.wav"""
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
def hiss(d, fc_lo=700, fc_hi=4000):
    t = tt(d); return hp(lp(rng.standard_normal(len(t)), fc_hi), fc_lo)
def env_add(buf, sig_fn, t0, t1, env_fn, g, pan=0.0):
    """continuous sound whose loudness follows env_fn(t) (0..1)"""
    sig = sig_fn(t1 - t0); n = len(sig)
    e = np.array([env_fn(t0 + i / SR) for i in range(0, n, 480)])
    e = np.interp(np.arange(n), np.arange(0, n, 480), e)
    add(buf, sig * e, t0, g, pan)
def follow_tone(t0, t1, ffun, g, pan=0.0):
    """tone whose pitch follows ffun(t) (turbo whistle, motor whir)"""
    n = int((t1 - t0) * SR); i = np.arange(n)
    f = np.interp(i, np.arange(0, n, 480), [ffun(t0 + j / SR) for j in range(0, n, 480)])
    ph = 2 * np.pi * np.cumsum(f) / SR
    add(FX, (np.sin(ph) + 0.3 * np.sin(2 * ph)) * np.minimum(1, i / (0.2 * SR)) * np.minimum(1, (n - i) / (0.3 * SR)), t0, g, pan)
def beep(f=1500, d=0.12):
    t = tt(d); return np.sin(2 * np.pi * f * t) * np.minimum(1, t / 0.005) * np.minimum(1, (d - t) / 0.02)
def buzz(d, f=100):
    t = tt(d); return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(4 * np.pi * f * t) + 0.25 * np.sign(np.sin(2 * np.pi * f * t))) * np.minimum(1, t / 0.03)
def chime(t0, g=0.15, m=84):
    add(FX, pluck(hz(m), 0.8) + 0.6 * pluck(hz(m + 7), 0.8), t0, g)
# real recordings from tools/audio replace the synth helpers (Ali 08.12.)
sys.path.insert(0, __import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), '..', 'audio'))
import sfxlib as A
globals().update(A.compat(SR))
# NO music bed (15.12.): Pixabay track music/documentary/01 got a Content ID claim
# ("Ancient Monuments - LowMile", We Are Era Music AB) that blocked Part 14 worldwide on YouTube.
# Autos = voice + real SFX + engine sound only. Do not add a library music track back.
MU[:] = 0
add(FX, thump(130, 60, 0.15), E.PART_S - 0.05, 0.5)
for ts in (E.T['B'], E.T['C'], E.T['D'], E.T['E'], E.T['F'], E.T['G'], E.T['H'], E.T['I'], E.T['K']):
    add(FX, swell(0.5, 3000), ts - 0.4, 0.12)
# engine note follows the crank speed of the animation (firing pulses + harmonics)
def engine_bed(t0, t1, g, base=38.0):
    n = int((t1 - t0) * SR); i = np.arange(n)
    f = np.interp(i, np.arange(0, n, 480), [base + 24 * E.omega(t0 + j / SR) for j in range(0, n, 480)])
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = 0.6 * np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph) + 0.15 * np.sign(np.sin(0.5 * ph))
    s += 0.15 * lp(rng.standard_normal(n), 900)
    env = np.interp(i, np.arange(0, n, 480), [min(1.0, E.omega(t0 + j / SR) / 0.8) for j in range(0, n, 480)])
    add(FX, s * env * np.minimum(1, i / (0.1 * SR)) * np.minimum(1, (n - i) / (0.3 * SR)), t0, g)
engine_bed(0.0, E.T['H'] - 0.1, 0.07)
# hook: rod knock once per crank turn + grinding
for x in np.arange(0.05, E.T['B'] - 0.1, 0.002):
    if math.floor(E.crank(x) / (2 * math.pi)) != math.floor(E.crank(x - 0.002) / (2 * math.pi)):
        add(FX, thump(160, 70, 0.05), x, 0.35)
add(FX, hiss(E.T['B'] - 0.2, 2500, 7000), 0.0, 0.03)
add(FX, beep(900, 0.1), 0.05, 0.08); add(FX, beep(900, 0.1), 0.38, 0.08)
add(FX, thump(130, 55, 0.2), E.OIL_A, 0.4); add(FX, whoosh(0.6), E.OIL_A - 0.3, 0.2)
# 6000 rpm / 200 stops / 60 mph
add(FX, whine(1.0, 300, 900), E.RPM_B - 0.4, 0.05); add(FX, ping(1300), E.STOPS_B, 0.1)
add(FX, chime(), E.N200_B, 0.12); add(FX, ping(1500), E.MPH_B, 0.12)
# no oil: grinding, squeal, seize
add(FX, hiss(E.SEIZE_C - E.RUB_C + 0.2, 1500, 6000), E.RUB_C, 0.08)
add(FX, squeal(max(0.6, E.SEIZE_C - E.RED_C), 900), E.RED_C, 0.07)
add(FX, thump(90, 35, 0.3), E.SEIZE_C, 0.6); add(FX, crackle(0.5), E.SEIZE_C, 0.25)
# oil circuit
add(FX, engine(40, 70, 0.9), E.T['D'] - 0.1, 0.1); add(FX, click(), E.PUMP_D, 0.25)
follow_tone(E.PUSH_D, E.T['E'] - 0.2, lambda x: 220 + 160 * min(1, max(0, (x - E.PUSH_D) / 2)), 0.025)
add(FX, chime(), E.PSI_D, 0.12); add(FX, pluck(800), E.FILTER_D, 0.1); add(FX, pluck(950), E.DRILL_D, 0.1)
# bearing film
add(FX, whoosh(0.7), E.T['E'] - 0.4, 0.18); add(FX, ping(1100), E.FLOAT_E, 0.12); add(FX, chime(), E.TEN_E, 0.14)
# cooling
add(FX, hiss(1.2, 2000, 7000), E.JETS_F, 0.06); add(FX, thump(110, 50, 0.12), E.DEG_F, 0.3)
# cleaning
add(FX, pluck(700), E.SOOT_G, 0.1); add(FX, whoosh(0.7), E.FILTER_G - 0.4, 0.18); add(FX, thump(100, 50, 0.12), E.BLACK_G, 0.3)
# 5W-30
add(FX, thump(130, 60, 0.15), E.VISC_H, 0.35); add(FX, ping(1500), E.FLOWS_H, 0.1); add(FX, ping(1000), E.HOT_H, 0.1)
# question
add(FX, pluck(800), E.OW20_I, 0.12); add(FX, pluck(1000), E.W530_I, 0.12)
# teaser: stall
add(FX, engine(30, 8, max(0.6, E.STALL_K - E.T['K'] + 0.3), 0.3), E.T['K'], 0.15); add(FX, thump(100, 40, 0.2), E.STALL_K, 0.35)
add(FX, pluck(800), E.FOLLOW_S - 0.45, 0.1, -0.4); add(FX, pluck(900), E.FOLLOW_S - 0.3, 0.1, 0.4)
add(FX, chime(), E.FOLLOW_S, 0.22)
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
