"""Sound design for 'How Cars Work - Part 30: Brake pedal shakes?' in the 3D look (no music bed, Content-ID rule 15.12.).  python3 sfx.py voice.mp3 -> mix.wav"""
import math, os, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import lfilter
import render as E
SR = 48000
N = int(math.ceil(E.DUR * SR)) + SR
FX = np.zeros((N, 2)); MU = np.zeros((N, 2))
rng = np.random.default_rng(30)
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
A1, A2, B1, B2, C1, C2, D1, E1, E2, F1, G1, G2, H1 = w('A', 'sometimes'), w('A', 'and'), w('B', 'the', 2), w('B', 'so'), w('C', 'up'), w('C', 'you'), w('D', 'press'), w('E', 'you'), w('E', "that's"), w('F', 'one'), w('G', 'every'), w('G', 'and'), w('H', 'the')
# every cut gets a soft whoosh
for t0 in (A1, A2, E.PART_S, T['B'], B1, B2, T['C'], C1, C2, T['D'], D1, T['E'], E1, E2, T['F'], F1, T['G'], G1, G2, T['H'], H1, T['I'], T['K']):
    add(FX, whoosh(0.4), t0 - 0.42, 0.10)
def buzz(a, b, hz, g, pan=0.0):
    """the pedal shudders: a row of short dull knocks"""
    for k in range(int((b - a) * hz)): add(FX, thump(95, 55), a + k / hz, g * (0.85 + 0.15 * (-1) ** k), pan)
def drive(a, b, f=36, wet=0.05, eng=0.035):
    add(FX, engine(rng_at(a, b), f, 0.12), a, eng); add(FX, wet_road(rng_at(a, b)), a, wet)
