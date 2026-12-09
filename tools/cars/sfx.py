"""Sound design for 'How Cars Work - Part 10: EV battery'.  python3 sfx.py voice.mp3 -> mix.wav"""
import math, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import lfilter
import render as E
SR = 48000
N = int(math.ceil(E.DUR * SR)) + SR
FX = np.zeros((N, 2)); MU = np.zeros((N, 2))
rng = np.random.default_rng(4)
def tt(d): return np.arange(int(d * SR)) / SR
def add(buf, sig, t0, g=1.0, pan=0.0):
    i0 = int(round(t0 * SR))
    if i0 < 0 or i0 >= N: return
    sig = sig[:N - i0] * g; a = (pan + 1) * math.pi / 4
    buf[i0:i0 + len(sig), 0] += sig * math.cos(a); buf[i0:i0 + len(sig), 1] += sig * math.sin(a)
def lp(x, fc):
    a = math.exp(-2 * math.pi * fc / SR); return lfilter([1 - a], [1, -a], x)
def hp(x, fc):
    return x - lp(x, fc)
def thump(f0=95, f1=48, dec=0.09):
    t = tt(0.3); fr = f1 + (f0 - f1) * np.exp(-t / 0.03); ph = 2 * np.pi * np.cumsum(fr) / SR
    return np.sin(ph) * np.exp(-t / dec) + 0.4 * np.sin(2 * ph) * np.exp(-t / 0.05) + 0.25 * lp(rng.standard_normal(len(t)), 1800) * np.exp(-t / 0.015)
def swell(d, fc):
    t = tt(d); n = lp(rng.standard_normal(len(t)), fc); return n / (np.abs(n).max() + 1e-9) * np.sin(np.pi * t / d) ** 1.5
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def pluck(f, d=0.5):
    t = tt(d); return (np.sin(2*np.pi*f*t) + 0.35*np.sin(4*np.pi*f*t) + 0.12*np.sin(6*np.pi*f*t)) * np.exp(-t/0.22) * np.minimum(1, t/0.004)
def pad(fs, d):
    t = tt(d); return sum(np.sin(2*np.pi*f*t) for f in fs) / len(fs) * np.minimum(1, t/0.6) * np.minimum(1, (d-t)/0.6)
def engine(f_start, f_end, d, rough=0.0):
    t = tt(d); f = f_start + (f_end - f_start) * (t / d) ** 1.3
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = 0.6 * np.sin(ph) + 0.3 * np.sin(2 * ph) + 0.2 * np.sign(np.sin(0.5 * ph)) * 0.5
    s += rough * lp(rng.standard_normal(len(t)), 2500)
    return s * np.minimum(1, t / 0.1) * np.minimum(1, (d - t) / 0.15)
def squeal(d=0.6, f0=1250):
    """tyre / brake squeal: wobbling tone + filtered hiss, soft attack and release"""
    t = tt(d); f = f0 * (1 + 0.025 * np.sin(2 * np.pi * 13 * t)) * (1 - 0.08 * t / d)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = 0.55 * np.sin(ph) + 0.2 * np.sin(2 * ph) + 0.35 * hp(lp(rng.standard_normal(len(t)), 5000), 900)
    return s * np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.2)
def crackle(d=0.5, n=14):
    out = np.zeros(int(d * SR))
    for _ in range(n):
        i = rng.integers(0, len(out) - 600)
        b = hp(rng.standard_normal(500), 3000) * np.exp(-np.arange(500) / 80)
        out[i:i + 500] += b * rng.uniform(0.4, 1.0)
    return out
# music bed (same as the earlier parts)
beat = 0.5; ch = [[57,60,64,69],[53,57,60,65],[48,52,55,60],[55,59,62,67]]
t0, bar = 0.0, 0
while t0 < E.DUR:
    c = ch[bar % 4]
    add(MU, pad([hz(m-12) for m in c[:3]], 4*beat+0.4), t0, 0.1)
    for k in range(8):
        add(MU, pluck(hz(c[[0,1,2,3,2,1,2,3][k]]+12)), t0+k*beat/2, 0.07, 0.3 if k % 2 else -0.3)
    add(MU, thump(70, 40, 0.12), t0, 0.14); add(MU, thump(70, 40, 0.12), t0+2*beat, 0.12)
    t0 += 4*beat; bar += 1
