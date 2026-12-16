"""Sound design for How Cars Work - Part 19: why windows fog up.  python3 sfx.py voice.mp3 -> mix.wav"""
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
# NO music bed (15.12. Content ID rule for Autos): voice + real SFX + road/engine only.
MU[:] = 0

def breath(d=1.1):
    """soft exhale: band-limited noise swell"""
    t = tt(d); return hp(lp(rng.standard_normal(len(t)), 1800), 250) * np.sin(np.pi * np.minimum(1, t / d)) ** 2
def blower(d, f0=900):
    """HVAC fan: broadband air + faint motor whine"""
    t = tt(d); s = 2.0 * hp(lp(rng.standard_normal(len(t)), f0), 120) + 0.08 * np.sin(2 * np.pi * 310 * t)
    return s * env(t, d, 0.6, 0.6)
def door():
    t = tt(0.35); return lp(rng.standard_normal(len(t)), 400) * 3 * np.exp(-t / 0.06)

# A hook: people get in (doors, breath), the glass turns white
for k in range(4):
    add(FX, door(), E.PEOPLE_A - 0.6 + 0.35 * k, 0.25, -0.5 + 0.33 * k)
add(FX, breath(1.6), E.WHITE_A - 0.6, 0.25)
add(FX, whoosh(), E.PART_S - 0.25, 0.25)
# B breathing, a glass of water
for k in range(3): add(FX, breath(1.0), E.BREATH_B + 1.1 * k, 0.18, (-0.3, 0.3, 0)[k])
add(FX, clink(), E.WATER_B, 0.25); add(FX, pluck(900), E.HOURS_B, 0.12)
# C-E cel section: vapor meets cold glass, droplets form
add(FX, whoosh(), E.CEL_IN[0], 0.25)
add(FX, breath(2.4), E.T['C'] + 0.3, 0.12)
for k in range(9): add(FX, drip(), E.T['D'] + 0.6 + 0.45 * k, 0.10, rng.uniform(-0.6, 0.6))
add(FX, ping(), E.ws('D', 'dew'), 0.18)
add(FX, chime(), E.ws('E', 'inside'), 0.18)
# F-G AC + heat: blower air
add(FX, whoosh(), E.CEL_OUT[0], 0.22)
add(FX, blower(E.T['H'] - E.AC_F, 700), E.AC_F, 0.05)
for k in range(4): add(FX, drip(), E.EVAP_F + 0.4 + 0.5 * k, 0.12, 0.3)
add(FX, click(), E.RECIRC_G, 0.3); add(FX, click(), E.SWAP_G, 0.3)
add(FX, pluck(800), E.HEAT_G, 0.1); add(FX, pluck(1000), E.AIM_G, 0.1)
# H glass clears, drive off
add(FX, whoosh(), E.TS2_IN[0], 0.25)
add(FX, blower(2.5, 1400), E.TS2_IN[1], 0.08)
add(FX, chime(), E.CLEAR_H, 0.22)
add(FX, engine(2.8, 38, 0.08), E.GO_H + 0.3, 0.12)
add(FX, road(3.0, 400), E.GO_H + 1.3, 0.05)
add(FX, ping(), E.BONUS_H, 0.15)
# I question, K follow
add(FX, pluck(800), E.HAND_I, 0.12); add(FX, pluck(1000), E.FAN_I, 0.12)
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
