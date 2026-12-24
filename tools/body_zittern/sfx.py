"""Sound design for 'How Your Body Works - Part 20: Why you shiver' (no music bed, Content-ID rule 15.12.).  python3 sfx.py voice.mp3 -> mix.wav"""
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

wind_bed = lambda a, b, g=0.05: add(FX, wind(rng_at(a, b)), a, g)
# ambience: cold wind in the street (not under the microscope or in the mouth)
wind_bed(0, E.T['D'] + 1.8, 0.035); wind_bed(w('D', 'that') - 0.1, E.T['H'], 0.05); wind_bed(w('H', 'once') - 0.1, E.DUR, 0.04)
for t0 in (E.T['B'], E.T['C'], E.T['D'], E.T['E'], E.T['F'], E.T['G'], E.T['H'], E.T['I'], E.T['K'], w('A', 'nobody'), w('D', 'blood'), w('E', 'in'), w('H', 'once')):
    add(FX, whoosh(0.4), t0 - 0.32, 0.10)
# A shaking block, who did?
add(FX, tremble(3.0), 0.0, 0.10); add(FX, tremble(2.0), w('A', 'nobody'), 0.10); add(FX, ping(1500), w('A', 'who'), 0.06); add(FX, chime(), w('A', 'part'), 0.10)
# B cut open, sensors fire
add(FX, whoosh(0.9), w('B', 'cut'), 0.12); add(FX, pluck(700), w('B', 'nerve'), 0.08); add(FX, ping(1800), w('B', 'cold'), 0.07); add(FX, zap(0.7), w('B', 'fire'), 0.11); impulses(w('B', 'fire'), E.T['C'] + 2.0, 0.05)
# C brain, thermostat
add(FX, thump(80, 40), w('C', 'brain'), 0.25); add(FX, chime(), w('C', 'hypothalamus'), 0.09); add(FX, click(), w('C', 'thermostat'), 0.2); add(FX, click(), w('C', '986'), 0.2)
# D vessels squeeze
add(FX, liquid(rng_at(w('D', 'blood'), w('D', 'that')), 30), w('D', 'blood'), 0.08); add(FX, wind_down(0.8, 420, 220), w('D', 'squeeze'), 0.05); add(FX, thump(70, 36), w('D', 'pale'), 0.2)
# E goosebumps
for k in range(6): add(FX, pluck(900 + 120 * k), w('E', 'pull') + 0.12 * k, 0.05)
add(FX, chime(), w('E', 'goosebumps'), 0.10); add(FX, wind(1.6), w('E', 'furry'), 0.06)
# F lever, shivering
add(FX, click(), w('F', 'lever') - 0.15, 0.25); add(FX, thump(60, 32), w('F', 'lever') + 0.1, 0.5); add(FX, tremble(rng_at(w('F', 'tighten'), E.T['H'])), w('F', 'tighten') - 0.1, 0.24)
# G heat
add(FX, wind_down(1.5, 260, 520), w('G', 'energy'), 0.03); add(FX, chime(), w('G', 'heat'), 0.09)
# H chattering teeth, switched off
add(FX, chatter(rng_at(w('H', 'jaw'), w('H', 'once'))), w('H', 'jaw') - 0.1, 0.30); add(FX, wind_down(1.2, 500, 180), w('H', 'switches'), 0.05); add(FX, click(), w('H', 'off'), 0.25)
# I question
add(FX, pluck(760), w('I', 'goosebumps'), 0.10); add(FX, pluck(980), w('I', 'shivers'), 0.10)
# K teaser
add(FX, zap(0.6), w('K', 'hurts'), 0.10); add(FX, chime(), E.FOLLOW_S, 0.16)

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
