"""Stimmen + selbst erzeugte Geraeusche und Musik -> ton/mix.wav (-14 LUFS)"""
import json, subprocess, wave, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; J = json.load(open('ton/plan.json')); END = J['ende']; N = int(SR * END); Z = J['z']; rng = np.random.default_rng(4); a = lambda i: Z[i]['t0']; e = lambda i: Z[i]['t1']
tt = lambda d: np.arange(int(SR * d)) / SR; t = np.arange(N) / SR; rau = lambda d: rng.standard_normal(int(SR * d))
def fil(x, f, art='low', o=2): return sosfilt(butter(o, f, art, fs=SR, output='sos'), x)
def env(d, u=.01, r=.2): x = tt(d); return np.clip(np.minimum(x / u, (d - x) / r), 0, 1)
def put(b, x, s, g=1.): i = int(s * SR); x = x[:max(0, N - i)]; b[i:i + len(x)] += x * g
def sin(f, d): return np.sin(2 * np.pi * np.cumsum(np.full(int(SR * d), float(f)) if np.isscalar(f) else np.interp(tt(d), np.linspace(0, d, len(f)), f)) / SR)
raum = fil(rau(.4), 3500) * np.exp(-tt(.4) * 17); raum /= np.sqrt((raum ** 2).sum())
X = np.load('ton/teile.npz'); voice = np.zeros(N)
for k in X.files: i, r, s = k.split('_'); x = np.r_[X[k].astype(float), np.zeros(SR // 2)]; x = x + .07 * fftconvolve(x, raum)[:len(x)]; voice[int(s):int(s) + len(x)] += x[:N - int(s)]
fx = np.zeros(N); mus = np.zeros(N)
# Bausteine
boing = lambda f=180, d=.45: sin(f * (1 + .5 * np.exp(-np.linspace(0, 5, 40)) * np.cos(np.linspace(0, 26, 40))), d) * np.exp(-tt(d) * 8)
plopp = lambda f=420: sin([f * .6, f * 1.9], .09) * np.exp(-tt(.09) * 26)
whoosh = lambda d=.32: fil(rau(d), [500, 4200], 'band') * np.sin(np.pi * tt(d) / d) ** 2
def motor(d, f, g=1.): p = np.cumsum(np.interp(tt(d), np.linspace(0, d, len(f)), f)) / SR; x = sum(np.sin(2 * np.pi * p * k) / k ** .7 * (1 if k % 2 else .6) for k in range(1, 9)); return np.tanh(fil(x * (1 + .5 * np.sin(np.pi * p)), 900) * .8) * env(d, .05, .12) * g
schlag = lambda: np.tanh(2 * (sin([110, 55, 42], .7) * np.exp(-tt(.7) * 6) + .3 * fil(rau(.7), 700) * np.exp(-tt(.7) * 22)))
glock = lambda f, d=.6, k=7: (sin(f, d) + .4 * sin(f * 2.76, d) * np.exp(-tt(d) * 16)) * np.exp(-tt(d) * k)
ORGEL = e(10) + .42; FAHRT = e(15) + .16; HEIM = a(17) - .32
kling = lambda s, g=.09, L=(1047, 1568, 2093): [put(fx, glock(m, 1.0, 4), s + i * .07, g) for i, m in enumerate(L)]
for i in range(14):  # Voegel
    s = .4 + i * 2.7 + .5 * rng.random()
    if FAHRT - .3 < s < HEIM or a(5) - .3 < s < e(5): continue
    for q in range(3): put(fx, sin([2900 + 300 * q, 3900, 3100], .07) * env(.07, .01, .03), s + q * .10, .016)
def schnurr(d, g=.10): return np.tanh(3 * fil(rau(d), [70, 420], 'band')) * (.45 + .55 * np.sign(np.sin(2 * np.pi * 24 * tt(d)))) * env(d, .08, .15) * g
put(fx, whoosh(.2), 0, .14); put(fx, boing(220, .5), .03, .20); put(fx, plopp(520), a(1) - .10, .25); put(fx, schnurr(1.0), a(1), .8)
for q in range(3): put(fx, sin([190, 120], .5) * env(.5, .15, .2), a(1) + .1 + q * .0, .02)
put(fx, sin([330, 180], .5) * env(.5, .05, .3), a(2) - .15, .05)
for q in range(9): put(fx, glock(2400 + 900 * rng.random(), .10, 40), a(3) - .02 + q * .13, .07)  # Schluessel
put(fx, schlag(), a(3) + .38, .22); kling(a(3) - .08, .05)
for i in (4, 15): put(fx, whoosh(), a(i) - .22, .18); put(fx, schlag(), a(i) - .04, .45)
put(fx, sin([900, 300], .5) * env(.5, .02, .3), a(5) - .30, .06); put(fx, sin([82, 78], 1.7) * env(1.7, .1, .5) + .6 * sin([123, 117], 1.7) * env(1.7, .1, .5), a(5) - .05, .12); put(fx, schlag(), a(5) + 1.03, .55); put(fx, sin([1244, 1200], .5) * np.exp(-tt(.5) * 6), a(5) + 1.03, .06)
kling(a(6) - .05, .06, (1319, 1568, 2093)); put(fx, plopp(300), a(8) - .02, .18)
put(fx, glock(1760, .5, 9), a(9) - .02, .14); put(fx, schlag(), a(9) + .05, .16); put(fx, fil(rau(.16), [700, 2600], 'band') * env(.16, .03, .06), e(10) + .02, .20); kling(a(10) - .04, .05)
for q in (.10, .72):  # Anlasser orgelt und stirbt ab
    d = .46; put(fx, motor(d, [70, 95, 75, 100, 60]) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 11 * tt(d)))), ORGEL + q, .34); put(fx, fil(rau(d), [300, 1800], 'band') * (.5 + .5 * np.sin(2 * np.pi * 11 * tt(d))) * env(d, .02, .1), ORGEL + q, .12)
