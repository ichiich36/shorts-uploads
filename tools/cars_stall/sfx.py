"""Sound design for How Cars Work - Part 18: why a manual car stalls.  python3 sfx.py voice.mp3 -> mix.wav"""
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

def idle(d, rpm0, rpm1=None, rough=0.12):
    """4-cylinder idle: firing frequency = rpm / 30 (2 pulses per rev), rpm glides rpm0 -> rpm1"""
    rpm1 = rpm0 if rpm1 is None else rpm1
    t = tt(d); r = rpm0 + (rpm1 - rpm0) * t / d; f = r / 30.0; ph = 2 * np.pi * np.cumsum(f) / SR
    s = 0.55 * np.sin(ph) + 0.3 * np.sin(2 * ph) + 0.25 * np.sign(np.sin(ph)) * 0.5 + rough * lp(rng.standard_normal(len(t)), 900)
    return lp(s, 1400) * env(t, d, 0.1, 0.25)
def stall(d=0.9):
    """engine shudders and dies: rpm 800 -> 0"""
    t = tt(d); r = 800 * np.maximum(0, 1 - t / (d * 0.85)) ** 1.4; f = r / 30.0; ph = 2 * np.pi * np.cumsum(f) / SR
    s = (0.7 * np.sin(ph) + 0.35 * np.sign(np.sin(ph))) * (r / 800) + 0.2 * lp(rng.standard_normal(len(t)), 300) * np.exp(-t / 0.2)
    return lp(s, 1200) * env(t, d, 0.01, 0.15)

# A hook: idle at the light, lift the clutch, jerk, dead
add(FX, idle(E.JERK_A + 0.1, 800), 0.0, 0.22)
add(FX, click(), E.GREEN_A, 0.25)
add(FX, stall(0.9), E.JERK_A, 0.4)
add(FX, thump(90, 40, 0.3), E.JERK_A + 0.05, 0.5)
add(FX, thump(130, 60), E.PART_S - 0.05, 0.4)
for ts in (E.T['B'], E.T['F'], E.T['G'], E.T['I'], E.T['K']):
    add(FX, whoosh(0.4), ts - 0.35, 0.1)
# B idle vs wheels
add(FX, idle(E.T['C'] - E.ENG_B, 800), E.ENG_B, 0.12)
add(FX, pluck(800), E.R800_B, 0.14, -0.4); add(FX, pluck(600), E.ZERO_B, 0.14, 0.4)
# C-E cel clutch
add(FX, whoosh(0.7), E.CEL_IN[0], 0.25)
add(FX, idle(E.T['E'] - E.T['C'], 800, 760, 0.05), E.T['C'], 0.08)
add(FX, clink(), E.ws('C', 'clamps'), 0.2)
for k, w in enumerate(('diaphragm', 'friction', 'flywheel', 'pressure')):
    add(FX, ping(900 + 100 * k), E.ws('C', w), 0.08)
add(FX, click(), E.ws('D', 'pedal'), 0.25); add(FX, whoosh(0.4), E.ws('D', 'back'), 0.12)
add(FX, tyre(1.6, 1800, 4), E.ws('D', 'slips'), 0.025)
add(FX, chime(), E.ws('D', 'bit', 2), 0.12)
add(FX, idle(E.ws('E', 'dump'), 800), E.T['E'], 0.08)
add(FX, clink(), E.ws('E', 'dump') + 0.25, 0.3); add(FX, stall(1.6), E.ws('E', 'dump') + 0.3, 0.3)
add(FX, thump(80, 40, 0.3), E.ws('E', '1300'), 0.35)
# F stall in slow motion, G wrong gear
add(FX, whoosh(0.6), E.CEL_OUT[0], 0.25)
add(FX, stall(E.STOPS_F - E.CRASH_F + 0.4), E.CRASH_F, 0.2)
add(FX, thump(70, 30, 0.4), E.STOPS_F, 0.4)
add(FX, idle(E.T['H'] - E.THIRD_G, 700, 650, 0.25), E.THIRD_G, 0.12)
add(FX, pluck(700), E.TEN_G, 0.12); add(FX, ping(600), E.UNDER_G, 0.12)
# H clean start (real time)
add(FX, whoosh(0.6), E.TS2_IN[0], 0.2)
add(FX, idle(E.THR_H - E.T['H'] + 0.2, 800), E.T['H'], 0.18)
add(FX, idle(E.T['I'] - E.THR_H + 0.6, 800, 1250), E.THR_H, 0.2)
add(FX, chime(), E.BITE_H, 0.18)
# I + K
add(FX, pluck(800), E.HB_I, 0.12); add(FX, pluck(1000), E.HEEL_I, 0.12)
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
