"""Sound design for 'How Cars Work - Part 8: Turbocharger'.  python3 sfx.py voice.mp3 -> mix.wav"""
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
for ts in (E.T['B'], E.T['C'], E.T['D'], E.T['E'], E.T['F'], E.T['G'], E.T['H'], E.T['I'], E.T['K']):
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
def follow_tone(t0, t1, ffun, g, pan=0.0):
    """tone whose pitch follows ffun(t) (turbo whistle, motor whir)"""
    n = int((t1 - t0) * SR); i = np.arange(n)
    f = np.interp(i, np.arange(0, n, 480), [ffun(t0 + j / SR) for j in range(0, n, 480)])
    ph = 2 * np.pi * np.cumsum(f) / SR
    add(FX, (np.sin(ph) + 0.3 * np.sin(2 * ph)) * np.minimum(1, i / (0.2 * SR)) * np.minimum(1, (n - i) / (0.3 * SR)), t0, g, pan)
def beep(f=1500, d=0.12):
    t = tt(d); return np.sin(2 * np.pi * f * t) * np.minimum(1, t / 0.005) * np.minimum(1, (d - t) / 0.02)
# hook: tiny 1.0 L engine (with a whistling turbo) next to a big 1.6 L engine, both rev up
add(FX, engine(42, 58, E.T['B']), 0.0, 0.05, -0.3)
add(FX, engine(30, 44, E.T['B']), 0.0, 0.045, 0.3)
add(FX, whine(E.T['B'], 900, 1400), 0.0, 0.006, -0.3)
add(FX, pluck(hz(76), 0.4), E.TINY_S, 0.12, -0.4)
add(FX, pluck(hz(69), 0.5), E.BIG_S, 0.12, 0.4)
add(FX, pluck(hz(81), 0.8) + 0.6 * pluck(hz(88), 0.8), E.POWER_A, 0.18)
# air is the limit: burn, 1 g of fuel, 15 g of air, more air -> more power
add(FX, engine(40, 46, E.T['C'] - E.T['B']), E.T['B'], 0.035)
add(FX, thump(110, 50, 0.1), E.BURN_S, 0.3); add(FX, crackle(0.5, 18), E.BURN_S, 0.06)
add(FX, drip(1200), E.FUEL_B, 0.2)
add(FX, pluck(hz(72), 0.4), E.GRAM_S, 0.1, -0.4)
for i, a_ in enumerate(E.AIRPOP):
    add(FX, click(1800 + 60 * i), a_, 0.06, 0.3)
