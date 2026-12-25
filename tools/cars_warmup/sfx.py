"""Sound design for 'How Cars Work - Part 29: Warm up your car?' in the 3D look (no music bed, Content-ID rule 15.12.).  python3 sfx.py voice.mp3 -> mix.wav"""
import math, os, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import lfilter
import render as E
SR = 48000
N = int(math.ceil(E.DUR * SR)) + SR
FX = np.zeros((N, 2)); MU = np.zeros((N, 2))
rng = np.random.default_rng(29)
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
def scrape(d=0.42):
    """plastic scraper on ice: gritty band-passed noise with a stick-slip rattle"""
    t = tt(d); n = hp(lp(rng.standard_normal(len(t)), 5200), 1500)
    return n * (0.55 + 0.45 * np.sin(2 * np.pi * 34 * t)) * env(t, d, 0.05, 0.12)
def spray(d=0.10):
    t = tt(d); return hp(rng.standard_normal(len(t)), 3500) * env(t, d, 0.008, 0.05)
def beep(f=2350):
    t = tt(0.09); return np.sin(2 * np.pi * f * t) * env(t, 0.09, 0.005, 0.03)
def flow(d):
    """oil running through the channels: low, slow bubbling"""
    t = tt(d); return lp(rng.standard_normal(len(t)), 420) * (0.6 + 0.4 * np.sin(2 * np.pi * 5.5 * t)) * env(t, d, 0.15, 0.3)
T = E.T
WASH, E1, F1, G1 = w('A', 'wash'), w('E', 'now'), w('F', 'low'), w('G', 'and')
# every cut gets a soft whoosh
for t0 in (WASH, T['B'], T['C'], T['D'], T['E'], E1, T['F'], F1, T['G'], G1, T['I'], T['K']):
    add(FX, whoosh(0.4), t0 - 0.32, 0.12)
# A cold morning: engine idles roughly, wind, the clock ticks
add(FX, engine(WASH + 0.2, 24, 0.25), 0.0, 0.045); add(FX, wind(T['B']), 0.0, 0.05, -0.4); add(FX, thump(110, 50), 0.05, 0.22)
for k in range(10): add(FX, tick(), 1.2 + 0.36 * k, 0.12, 0.4)
add(FX, chime(), w('A', 'minutes') - 0.05, 0.08)
for k in range(8): add(FX, drip(), WASH + 0.15 + 0.27 * k, 0.10, 0.5 * (-1) ** k)
add(FX, chime(), E.PART_S, 0.08)
# B open engine turns, injectors spray
add(FX, engine(rng_at(T['B'], T['C']), 21, 0.2), T['B'], 0.030); add(FX, wind(rng_at(T['B'], T['C'])), T['B'], 0.03)
add(FX, pluck(620), w('B', 'evaporate'), 0.08); add(FX, pluck(840), w('B', 'rich'), 0.09)
for k in range(7): add(FX, spray(), w('B', 'injectors') + 0.24 * k, 0.09, 0.4 * (-1) ** k)
# C drops hit the wall, film gets thin, rings slide
for k in range(10): add(FX, drip(), w('C', 'hits') - 0.1 + 0.33 * k, 0.09, 0.5 * (-1) ** k)
add(FX, pluck(700), w('C', 'solvent'), 0.09); add(FX, wind_down(1.1, 420, 200), w('C', 'thins'), 0.045); add(FX, grind(0.9), w('C', 'rings') - 0.1, 0.05); add(FX, clink(), w('C', 'rings'), 0.07)
# D still idling, hardly any heat
d = rng_at(T['D'], T['E']); add(FX, engine(d, 24, 0.25), T['D'], 0.040); add(FX, wind(d), T['D'], 0.05); add(FX, wind_down(0.6, 260, 190), w('D', 'little'), 0.05)
# E start, 30 seconds, oil reaches everything
st = w('E', 'start'); add(FX, solenoid(), st - 0.08, 0.2); add(FX, crank(0.65), st, 0.06); add(FX, engine(rng_at(st + 0.55, T['F']), 27, 0.15), st + 0.55, 0.040)
for k in range(6): add(FX, tick(), w('E', '30') - 0.5 + 0.2 * k, 0.14, 0.3)
add(FX, chime(), w('E', '30') + 0.55, 0.10); add(FX, flow(rng_at(w('E', 'pump'), T['F'])), w('E', 'pump'), 0.10); add(FX, pluck(760), w('E', 'bearing'), 0.09); add(FX, pluck(940), w('E', 'camshafts'), 0.09)
# F calm drive on the pass road
d = rng_at(T['F'], T['G']); add(FX, engine(d, 38, 0.12), T['F'], 0.040); add(FX, road(d, 420), T['F'], 0.05); add(FX, chime(), w('F', 'load') + 0.3, 0.07); add(FX, chime(), w('F', 'minutes'), 0.09)
# G carburetor sucks air, then the scraper
d = rng_at(T['G'], G1); add(FX, engine(d, 19, 0.3), T['G'], 0.045); add(FX, wind(d), T['G'], 0.05); add(FX, wind(rng_at(G1, T['I'])), G1, 0.05)
for k in range(4): add(FX, scrape(), G1 + 0.35 + 0.62 * k, 0.10, 0.3 * (-1) ** k)
# I remote start beeps and the engine fires
d = rng_at(T['I'], T['K']); rs = w('I', 'remote'); add(FX, wind(d), T['I'], 0.05); add(FX, beep(), rs, 0.10, -0.5); add(FX, beep(), rs + 0.14, 0.10, -0.5); add(FX, crank(0.4), rs + 0.2, 0.04); add(FX, engine(rng_at(rs + 0.5, T['K']), 27, 0.15), rs + 0.5, 0.035); add(FX, pluck(800), w('I', 'straight'), 0.09, 0.5)
# K teaser: the brake pedal shudders, follow
d = rng_at(T['K'], E.DUR); add(FX, road(d, 300), T['K'], 0.035); add(FX, thump(120, 50), T['K'] + 0.45, 0.14)
for k in range(24): add(FX, thump(95, 55), w('K', 'brake') + 0.12 * k, 0.07, 0.3 * (-1) ** k)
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