put(fx, sin([260, 70], .5) * env(.5, .02, .25), ORGEL + 1.20, .16); put(fx, plopp(180), ORGEL + 1.42, .30)
put(fx, whoosh(.22), a(12) - .04, .14); put(fx, plopp(640), a(12) + .30, .30); kling(a(12) + .34, .08, (1568, 2093, 2637))
put(fx, fil(rau(.5), [200, 900], 'band') * np.sin(2 * np.pi * 5 * tt(.5)) ** 2, a(13) + .70, .20); put(fx, boing(140, .5), a(13) + .70, .20)
put(fx, motor(1.2, [80, 260, 140, 330, 180, 90]), a(14) - .05, .30); kling(a(14) - .05, .07, (2093, 2637, 3136))
d = HEIM - FAHRT; put(fx, motor(d, [120, 190, 150, 210, 170]) * env(d, .1, .3), FAHRT, .12); put(fx, fil(sin([1500, 1100, 1300], .35) + .4 * rau(.35), [900, 3000], 'band') * env(.35, .02, .2), FAHRT, .12)
for q in (1.0, 1.25): put(fx, (sin(415, .18) + sin(523, .18)) * env(.18, .01, .04), FAHRT + q, .06)
put(fx, plopp(240), HEIM + .04, .30); put(fx, sin([294, 277, 262, 196], 1.2) * env(1.2, .05, .4), HEIM + .02, .05)
R = a(18) - .60; put(fx, np.tanh(3.5 * fil(rau(.5) * .35 + np.sign(sin([120, 85, 140, 70], .5)), [90, 900], 'band')) * (.6 + .4 * np.sin(2 * np.pi * 31 * tt(.5))) * env(.5, .03, .2), R, .40)
put(fx, glock(2093, .8, 5), e(18) + .55, .10); put(fx, plopp(500), e(18) + .55, .2)
# Musik: freches Zupf-Motiv mit Tuba, nachts leise Schleichmusik, Pausen fuer die Pointen
hz = lambda m: 440 * 2 ** ((m - 69) / 12); zupf = lambda m, d=.28: (sin(hz(m), d) + .5 * sin(2 * hz(m), d) + .2 * sin(3 * hz(m), d)) * np.exp(-tt(d) * 13) * env(d, .003, .03); tuba = lambda m, d=.22: fil(np.sign(sin(hz(m), d)) * .6 + sin(hz(m), d), 480) * env(d, .012, .09)
def lauf(v, b, bpm, bass, mel, g=1.):
    s = v; k = 0; q = 60 / bpm / 2
    while s < b - .1:
        if k % 2 == 0: put(mus, tuba(bass[(k // 2) % len(bass)]), s, .55 * g)
        else: put(mus, zupf(bass[(k // 2) % len(bass)] + 24, .12) + zupf(bass[(k // 2) % len(bass)] + 28, .12), s, .16 * g); put(mus, fil(rau(.04), 6000, 'high') * np.exp(-tt(.04) * 90), s, .10 * g)
        m = mel[k % len(mel)]
        if m: put(mus, zupf(m), s, .42 * g)
        s += q; k += 1
C = [36, 43, 36, 43, 41, 36, 43, 47]; M = [72, 0, 76, 74, 72, 0, 67, 0, 69, 72, 0, 69, 67, 0, 0, 0]; O = [33, 33, 33, 32]
lauf(.10, a(2) - .1, 112, C, M, .9); lauf(a(2) - .05, a(4) - .1, 112, C, [76, 79, 84, 79, 77, 81, 84, 81], .6); lauf(a(5) - .02, a(5) + 1.0, 96, O, [69, 0, 0, 68, 0, 0, 69, 0], .7)
lauf(a(6) - .1, e(10) + .1, 104, [33, 40, 33, 40, 36, 33, 32, 40], [69, 0, 72, 0, 71, 0, 68, 0], .7); lauf(a(12) + .30, a(13) - .1, 126, C, [76, 79, 84, 79, 77, 81, 84, 81], .8); lauf(a(13), a(14) - .1, 112, C, M, .5)
lauf(FAHRT, HEIM - .1, 190, [33, 33, 36, 38], [69, 72, 76, 72, 69, 72, 77, 76], .8); lauf(HEIM + .3, e(17) + .1, 84, O, [69, 0, 68, 0, 67, 0, 66, 0], .6); lauf(e(18) + .05, END - .1, 132, C, [72, 76, 79, 84, 79, 76, 72, 0], .85)
h = np.sqrt(fil(voice ** 2, 6).clip(0)); d = np.clip(h / .06, 0, 1); mix = voice + fx * (1 - .25 * d) * .40 + mus * (1 - .45 * d) * .12; mix *= np.clip((END - t) / .12, 0, 1)
out = np.tanh(mix * 1.15) / 1.15; q = wave.open('ton/roh_mix.wav', 'wb'); q.setnchannels(1); q.setsampwidth(2); q.setframerate(SR); q.writeframes((np.clip(out / np.abs(out).max() * .9, -1, 1) * 32767).astype(np.int16).tobytes()); q.close()
subprocess.run('ffmpeg -y -v error -i ton/roh_mix.wav -af "loudnorm=I=-14:TP=-1.5:LRA=9" -ar 48000 -ac 2 ton/mix.wav', shell=True, check=True)
r = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); print('Stimme', r(voice[voice != 0]), 'fx', r(fx * .40), 'Musik', r(mus * .12))

for n, u, v in [('Orgel', ORGEL, a(11)), ('Fahrt', FAHRT, HEIM), ('Ruelpser', R, a(18))]: s = slice(int(u * SR), int(v * SR)); print(n, 'Stimme', round(r(voice[s]), 1), 'fx', round(r(fx[s] * .4), 1), 'Musik', round(r(mus[s] * .12), 1))
