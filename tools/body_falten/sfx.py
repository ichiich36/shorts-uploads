"""Sound design for 'How Your Body Works - Part 23: Why your fingers wrinkle in water' (no music bed, Content-ID rule 15.12.).  python3 sfx.py voice.mp3 -> mix.wav"""
import math, os, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import lfilter
import render as E
SR = 48000
N = int(math.ceil(E.DUR * SR)) + SR
FX = np.zeros((N, 2)); MU = np.zeros((N, 2))
rng = np.random.default_rng(23)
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
def impulses(t0, t1, g):
    for k in range(int((t1 - t0) / 0.11)): add(FX, tick(), t0 + 0.11 * k, g, 0.5 * math.sin(k))
def pool(d):
    """small waves lapping at the pool edge"""
    t = tt(d); n = lp(hp(rng.standard_normal(len(t)), 300), 1900); sw = 0.45 + 0.35 * np.sin(2 * np.pi * 0.42 * t) + 0.2 * np.sin(2 * np.pi * 0.97 * t + 1); return (n * sw ** 2 * 1.6 + 0.10 * liquid(d, int(3 * d))[:len(t)]) * env(t, d, 0.4, 0.5)
def squish(d=0.45, f=900):
    """wet sponge / rubbery squeeze"""
    t = tt(d); n = lp(hp(rng.standard_normal(len(t)), 250), f) * (0.6 + 0.4 * np.sin(2 * np.pi * 27 * t)); return (2.2 * n + 0.5 * liquid(d, 9)[:len(t)]) * env(t, d, 0.03, 0.25)
def stretch(d=0.8, f0=180, f1=420):
    """something pulled tight: a creaking tone that rises"""
    t = tt(d); f = f0 + (f1 - f0) * t / d; ph = 2 * np.pi * np.cumsum(f * (1 + 0.03 * np.sin(2 * np.pi * 31 * t))) / SR; return (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.3 * np.sin(3 * ph)) * (0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 38 * t))) * env(t, d, 0.05, 0.2)
def buzzer():
    t = tt(0.42); return lp(np.sign(np.sin(2 * np.pi * 148 * t)) + np.sign(np.sin(2 * np.pi * 157 * t)), 1500) * env(t, 0.42, 0.005, 0.08)
def crackle(d, n=40):
    s = np.zeros(int(d * SR) + SR)
    for x in rng.random(n) * d: c = tick() * rng.uniform(0.3, 1); i = int(x * SR); s[i:i + len(c)] += c
    return s
def snip():
    """scissors: two blades sliding, then the click"""
    t = tt(0.20); a = hp(rng.standard_normal(len(t)), 3800) * (t / 0.20) ** 2 * env(t, 0.20, 0.02, 0.01); c = click(); s = np.zeros(int(0.5 * SR)); s[:len(a)] += 0.6 * a; i = int(0.18 * SR); m = min(len(c), len(s) - i); s[i:i + m] += c[:m]; return s
def squeak(f=900):
    """rubber duck"""
    t = tt(0.30); f = f * (1 + 0.55 * np.sin(np.pi * t / 0.30)); ph = 2 * np.pi * np.cumsum(f) / SR; return (np.sin(ph) + 0.45 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)) * env(t, 0.30, 0.015, 0.08)
def tyre(d):
    t = tt(d); return (lp(hp(rng.standard_normal(len(t)), 700), 4800) * 0.7 + lp(rng.standard_normal(len(t)), 220) * 1.8) * env(t, d, 0.35, 0.5)

water = lambda a, b, g=0.050: add(FX, pool(rng_at(a, b)), a, g)
# ambience: the pool; under the skin a soft gurgle
water(0, E.T['D']); water(E.T['E'] - 0.1, w('E', 'squeeze') - 0.2); water(E.T['F'] - 0.1, E.DUR)
for a, b, g in ((E.T['D'], E.T['E'], 0.07), (w('E', 'squeeze') - 0.2, E.T['F'], 0.06)): add(FX, liquid(rng_at(a, b), int(12 * (b - a))), a, g)
for t0 in (w('A', 'most'), w('A', 'your', 2), E.T['B'], w('B', 'soft'), w('B', 'and'), E.T['C'], w('C', 'those'), w('C', 'after'), E.T['D'], E.T['E'], w('E', 'squeeze'), w('E', 'and'), E.T['F'], w('F', 'like'), E.T['G'], w('G', 'the', 3), E.T['H'], w('H', 'the'), w('H', 'like'), E.T['I'], E.T['K']):
    add(FX, whoosh(0.4), t0 - 0.30, 0.09)