add(FX, pluck(hz(79), 0.6) + 0.6 * pluck(hz(86), 0.6), E.N15_S, 0.15, 0.3)
add(FX, swell(0.7, 2500), E.MOREAIR_S - 0.2, 0.1)
add(FX, thump(130, 55, 0.12), E.POWER_B, 0.35); add(FX, pluck(hz(84), 0.6) + 0.6 * pluck(hz(91), 0.6), E.POWER_B, 0.15)
# step 1: engine breathes on its own, exhaust is wasted, the turbo drops in
add(FX, engine(40, 46, E.T['H'] - E.T['C']), E.T['C'], 0.035)
env_add(FX, lambda d: hiss(d, 300, 1500), E.T['C'], E.T['H'], lambda x: 0.5 + 0.5 * min(1.0, E.boost_val(x)), 0.03, -0.2)
add(FX, pluck(hz(72), 0.4), E.PISTONS_S, 0.1); add(FX, swell(0.6, 1200), E.SUCK_S - 0.1, 0.08)
add(FX, thump(150, 65, 0.1), E.TURBO_C, 0.35); add(FX, click(2000), E.TURBO_C, 0.12)
add(FX, pluck(hz(79), 0.6) + 0.6 * pluck(hz(86), 0.6), E.TURBO_C + 0.1, 0.12)
add(FX, pluck(hz(50), 0.6), E.WASTED_S, 0.18, 0.4)
add(FX, crackle(1.0, 30), E.HOT_C - 0.1, 0.05, 0.4); add(FX, swell(1.0, 1200), E.HOT_C - 0.3, 0.1, 0.4)
# turbo whistle follows the shaft speed (spool-up to 100,000 rpm, overspeed, wastegate, lag)
follow_tone(E.TURBO_C, E.T['H'] - 0.1, lambda x: 500 + 120 * E.tg_omega(x), 0.010, 0.2)
follow_tone(E.T['H'], E.ONEL_S, lambda x: 400 + 120 * E.tg_omega(x), 0.010, 0.2)
# step 2: exhaust spins the turbine, shaft, compressor
add(FX, swell(0.8, 3000), E.SPINS_S - 0.3, 0.1)
add(FX, pluck(hz(74), 0.4), E.TURBINE_D, 0.12, 0.4)
add(FX, thump(130, 60, 0.1), E.NUM_S, 0.3); add(FX, pluck(hz(84), 0.6) + 0.6 * pluck(hz(91), 0.6), E.NUM_S, 0.14)
add(FX, click(2300), E.SHAFT_S, 0.12); add(FX, pluck(hz(76), 0.4), E.LINKS_S, 0.1)
add(FX, pluck(hz(79), 0.5), E.COMP_D, 0.12, -0.4)
# step 3: squeeze air in, 1 bar, twice the air
add(FX, swell(0.8, 3500), E.SQUEEZE_S - 0.2, 0.1, -0.3)
add(FX, pluck(hz(76), 0.4), E.BAR_S, 0.12, 0.4); add(FX, thump(120, 55, 0.08), E.BOOST_E, 0.25)
add(FX, pluck(hz(81), 0.6) + 0.6 * pluck(hz(88), 0.6), E.TWICE_S, 0.15)
# step 4: squeezed air gets hot and thin, the intercooler cools it
add(FX, crackle(0.8, 26), E.HEATS_S, 0.05, -0.4); add(FX, swell(0.8, 1500), E.HEATS_S - 0.2, 0.08)
add(FX, pluck(hz(55), 0.6), E.THIN_S, 0.16)
add(FX, thump(150, 70, 0.08), E.INTERC_S, 0.25)
add(FX, swell(1.2, 700), E.COOLS_S - 0.2, 0.12, -0.4)
add(FX, pluck(hz(79), 0.6) + 0.7 * pluck(hz(83), 0.6) + 0.6 * pluck(hz(86), 0.6), E.OXYGEN_S, 0.16)
# wastegate: overboost warning, valve opens, exhaust bypasses (pssh)
add(FX, beep(), E.DAMAGE_S, 0.06); add(FX, beep(), E.DAMAGE_S + 0.22, 0.06)
add(FX, pluck(hz(74), 0.4), E.VALVE_S, 0.1, 0.4)
add(FX, click(1600), E.WGATE_S + 0.2, 0.15, 0.4); add(FX, thump(160, 70, 0.06), E.WGATE_S + 0.2, 0.2, 0.4)
add(FX, hiss(0.9, 1200, 6000) * np.exp(-tt(0.9) / 0.35), E.BYPASS_S - 0.2, 0.08, 0.4)
add(FX, pluck(hz(79), 0.6) + 0.6 * pluck(hz(86), 0.6), E.BYPASS_S + 0.2, 0.12)
# turbo lag: pedal down, nothing ... then the boost arrives
add(FX, pluck(hz(50), 0.6), E.LAG_S, 0.2)
add(FX, engine(34, 40, E.SPOOL_S - E.LOW_S), E.LOW_S, 0.05)
add(FX, pluck(hz(72), 0.4), E.LOW_S, 0.1, -0.4)
add(FX, swell(1.0, 2500), E.SPOOL_S - 0.4, 0.12)
add(FX, engine(40, 60, E.ONEL_S - E.SPOOL_S), E.SPOOL_S, 0.05)
add(FX, thump(120, 55, 0.12), E.SPOOL_S + 0.6, 0.3)
add(FX, pluck(hz(81), 0.6) + 0.6 * pluck(hz(88), 0.6), E.SPOOL_S + 0.8, 0.14)
# payoff: 1.0 L + turbo = 1.6 L
add(FX, pluck(hz(76), 0.4), E.ONEL_S, 0.12, -0.4); add(FX, click(2000), E.TURBO_I, 0.1, -0.4)
add(FX, pluck(hz(81), 0.8) + 0.6 * pluck(hz(88), 0.8), E.MATCH_S, 0.18)
add(FX, pluck(hz(76), 0.4), E.L16_S, 0.12, 0.4)
# teaser: electric motor, full torque at 0 rpm, then it launches
add(FX, swell(0.6, 2500), E.ELECTRIC_S - 0.2, 0.1); add(FX, pluck(hz(72), 0.4), E.ELECTRIC_S, 0.1)
add(FX, thump(130, 60, 0.1), E.TORQUE_S, 0.3)
follow_tone(E.T['K'], E.DUR, lambda x: 110 + 500 * min(1.0, max(0.0, (x - E.STAND_S - 0.35) / 1.2)), 0.012, -0.2)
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
