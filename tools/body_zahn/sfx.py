"""Sound design for 'How Your Body Works - Part 21: Why ice cream hurts your teeth' (no music bed, Content-ID rule 15.12.).  python3 sfx.py voice.mp3 -> mix.wav"""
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
def room(a, b, g=0.02): d = rng_at(a, b); add(FX, lp(rng.standard_normal(int(d * SR)), 240) * env(tt(d), d, 0.3, 0.4) * 2, a, g)      # quiet hum of the ice cream parlour

for t0 in (E.T['B'], E.T['C'], E.T['D'], E.T['E'], E.T['F'], E.T['G'], E.T['H'], E.T['I'], E.T['K'], w('C', 'full'), w('F', 'that'), w('H', 'once')):
    add(FX, whoosh(0.4), t0 - 0.32, 0.11)
room(E.T['B'], E.T['C']); room(E.T['E'], E.T['F']); room(E.T['I'], E.DUR)
# A scoop lands, lightning, clean tooth
add(FX, thump(110, 50), 0.62, 0.30); add(FX, zap(1.3), w('A', 'lightning') - 0.02, 0.16); add(FX, thump(80, 38), w('A', 'lightning'), 0.4)
for k, f in enumerate((1500, 1900, 2300)): add(FX, ping(f), w('A', 'perfectly') - 0.1 + 0.45 * k, 0.05)
add(FX, chime(), w('A', 'part'), 0.10)
# B cut open, hammer on enamel
add(FX, whoosh(0.9), w('B', 'tooth'), 0.12); add(FX, pluck(700), w('B', 'enamel'), 0.08)
for k, d in enumerate((0.05, 0.62, 1.19)): add(FX, clink(), w('B', 'hardest') + d, 0.26 - 0.04 * k); add(FX, click(), w('B', 'hardest') + d, 0.12)
add(FX, thump(90, 45), w('B', 'feels'), 0.2)
# C dentin, microscope, hair
add(FX, pluck(620), w('C', 'dentin'), 0.08); add(FX, whoosh(0.8), w('C', 'and'), 0.10); add(FX, pluck(900), w('C', 'tens'), 0.07); add(FX, thump(70, 40), w('C', 'than'), 0.3)
# D fluid, pulp
add(FX, liquid(rng_at(E.T['D'], w('D', 'the', 3)), 26), E.T['D'], 0.07)
for x in (w('D', 'pulp'), w('D', 'core'), w('D', 'vessels')): add(FX, heart(), x, 0.35)
# E sealed / open
add(FX, click(), w('E', 'sealed'), 0.18); add(FX, whoosh(0.7), w('E', 'pulls'), 0.09); add(FX, liquid(1.0, 12), w('E', 'lie'), 0.10); add(FX, pluck(420), w('E', 'open'), 0.09)
# F ice cream, fluid, nerve
add(FX, whoosh(0.6), w('F', 'arrives') - 0.6, 0.12); add(FX, thump(110, 50), w('F', 'arrives') - 0.05, 0.35); add(FX, wind_down(1.4, 1500, 500), w('F', 'cold'), 0.018); add(FX, liquid(2.6, 40), w('F', 'fluid'), 0.09)
add(FX, wind_down(0.5, 200, 330), w('F', 'tugs'), 0.05); add(FX, zap(0.8), w('F', 'fire'), 0.13); impulses(w('F', 'fire'), E.T['G'], 0.05)
# G sensor
add(FX, chime(), w('G', 'second'), 0.08); add(FX, ping(1300), w('G', 'sensor'), 0.09); add(FX, ping(1700), w('G', 'trpc5'), 0.07)
# H signal, pain, warm
impulses(E.T['H'], w('H', 'sharp'), 0.05); add(FX, zap(1.0), w('H', 'sharp'), 0.13); add(FX, thump(75, 36), w('H', 'sharp'), 0.45); add(FX, wind_down(1.6, 260, 390), w('H', 'warms'), 0.02); add(FX, liquid(1.6, 12), w('H', 'fluid'), 0.06); add(FX, chime(), w('H', 'fades'), 0.09)
# I question
add(FX, pluck(760), w('I', 'bite'), 0.10); add(FX, pluck(980), w('I', 'lick'), 0.10)
# K stomach
add(FX, liquid(2.2, 26), E.T['K'], 0.08); add(FX, growl(), w('K', 'growls'), 0.13); add(FX, chime(), E.FOLLOW_S, 0.16)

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
