"""Sound design for 'How Cars Work - Part 9: Electric motor'.  python3 sfx.py voice.mp3 -> mix.wav"""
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
add(FX, thump(130, 60, 0.15), E.PART_S - 0.05, 0.5)                    # title slam
for ts in (E.T['B'], E.T['C'], E.T['D'], E.T['E'], E.T['F'], E.T['G'], E.T['H'], E.T['I'], E.T['K']):
    add(FX, swell(0.5, 3000), ts - 0.4, 0.12)
def buzz(d, f=100):
    t = tt(d); return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(4 * np.pi * f * t) + 0.25 * np.sign(np.sin(2 * np.pi * f * t))) * np.minimum(1, t / 0.03)
# hook: EV whine rises with its speed, the gas car revs and rumbles behind
follow_tone(0.0, E.PART_S + 0.3, lambda x: 200 + 12 * E.A_EV * (x + E.PRE) * 2.237, 0.012, -0.2)
add(FX, engine(34, 70, E.PART_S + 0.3, 0.15), 0.0, 0.05, 0.3)
add(FX, pluck(hz(76), 0.4), E.LAUNCH_S, 0.12, -0.4)
add(FX, thump(120, 55, 0.1), E.HARD_S, 0.3)
add(FX, thump(140, 60, 0.12), E.STAND_S, 0.35); add(FX, pluck(hz(81), 0.8) + 0.6 * pluck(hz(88), 0.8), E.STAND_S, 0.18)
# step 1: magnets snap together (attract), then push apart (repel)
add(FX, pluck(hz(76), 0.4), E.MAGNETS_B, 0.12)
add(FX, pluck(hz(72), 0.4), E.OPP_S, 0.1, -0.3)
add(FX, click(2600), E.ATTRACT_S, 0.3); add(FX, thump(170, 75, 0.06), E.ATTRACT_S, 0.3)
add(FX, pluck(hz(79), 0.6) + 0.6 * pluck(hz(86), 0.6), E.ATTRACT_S + 0.05, 0.14)
add(FX, pluck(hz(69), 0.4), E.LIKE_S, 0.1, 0.3)
add(FX, boing(140), E.PUSH_S - 0.05, 0.3); add(FX, swell(0.5, 2500), E.PUSH_S - 0.1, 0.08)
# step 2: switch on -> coil hums, nails jump on; switch off -> nails drop
add(FX, click(1900), E.CURRENT_C - 0.12, 0.25)
env_add(FX, lambda d: buzz(d, 100), E.CURRENT_C - 0.1, E.OFF_S + 0.2, lambda x: E.cur_on(x), 0.025)
add(FX, swell(0.6, 2000), E.BECOMES_S - 0.2, 0.08)
for i in range(3):
    add(FX, click(3200 + 300 * i), E.MAGNET_C - 0.25 + 0.06 * i + 0.18, 0.2, -0.2 + 0.2 * i)
    add(FX, click(2400 + 200 * i), E.OFF_S + 0.04 + 0.04 * i + 0.24, 0.18, -0.2 + 0.2 * i)
add(FX, pluck(hz(79), 0.6) + 0.6 * pluck(hz(86), 0.6), E.MAGNET_C, 0.14)
add(FX, click(1700), E.OFF_S - 0.08, 0.25); add(FX, thump(110, 50, 0.08), E.OFF_S, 0.2)
add(FX, pluck(hz(55), 0.6), E.GONE_S, 0.16)
# step 3: stator ring, coils pop in, rotor spins, strong magnets
add(FX, swell(0.6, 2500), E.ELEC_D - 0.3, 0.1); add(FX, thump(120, 55, 0.08), E.ELEC_D, 0.22)
for j in range(6):
    add(FX, click(2000 + 150 * j), E.RING_S - 0.05 + 0.13 * j + 0.1, 0.16, -0.5 + 0.2 * j)
add(FX, pluck(hz(76), 0.5), E.STATOR_S, 0.13)
add(FX, swell(0.6, 1800), E.INSIDE_S - 0.2, 0.08)
follow_tone(E.SPINS_D - 0.1, E.T['E'] - 0.1, lambda x: 110 + 40 * min(1.0, max(0.0, x - E.SPINS_D) / 0.6), 0.008, 0.1)
add(FX, pluck(hz(74), 0.4), E.ROTOR_D, 0.12, 0.4)
add(FX, thump(130, 60, 0.1), E.STRONG_S, 0.28); add(FX, pluck(hz(81), 0.6) + 0.6 * pluck(hz(88), 0.6), E.MAGNETS_D, 0.15)
# step 4: battery DC, inverter, 3 phases, switching thousands of times a second
add(FX, pluck(hz(72), 0.4), E.BATT_E, 0.12, -0.4)
add(FX, pad([hz(64), hz(71)], 1.0), E.DIRECT_S, 0.06)
add(FX, thump(140, 65, 0.08), E.INV_E, 0.28); add(FX, click(2300), E.INV_E, 0.12)
for i in range(3):
    add(FX, pluck(hz(76 + 3 * i), 0.4), E.N3_S - 0.1 + 0.12 * i, 0.11, -0.3 + 0.3 * i)
