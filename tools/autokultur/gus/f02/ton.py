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
BUMS = e(17) + .62; MORGEN = BUMS + .72
def grillen(u, v, g=.035): fx[:] += g * fil(rng.standard_normal(N), [4200, 5200], 'band') * (np.sin(2 * np.pi * 21 * t) > .2) * (np.sin(2 * np.pi * 1.3 * t) > -.2) * ((t > u) & (t < v))
schlurf = lambda d=.26: fil(rau(d), [600, 3600], 'band') * env(d, .04, .12) * np.exp(-tt(d) * 6)
kling = lambda s, g=.09: [put(fx, glock(m, 1.0, 4), s + i * .07, g) for i, m in enumerate((1047, 1568, 2093))]
# Tag: Brummeln, Glanz, Stille, Schnueffeln
put(fx, boing(150), .02, .20); put(fx, motor(.5, [70, 95, 60]), a(0) - .10, .05); put(fx, whoosh(.6), a(0) + .75, .07)
for i, m in enumerate((1319, 1568, 2093, 2637)): put(fx, glock(m, 1.2, 4), a(1) + .55 + i * .06, .08)
put(fx, sin([240, 190], .5) * env(.5, .1, .3), a(2) - .25, .05); grillen(e(2) + .12, a(4) - .1, .07)
put(fx, schlag()[:9000] * env(9000 / SR, .001, .1), a(3) - .55, .22); put(fx, plopp(300), a(3) - .53, .25)
for i in range(5): put(fx, fil(rau(.09), [900, 3800], 'band') * env(.09, .03, .04), a(4) + .70 + i * .125, .12)
put(fx, whoosh(), a(5) - .22, .20); put(fx, schlag(), a(5) + .40, .42); put(fx, sin([330, 180], .5) * env(.5, .05, .3), a(6) - .15, .06)
# Nacht: Schritte, Graben, Traenen
grillen(a(7) - .1, a(14) - .7, .028)
for i in range(4): put(fx, fil(rau(.09), 500) * np.exp(-tt(.09) * 40), a(7) + i * .35, .28)
for i in range(3): put(fx, schlurf(), a(8) + .02 + i * .74 - (.35 if i == 0 else .30), .42); put(fx, fil(rau(.3), 420) * np.exp(-tt(.3) * 15), a(8) + .30 + i * .74 - .3, .40)
for i in range(4): put(fx, plopp(900 + 80 * i), a(10) + .55 + i * .72, .10)
d = a(14) - .06 - (a(14) - .62); put(fx, fil(rau(d), 200) * (.4 + .6 * np.abs(np.sin(2 * np.pi * 9 * tt(d)))) * (tt(d) / d) ** .8, a(14) - .62, 1.0); put(fx, sin([180, 520], d) * env(d, .1, .05), a(14) - .62, .05)
put(fx, schlag(), a(14) - .06, .45); put(fx, fil(rau(.9), [300, 2600], 'band') * np.exp(-tt(.9) * 5), a(14) - .05, .30); kling(a(14) - .16, .07)
put(fx, schlag(), a(15) - .04, .40); put(fx, sin([600, 1500], .22) * env(.22, .02, .06), a(15) - .04, .06); put(fx, boing(260, .5), a(15) + .10, .16)
kling(a(16) - .22, .06); fx += .012 * sin(110, END + .1)[:N] * ((t > a(14)) & (t < BUMS))
d = e(17) - a(17) + .1; put(fx, motor(d, [120, 300, 180, 340, 210, 380]), a(17) - .05, .17)
for i in range(4): put(fx, boing(130 + 25 * i, .28), a(17) + .1 + i * .28, .15)
put(fx, sin([300, 1100, 500], .52) * env(.52, .03, .1), e(17) + .10, .09); put(fx, schlag(), BUMS, .85); put(fx, fil(rau(1.0), 900) * np.exp(-tt(1.0) * 5), BUMS, .55); put(fx, sin([900, 90], .55) * env(.55, .01, .3), BUMS + .03, .06)
# Morgen: Voegel, Unschuld, Akku
for i in range(12):
    s = MORGEN + .1 + i * .83 + .2 * rng.random()
    for j in range(3): put(fx, sin([2900 + 300 * j, 3900, 3100], .07) * env(.07, .01, .03), s + j * .10, .022)
put(fx, sin([420, 640], .25) * env(.25, .04, .1), a(18) - .2, .05); put(fx, boing(120, .4), a(19) - .12, .14); kling(a(20) - .30, .08); put(fx, plopp(380), a(20) + .16, .25)
for i in range(3): put(fx, sin(880, .09) * env(.09, .01, .03), e(20) + .05 + i * .13, .05)
put(fx, sin([880, 660, 330, 110], .55) * env(.55, .02, .2), END - .80, .12)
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
C = [36, 43, 36, 43, 41, 36, 43, 47]; M = [72, 0, 76, 74, 72, 0, 67, 0, 69, 72, 0, 69, 67, 0, 0, 0]
lauf(.1, a(1) - .05, 118, C, M); lauf(a(2) - .1, e(2), 118, C, M, .55); lauf(a(4) - .1, a(5) - .2, 118, C, M, .55)
O = [38, 0, 45, 0, 41, 0, 45, 0]; O = [m or 38 for m in O]; TR = [62, 0, 0, 62, 65, 0, 64, 0, 62, 0, 61, 0, 62, 0, 0, 0]
lauf(a(6) - .2, a(13) + .75, 76, O, TR, .85); lauf(a(17) - .06, e(17) + .1, 210, [33, 33, 36, 38], [69, 72, 76, 72, 69, 72, 77, 76], .9)
lauf(MORGEN, a(20) - .35, 118, C, M, .7); lauf(a(21) - .05, END - .8, 132, C, [72, 76, 79, 84, 79, 76, 72, 0], .75)
h = np.sqrt(fil(voice ** 2, 6).clip(0)); d = np.clip(h / .06, 0, 1); mix = voice + fx * (1 - .25 * d) * .40 + mus * (1 - .45 * d) * .12; mix *= np.clip((END - t) / .12, 0, 1)
out = np.tanh(mix * 1.15) / 1.15; q = wave.open('ton/roh_mix.wav', 'wb'); q.setnchannels(1); q.setsampwidth(2); q.setframerate(SR); q.writeframes((np.clip(out / np.abs(out).max() * .9, -1, 1) * 32767).astype(np.int16).tobytes()); q.close()
subprocess.run('ffmpeg -y -v error -i ton/roh_mix.wav -af "loudnorm=I=-14:TP=-1.5:LRA=9" -ar 48000 -ac 2 ton/mix.wav', shell=True, check=True)
r = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); print('Stimme', r(voice[voice != 0]), 'fx', r(fx * .40), 'Musik', r(mus * .12))
for n, u, v in [('Graben', a(8), e(8)), ('Bums', BUMS, MORGEN), ('Traenen', a(10), e(12))]: s = slice(int(u * SR), int(v * SR)); print(n, 'Stimme', round(r(voice[s]), 1), 'fx', round(r(fx[s] * .4), 1), 'Musik', round(r(mus[s] * .12), 1))
