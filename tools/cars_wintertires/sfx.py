"""Sound design for 'How Cars Work - Part 26: Winter tires' in the 3D look (no music bed, Content-ID rule 15.12.).  python3 sfx.py voice.mp3 -> mix.wav"""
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
# room tone per place, quiet under the voice
add(FX, wind(E.T['B']), 0.0, 0.05)
# every cut gets a soft whoosh
for t0 in (E.T['B'], E.T['C'], E.T['D'], E.T['E'], E.T['F'], E.T['G'], E.T['H'], E.T['I'], w('I', 'do'), E.T['K']):
    add(FX, whoosh(0.4), t0 - 0.32, 0.12)
# A both SUVs slide on ice, red stops first
add(FX, squeal(2.6, 3200, 6), 0.0, 0.05); add(FX, squeal(3.6, 2900, 5), 0.0, 0.04, 0.3); add(FX, grind(2.4), 0.0, 0.03)
add(FX, thump(120, 50), w('A', '30'), 0.2); add(FX, pluck(900), w('A', 'tires'), 0.12); add(FX, chime(), w('A', 'part'), 0.12)
# B workshop gets cold, hard rubber
add(FX, wind(rng_at(E.T['B'], E.T['C'])), E.T['B'], 0.04); add(FX, wind_down(1.6, 320, 140), w('B', 'below'), 0.025); add(FX, ping(1100), w('B', '45'), 0.1)
add(FX, clink(), w('B', 'hard'), 0.14); add(FX, clink(), w('B', 'puck'), 0.12); add(FX, whoosh(0.5), w('B', 'slides'), 0.1)
# C compound: soft vs hard
add(FX, pluck(700), w('C', 'softer'), 0.1); add(FX, ping(1500), w('C', 'silica'), 0.08); add(FX, ping(1700), w('C', 'silica') + 0.15, 0.06); add(FX, thump(130, 60), w('C', '20'), 0.18)
# D sipes roll over ice
add(FX, road(rng_at(E.T['D'], E.T['E']), 380), E.T['D'], 0.025)
for k in range(8):
    add(FX, tick(), w('D', 'bite') + 0.12 * k, 0.05)
add(FX, pluck(850), w('D', 'sipes'), 0.1); add(FX, chime(), w('D', 'claws'), 0.08)
# E snow fills the grooves
add(FX, road(rng_at(E.T['E'], E.T['F']), 300), E.T['E'], 0.02); add(FX, splash(0.6), w('E', 'fill'), 0.05); add(FX, pluck(800), w('E', 'grips'), 0.1); add(FX, chime(), w('E', 'holds'), 0.1)
# F ice test replay
tb = w('F', 'stop') - 0.4; add(FX, squeal(2.6, 3200, 6), tb, 0.05); add(FX, squeal(3.6, 2900, 5), tb, 0.04, 0.3); add(FX, thump(120, 50), w('F', 'percent'), 0.2)
# G steering in snow
d = rng_at(E.T['G'], E.T['H']); add(FX, engine(d, 40), E.T['G'], 0.025); add(FX, road(d, 420), E.T['G'], 0.04); add(FX, pluck(900), w('G', 'turns'), 0.1); add(FX, grind(1.2), w('G', 'sliding'), 0.04)
# H symbol
add(FX, chime(), w('H', 'mountain'), 0.12); add(FX, ping(1300), w('H', 'passed'), 0.1)
# I spring, question
add(FX, whoosh(0.5), w('I', 'spring') - 0.3, 0.12); add(FX, pluck(800), w('I', 'heat'), 0.1); add(FX, chime(), w('I', 'run'), 0.1); add(FX, wind(2.4), w('I', 'do'), 0.05)
# K fogging windshield, follow
add(FX, wind(2.5), E.T['K'], 0.04); add(FX, pluck(800), E.FOLLOW_S - 0.3, 0.1, -0.4); add(FX, chime(), E.FOLLOW_S, 0.22)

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
