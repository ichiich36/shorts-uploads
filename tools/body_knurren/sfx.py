"""Sound design for 'How Your Body Works - Part 22: Why your stomach growls' (no music bed, Content-ID rule 15.12.).  python3 sfx.py voice.mp3 -> mix.wav"""
import math, os, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import lfilter
import render as E
SR = 48000
N = int(math.ceil(E.DUR * SR)) + SR
FX = np.zeros((N, 2)); MU = np.zeros((N, 2))
rng = np.random.default_rng(22)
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


def wind(d):
    t = tt(d); return lp(rng.standard_normal(len(t)), 380) * 2.0 * env(t, d, 0.5, 0.8)

w = E.ws
def rng_at(a, b): return max(0.1, b - a)
def zap(d=0.9):
    """electric discharge: crackling noise + buzzing tone"""
    t = tt(d); c = (rng.random(len(t)) < 0.012) * rng.standard_normal(len(t)) * 5; n = hp(rng.standard_normal(len(t)), 2500) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 52 * t)))
    return (lp(c, 7000) + 0.45 * n + 0.35 * np.sign(np.sin(2 * np.pi * 104 * t))) * np.exp(-t / (d * 0.30)) * env(t, d, 0.004, 0.2)
def bubble(f=300):
    t = tt(0.11); return np.sin(2 * np.pi * np.cumsum(f * (1 + 6 * t)) / SR) * np.exp(-t / 0.035) * env(t, 0.11, 0.006, 0.03)
def liquid(d, n):
    """many small bubbles"""
    s = np.zeros(int(d * SR) + SR)
    for x in np.sort(rng.random(n)) * d:
        b = bubble(rng.uniform(180, 620)) * rng.uniform(0.3, 1); i = int(x * SR); s[i:i + len(b)] += b
    return s
def heart():
    t = tt(0.5); return np.sin(2 * np.pi * 52 * t) * np.exp(-t / 0.07) + np.where(t > 0.2, 0.7 * np.sin(2 * np.pi * 46 * (t - 0.2)) * np.exp(-np.maximum(0, t - 0.2) / 0.07), 0)
def growl(d=1.3):
    """stomach growl: low wobbling gurgle"""
    t = tt(d); f = 70 + 28 * np.sin(2 * np.pi * 2.3 * t) + 14 * np.sin(2 * np.pi * 7.1 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + 0.6 * np.sin(2 * ph) + 0.35 * np.sin(3 * ph)) * (0.55 + 0.45 * np.sin(2 * np.pi * 11 * t)) * env(t, d, 0.1, 0.4)
def impulses(t0, t1, g):
    for k in range(int((t1 - t0) / 0.11)): add(FX, tick(), t0 + 0.11 * k, g, 0.5 * math.sin(k))
def tremble(d, g=1.0):
    """shivering muscle: low rumble with a fast flutter"""
    t = tt(d); x = lp(rng.standard_normal(len(t)), 160) * 3 * (0.55 + 0.45 * np.sin(2 * np.pi * 9 * t)); return x * env(t, d, 0.15, 0.3) * g
def chatter(d):
    s = np.zeros(int(d * SR) + SR)
    for k in range(int(d / 0.125)): c = click(); i = int(k * 0.125 * SR); s[i:i + len(c)] += c * (0.7 + 0.3 * rng.random())
    return s

def rain(d):
    """soft rain on the window: filtered noise with single drops"""
    t = tt(d); n = lp(hp(rng.standard_normal(len(t)), 900), 5200) * 0.5; c = lp((rng.random(len(t)) < 0.0009) * rng.standard_normal(len(t)) * 12, 2600); return (n + c) * env(t, d, 0.5, 0.6)
def rumble(d, deep=1.0):
    """real-sounding growl: a wobbling tone that jumps, with gas bubbles breaking through liquid"""
    t = tt(d); k = np.cumsum(rng.standard_normal(len(t))) ; k = lp(k - k.mean(), 4); k = k / (np.abs(k).max() + 1e-9)
    f = deep * (92 + 46 * k + 18 * np.sin(2 * np.pi * 3.1 * t) + 9 * np.sin(2 * np.pi * 8.7 * t)); ph = 2 * np.pi * np.cumsum(f) / SR
    pulse = 0.5 + 0.5 * np.tanh(3 * np.sin(2 * np.pi * np.cumsum(15 + 7 * k) / SR)); s = (np.sin(ph) + 0.7 * np.sin(2 * ph + 0.4) + 0.45 * np.sin(3 * ph) + 0.25 * np.sin(5 * ph)) * (0.25 + 0.75 * pulse)
    return (s + 0.55 * liquid(d, int(34 * d))[:len(t)]) * env(t, d, 0.08, 0.35)
def drumhit(f0=88, dec=0.32, tone=1.0):
    t = tt(1.1); return (np.sin(2 * np.pi * (f0 * t + 9 * (1 - np.exp(-t / 0.04)))) * np.exp(-t / dec) + 0.35 * tone * np.sin(2 * np.pi * f0 * 1.59 * t) * np.exp(-t / (dec * 0.6)) + 0.25 * lp(rng.standard_normal(len(t)), 1800) * np.exp(-t / 0.02)) * env(t, 1.1, 0.003, 0.2)
def sweep_brush():
    t = tt(0.30); return lp(hp(rng.standard_normal(len(t)), 1400), 6500) * np.sin(np.pi * t / 0.30) ** 2