add(FX, pluck(hz(81), 0.6) + 0.6 * pluck(hz(88), 0.6), E.ALT_S, 0.13)
for x in np.arange(E.SWITCHING_S, E.T['F'] - 0.2, 0.045):
    add(FX, click(3000), x, 0.03, 0.2)
follow_tone(E.SWITCHING_S, E.T['F'] - 0.1, lambda x: 1800, 0.004, 0.2)
# step 5: coils fire one after another, rotating field, rotor chases it; then faster to 20,000 rpm (motor whine)
n = 0
while E.ONE_F + n * 0.4 < E.ROT_F:
    add(FX, click(2100 + 120 * (n % 6)), E.ONE_F + n * 0.4, 0.15, -0.4 + 0.15 * (n % 6)); n += 1
add(FX, swell(0.8, 2500), E.ROT_F - 0.3, 0.1)
add(FX, pluck(hz(79), 0.6) + 0.6 * pluck(hz(86), 0.6), E.FIELD_F, 0.13)
add(FX, thump(130, 60, 0.1), E.CHASE_S, 0.28)
follow_tone(E.CHASE_S, E.T['H'] - 0.05, lambda x: 150 + 0.045 * E.rpm_val(x), 0.013, -0.1)
add(FX, pluck(hz(81), 0.6) + 0.6 * pluck(hz(88), 0.6), E.TURN_S, 0.15)
add(FX, swell(1.0, 3500), E.FASTER_S - 0.3, 0.12)
add(FX, thump(130, 60, 0.12), E.N20K_S, 0.32); add(FX, pluck(hz(84), 0.8) + 0.6 * pluck(hz(91), 0.8), E.N20K_S, 0.16)
# the answer: torque graph (gas needs revs, electric full at 0 rpm)
add(FX, pluck(hz(72), 0.4), E.TRICK_S, 0.12)
add(FX, engine(30, 58, 1.8), E.GAS_S, 0.045, 0.3)
add(FX, pluck(hz(69), 0.5), E.TORQUE_H, 0.12, 0.3)
add(FX, pluck(hz(76), 0.4), E.ELEC_H, 0.1, -0.3)
add(FX, thump(140, 60, 0.12), E.FULL_S, 0.34); add(FX, pluck(hz(84), 0.8) + 0.6 * pluck(hz(91), 0.8), E.FULL_S, 0.16)
add(FX, click(2600), E.ZERO_S, 0.18); add(FX, pluck(hz(88), 0.6), E.ZERO_S, 0.12)
# bonus: slowing down, the wheels drive the motor, generator, battery charges
follow_tone(E.T['I'] - 0.1, E.T['K'] - 0.2, lambda x: 150 + 12 * E.mph_i(x), 0.01, 0.2)
add(FX, pluck(hz(67), 0.5), E.SLOW_S, 0.12)
add(FX, swell(0.8, 1500), E.DRIVE_S - 0.2, 0.1)
add(FX, pluck(hz(79), 0.6) + 0.6 * pluck(hz(83), 0.6), E.GEN_S, 0.14)
for i, f in enumerate((1200, 1500, 1800)):
    add(FX, beep(f, 0.1), E.RECH_S + 0.15 * i, 0.06, -0.3)
add(FX, pluck(hz(84), 0.6) + 0.6 * pluck(hz(91), 0.6), E.BATT_I, 0.14)
# teaser: battery pack under the floor, cells light up
add(FX, swell(0.6, 2500), E.NEXT_S - 0.2, 0.1); add(FX, pluck(hz(72), 0.4), E.NEXT_S, 0.1)
add(FX, thump(120, 55, 0.1), E.BATT_K, 0.25)
for i in range(24):
    add(FX, click(2400 + 30 * i), E.LITH_S - 0.1 + i * (E.CELLS_S + 0.35 - E.LITH_S) / 24 + 0.05, 0.05, -0.5 + i / 24)
add(FX, pluck(hz(79), 0.5), E.FLOOR_S, 0.12)
follow_tone(E.T['K'], E.DUR, lambda x: 160, 0.005, -0.2)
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
