"""Sound design for 'How Cars Work - Part 23: Why brakes squeal' (no music bed, Content-ID rule 15.12.).  python3 sfx.py voice.mp3 -> mix.wav"""
import math, os, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import lfilter
import render as E
SR = 48000
N = int(math.ceil(E.DUR * SR)) + SR
FX = np.zeros((N, 2)); MU = np.zeros((N, 2))
rng = np.random.default_rng(21)
def tt(d): return np.arange(int(d * SR)) / SR
def add(buf, sig, t0, g=1.0, pan=0.0):
    i0 = int(round(t0 * SR))
    if i0 < 0 or i0 >= N: return
    sig = np.asarray(sig)[:N - i0] * g; a = (pan + 1) * math.pi / 4
    buf[i0:i0 + len(sig), 0] += sig * math.cos(a); buf[i0:i0 + len(sig), 1] += sig * math.sin(a)
def lp(x, fc):
    a = math.exp(-2 * math.pi * fc / SR); return lfilter([1 - a], [1, -a], x)
def hp(x, fc): return x - lp(x, fc)
def env(t, d, att=0.05, rel=0.2): return np.minimum(1, t / att) * np.minimum(1, np.maximum(0, d - t) / rel)
def tyre(d, f0=1150, wob=11):
    """tyre squeal: wobbling tone + hiss"""
    t = tt(d); f = f0 * (1 + 0.03 * np.sin(2 * np.pi * wob * t)) * (1 - 0.06 * t / d)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = 0.5 * np.sin(ph) + 0.2 * np.sin(2.01 * ph) + 0.4 * hp(lp(rng.standard_normal(len(t)), 5000), 900)
    return s * env(t, d, 0.08, 0.3)
def road(d, fc=500):
    """tyre roar + wind at speed"""
    t = tt(d); return (lp(rng.standard_normal(len(t)), fc) * 2.5 + 0.3 * hp(lp(rng.standard_normal(len(t)), 3000), 800)) * env(t, d, 0.4, 0.6)
def engine(d, f, rough=0.1):
    t = tt(d); ph = 2 * np.pi * f * t
    return (0.6 * np.sin(ph) + 0.3 * np.sin(2 * ph) + 0.15 * np.sign(np.sin(0.5 * ph)) + rough * lp(rng.standard_normal(len(t)), 1500)) * env(t, d, 0.2, 0.4)
def horn(d=0.9):
    t = tt(d); s = sum(np.sign(np.sin(2 * np.pi * f * t)) for f in (220, 277)); return lp(s, 1800) * env(t, d, 0.02, 0.1)
def pump(d):
    """ESP hydraulic pump: buzzy motor + valve pulses ~15 Hz"""
    t = tt(d); m = np.sign(np.sin(2 * np.pi * 95 * t)) * 0.4 + np.sin(2 * np.pi * 190 * t) * 0.3
    puls = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 15 * t))
    return lp(m * puls, 2500) * env(t, d, 0.03, 0.1)
def wind_down(d, f0, f1):
    t = tt(d); f = f0 + (f1 - f0) * (t / d); ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + 0.4 * np.sin(2 * ph)) * env(t, d, 0.05, 0.3)
def tick():
    t = tt(0.02); return hp(rng.standard_normal(len(t)), 3000) * np.exp(-t / 0.003)
# real recordings for the UI / impact layer (Ali 08.12.)
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
import sfxlib as A
H = A.compat(SR)
whoosh, ping, pluck, chime, thump, click, drip, clink = (H[k] for k in ('whoosh', 'ping', 'pluck', 'chime', 'thump', 'click', 'drip', 'clink'))
def splash(d=0.6):
    """water hiss / splash: band-passed noise burst"""
    t = tt(d); n = hp(lp(rng.standard_normal(len(t)), 6000), 700)
    return n * np.exp(-t / (d * 0.35)) * env(t, d, 0.01, 0.2)
def wet_road(d, fc=2600):
    """tyres on a wet road: steady hiss + low roar"""
    t = tt(d); return (0.9 * hp(lp(rng.standard_normal(len(t)), fc), 500) + 1.5 * lp(rng.standard_normal(len(t)), 300)) * env(t, d, 0.4, 0.6)
def pour(d):
    t = tt(d); g = hp(lp(rng.standard_normal(len(t)), 1800), 200) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t) ** 2)
    return g * env(t, d, 0.1, 0.3)

def squeal(d, f0=3600, wob=7):
    """brake squeal: thin high tone with slow wobble (kept quiet, -20 dB under the voice)"""
    t = tt(d); f = f0 * (1 + 0.015 * np.sin(2 * np.pi * wob * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    return (0.7 * np.sin(ph) + 0.15 * np.sin(2 * ph) + 0.15 * hp(lp(rng.standard_normal(len(t)), 7000), 2500)) * env(t, d, 0.12, 0.35)
def grind(d):
    t = tt(d); n = hp(lp(rng.standard_normal(len(t)), 2200), 150)
    return n * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 13 * t))) * env(t, d, 0.05, 0.3)

