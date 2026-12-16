"""Sound design for 'How Cars Work - Part 22: Hydroplaning' (no music bed, Content-ID rule 15.12.).  python3 sfx.py voice.mp3 -> mix.wav"""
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

# A hook: 55 mph on a wet road, front tyres lift, the car goes straight
add(FX, wet_road(E.T['B'] - 0.2), 0.0, 0.07)
add(FX, engine(E.T['B'] - 0.3, 48), 0.0, 0.04)
add(FX, splash(0.8), E.WATER_A - 0.1, 0.25)
add(FX, splash(1.2), E.LIFT_A, 0.35)
add(FX, whoosh(0.5), E.LIFT_A + 0.3, 0.15)
add(FX, thump(140, 60), E.OFF_A, 0.3)
add(FX, thump(130, 60), E.PART_S - 0.05, 0.45)
for ts in (E.T['B'], E.T['C'], E.T['H'], E.T['I'], E.T['K']):
    add(FX, whoosh(0.4), ts - 0.35, 0.1)
# B big tyre into the water
add(FX, wet_road(E.T['C'] - E.T['B'], 1800), E.T['B'], 0.04)
add(FX, chime(), E.HYDRO_B, 0.12)
add(FX, splash(0.9), E.PUSH_B, 0.25)
add(FX, ping(1100), E.TREAD_B, 0.1); add(FX, pluck(900), E.ESCAPE_B, 0.12)
# C litres, gallons, bucket, x4
add(FX, pluck(700), E.MPH_C, 0.12)
add(FX, pour(E.L30_C - E.CLEARS_C + 0.4), E.CLEARS_C, 0.12)
add(FX, thump(160, 70), E.L30_C, 0.25); add(FX, ping(1200), E.GAL8_C, 0.12)
for i in range(4):
    add(FX, tick(), E.CLEARS_C + i * 1.0 + 2.0, 0.15)
add(FX, drip(), E.BUCKET_C, 0.3); add(FX, drip(), E.BUCKET_C + 0.35, 0.2)
for i in range(4):
    add(FX, pluck(800 + 100 * i), E.PER_C + i * 0.12, 0.1, -0.5 + i / 3)
add(FX, chime(), E.TIRE2_C, 0.15)
# D-E tilt-shift wet Autobahn
add(FX, whoosh(0.8), E.X_IN[0] - 0.1, 0.3)
sl = E.SLIDES_E - 0.3 - E.NOW_D
add(FX, wet_road(sl + 0.3, 2800), E.NOW_D, 0.07)
add(FX, wet_road(E.LIGHT_E - E.SLIDES_E + 0.3, 900), E.SLIDES_E - 0.3, 0.06)       # slow motion: hiss drops in pitch
add(FX, wet_road(E.INSIDE_F - E.LIGHT_E, 2800), E.LIGHT_E, 0.06)
add(FX, splash(1.0), E.ws('D', 'wedge'), 0.25)
add(FX, engine(1.2, 60), E.FASTER_E, 0.05)
add(FX, splash(1.6), E.SLIDES_E, 0.3)
add(FX, wind_down(1.0, 300, 120), E.CONTACT_E, 0.06); add(FX, thump(90, 40), E.ZERO_E, 0.3)
add(FX, click(), E.STEER_E, 0.25); add(FX, ping(800), E.SLIDING_E, 0.12)
# F-G cel tread section
add(FX, whoosh(0.6), E.X_MID[0], 0.25)
add(FX, pour(2.0), E.ws('F', 'pumps'), 0.1)
add(FX, ping(1100), E.ws('F', '8'), 0.12)
add(FX, splash(0.7), E.ws('F', 'shoots'), 0.3); add(FX, splash(0.7), E.ws('F', 'shoots') + 0.4, 0.2)
add(FX, thump(130, 60), E.ws('G', '16'), 0.3)
add(FX, drip(), E.ws('G', 'fill'), 0.3)
add(FX, whoosh(0.5), E.ws('G', 'floats') - 0.1, 0.2); add(FX, chime(), E.ws('G', 'floats') + 0.1, 0.12)
# gauge
add(FX, whoosh(0.6), E.X_OUT[0], 0.25)
add(FX, pluck(700), E.X_OUT[0] + 0.1, 0.1); add(FX, pluck(900), E.SWAP_G, 0.12); add(FX, ping(1300), E.MM3_G, 0.12)
# H recovery
add(FX, clink(), E.BRAKE_H + 0.15, 0.25); add(FX, clink(), E.YANK_H + 0.2, 0.25)
add(FX, wind_down(0.8, 140, 60), E.EASE_H, 0.06); add(FX, chime(), E.STRAIGHT_H + 0.2, 0.12)
add(FX, wind_down(0.9, 200, 500), E.GRIP_H, 0.05); add(FX, chime(), E.BACK_H, 0.15)
# I + K
add(FX, pluck(800), E.WIDE_I, 0.12); add(FX, pluck(1000), E.NARROW_I, 0.12)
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
