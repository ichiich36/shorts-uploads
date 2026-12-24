"""Sound design for 'How Cars Work - Part 28: Yellow headlights' in the 3D look (no music bed, Content-ID rule 15.12.).  python3 sfx.py voice.mp3 -> mix.wav"""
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

def solenoid():
    """starter solenoid click: sharp metallic snap + short low thunk"""
    t = tt(0.12); s = hp(rng.standard_normal(len(t)), 2500) * np.exp(-t / 0.006) + 0.6 * np.sin(2 * np.pi * 140 * t) * np.exp(-t / 0.03)
    return s
def crank(d, f=9):
    """slow starter cranking: whine + compression pulses"""
    t = tt(d); wh = np.sin(2 * np.pi * 320 * t) * 0.3; pul = 0.55 + 0.45 * np.sin(2 * np.pi * f * t)
    return lp((wh + 0.5 * lp(rng.standard_normal(len(t)), 900)) * pul, 2200) * env(t, d, 0.05, 0.2)
def wind(d):
    t = tt(d); return lp(rng.standard_normal(len(t)), 380) * 2.0 * env(t, d, 0.5, 0.8)

w = E.ws
def rng_at(a, b): return max(0.1, b - a)
def sea(d, seed=0):
    """slow surf: filtered noise that swells every ~5 s"""
    t = tt(d); n = hp(lp(rng.standard_normal(len(t)), 1500), 120); return n * (0.35 + 0.65 * np.maximum(0, np.sin(2 * np.pi * t / 5.2 + seed)) ** 2) * env(t, d, 0.4, 0.6)
def hum(d, f0, k=0.4):
    """small electric polisher"""
    t = tt(d); f = f0 * (1 + 0.02 * np.sin(2 * np.pi * 1.3 * t)); ph = 2 * np.pi * np.cumsum(f) / SR; return (0.5 * np.sin(ph) + 0.25 * np.sin(2 * ph) + 0.12 * np.sin(5 * ph) + k * hp(lp(rng.standard_normal(len(t)), 4500), 900)) * env(t, d, 0.12, 0.25)
def glass():
    """glass breaks: burst plus many small ringing shards"""
    t = tt(1.3); s = hp(rng.standard_normal(len(t)), 2600) * np.exp(-t / 0.035) * 0.9
    for i in range(34):
        t0 = 0.02 + 0.9 * rng.random() ** 1.7; f = 2600 + 5200 * rng.random(); u = np.maximum(0, t - t0); s += (t > t0) * np.sin(2 * np.pi * f * u) * np.exp(-u / (0.02 + 0.05 * rng.random())) * 0.22 * (1 - 0.6 * t0)
    return s
def zap():
    t = tt(0.16); f = 2400 * np.exp(-t / 0.05) + 500; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.04)
BU, B80, BL, BS = w('A', 'and'), w('B', 'in'), w('B', 'light'), w('B', 'but')
# every cut gets a soft whoosh
for t0 in (BU, E.T['B'], B80, BL, E.T['C'], E.T['D'], E.T['E'], E.T['F'], E.T['G'], E.T['H'], E.T['I'], E.T['K']):
    add(FX, whoosh(0.4), t0 - 0.32, 0.12)