def drip(f0=1400):
    t = tt(0.12); f = f0 * (1 + 1.2 * t / 0.12); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t / 0.03)
def click(f=2300):
    t = tt(0.03); return (0.5 * np.sin(2 * np.pi * f * t) + 0.5 * hp(rng.standard_normal(len(t)), 2500)) * np.exp(-t / 0.006)
def whine(d, f0, f1):
    t = tt(d); f = f0 + (f1 - f0) * np.minimum(1, t / 0.6); ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph)) * np.minimum(1, t / 0.1) * np.minimum(1, (d - t) / 0.2)
def boing(f0=150):
    t = tt(0.4); f = f0 * (1 + 0.6 * np.exp(-t / 0.05)) * (1 + 0.04 * np.sin(2 * np.pi * 22 * t)); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t / 0.12) * np.minimum(1, t / 0.01)
def ticks(fn, t0, t1, teeth=12, g=0.05):
    prev = None
    for x in np.arange(t0, t1, 0.004):
        n = math.floor(fn(x) * teeth / (2 * math.pi))
        if prev is not None and n != prev:
            add(FX, click(), x, g, 0.1)
        prev = n
def hiss(d, fc_lo=700, fc_hi=4000):
    t = tt(d); return hp(lp(rng.standard_normal(len(t)), fc_hi), fc_lo)
def env_add(buf, sig_fn, t0, t1, env_fn, g, pan=0.0):
    """continuous sound whose loudness follows env_fn(t) (0..1)"""
    sig = sig_fn(t1 - t0); n = len(sig)
    e = np.array([env_fn(t0 + i / SR) for i in range(0, n, 480)])
    e = np.interp(np.arange(n), np.arange(0, n, 480), e)
    add(buf, sig * e, t0, g, pan)
def follow_tone(t0, t1, ffun, g, pan=0.0):
    """tone whose pitch follows ffun(t) (turbo whistle, motor whir)"""
    n = int((t1 - t0) * SR); i = np.arange(n)
    f = np.interp(i, np.arange(0, n, 480), [ffun(t0 + j / SR) for j in range(0, n, 480)])
    ph = 2 * np.pi * np.cumsum(f) / SR
    add(FX, (np.sin(ph) + 0.3 * np.sin(2 * ph)) * np.minimum(1, i / (0.2 * SR)) * np.minimum(1, (n - i) / (0.3 * SR)), t0, g, pan)
def beep(f=1500, d=0.12):
    t = tt(d); return np.sin(2 * np.pi * f * t) * np.minimum(1, t / 0.005) * np.minimum(1, (d - t) / 0.02)
def buzz(d, f=100):
    t = tt(d); return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(4 * np.pi * f * t) + 0.25 * np.sign(np.sin(2 * np.pi * f * t))) * np.minimum(1, t / 0.03)
def chime(t0, g=0.15, m=84):
    add(FX, pluck(hz(m), 0.8) + 0.6 * pluck(hz(m + 7), 0.8), t0, g)
add(FX, thump(130, 60, 0.15), E.PART_S - 0.05, 0.5)                    # title slam
for ts in (E.T['B'], E.T['C'], E.T['D'], E.T['E'], E.T['F'], E.T['G'], E.T['H'], E.T['I'], E.T['K']):
    add(FX, swell(0.5, 3000), ts - 0.4, 0.12)
# hook: EV hum while driving, range counter ticks up to 300
follow_tone(0.0, E.PART_S + 0.3, lambda x: 180 + 25 * min(1.0, x / 2), 0.01, -0.1)
add(FX, hiss(E.PART_S + 0.3, 300, 1500), 0.0, 0.02)
for x in np.arange(0.0, E.N300_S, 0.09):
    add(FX, click(2600), x, 0.04, 0.2)
