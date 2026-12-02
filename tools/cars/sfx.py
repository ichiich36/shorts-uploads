"""Sound design for 'How Cars Work - Part 5: The Brakes'.  python3 sfx.py voice.mp3 -> mix.wav"""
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
add(FX, thump(130, 60, 0.15), E.PART_S - 0.05, 0.5)                    # title slam
for ts in (E.T['B'], E.T['C'], E.T['D'], E.T['E'], E.T['F'], E.T['G'], E.T['H'], E.T['K']):
    add(FX, swell(0.5, 3000), ts - 0.4, 0.12)
def drip(f0=1400):
    t = tt(0.12); f = f0 * (1 + 1.2 * t / 0.12); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t / 0.03)
hiss = lambda d, fc=5000: lp(rng.standard_normal(int(d * SR)), fc) * np.sin(np.pi * tt(d) / d)
# intro: car at 60 mph, one foot, stop sign, two tons land on the roof, "HOW?"
add(FX, engine(55, 70, E.PART_S + 0.3), 0.0, 0.06)
add(FX, pluck(hz(76), 0.4), E.FOOT_S, 0.12, -0.5)
add(FX, thump(150, 70, 0.1), E.STOP_S, 0.3, 0.5); add(FX, pluck(hz(72), 0.4), E.STOP_S, 0.08, 0.5)
add(FX, thump(85, 38, 0.18), E.TON_S + 0.05, 0.55)
add(FX, pluck(hz(81), 0.8) + 0.6 * pluck(hz(88), 0.8), E.CAR_A, 0.18)
# energy: driving, lift with one rising note per floor, heat
add(FX, engine(60, 75, E.LIFT_T0 - E.T['B'] + 0.2), E.T['B'] - 0.2, 0.05)
add(FX, pluck(hz(74), 0.4), E.SIXTY_S, 0.12)
add(FX, swell(0.6, 2500), E.ENERGY_S - 0.1, 0.12); add(FX, pluck(hz(79), 0.4), E.ENERGY_S, 0.1)
grid = np.arange(E.LIFT_T0, E.LIFT_T1 + 0.05, 0.005)
scale = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79]
for j in range(12):
    hit = [g for g in grid if E.lift_f(g) * 12 >= j + 0.5]
    if hit:
        add(FX, pluck(hz(scale[j] + 12), 0.3), hit[0], 0.075, -0.3 + 0.05 * j)
add(FX, pluck(hz(84), 0.7) + 0.6 * pluck(hz(91), 0.7), E.TWELVE_S, 0.18)
add(FX, thump(150, 70, 0.08), E.BRAKES_B, 0.3)
add(FX, swell(1.6, 4000), E.BRAKES_B, 0.05)
add(FX, swell(0.9, 1500), E.HEAT_B - 0.15, 0.14); add(FX, crackle(0.9, 22), E.HEAT_B, 0.08, 0.4)
# pedal lever + booster
add(FX, thump(220, 90, 0.05), E.PEDAL_S, 0.25)
add(FX, pluck(hz(72), 0.4), E.LEVER_S, 0.1)
add(FX, thump(120, 60, 0.1), E.MULT_S + 0.6, 0.3)
add(FX, pluck(hz(67), 0.4), E.PUSH_S, 0.12, -0.4)
add(FX, pluck(hz(79), 0.6) + 0.6 * pluck(hz(86), 0.6), E.FOUR_S, 0.18); add(FX, thump(160, 70, 0.08), E.FOUR_S, 0.25)
add(FX, thump(110, 50, 0.12), E.BOOSTER_S, 0.3)
add(FX, hiss(0.6), E.AGAIN_S - 0.15, 0.07); add(FX, thump(130, 60, 0.1), E.AGAIN_S + 0.3, 0.35)
add(FX, pluck(hz(83), 0.5), E.AGAIN_S, 0.14, 0.5)
# hydraulics: piston, fluid, pressure to every wheel
add(FX, thump(140, 60, 0.1), E.PUSHES_S, 0.35)
add(FX, pluck(hz(76), 0.3), E.MASTER_S, 0.08)
add(FX, swell(0.8, 1100), E.FLUID_S - 0.1, 0.14)
add(FX, pluck(hz(72), 0.4), E.BARELY_S, 0.08)
arrive = E.EVERY_S + 0.3
add(FX, swell(arrive - E.PRESSURE_D + 0.1, 3000), E.PRESSURE_D - 0.05, 0.12)
for j, (m, p) in enumerate(((72, -0.6), (76, 0.6), (79, -0.6), (84, 0.6))):
    add(FX, pluck(hz(m), 0.4), arrive + 0.03 * j, 0.1, p)
