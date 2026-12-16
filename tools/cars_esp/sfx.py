"""Sound design for 'How Cars Work - Part 21: ESP'.  python3 sfx.py voice.mp3 -> mix.wav"""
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
_bed = np.asarray(A.music('documentary', E.DUR + 1, sr=SR), dtype=np.float64)
if _bed.ndim == 1:
    _bed = np.stack([_bed, _bed], 1)
n_ = min(len(_bed), N); MU[:n_] = _bed[:n_] * 0.32

# A hook: 80 mph, swerve, the rear comes round
add(FX, road(E.T['B'] - 0.2), 0.0, 0.05)
add(FX, engine(E.T['B'] - 0.3, 62), 0.0, 0.05)
add(FX, whoosh(0.5), E.SWERVE_A - 0.2, 0.2)
add(FX, tyre(E.FRONT_A - 0.9, 1150), 1.1, 0.07, -0.2)
add(FX, thump(140, 60), E.OVER_A, 0.3)
add(FX, thump(130, 60), E.PART_S - 0.05, 0.45)
for ts in (E.T['B'], E.T['C'], E.T['E'], E.T['F'], E.T['I'], E.T['K']):
    add(FX, whoosh(0.4), ts - 0.35, 0.1)
# B sensors
for i in range(4):
    add(FX, pluck(700 + 120 * i), E.SENS4_B + i * 0.14, 0.12, -0.5 + i / 3)
add(FX, click(), E.STEER_B, 0.25); add(FX, ping(1200), E.YAW_B, 0.12)
# C: 25 checks a second (ticks for one second), match
for i in range(25):
    add(FX, tick(), E.N25_C + i / 25, 0.12)
add(FX, chime(), E.REALLY_C + 0.1, 0.12)
# D-F tilt-shift Autobahn
add(FX, whoosh(0.8), E.X_IN[0] - 0.1, 0.3)
d_road = E.WHY_G - E.NOW_D
sl = E.SLIDE_E - 0.3 - E.NOW_D      # road noise drops in pitch for the slow motion part
add(FX, road(sl + 0.3, 520), E.NOW_D, 0.06)
add(FX, road(d_road - sl, 260), E.NOW_D + sl, 0.05)
add(FX, horn(1.0), E.T['D'] + 2.2, 0.07, 0.4)       # truck drifts into the lane
add(FX, whoosh(0.4), E.ws('D', 'yank'), 0.25)
add(FX, tyre(E.DRAGS_F - E.SLIDE_E + 0.4, 620, 4), E.SLIDE_E - 0.1, 0.08, -0.2)   # slow-motion squeal (lower)
add(FX, pump(E.DRAGS_F - E.BRAKES_F + 0.3), E.BRAKES_F, 0.07)
add(FX, ping(900), E.BRAKES_F, 0.12)
add(FX, wind_down(1.0, 160, 60), E.CUTS_F, 0.06)
add(FX, chime(), E.LINE_F, 0.12)
# G cel cutaway
add(FX, whoosh(0.6), E.X_MID[0], 0.25)
add(FX, pump(0.6), E.ws('G', 'braking'), 0.06); add(FX, clink(), E.ws('G', 'braking') + 0.6, 0.2)
add(FX, ping(1100), E.ws('G', 'twists'), 0.12)
add(FX, drip(), E.PADDLE_G, 0.25); add(FX, drip(), E.PADDLE_G + 0.9, 0.18)
# H moose test
add(FX, whoosh(0.6), E.X_OUT[0], 0.25)
add(FX, thump(130, 60), E.Y1997_H, 0.35)
add(FX, tyre(0.9, 1000), E.ROLLED_H - 0.5, 0.07)
add(FX, thump(80, 35, 0.3), E.ROLLED_H + 0.35, 0.6); add(FX, clink(), E.ROLLED_H + 0.4, 0.4)
add(FX, chime(), E.STD_H, 0.15); add(FX, ping(1300), E.Y2014_H, 0.12); add(FX, ping(1500), E.EVERY_H, 0.1)
# I + K
add(FX, pluck(800), E.ON_I, 0.12); add(FX, pluck(1000), E.OFF_I, 0.12)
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