# A hook: town road, red light, the car brakes and squeals
tbA, tsA = E.phase(1.0)
add(FX, road(tsA, 420), 0.0, 0.06)
add(FX, engine(tbA + 0.3, 40), 0.0, 0.04)
add(FX, wind_down(tsA - tbA, 180, 50), tbA, 0.03)
add(FX, click(), E.RED_A, 0.25)
add(FX, squeal(tsA - E.SQUEAL_A + 0.6), E.SQUEAL_A - 0.6, 0.05)
add(FX, thump(130, 60), E.FINE_A, 0.25)
add(FX, thump(130, 60), E.PART_S - 0.05, 0.4)
for ts in (E.T['B'], E.T['C'], E.T['I'], E.T['K']):
    add(FX, whoosh(0.4), ts - 0.35, 0.1)
# B rotor spins, caliper squeezes
add(FX, wind_down(E.RPM800_B - E.SPINS_B + 0.6, 60, 240), E.SPINS_B - 0.2, 0.05)
add(FX, ping(1100), E.ROTOR_B, 0.1); add(FX, pluck(700), E.RPM800_B, 0.12); add(FX, pluck(900), E.HIGHWAY_B, 0.1)
add(FX, pluck(800), E.CALIPER_B, 0.1); add(FX, clink(), E.SQUEEZES_B + 0.1, 0.25); add(FX, chime(), E.PADS_B, 0.1)
# C stick-slip: a tick on every slip while slow, then the squeal tone
add(FX, clink(), E.NEVER_C + 0.05, 0.2)
tau = E.GRABS_C
while tau < E.THOUSANDS_C - 0.1:
    add(FX, tick(), tau + 0.55 * 0.85, 0.18); tau += 0.55
add(FX, squeal(E.VIOLIN_C - E.THOUSANDS_C, 3200), E.THOUSANDS_C, 0.035)
add(FX, chime(), E.VIOLIN_C, 0.1)
# D-E the stop at the light
tbD, tsD = E.phase(30.0)
add(FX, whoosh(0.8), E.X_IN[0] - 0.1, 0.3)
add(FX, road(tsD - E.NOW_D, 420), E.NOW_D, 0.06)
add(FX, click(), E.PRESS_D, 0.25); add(FX, thump(120, 50), E.PSI_D, 0.2)
add(FX, wind_down(tsD - tbD, 170, 45), tbD, 0.03)
add(FX, squeal(tsD - E.RING_E + 0.4, 3800), E.RING_E - 0.4, 0.05)
add(FX, ping(1400), E.K2_E, 0.08); add(FX, ping(1700), E.K12_E, 0.08); add(FX, chime(), E.HEARING_E, 0.1)
# F-G caliper section
add(FX, whoosh(0.6), E.X_MID[0], 0.25)
add(FX, pluck(700), E.ws('F', 'piston'), 0.1); add(FX, thump(110, 40), E.ws('F', 'pushes') + 0.2, 0.25)
add(FX, squeal(E.ws('F', 'soak') - E.ws('F', 'pad') + 0.2, 3400), E.ws('F', 'pad'), 0.03)
add(FX, clink(), E.ws('F', 'shim'), 0.2); add(FX, chime(), E.ws('F', 'soak') + 0.1, 0.1)
add(FX, ping(1200), E.ws('G', 'tab'), 0.1)
add(FX, squeal(E.WARNING_G - E.ws('G', 'touches') + 0.6, 4200, 11), E.ws('G', 'touches'), 0.045)
add(FX, pluck(900), E.ws('G', '3'), 0.12); add(FX, chime(), E.WARNING_G, 0.12)
# H rust vs grinding
add(FX, whoosh(0.6), E.X_OUT[0], 0.25)
add(FX, pluck(800), E.DAMP_H, 0.1); add(FX, chime(), E.RUST_H + 0.5, 0.12)
add(FX, grind(2.0), E.GRINDING_H, 0.08); add(FX, clink(), E.METAL_H, 0.25); add(FX, thump(140, 60), E.CHECKED_H, 0.3)
# I + K
add(FX, pluck(800), E.CERAMIC_I, 0.12); add(FX, pluck(1000), E.SEMI_I, 0.12)
add(FX, pluck(800), E.FOLLOW_S - 0.45, 0.1, -0.4); add(FX, pluck(900), E.FOLLOW_S - 0.3, 0.1, 0.4)
add(FX, chime(), E.FOLLOW_S, 0.22)

voice = np.zeros(N)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
v = np.frombuffer(raw, np.float32).astype(np.float64)
v = v / (np.sqrt(np.mean(v[np.abs(v) > 0.01] ** 2)) + 1e-9) * 0.16
n = min(len(v), N); voice[:n] += v[:n]
a = math.exp(-1 / (0.12 * SR)); en = lfilter([1 - a], [1, -a], np.abs(voice))
duck = (1 - 0.55 * np.clip(en / 0.05, 0, 1))[:, None]
mix = voice[:, None] + FX * (0.6 + 0.4 * duck) + MU * duck
mix = mix[:int(math.ceil(E.DUR * SR))]
f = int(0.4 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
mix = mix / max(1.0, np.abs(mix).max() / 0.95)
wavfile.write('mix.wav', SR, (mix * 32767).astype(np.int16)); print('wrote mix.wav', round(len(mix) / SR, 2))