# A fingers fold up out of the water; sponge; wrong; nerve
add(FX, liquid(1.4, 18), 0.0, 0.10); add(FX, stretch(1.3, 120, 260), 0.25, 0.030)
for k in range(6): add(FX, drip(), 0.35 + 0.30 * k, 0.08, 0.5 * math.sin(k * 2.1))
for k in range(6): add(FX, drip(), w('A', 'think') + 0.27 * k, 0.07, 0.4 * math.sin(k * 1.7))
add(FX, squish(0.9, 700), w('A', 'soaks'), 0.09); add(FX, buzzer(), w('A', 'wrong'), 0.09); add(FX, squish(0.5, 1500), w('A', 'wrong'), 0.16)
add(FX, zap(0.9), w('A', 'nerves') - 0.05, 0.06); add(FX, chime(), E.PART_S, 0.09)
# B cut open, layers
add(FX, whoosh(0.9), w('B', 'cut') + 0.10, 0.15); add(FX, thump(90, 45), w('B', 'open') + 0.35, 0.14)
add(FX, pluck(560), w('B', 'thick'), 0.09); add(FX, squish(0.35, 600), w('B', 'soft'), 0.10); add(FX, heart(), w('B', 'tiny'), 0.15); add(FX, heart(), w('B', 'tiny') + 0.75, 0.13); add(FX, click(), w('B', 'bone'), 0.20); add(FX, pluck(420), w('B', 'bone'), 0.08)
# C into the skin, ducts, water comes in
add(FX, whoosh(1.0), w('C', 'zoom') + 0.05, 0.17); add(FX, ping(1300), w('C', 'sweat'), 0.07)
for k in range(12): add(FX, bubble(420 + 45 * (k % 6)), w('C', 'hundreds') + 0.09 * k, 0.10, 0.5 * math.sin(k))
for k in range(6): add(FX, drip(), w('C', 'after') + 0.22 * k, 0.09, 0.5 * math.sin(k * 2))
add(FX, liquid(2.2, 34), w('C', 'minutes') + 0.2, 0.12)
# D salt drifts away, the nerve fires
for k in range(8): add(FX, ping(1500 + 170 * (k % 4)), w('D', 'upset') + 0.17 * k, 0.022, 0.5 * math.sin(k * 1.3))
add(FX, wind_down(1.1, 520, 260), w('D', 'upset'), 0.025); add(FX, zap(0.5), w('D', 'nerves'), 0.03); add(FX, zap(1.3), w('D', 'start') - 0.05, 0.075)
# E message, squeeze, pull tight, less blood
impulses(E.T['E'], w('E', 'squeeze') - 0.1, 0.10); add(FX, stretch(0.7, 150, 330), w('E', 'squeeze') - 0.05, 0.05); add(FX, thump(85, 40), w('E', 'squeeze'), 0.22); add(FX, squish(0.6, 800), w('E', 'squeeze'), 0.10)
add(FX, pluck(620), w('E', 'muscle'), 0.08); add(FX, stretch(0.8, 210, 480), w('E', 'pull'), 0.045)
for k in range(3): add(FX, heart(), w('E', 'less') + 0.62 * k, 0.14 - 0.04 * k)
# F shrinks, same skin, folds, raisin
add(FX, wind_down(1.1, 460, 150), w('F', 'shrinks') - 0.05, 0.05); add(FX, pluck(760), w('F', 'just'), 0.08); add(FX, squish(0.8, 1100), w('F', 'fold') - 0.05, 0.13); add(FX, thump(90, 45), w('F', 'fold'), 0.14)
add(FX, pluck(880), w('F', 'grape'), 0.09); add(FX, crackle(1.3, 60), w('F', 'turning'), 0.16); add(FX, stretch(1.1, 260, 140), w('F', 'turning'), 0.025)
# G snip, smooth, rubber duck
add(FX, whoosh(0.7), w('G', 'proof') - 0.05, 0.08); add(FX, snip(), w('G', 'cut') - 0.16, 0.42); add(FX, wind_down(0.5, 700, 90), w('G', 'cut') + 0.05, 0.05)
add(FX, chime(), w('G', 'smooth'), 0.07); add(FX, liquid(0.9, 9), w('G', 'just'), 0.08); add(FX, squeak(), w('G', 'rubber') + 0.02, 0.085); add(FX, squeak(1020), w('G', 'duck') + 0.12, 0.085)
# H marbles from bowl to bowl, water in the grooves, tyre
add(FX, ping(1100), w('H', 'help'), 0.07)
P0 = [w('H', 'in') - 0.2, w('H', 'test') + 0.25, w('H', 'wrinkled') + 0.35, w('H', 'wet') - 0.1, w('H', 'faster') + 0.55]
for a, b in zip(P0, P0[1:]): add(FX, drip(), a + 0.18 * (b - a), 0.10, -0.4); add(FX, clink(), a + 0.72 * (b - a), 0.17, 0.4)
add(FX, chime(), w('H', 'faster'), 0.08); add(FX, liquid(1.4, 24), w('H', 'grooves') - 0.1, 0.11); add(FX, tyre(max(1.0, E.T['I'] - w('H', 'like'))), w('H', 'like') - 0.1, 0.10)
# I question
add(FX, pluck(760), w('I', 'bath'), 0.10); add(FX, liquid(0.5, 8), w('I', 'bath'), 0.08); add(FX, pluck(980), w('I', 'pool'), 0.10); add(FX, squeak(1100), w('I', 'pool') + 0.25, 0.035)
# K teaser
for k in range(5): add(FX, ping(900 + 130 * k), w('K', 'tiny') + 0.42 * k, 0.035, 0.5 * math.sin(k * 2))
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
