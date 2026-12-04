"""Sound design for 'How Cars Work - Part 7: Suspension'.  python3 sfx.py voice.mp3 -> mix.wav"""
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
def hiss(d, fc_lo=700, fc_hi=4000):
    t = tt(d); return hp(lp(rng.standard_normal(len(t)), fc_hi), fc_lo)
def env_add(buf, sig_fn, t0, t1, env_fn, g, pan=0.0):
    """continuous sound whose loudness follows env_fn(t) (0..1)"""
    sig = sig_fn(t1 - t0); n = len(sig)
    e = np.array([env_fn(t0 + i / SR) for i in range(0, n, 480)])
    e = np.interp(np.arange(n), np.arange(0, n, 480), e)
    add(buf, sig * e, t0, g, pan)
# hook + two jobs: car rolling over speed bumps, springs take every hit, body stays calm
add(FX, engine(50, 58, E.T['C']), 0.0, 0.05)
for h in E.HITS_F + E.HITS_R:
    if h < E.T['C'] - 0.4:
        add(FX, thump(115, 50, 0.07), h, 0.12, 0.3 if h in E.HITS_F else -0.3)
        add(FX, boing(260), h + 0.02, 0.025, 0.3 if h in E.HITS_F else -0.3)
add(FX, pluck(hz(81), 0.8) + 0.6 * pluck(hz(88), 0.8), E.BOUNCING_A, 0.18)
add(FX, pluck(hz(72), 0.4), E.TWO_S, 0.1)
add(FX, thump(140, 60, 0.08), E.PRESSED_S, 0.25)
add(FX, pluck(hz(79), 0.6) + 0.6 * pluck(hz(86), 0.6), E.GRIP_S, 0.15, -0.3)
add(FX, pluck(hz(76), 0.6) + 0.6 * pluck(hz(83), 0.6), E.CALM_S, 0.15, 0.3)
# step 1: slow-motion bump, spring squeezes and stores energy, body barely moves
add(FX, pluck(hz(72), 0.4), E.SPRING_C, 0.12)
add(FX, swell(1.2, 900), E.HIT_S - 0.3, 0.1)
add(FX, thump(70, 32, 0.45), E.JUMPS_S - 0.1, 0.45)
add(FX, boing(95), E.SQUEEZE_S, 0.09)
add(FX, whine(1.0, 220, 520), E.STORES_S, 0.018, 0.4)
add(FX, pluck(hz(84), 0.6) + 0.6 * pluck(hz(91), 0.6), E.BARELY_S, 0.15)
# springs alone: energy back, endless bouncing (~1 per second)
add(FX, swell(0.9, 2200), E.GIVES_S - 0.1, 0.1)
add(FX, engine(55, 60, E.INSIDE_S - E.GIVES_S), E.GIVES_S, 0.035)
for i, p in enumerate(E.PEAKS):
    g = 0.09 if p < E.T_DAMP else 0.05
    add(FX, boing(150), p - 0.12, g); add(FX, pluck(hz(67 + (i % 2) * 2), 0.25), p, 0.05, -0.5)
add(FX, pluck(hz(50), 0.6), E.ALONE_S, 0.18)
# step 2: the damper is added, bouncing dies out
add(FX, swell(0.5, 3000), E.SHOCK_S - 0.2, 0.1)
add(FX, thump(160, 70, 0.08), E.T_DAMP, 0.35); add(FX, click(1800), E.T_DAMP, 0.12)
add(FX, pluck(hz(79), 0.6) + 0.6 * pluck(hz(86), 0.6), E.DAMPER_E, 0.15)
# inside: piston pushes oil through tiny holes -> resistance -> heat
t0, t1 = E.INSIDE_S - 0.15, E.ONE_F
env_add(FX, lambda d: hiss(d, 600, 3500), t0, t1, lambda x: min(1.0, abs(E.vp(x)) / 420.0) * min(1.0, (x - t0) / 0.3) * min(1.0, max(0.0, (t1 - x) / 0.3)), 0.07)
add(FX, pluck(hz(72), 0.4), E.PISTON_S, 0.12, -0.4)
add(FX, pluck(hz(76), 0.4), E.OIL_S, 0.12, 0.4)
add(FX, pluck(hz(83), 0.5) + 0.5 * pluck(hz(88), 0.5), E.HOLES_S, 0.14, 0.3)
add(FX, thump(100, 45, 0.12), E.RESIST_S, 0.3)
add(FX, swell(1.6, 1500), E.HEAT_S - 0.5, 0.1); add(FX, crackle(1.6, 40), E.HEAT_S - 0.2, 0.05)
add(FX, pluck(hz(81), 0.6) + 0.6 * pluck(hz(85), 0.6), E.WARM_S, 0.15)
# graph: one gentle rebound, settles
add(FX, pluck(hz(76), 0.5), E.REBOUND_S, 0.14, -0.3)
add(FX, pluck(hz(79), 0.6) + 0.7 * pluck(hz(83), 0.6) + 0.6 * pluck(hz(86), 0.6), E.SETTLES_S, 0.16)
# push test: press, release, good car 1 rebound, worn car keeps bouncing
add(FX, thump(90, 40, 0.16), E.HARD_S - 0.05, 0.35); add(FX, squeal(0.35, 700), E.HARD_S, 0.015)
for p in E.RB_OK:
    add(FX, boing(170), p - 0.12, 0.08, -0.4)
for i, p in enumerate(E.RB_WORN):
    add(FX, boing(150), p - 0.12, 0.08 * (0.85 ** i), 0.4)
add(FX, pluck(hz(81), 0.6) + 0.6 * pluck(hz(88), 0.6), E.ONCE_G, 0.15, -0.3)
add(FX, pluck(hz(50), 0.6), E.WORN_S, 0.2, 0.3)
# strut: up front, spring + damper, wrap, MacPherson
add(FX, pluck(hz(74), 0.4), E.FRONT_S, 0.12)
add(FX, thump(160, 70, 0.08), E.COMBINE_S, 0.25); add(FX, pluck(hz(76), 0.4), E.COMBINE_S + 0.2, 0.1)
add(FX, swell(0.9, 2500), E.WRAPS_S - 0.1, 0.12)
add(FX, thump(180, 80, 0.06), E.AROUND_S + 0.4, 0.3); add(FX, click(2300), E.AROUND_S + 0.4, 0.12)
add(FX, pluck(hz(81), 0.8) + 0.6 * pluck(hz(88), 0.8), E.MACP_S, 0.18)
add(FX, pluck(hz(76), 0.6), E.NAMED_S, 0.1)
# teaser: exhaust gas spins the turbo up past 100,000 rpm
add(FX, swell(0.6, 2500), E.TURBO_S - 0.2, 0.1); add(FX, pluck(hz(72), 0.4), E.TURBO_S, 0.1)
add(FX, lp(rng.standard_normal(int((E.DUR - E.T['K']) * SR)), 900) * 0.6, E.T['K'], 0.05, -0.3)
add(FX, whine(E.NUM_S - E.SPUN_S + 0.3, 400, 2400), E.SPUN_S - 0.3, 0.012, 0.2)
add(FX, whine(E.DUR - E.NUM_S, 2400, 2400), E.NUM_S, 0.010, 0.2)
add(FX, thump(130, 60, 0.1), E.NUM_S, 0.3); add(FX, pluck(hz(84), 0.6) + 0.6 * pluck(hz(91), 0.6), E.NUM_S, 0.14)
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