# two circuits, a leak, rear still brakes
add(FX, pluck(hz(76), 0.4), E.CIRCUITS_S, 0.1, -0.4); add(FX, pluck(hz(83), 0.4), E.CIRCUITS_S + 0.12, 0.1, 0.4)
for j in range(5):
    add(FX, drip(1300 + 120 * j), E.LEAK_S + 0.22 * j, 0.1, -0.3)
add(FX, hiss(0.7, 6000), E.LEAK_S - 0.05, 0.05, -0.3)
add(FX, pluck(hz(50), 0.6), E.CANT_S, 0.2)
add(FX, pluck(hz(79), 0.6) + 0.7 * pluck(hz(83), 0.6) + 0.6 * pluck(hz(86), 0.6), E.ALL_S, 0.16)
# wider piston: same pressure, more force, 50 lb -> 2 tons
add(FX, thump(220, 90, 0.05), E.CALIPER_F, 0.25)
add(FX, pluck(hz(77), 0.4), E.WIDER_S, 0.12); add(FX, swell(0.5, 2000), E.WIDER_S - 0.1, 0.08)
add(FX, swell(1.0, 1200), E.SAME_S - 0.2, 0.1); add(FX, thump(100, 50, 0.12), E.SAME_S + 0.5, 0.3)
add(FX, thump(160, 70, 0.1), E.MORE_S, 0.45); add(FX, pluck(hz(79), 0.5), E.MORE_S, 0.12)
add(FX, pluck(hz(67), 0.4), E.FIFTY_S, 0.12, -0.5)
add(FX, thump(90, 40, 0.16), E.TONS_S, 0.45)
add(FX, pluck(hz(81), 0.8) + 0.6 * pluck(hz(88), 0.8), E.TONS_S, 0.22)
# caliper clamps the pads, friction, heat, the car slows
add(FX, engine(90, 30, E.G_T2 - E.G_T0), E.G_T0, 0.04)
add(FX, thump(200, 90, 0.06), E.CLAMPS_S - 0.05, 0.4)
add(FX, pluck(hz(76), 0.3), E.PADS_S, 0.08); add(FX, pluck(hz(79), 0.3), E.DISC_S, 0.08)
add(FX, squeal(E.G_T2 - E.FRICTION_S, 1500), E.FRICTION_S - 0.05, 0.06)
add(FX, crackle(0.9, 20), E.FRICTION_S, 0.07)
add(FX, hiss(1.0, 7000), E.HEAT_G - 0.2, 0.04)
add(FX, thump(90, 45, 0.12), E.G_T2, 0.3); add(FX, pluck(hz(55), 0.5), E.G_T2, 0.12)
# front brakes: 70 %, weight shifts forward, nose dive, bigger discs
add(FX, squeal(E.H_T1 - E.H_T0, 1300), E.H_T0, 0.03)
add(FX, pluck(hz(76), 0.4), E.FRONT_H, 0.1)
add(FX, pluck(hz(74), 0.4), E.SEVENTY_S, 0.1); add(FX, pluck(hz(81), 0.4), E.SEVENTY_S + 0.3, 0.12)
add(FX, thump(120, 60, 0.1), E.WEIGHT_S, 0.25)
add(FX, swell(0.5, 1500), E.SHIFTS_S - 0.1, 0.1); add(FX, thump(90, 45, 0.14), E.SHIFTS_S + 0.35, 0.35)
add(FX, thump(80, 40, 0.15), E.STOP_H + 0.3, 0.35)
add(FX, pluck(hz(81), 0.6) + 0.6 * pluck(hz(88), 0.6), E.BIGGER_S, 0.18)
# teaser: steering
add(FX, swell(0.6, 2500), E.STEER_S - 0.1, 0.1); add(FX, pluck(hz(72), 0.4), E.STEER_S, 0.1)
add(FX, squeal(0.5, 1100), E.WHEELS_K, 0.03)
add(FX, pluck(hz(70), 0.4) + 0.8 * pluck(hz(75), 0.4), E.SAMEWAY_S, 0.14)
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