add(FX, pluck(hz(76), 0.4), E.ENERGY_S, 0.12, -0.3)
add(FX, thump(140, 60, 0.12), E.N300_S, 0.35); chime(E.N300_S, 0.16)
add(FX, thump(120, 55, 0.1), E.MILES_S, 0.25)
# pack: appears under the floor, cells light up, wired together
add(FX, pluck(hz(72), 0.4), E.FLOOR_B, 0.12)
add(FX, thump(130, 60, 0.1), E.BATT_B, 0.28); add(FX, pluck(hz(79), 0.5), E.PACK_B, 0.12)
for i in range(24):
    add(FX, click(2400 + 30 * i), E.THOUS_B - 0.1 + i * (E.CELLS_B + 0.4 - E.THOUS_B) / 24, 0.05, -0.5 + i / 24)
chime(E.CELLS_B, 0.13, 81)
add(FX, buzz(0.4, 120) * np.exp(-tt(0.4) / 0.15), E.WIRED_B, 0.05); add(FX, click(1900), E.WIRED_B, 0.2)
# one cell: two sides, anode, cathode
add(FX, thump(120, 55, 0.1), E.CELL_C, 0.25)
add(FX, pluck(hz(69), 0.4), E.NEG_C, 0.12, -0.4); add(FX, pluck(hz(76), 0.4), E.POS_C, 0.12, 0.4)
add(FX, pluck(hz(72), 0.5), E.ANODE_C, 0.12, -0.4); add(FX, pluck(hz(79), 0.5), E.CATH_C, 0.12, 0.4)
add(FX, click(2200), E.GRAPH_C, 0.15, -0.4); add(FX, click(2800), E.METAL_C, 0.15, 0.4)
# charging: plug in, ions swim to the anode one by one and park
add(FX, click(1700), E.CHARGE_D - 0.1, 0.25); add(FX, thump(120, 55, 0.08), E.CHARGE_D, 0.22)
env_add(FX, lambda d: buzz(d, 100), E.CHARGE_D, E.T['E'] - 0.1, lambda x: 1.0, 0.012)
for i in range(E.NI):
    t0 = E.SWIM_D - 0.25 + i * (E.PARK_D + 0.3 - E.SWIM_D) / E.NI
    add(FX, drip(1200 + 60 * i), t0 + 0.85, 0.07, -0.4)
add(FX, swell(0.8, 1500), E.ELYTE_D - 0.2, 0.08)
for i, f in enumerate((1200, 1500, 1800)):
    add(FX, beep(f, 0.1), E.PARK_D + 0.15 * i, 0.06, -0.3)
chime(E.GRAPH_D, 0.12, 79)
# driving: ions swim back, electrons blocked, then through the motor
add(FX, pluck(hz(67), 0.5), E.DRIVE_E, 0.12)
for i in range(E.NI):
    t0 = E.SWIM_E - 0.25 + i * (E.BACK_E + 1.6 - E.SWIM_E) / E.NI
    add(FX, drip(1900 - 50 * i), t0 + 0.85, 0.06, 0.4)
add(FX, pluck(hz(76), 0.4), E.ELEC_E, 0.1)
add(FX, thump(90, 45, 0.08), E.CANT_E, 0.3); add(FX, buzz(0.25, 70) * np.exp(-tt(0.25) / 0.08), E.CANT_E, 0.1)
add(FX, swell(0.8, 2500), E.LONG_E - 0.3, 0.1)
follow_tone(E.LONG_E - 0.1, E.T['F'] - 0.1, lambda x: 160 + 120 * min(1.0, max(0.0, x - E.LONG_E) / 1.0), 0.012, 0.1)
chime(E.MOTOR_E, 0.14)
# voltage: one cell 4 V, 100 in a row -> 400 V
add(FX, pluck(hz(72), 0.4), E.ONE_F, 0.12)
add(FX, thump(130, 60, 0.08), E.N4_F, 0.25); add(FX, pluck(hz(76), 0.5), E.VOLTS_F, 0.12)
for j in range(9):
    add(FX, click(2200 + 80 * j), E.N100_F - 0.1 + j * 0.07 + 0.2, 0.15, -0.5 + j / 8)
