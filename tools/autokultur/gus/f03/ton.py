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
HATSCHI = e(6) + .30; RUSS = HATSCHI + .62; WEG = e(9) + .02; FAHRT = e(16) + .22; MORGEN = a(17) - .16
kling = lambda s, g=.09, L=(1047, 1568, 2093): [put(fx, glock(m, 1.0, 4), s + i * .07, g) for i, m in enumerate(L)]
schritte = lambda s, n=4, f=500: [put(fx, fil(rau(.08), f) * np.exp(-tt(.08) * 45), s + i * .2, .26) for i in range(n)]
klapper = lambda s, d: [put(fx, glock(500 + 900 * rng.random(), .08, 45), s + q, .10) for q in np.arange(0, d, .055)]
for i in range(14):  # Voegel
    s = .4 + i * 2.7 + .5 * rng.random()
    if FAHRT - .3 < s < MORGEN: continue
    for q in range(3): put(fx, sin([2900 + 300 * q, 3900, 3100], .07) * env(.07, .01, .03), s + q * .10, .016)
put(fx, whoosh(.2), 0, .12); put(fx, schlag(), .15, .55); put(fx, boing(170, .7), .17, .22)
for i in (1, 16): put(fx, whoosh(), a(i) - .22, .18); put(fx, schlag(), a(i) - .04, .42)
put(fx, sin([330, 180], .5) * env(.5, .05, .3), a(2) - .15, .05); put(fx, motor(1.5, [70, 190, 110, 230, 120, 80]), a(3) + .05, .16)
put(fx, glock(1319, .9, 4), a(4) - .30, .12); put(fx, glock(1047, .9, 4), a(4) - .12, .10); schritte(a(4) + .02); kling(a(5) - .08, .06)
d = HATSCHI - a(6) - .55; put(fx, fil(rau(d), [500, 2500], 'band') * (tt(d) / d) ** 2 * env(d, .05, .03), a(6) + .55, .10); put(fx, sin([300, 900], d) * (tt(d) / d) ** 2 * env(d, .05, .03), a(6) + .55, .04)
put(fx, np.tanh(3 * fil(rau(.55), [250, 3200], 'band')) * np.exp(-tt(.55) * 7), HATSCHI, .55); put(fx, sin([420, 90], .4) * np.exp(-tt(.4) * 7), HATSCHI, .5); put(fx, fil(rau(.7), [150, 900], 'band') * np.exp(-tt(.7) * 5), HATSCHI + .15, .45)
for q in (.50, .74): put(fx, glock(1200, .12, 30), RUSS + q, .12)
put(fx, plopp(240), RUSS + .05, .35)
put(fx, glock(1319, .9, 4), a(7) - .30, .12); put(fx, glock(1047, .9, 4), a(7) - .12, .10); schritte(a(7) + .02, 4, 380)
put(fx, motor(.7, [80, 130, 200]), a(9) + 1.0, .10); put(fx, motor(1.1, [180, 420, 330, 460, 300]) * np.linspace(1, .15, int(SR * 1.1)), WEG, .26); put(fx, fil(sin([1500, 1100, 1300], .4) + .4 * rau(.4), [900, 3000], 'band') * env(.4, .02, .2), WEG, .13); put(fx, whoosh(.5), WEG + .1, .25)
for q in (1.05, 1.32): put(fx, glock(1200, .12, 30), WEG + q, .08)
put(fx, sin([110, 104], 1.0) * env(1.0, .05, .6) + .5 * sin([165, 156], 1.0) * env(1.0, .05, .6), a(10) - .10, .10); schritte(a(10) + .05, 4, 700); kling(a(11) - .06, .05)
x = a(12) - .06; klapper(x, 1.05); put(fx, motor(1.1, [90, 260, 80, 300, 90]), x, .14); put(fx, sin([200, 900, 300, 1000, 250], 1.05) * env(1.05, .05, .1), x + 1.13, .07); put(fx, boing(240, .8), x + 1.14, .22); put(fx, glock(700, .4, 12), x + 2.40, .20); put(fx, boing(120, .6), x + 2.52, .25)
for i in range(3): put(fx, plopp(260 - 40 * i), x + 2.62 + i * .28, .30 - .07 * i)
kling(a(13) - .05, .06, (1319, 1568, 2093)); put(fx, whoosh(.25), a(14) + .45, .14); put(fx, fil(rau(.12), 3000, 'high') * env(.12, .01, .08), a(14) + .60, .10)
put(fx, glock(2093, 1.0, 4), a(15) - .02, .16); put(fx, glock(2637, 1.0, 4), a(15) + .10, .16); put(fx, fil(rau(.10), 2500, 'high') * env(.10, .005, .08), a(15) - .02, .10); put(fx, schlag(), a(16) + .50, .60)
d = MORGEN - FAHRT; put(fx, motor(d, [95, 130, 110, 140, 120]) * env(d, .1, .3), FAHRT, .09)
for q in (.35, .60): put(fx, (sin(415, .18) + sin(523, .18)) * env(.18, .01, .04), FAHRT + q, .06)
put(fx, plopp(380), a(17) + .16, .20); put(fx, boing(150, .4), a(18) - .22, .10); put(fx, glock(2093, .8, 5), e(18) + .45, .10); put(fx, plopp(500), e(18) + .45, .2)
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
lauf(.35, a(1) - .1, 118, C, M, .8); lauf(a(2) - .1, a(5), 118, C, M, .7); lauf(a(5), e(5) + .1, 118, C, [76, 79, 84, 79, 77, 81, 84, 81], .6)
lauf(a(7) - .15, e(9), 118, C, M, .7); O = [33, 33, 33, 32]; lauf(a(10) - .05, e(10), 96, O, [69, 0, 0, 68, 0, 0, 69, 0], .8); lauf(a(11) - .05, e(11), 118, C, [76, 79, 84, 79, 77, 81, 84, 81], .6)
lauf(a(12) - .06, a(13) - .15, 190, [33, 33, 36, 38], [69, 72, 76, 72, 69, 72, 77, 76], .8); lauf(a(13), e(14), 126, C, [76, 79, 84, 79, 77, 81, 84, 81], .65)
lauf(FAHRT, MORGEN, 140, C, [72, 76, 79, 76, 74, 77, 81, 77], .9); lauf(MORGEN + .05, a(17) - .02, 118, C, M, .6); lauf(e(18) + .05, END - .1, 132, C, [72, 76, 79, 84, 79, 76, 72, 0], .85)
h = np.sqrt(fil(voice ** 2, 6).clip(0)); d = np.clip(h / .06, 0, 1); mix = voice + fx * (1 - .25 * d) * .40 + mus * (1 - .45 * d) * .12; mix *= np.clip((END - t) / .12, 0, 1)
out = np.tanh(mix * 1.15) / 1.15; q = wave.open('ton/roh_mix.wav', 'wb'); q.setnchannels(1); q.setsampwidth(2); q.setframerate(SR); q.writeframes((np.clip(out / np.abs(out).max() * .9, -1, 1) * 32767).astype(np.int16).tobytes()); q.close()
subprocess.run('ffmpeg -y -v error -i ton/roh_mix.wav -af "loudnorm=I=-14:TP=-1.5:LRA=9" -ar 48000 -ac 2 ton/mix.wav', shell=True, check=True)
r = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); print('Stimme', r(voice[voice != 0]), 'fx', r(fx * .40), 'Musik', r(mus * .12))
for n, u, v in [('Hatschi', HATSCHI, RUSS), ('Weg', WEG, a(10)), ('Klappern', a(12), a(13))]: s = slice(int(u * SR), int(v * SR)); print(n, 'Stimme', round(r(voice[s]), 1), 'fx', round(r(fx[s] * .4), 1), 'Musik', round(r(mus[s] * .12), 1))
