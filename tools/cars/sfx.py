"""Sound design for 'How Cars Work - Part 11: ABS'.  python3 sfx.py voice.mp3 -> mix.wav"""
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
_bed = np.asarray(A.music('documentary', E.DUR + 1, sr=SR), dtype=np.float64)
if _bed.ndim == 1:
    _bed = np.stack([_bed, _bed], 1)
MU[:] = 0
n_ = min(len(_bed), N); MU[:n_] = _bed[:n_] * 0.35
add(FX, thump(130, 60, 0.15), E.PART_S - 0.05, 0.5)                    # title slam
for ts in (E.T['B'], E.T['C'], E.T['D'], E.T['E'], E.T['F'], E.T['G'], E.T['H'], E.T['I'], E.T['K']):
    add(FX, swell(0.5, 3000), ts - 0.4, 0.12)
# hook: emergency stop, squeal, swerve
add(FX, squeal(1.6), E.SLAM_A, 0.25); add(FX, thump(90, 45, 0.1), E.SLAM_A, 0.3)
add(FX, swell(0.6, 2000), E.STEER_A - 0.3, 0.15); add(FX, thump(140, 60, 0.1), E.STEER_A, 0.3)
# lock: wet, icy, wheels lock + skid
add(FX, drip(), E.WET_B, 0.15); add(FX, pluck(900), E.ICY_B, 0.12)
add(FX, squeal(1.8), E.LOCK_B, 0.3); add(FX, thump(90, 45, 0.1), E.LOCK_B, 0.35)
add(FX, thump(80, 40, 0.1), E.CANT_B, 0.3)
# sensor: ring ticks past the magnet
add(FX, chime(), E.ABS_C, 0.14); add(FX, pluck(700), E.SENSOR_C, 0.12); add(FX, pluck(600), E.TOOTHED_C, 0.12)
for x in np.arange(E.SPINS_C, E.T['D'] - 0.2, 0.12):
    add(FX, click(), x, 0.05, 0.1)
add(FX, ping(1200), E.PULSE_C, 0.12)
# computer: 4 wheels, one slows -> warning
add(FX, thump(130, 60, 0.1), E.COMPUTER_D, 0.25)
for i in range(4):
    add(FX, pluck(600 + 80 * i), E.N4_D + 0.12 * i, 0.1, -0.6 + 0.4 * i)
add(FX, ping(1500), E.HUNDREDS_D, 0.1)
add(FX, sweep(900, 300, 0.8), E.SLOWS_E, 0.12)
for k in range(3):
    add(FX, ping(1800), E.LOCK_E + 0.18 * k, 0.1)
# valves: release, spin up, squeeze
add(FX, click(), E.VALVES_F, 0.2); add(FX, whoosh(0.4), E.RELEASE_F, 0.15)
add(FX, sweep(300, 900, 0.8), E.SPIN_F - 0.1, 0.12); add(FX, clink(), E.SQUEEZE_F, 0.25)
# 15 per second: release/hold/squeeze, buzzing pedal
add(FX, pop(), E.RELEASE_G, 0.15); add(FX, pop(), E.HOLD_G, 0.15); add(FX, pop(), E.SQUEEZE_G, 0.15)
add(FX, thump(140, 60, 0.1), E.N15_G, 0.3)
for x in np.arange(E.BUZZ_G, E.T['H'] - 0.3, 1 / 15):
    add(FX, click(), x, 0.04, 0.2)
# grip: rolling vs sliding, straight stop, steer
add(FX, pluck(700), E.ROLLING_H, 0.12); add(FX, squeal(0.7), E.SLIDING_H, 0.15)
add(FX, chime(), E.GRIPS_H, 0.12); add(FX, thump(120, 55, 0.08), E.STRAIGHT_H, 0.25)
add(FX, swell(0.6, 2000), E.STEER_H - 0.3, 0.12); add(FX, chime(), E.STEER_H + 0.2, 0.12)
# tips
add(FX, thump(80, 40, 0.2), E.STAMP_I, 0.4); add(FX, pop(), E.KEEP_I, 0.15)
add(FX, swell(0.6, 2000), E.STEER_I - 0.2, 0.15); add(FX, chime(), E.DANGER_I, 0.12)
# teaser: crash + airbag
add(FX, pluck(700), E.NEXT_S, 0.1); add(FX, thud(), E.CRASH_K, 0.4)
add(FX, whoosh(0.3), E.CUSHION_K - 0.1, 0.3); add(FX, ping(1200), E.BLINK_K, 0.1)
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