def flutter(d=0.9):
    t = tt(d); return hp(rng.standard_normal(len(t)), 1800) * (0.5 + 0.5 * np.sin(2 * np.pi * 19 * t)) ** 3 * env(t, d, 0.03, 0.5)

room = lambda a, b, g=0.020: add(FX, rain(rng_at(a, b)), a, g)
# ambience: rain on the library window; under the skin a soft gurgle
room(0, w('C', 'thin')); room(w('C', 'about') - 0.1, E.T['D']); room(E.T['E'], w('G', 'its')); room(w('G', 'every') - 0.1, w('G', 'strong')); room(w('H', 'then') - 0.1, E.DUR)
for a, b, g in ((E.T['D'], E.T['E'], 0.09), (w('G', 'its'), w('G', 'every'), 0.05), (w('G', 'strong'), E.T['H'] + 2.4, 0.05)): add(FX, liquid(rng_at(a, b), int(13 * (b - a))), a, g)
for t0 in (E.T['B'], w('B', 'they'), E.T['D'], E.T['E'], E.T['F'], w('F', 'food'), w('F', 'like'), E.T['G'], w('G', 'its'), w('G', 'every'), w('G', 'strong'), E.T['H'], w('H', 'then'), E.T['I'], E.T['K'], w('C', 'between'), w('C', 'about'), w('D', 'through')):
    add(FX, whoosh(0.4), t0 - 0.32, 0.09)
# A silence, a clock, then the roar; the sign falls, paper flies
for k in range(5): add(FX, click(), 0.15 + 0.5 * k, 0.05)
add(FX, rumble(1.5, 0.85), w('A', 'roars') - 0.08, 0.17); add(FX, flutter(), w('A', 'roars') + 0.1, 0.05); add(FX, clink(), w('A', 'roars') + 0.58, 0.16); add(FX, rumble(1.7), w('A', 'growl') - 0.1, 0.08); add(FX, chime(), E.PART_S, 0.09)
# B open it, layers, waves
add(FX, whoosh(0.9), w('B', 'cut') + 0.05, 0.14); add(FX, thump(80, 40), w('B', 'muscle'), 0.18)
for k in ('three', 'layers', 'of'): add(FX, pluck(700), w('B', k), 0.08)
add(FX, liquid(3.0, 26), w('B', 'they'), 0.07)
# C zoom, cells, pacemaker
add(FX, whoosh(0.8), w('C', 'zoom') + 0.1, 0.16); add(FX, whoosh(0.6), w('C', 'lie'), 0.08); add(FX, ping(1400), w('C', 'pacemaker'), 0.08)
for k in range(4): add(FX, heart(), w('C', 'set') + 0.36 * k, 0.14)
for k in range(3): add(FX, pluck(620 + 130 * k), w('C', 'about') + 0.10 + 0.27 * k, 0.09)
# D squeeze: food, juice, air, gap, growl
add(FX, pluck(560), w('D', 'food'), 0.08); add(FX, drip(), w('D', 'juice'), 0.12); add(FX, pluck(900), w('D', 'swallowed'), 0.08); add(FX, rumble(1.1, 1.5), w('D', 'narrow') - 0.1, 0.06)
add(FX, pluck(900), w('D', 'air', 2), 0.08); add(FX, drip(), w('D', 'liquid'), 0.12); add(FX, rumble(1.2), w('D', 'growl') + 0.05, 0.14)
# E small intestine
add(FX, rumble(2.0, 1.25), w('E', 'small') + 0.05, 0.08)
# F louder when hungry: muffled drum, hollow drum
add(FX, rumble(1.6, 0.9), w('F', 'louder'), 0.09)
for d in (0, 0.62, 1.15): add(FX, lp(drumhit(70, 0.05, 0), 260), w('F', 'drum') + d, 0.45)
for x in (w('F', 'empty') + 0.05, w('F', 'drum', 2), w('F', 'hollow') + 0.05): add(FX, drumhit(84, 0.38), x, 0.26)
# G cleaning shift: the broom
for a, b in ((w('G', 'its') + 0.1, w('G', 'every') - 0.2), (w('G', 'strong'), E.T['H'] - 0.2)):
    x = a
    while x < b: add(FX, sweep_brush(), x, 0.11, 0.2); x += 2 * math.pi / 9
add(FX, chime(), w('G', 'cleaning'), 0.08); add(FX, click(), w('G', '90'), 0.2); add(FX, rumble(1.7, 0.9), w('G', '90'), 0.06)
# H motilin, eating stops it
add(FX, ping(1700), w('H', 'motilin'), 0.09)
for k in range(9): add(FX, bubble(240 + 40 * (k % 4)), w('H', 'then') + 0.25 + 0.15 * k, 0.14)
add(FX, wind_down(0.9, 420, 130), w('H', 'cleaning'), 0.05); add(FX, click(), w('H', 'stops') + 0.2, 0.22)
# I question
add(FX, pluck(760), w('I', 'class'), 0.10); add(FX, pluck(980), w('I', 'bed'), 0.10)
# K teaser: drops
for k in range(7): add(FX, drip(), w('K', 'why') + 0.36 * k, 0.09, 0.4 * math.sin(k * 2))
add(FX, chime(), E.FOLLOW_S, 0.15)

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