follow_tone(E.N100_F, E.N400_F + 0.2, lambda x: 200 + 500 * min(1.0, max(0.0, (x - E.N100_F) / (E.N400_F - E.N100_F))), 0.01)
add(FX, thump(150, 60, 0.14), E.N400_F, 0.4); add(FX, buzz(0.6, 60) * np.exp(-tt(0.6) / 0.2), E.N400_F, 0.08); chime(E.N400_F, 0.17, 86)
# BMS watches + balances, coolant flows, temperature drops
add(FX, thump(120, 55, 0.08), E.BMS_G, 0.22)
for x in np.arange(E.WATCH_G, E.BAL_G + 0.3, 1 / 9):
    add(FX, beep(2400, 0.04), x, 0.025, 0.2)
add(FX, swell(1.0, 1500), E.BAL_G, 0.1); chime(E.BAL_G + 0.3, 0.12, 79)
add(FX, hiss(E.T['H'] - E.LIQ_G, 400, 2500), E.LIQ_G, 0.03)
add(FX, pluck(hz(72), 0.5), E.COOL_G, 0.12)
chime(E.HOT_G, 0.13, 81)
# fast charging curve: marker climbs, slows at 80 %
follow_tone(E.FAST_H - 0.2, E.GENTLE_H + 0.6, lambda x: 300 + 3 * E.pw(E.soc(x)), 0.009)
add(FX, pluck(hz(76), 0.4), E.FAST_H, 0.12)
add(FX, thump(130, 60, 0.1), E.N80_H, 0.3); add(FX, pluck(hz(69), 0.6), E.SLOWS_H, 0.12)
chime(E.GENTLE_H, 0.12, 74)
# weight: thud, low centre of gravity, stable
follow_tone(E.T['I'] - 0.1, E.T['K'] - 0.2, lambda x: 170, 0.006, 0.2)
add(FX, thump(80, 40, 0.2), E.WEIGHS_I, 0.4); add(FX, thump(70, 35, 0.25), E.N1000_I, 0.45)
add(FX, pluck(hz(67), 0.5), E.FLAT_I, 0.12)
add(FX, thump(120, 55, 0.08), E.LOW_I, 0.25); chime(E.STABLE_I, 0.14)
# teaser: ABS pulsing brake
add(FX, swell(0.6, 2500), E.NEXT_S - 0.2, 0.1); add(FX, pluck(hz(72), 0.4), E.NEXT_S, 0.1)
add(FX, thump(130, 60, 0.1), E.ABS_K, 0.28)
for x in np.arange(E.BRAKES_K, E.FOLLOW_S - 0.5, 1 / 9):
    add(FX, click(1500), x, 0.08, 0.1)
add(FX, pluck(hz(79), 0.5), E.LOCK_K, 0.12)
add(FX, pluck(hz(76), 0.4), E.FOLLOW_S - 0.45, 0.1, -0.4); add(FX, pluck(hz(79), 0.4), E.FOLLOW_S - 0.3, 0.1, 0.4)
add(FX, pluck(hz(81), 0.8) + 0.6 * pluck(hz(88), 0.8), E.FOLLOW_S, 0.25)
voice = np.zeros(N)
for path, t0 in ((sys.argv[1], 0.0),):
    raw = subprocess.run(['ffmpeg','-v','error','-i',path,'-ac','1','-ar',str(SR),'-f','f32le','-'], capture_output=True, check=True).stdout
    v = np.frombuffer(raw, np.float32).astype(np.float64)
    v = v / (np.sqrt(np.mean(v[np.abs(v) > 0.01]**2)) + 1e-9) * 0.16
    i0 = int(t0 * SR); n = min(len(v), N - i0); voice[i0:i0+n] += v[:n]
a = math.exp(-1/(0.12*SR)); env = lfilter([1-a], [1, -a], np.abs(voice))
duck = (1 - 0.55*np.clip(env/0.05, 0, 1))[:, None]
mix = voice[:, None] + FX*(0.6+0.4*duck) + MU*duck
mix = mix[:int(math.ceil(E.DUR*SR))]
f = int(0.4*SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
mix = mix / max(1.0, np.abs(mix).max()/0.95)
wavfile.write('mix.wav', SR, (mix*32767).astype(np.int16)); print('wrote mix.wav', round(len(mix)/SR, 2))