# A the pedal shudders, wet autumn road, the disc on its stand
add(FX, thump(110, 50), 0.05, 0.22); buzz(0.0, A1 - 0.1, 9, 0.12); add(FX, road(A1, 300), 0.0, 0.035)
drive(A1 - 0.1, A2 - 0.1, 34, 0.07); add(FX, chime(), w('A', 'normal'), 0.09); add(FX, hum(rng_at(A2, E.PART_S), 150, 0.15), A2 - 0.1, 0.018); add(FX, pluck(520), w('A', 'worn'), 0.10); add(FX, wind_down(0.8, 380, 220), w('A', "can't"), 0.045)
drive(E.PART_S - 0.1, T['B'], 38); add(FX, chime(), E.PART_S, 0.08)
# B the pumpkin rolls out, hard braking, the wheel is about to lock
drive(T['B'] - 0.1, w('B', 'brake'), 40, 0.04)
for k in range(6): add(FX, thump(150, 80), T['B'] + 0.3 + 0.17 * k, 0.07, 0.6 - 0.2 * k)
b = w('B', 'brake'); add(FX, tyre(rng_at(b, B1), 1050), b, 0.040); add(FX, wet_road(rng_at(b, T['C'])), b, 0.10); add(FX, splash(0.7), b + 0.1, 0.10); add(FX, splash(0.6), B1 + 0.2, 0.09, 0.4)
add(FX, wind_down(1.6, 520, 120), w('B', 'wheel'), 0.05); add(FX, tyre(0.9, 900), w('B', 'about'), 0.035); add(FX, pump(rng_at(w('B', 'abs'), T['C'])), w('B', 'abs'), 0.05)
# C valves click, fluid runs, the pump hums
add(FX, hum(rng_at(T['C'], C2), 95, 0.12), T['C'], 0.022); add(FX, flow(rng_at(w('C', 'drop'), C2)), w('C', 'drop'), 0.09)
for t0 in (w('C', 'tiny') + 0.05, w('C', 'valves'), w('C', 'drop'), w('C', 'bring')): add(FX, solenoid(), t0, 0.16, 0.2)
add(FX, wind_down(0.6, 420, 240), w('C', 'drop'), 0.05); add(FX, wind_down(0.6, 240, 420), w('C', 'bring'), 0.05)
for k in range(int((C2 - C1) * 5.2)): add(FX, solenoid(), C1 + k / 5.2, 0.11, 0.35 * (-1) ** k)
add(FX, chime(), w('C', '15'), 0.09); buzz(C2 - 0.1, T['D'] - 0.1, 12, 0.12); add(FX, pump(rng_at(C2, T['D'])), C2, 0.03)
# D stay on the pedal, steer around the pumpkin
buzz(T['D'], D1 - 0.1, 11, 0.06); add(FX, pluck(420), w('D', 'lift'), 0.10); add(FX, pluck(380), w('D', 'pump'), 0.10); add(FX, thump(130, 60), D1, 0.16); add(FX, pump(rng_at(D1, T['E'])), D1, 0.045); add(FX, wet_road(rng_at(D1, T['E'])), D1, 0.10); add(FX, tyre(0.8, 1000), w('D', 'and', 2), 0.035, 0.3); add(FX, chime(), w('D', 'steer'), 0.09)
# E gentle stop at the red light, slow pulsing
drive(T['E'] - 0.1, E1, 30, 0.04); add(FX, wet_road(rng_at(E1, E2)), E1, 0.045); add(FX, engine(rng_at(E1, E2), 25, 0.12), E1, 0.03); add(FX, pluck(700), T['E'] + 0.9, 0.08); add(FX, squeal(0.9, 2900), w('E', 'gently') + 0.4, 0.010)
buzz(w('E', 'pedal') - 0.05, E2 - 0.1, 2.4, 0.16); buzz(E2, T['F'] - 0.1, 2.1, 0.18); add(FX, pluck(400), w('E', 'not'), 0.10)
# F the disc turns, the gauge needle twitches
add(FX, hum(rng_at(T['F'], T['G']), 140, 0.15), T['F'], 0.020); add(FX, clink(), w('F', 'disc'), 0.07); add(FX, pluck(420), w('F', 'warped'), 0.09); add(FX, zap(), w('F', 'but'), 0.05); add(FX, chime(), w('F', 'uneven'), 0.08)
for k in range(9): add(FX, tick(), w('F', 'spot') + 0.10 * k, 0.12, -0.3)
add(FX, ping(), w('F', 'thicker'), 0.09)
# G hair, then the thick spot pushes the piston and the pedal kicks
add(FX, pluck(900), w('G', 'thousandth'), 0.09); add(FX, pluck(1100), w('G', 'hair'), 0.09); add(FX, hum(rng_at(G1, G2), 120, 0.2), G1, 0.022)
add(FX, grind(0.45), w('G', 'spot') + 0.2, 0.06); add(FX, thump(120, 55), w('G', 'pushes') + 0.1, 0.20); add(FX, flow(rng_at(w('G', 'piston'), G2)), w('G', 'piston'), 0.10); buzz(G2 + 0.06, T['H'] - 0.15, 11.5 / 2 / math.pi, 0.24)
# H one loose nut, the disc wobbles
add(FX, hum(rng_at(T['H'], T['I']), 70, 0.1), T['H'], 0.012)
for k in range(5): add(FX, click(), T['H'] + 0.4 + 0.24 * k, 0.12, -0.3)
for k in range(3): add(FX, clink(), w('H', 'loose') + 0.16 * k, 0.09, 0.2)
for k in range(5): add(FX, grind(0.28), H1 + 0.2 + 0.68 * k, 0.05)
add(FX, ping(), w('H', 'unevenly'), 0.08)
# I two answers
add(FX, clink(), w('I', 'machine'), 0.09, -0.5); add(FX, clink(), w('I', 'replace'), 0.09, 0.5); add(FX, pluck(620), w('I', 'machine'), 0.08, -0.5); add(FX, pluck(820), w('I', 'replace'), 0.08, 0.5); add(FX, chime(), w('I', 'tell'), 0.08)
# K waiting at the red light, the selector clicks into neutral
d = rng_at(T['K'], E.DUR); add(FX, engine(d, 23, 0.15), T['K'], 0.035); add(FX, wind(d), T['K'], 0.04, -0.4); add(FX, click(), w('K', 'shift'), 0.14); add(FX, solenoid(), w('K', 'neutral'), 0.12)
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