# A night road: engine idles, surf; the new light switches on
d = rng_at(0, E.T['B']); add(FX, engine(d, 27, 0.15), 0.0, 0.030); add(FX, sea(d), 0.0, 0.05, -0.5); add(FX, thump(110, 50), 0.05, 0.22)
add(FX, solenoid(), w('A', 'new') - 0.03, 0.22); add(FX, thump(150, 60), w('A', 'new'), 0.2); add(FX, chime(), w('A', 'new') + 0.05, 0.12); add(FX, chime(), E.PART_S, 0.08)
# B promenade: glass lamp smashed, hammer bounces off plastic, sun races across the sky
add(FX, sea(rng_at(E.T['B'], E.T['C']), 1), E.T['B'], 0.06, -0.4); hit = w('B', 'glass') + 0.16; add(FX, glass(), hit, 0.30); add(FX, thump(170, 70), hit, 0.2)
h2 = w('B', 'tough') + 0.12; add(FX, thump(260, 110), h2, 0.35); add(FX, click(), h2, 0.25)
add(FX, wind_down(max(0.5, E.T['C'] - BS), 180, 520), BS, 0.05); add(FX, whoosh(0.9), BS, 0.10)
# C coat blocks the rays
add(FX, sea(rng_at(E.T['C'], E.T['E']), 2), E.T['C'], 0.03); add(FX, ping(1300), w('C', 'hard'), 0.09); [add(FX, zap(), w('C', 'blocks') - 0.6 + 0.21 * k, 0.05, 0.5 * (-1) ** k) for k in range(9)]
# D coat cracks and peels, chains snap
for k in range(9): add(FX, tick(), w('D', 'cracks') - 0.35 + 0.075 * k, 0.16, 0.4 * (-1) ** k)
add(FX, grind(0.5), w('D', 'peels') - 0.05, 0.05); add(FX, whoosh(0.5), w('D', 'peels') + 0.1, 0.08)
for k in range(7): add(FX, zap(), w('D', 'uv') + 0.22 * k, 0.07, 0.5 * (-1) ** k); add(FX, click(), w('D', 'snaps') - 0.1 + 0.16 * k, 0.12)
add(FX, wind_down(1.4, 420, 180), w('D', 'surface'), 0.04)
# E light scatters, meter falls
add(FX, solenoid(), E.T['E'] + 0.3, 0.12); add(FX, wind_down(1.5, 700, 220), w('E', 'scatters') - 0.2, 0.05); add(FX, thump(120, 50), w('E', 'glare'), 0.14)
# F sanding, polishing
P1 = w('F', 'then'); add(FX, sea(rng_at(E.T['F'], E.T['H'])), E.T['F'], 0.05, -0.4); add(FX, hum(rng_at(E.T['F'] + 0.2, P1 - 0.1), 155, 0.9), E.T['F'] + 0.2, 0.040); add(FX, hum(rng_at(P1, E.T['G'] - 0.1), 235, 0.35), P1, 0.034); add(FX, chime(), w('F', 'clear'), 0.12)
for k in ('finer', 'grit'): add(FX, pluck(900), w('F', k), 0.09)
# G bare plastic turns yellow again
add(FX, pluck(620), w('G', 'naked'), 0.1); add(FX, splash(0.45), w('G', 'coating'), 0.07); [add(FX, tick(), w('G', 'yellow') - 0.6 + 0.28 * k, 0.12) for k in range(7)]
# H test at night
d = rng_at(E.T['H'], E.T['I']); add(FX, sea(d, 1), E.T['H'], 0.05, -0.5); add(FX, engine(d, 27, 0.15), E.T['H'], 0.022); add(FX, solenoid(), w('H', '70'), 0.18); add(FX, pluck(760), w('H', '70'), 0.1); add(FX, solenoid(), w('H', '100'), 0.2); add(FX, chime(), w('H', '100'), 0.14)
# I question
add(FX, sea(rng_at(E.T['I'], E.T['K'])), E.T['I'], 0.05); add(FX, hum(0.7, 235, 0.35), w('I', 'sand') - 0.1, 0.035, -0.5); add(FX, clink(), w('I', 'new'), 0.1, 0.5)
# K teaser: cold engine idles in the snow, follow
d = rng_at(E.T['K'], E.DUR); add(FX, crank(0.7), E.T['K'] - 0.1, 0.05); add(FX, engine(d, 24, 0.25), E.T['K'] + 0.4, 0.05); add(FX, wind(d), E.T['K'], 0.05)
add(FX, pluck(800), E.FOLLOW_S - 0.3, 0.1, -0.4); add(FX, chime(), E.FOLLOW_S, 0.22)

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
