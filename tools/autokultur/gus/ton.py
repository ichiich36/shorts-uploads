"""Stimmen + selbst erzeugte Geraeusche und Musik -> ton/mix.wav (-14 LUFS)"""
import json, subprocess, wave, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; J = json.load(open('ton/plan.json')); END = J['ende']; N = int(SR * END); Z = J['z']; rng = np.random.default_rng(4); a = lambda i: Z[i]['t0']; e = lambda i: Z[i]['t1']
tt = lambda d: np.arange(int(SR * d)) / SR; t = np.arange(N) / SR; rau = lambda d: rng.standard_normal(int(SR * d))
def fil(x, f, art='low', o=2): return sosfilt(butter(o, f, art, fs=SR, output='sos'), x)
def env(d, u=.01, r=.2): x = tt(d); return np.clip(np.minimum(x / u, (d - x) / r), 0, 1)
def put(b, x, s, g=1.): i = int(s * SR); x = x[:max(0, N - i)]; b[i:i + len(x)] += x * g
def sin(f, d): return np.sin(2 * np.pi * np.cumsum(np.full(int(SR * d), float(f)) if np.isscalar(f) else np.interp(tt(d), np.linspace(0, d, len(f)), f)) / SR)
raum = fil(rau(.4), 3500) * np.exp(-tt(.4) * 17); raum /= np.sqrt((raum ** 2).sum()); BURP = e(21) + .22; RUSS = BURP + 1.18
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
# Tag
put(fx, boing(150), .02, .20)
for i in (3, 7): put(fx, schlag(), a(i) - .04, .42)
put(fx, whoosh(), a(3) - .22, .20); put(fx, whoosh(), a(7) - .20, .18); put(fx, whoosh(), a(2) - .2, .14)
put(fx, motor(1.25, [70, 190, 110, 230, 120, 80]), a(4) + .05, .16)
put(fx, sin([330, 180], .5) * env(.5, .05, .3), a(5) - .15, .06)
f = e(6) - .22; put(fx, sin([500, 760], .32) * env(.32, .1, .1), f - .5, .03); put(fx, sin([1500, 500], .30) * env(.30, .02, .05), f, .07); put(fx, plopp(700), f + .31, .5); put(fx, glock(1568, .5), f + .33, .09)
put(fx, sin([220, 170, 120], .55) * env(.55, .02, .3), e(9) - .1, .07)
# Nacht: Grillen, Schnarchen, Schleichen
nacht = fil(rau(END)[:N], [4200, 5200], 'band') * (np.sin(2 * np.pi * 21 * t) > .2) * (np.sin(2 * np.pi * 1.3 * t) > -.2); fx += .035 * nacht * ((t > e(9) + .14) & (t < a(12)) | (t > e(16) + .16) & (t < BURP))
put(fx, fil(rau(.8), [180, 900], 'band') * np.abs(np.sin(2 * np.pi * 14 * tt(.8))) * env(.8, .3, .2), e(9) + .16, .16); put(fx, plopp(900), a(10) + .75, .12)
for i in range(6): put(fx, glock([880, 988][i % 2], .16, 22), a(11) + i * 11 ** -1 * np.pi, .10); put(fx, fil(rau(.08), 500) * np.exp(-tt(.08) * 45), a(11) + i * np.pi / 11, .28)
for i, m in enumerate((1047, 1319, 1568, 2093, 2637)): put(fx, glock(m, 1.1, 4), a(12) + .60 + i * .055, .07)
# Tanken: Schlucken, Pumpe, Zaehler
put(fx, (sin(118, e(14) + .28 - a(13)) + .3 * sin(236, e(14) + .28 - a(13))) * env(e(14) + .28 - a(13), .1, .05), a(13), .035)
s = a(13) + .12; k = 0
while s < e(14) + .2: put(fx, sin([210 + 5 * k, 95, 330 + 9 * k], .13) * env(.13, .02, .05), s, .20); s += max(.13, .42 - .02 * k); k += 1
s = a(14)
while s < e(14) + .25: put(fx, glock(1900, .05, 60), s, .06); s += .055
put(fx, sin([140, 420], e(14) - a(14) + .25) * (.7 + .3 * np.sin(2 * np.pi * 8 * tt(e(14) - a(14) + .25))) * env(e(14) - a(14) + .25, .3, .05), a(14), .045)
# Licht an, Schreck, Rasen
put(fx, plopp(1500), a(15) + .12, .30); put(fx, glock(2093, .5), a(15) + .12, .05); put(fx, schlag(), e(15) - .60, .45); put(fx, sin([600, 1300], .22) * env(.22, .02, .06), e(15) - .58, .05); put(fx, plopp(380), e(15) - .55, .3)
d = e(16) + .16 - a(16) + .1; put(fx, motor(d, [90, 260, 200, 330, 240, 380]), a(16) - .06, .20); 
for q in (.05, .62): put(fx, fil(sin([1500, 1250, 1350], .32) + .4 * rau(.32), [900, 3000], 'band') * env(.32, .02, .15), a(16) + q, .09)
for i in range(4): put(fx, boing(130 + 20 * i, .3), a(16) + .1 + i * .314, .16)
put(fx, fil(sin([1700, 1100], .38) + .3 * rau(.38), [800, 3200], 'band') * env(.38, .01, .2), e(16) + .02, .10)
# Stille mit Grillen, Reifen zischt, Bauch rumpelt, Ruelps, Feuer
put(fx, boing(95, .6), a(18) - .1, .18); put(fx, fil(rau(.7), 3000, 'high') * env(.7, .05, .5), a(20) + .1, .045)
d = BURP - a(21) + .05; put(fx, fil(rau(d), 170) * (.4 + .6 * np.abs(np.sin(2 * np.pi * 5.5 * tt(d)))) * (tt(d) / d) ** 1.3, a(21), 1.5); put(fx, sin([90, 260], d) * (tt(d) / d) ** 3, a(21), .08)
d = 1.22; g0 = np.interp(tt(d), [0, .1, .5, .9, d], [74, 98, 82, 70, 52]) * (1 + .10 * np.interp(tt(d), np.arange(0, d + .02, .02), rng.standard_normal(len(np.arange(0, d + .02, .02))))); p = np.cumsum(g0) / SR; puls = (np.maximum(0, np.sin(2 * np.pi * p)) ** 6 - .15) + .10 * rau(d)
burp = sum(g * fil(puls, [c * .8, c * 1.25], 'band') for c, g in ((480, 1.6), (800, 1.2), (1500, .55), (2600, .25))) + .8 * fil(puls, 260); burp = np.tanh(2.6 * burp / np.abs(burp).max()) * env(d, .03, .16); put(fx, burp, BURP, .62)
put(fx, fil(rau(1.5), [120, 1600], 'band') * env(1.5, .10, .6) * (.8 + .2 * np.sin(2 * np.pi * 17 * tt(1.5))), BURP + .03, .50); put(fx, schlag(), BURP, .50)
put(fx, fil(rau(1.2), [2500, 7000], 'band') * np.exp(-tt(1.2) * 3), RUSS, .035); 
for q in (.62, .88): put(fx, glock(1200, .12, 30), RUSS + q, .12)
put(fx, fil(rau(.16), [500, 1800], 'band') * np.exp(-tt(.16) * 22), RUSS + 1.12, .32); put(fx, plopp(300), RUSS + 1.12, .20)
put(fx, schlag(), a(22) - .03, .35)
for i, m in enumerate((523, 659, 784, 1047)): put(fx, glock(m, .9, 4), a(22) + .02 + i * .06, .10)
put(fx, sin([260, 520, 200], .16) * env(.16, .01, .06), e(22) + .53, .16); put(fx, fil(rau(.3), 1500) * np.exp(-tt(.3) * 14), e(22) + .58, .25)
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
lauf(.1, a(3) - .1, 118, C, M); lauf(a(5) - .1, a(7) - .25, 118, C, M, .8); lauf(a(8), e(9), 118, C, M, .8)
S = [33, 0, 33, 32, 33, 0, 28, 31]; S = [m or 45 for m in S]; Q = [69, 0, 0, 72, 0, 71, 0, 0, 69, 0, 68, 0, 69, 0, 0, 0]
lauf(e(9) + .14, a(12) - .05, 96, S, Q, .75); lauf(a(13), e(14) + .28, 150, C, [72, 76, 79, 76, 74, 77, 81, 77], .7); lauf(a(16) - .06, e(16) + .1, 210, [33, 33, 36, 38], [69, 72, 76, 72, 69, 72, 77, 76], .9); lauf(a(22), END - .2, 132, C, [72, 76, 79, 84, 79, 76, 72, 0], .8)
h = np.sqrt(fil(voice ** 2, 6).clip(0)); d = np.clip(h / .06, 0, 1); mix = voice + fx * (1 - .25 * d) * .40 + mus * (1 - .45 * d) * .12; mix *= np.clip((END - t) / .12, 0, 1)
out = np.tanh(mix * 1.15) / 1.15; q = wave.open('ton/roh_mix.wav', 'wb'); q.setnchannels(1); q.setsampwidth(2); q.setframerate(SR); q.writeframes((np.clip(out / np.abs(out).max() * .9, -1, 1) * 32767).astype(np.int16).tobytes()); q.close()
subprocess.run('ffmpeg -y -v error -i ton/roh_mix.wav -af "loudnorm=I=-14:TP=-1.5:LRA=9" -ar 48000 -ac 2 ton/mix.wav', shell=True, check=True)
r = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); print('Stimme', r(voice[voice != 0]), 'fx', r(fx * .40), 'Musik', r(mus * .12))
for n, u, v in [('Ruelps', BURP, RUSS), ('Rasen', a(16), e(16)), ('Schluck', a(13), e(14))]: s = slice(int(u * SR), int(v * SR)); print(n, 'Stimme', round(r(voice[s]), 1), 'fx', round(r(fx[s] * .4), 1), 'Musik', round(r(mus[s] * .12), 1))
