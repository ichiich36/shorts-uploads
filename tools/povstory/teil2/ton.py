"""Teil 2: Stimmen + selbst erzeugte Geraeusche und Musik -> ton/mix.wav (-14 LUFS)"""
import json, subprocess, wave, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; J = json.load(open('ton/plan.json')); END = J['ende']; N = int(SR * END); Z = J['z']; rng = np.random.default_rng(11); a = lambda i: Z[i]['t0']; e = lambda i: Z[i]['t1']
tt = lambda d: np.arange(int(SR * d)) / SR; t = np.arange(N) / SR; rau = lambda d: rng.standard_normal(int(SR * d))
def fil(x, f, art='low', o=2): return sosfilt(butter(o, f, art, fs=SR, output='sos'), x)
def env(d, u=.01, r=.2): x = tt(d); return np.clip(np.minimum(x / u, (d - x) / r), 0, 1)
def put(b, x, s, g=1.): i = int(s * SR); x = x[:max(0, N - i)]; b[i:i + len(x)] += x * g
def sin(f, d): return np.sin(2 * np.pi * np.cumsum(np.full(int(SR * d), float(f)) if np.isscalar(f) else np.interp(tt(d), np.linspace(0, d, len(f)), f)) / SR)
hall = lambda d, tief=3500: fil(rau(d), tief) * np.exp(-tt(d) * 6.9 / d); raum = hall(.35); raum /= np.sqrt((raum ** 2).sum()); gross = hall(2.4, 2600); gross /= np.sqrt((gross ** 2).sum())
TICK = e(14) + 1.05; D0 = e(15) + .55; AUS = [D0 + .15, D0 + .85, D0 + 1.55, e(17) + .16]; ZUG = e(3) + .12; SCHN = a(4) - .45; KL = a(19) - 1.3
X = np.load('ton/teile.npz'); voice = np.zeros(N)
for k in X.files:
    i, r, s = k.split('_'); x = np.r_[X[k].astype(float), np.zeros(2 * SR)]; x = x + .06 * fftconvolve(x, raum)[:len(x)]
    if r == 'con': x = x + .20 * fil(x, 160) + .34 * fftconvolve(x, gross)[:len(x)]
    if int(i) in (15, 23): x = x + .16 * fftconvolve(x, gross)[:len(x)]
    voice[int(s):int(s) + len(x)] += x[:N - int(s)]
fx = np.zeros(N); mus = np.zeros(N)
whoosh = lambda d=.38: fil(rau(d), [500, 4200], 'band') * np.sin(np.pi * tt(d) / d) ** 2
schlag = lambda: np.tanh(2.2 * (sin([95, 48, 38, 34], 1.5) * np.exp(-tt(1.5) * 3.2) + .25 * fil(rau(1.5), 500) * np.exp(-tt(1.5) * 16)))
def weit(x, g=.5): x = np.r_[x, np.zeros(2 * SR)]; return x + g * fftconvolve(x, gross)[:len(x)]
steig = lambda d: fil(rau(d), [700, 5200], 'band') * (tt(d) / d) ** 3 + .6 * sin([200, 260, 400, 820], d) * (tt(d) / d) ** 3
schritt = lambda: fil(rau(.13), [600, 3600], 'band') * np.exp(-tt(.13) * 24) + fil(rau(.13), 220) * np.exp(-tt(.13) * 34) * 1.4
# Wind, nach dem Uhrschlag staerker
w = fil(rau(END)[:N], [240, 850], 'band') * (.55 + .45 * np.sin(2 * np.pi * .17 * t) * np.sin(2 * np.pi * .41 * t + 1)); fx += .050 * w * (np.clip(t / .8, .3, 1) + .8 * np.clip((t - TICK) / 2, 0, 1))
# Sprung aus dem Zug, Tueren, Abfahrt
k = .0
while k < 1.35: put(fx, (sin(988, .11) + .25 * sin(1976, .11)) * env(.11, .004, .03), k, .030); k += .5
put(fx, steig(.6), .1, .05); put(fx, whoosh(.55), .70, .20); put(fx, fil(rau(.18), [300, 1600], 'band') * np.exp(-tt(.18) * 18), .52, .16)
for q in (1.55, 1.72): put(fx, schritt(), q, .22)
put(fx, fil(rau(.7), 1800, 'high') * env(.7, .04, .5), 1.55, .09); put(fx, weit(schlag(), .4), 2.05, .26)
rum = fil(rau(6), 95) * 7 + fil(rau(6), [180, 420], 'band') * .55; v = np.interp(tt(6), [0, .3, 2.2, 3.6, 6], [.25, .6, 1, .55, 0]); put(fx, rum * v, ZUG - .5, .075); s = ZUG + .05; dt = .52
while s < SCHN + 1.4: put(fx, fil(rau(.09), [140, 1500], 'band') * np.exp(-tt(.09) * 55) + .8 * sin(74, .09) * np.exp(-tt(.09) * 40), s, .13 if s < SCHN else .05); s += dt; dt = max(.13, dt * .87)
put(fx, whoosh(), ZUG - .16, .16); horn = sum(sin(f, 1.5) for f in (311, 370, 466, 554)) * env(1.5, .12, .6); put(fx, weit(fil(horn, 1500), 1.2), SCHN - 1.2, .022)
# Schritte zur Wand, Papier, Schlaege an den Wendungen
for i in range(6): put(fx, schritt(), e(6) + .55 + i * .56, .16)
put(fx, fil(rau(.4), 2500, 'high') * np.abs(fil(rau(.4), 22)) * 9 * env(.4, .03, .1), a(9) + .25, .07)
for q, g in ((a(9) - .20, .24), (a(10) - .16, .32), (a(12) - .05, .22), (e(23) + .30, .30)): put(fx, weit(schlag()), q, g)
for q in (a(4) - .45, a(6) - .1, a(9) - .22, a(13) - .28, a(21) - .5, a(20) - .1): put(fx, whoosh(), q - .16, .10)
put(fx, steig(1.5), a(10) - 1.66, .06); put(fx, steig(1.0), TICK - 1.0, .06)
# Uhr: ein schwerer Schlag, danach laeuft sie
klack = np.tanh(3 * (sin([210, 120, 90], .5) * np.exp(-tt(.5) * 11) + .8 * fil(rau(.5), [900, 4200], 'band') * np.exp(-tt(.5) * 60) + .35 * (sin(523, .5) + sin(784, .5)) * np.exp(-tt(.5) * 7))); put(fx, weit(klack, .9), TICK, .55)
s = TICK + .5; i = 0
while s < END - .2: put(fx, fil(rau(.03), [2200 if i % 2 else 1600, 6000], 'band') * np.exp(-tt(.03) * 160), s, .085 if s < e(15) + .5 else .04); s += .5; i += 1
# Laternen gehen aus
for i, q in enumerate(AUS): put(fx, np.sign(sin(100, .16)) * .25 * env(.16, .01, .04) + rau(.16) * .10 * env(.16, .01, .04), q - .16, .12); put(fx, weit(np.tanh(2 * (sin([140, 52, 40], .7) * np.exp(-tt(.7) * 6) + .5 * fil(rau(.7), [1200, 5000], 'band') * np.exp(-tt(.7) * 45)))), q, .34 + .05 * i)
# Laufen im Schnee, Herzschlag
for i in range(9): put(fx, schritt(), a(18) + .02 + i * .305, .24)
s = e(15) + .3
while s < END - .3:
    for d, g in ((0, 1), (.20, .65)): put(fx, sin([68, 50, 42], .2) * np.exp(-tt(.2) * 16), s + d, .26 * g)
    s += .86 if s < a(18) else .62
# Telefon: zwei Glocken, von fern nach nah
s = KL
while s < END - .3:
    d = .85; x = (sin(1480, d) + .8 * sin(1865, d) + .35 * sin(3420, d) + .25 * sin(4120, d)) * (.55 + .45 * np.sign(np.sin(2 * np.pi * 21 * tt(d)))) * env(d, .006, .05); x = np.r_[x, np.zeros(SR // 2)]; x = x + .35 * fftconvolve(x, raum)[:len(x)]; put(fx, x, s, .030 if s < a(19) - .4 else .065 if s < e(23) else .05); s += 1.5
put(fx, steig(1.3), e(23) - 1.0, .05); put(fx, np.sign(sin(100, .24)) * .25 * env(.24, .01, .04) + rau(.24) * .10 * env(.24, .01, .04), END - 1.97, .14); put(fx, weit(schlag()), END - 1.72, .36)
# Musik in a-Moll: Puls, Spieldose fuer Ivy, danach Jagd
hz = lambda m: 440 * 2 ** ((m - 69) / 12); AK = [(0, [45, 57, 60, 64]), (a(1), [41, 57, 60, 65]), (ZUG, [40, 56, 59, 65]), (SCHN, [45, 57, 60, 64]), (a(6) - .1, [44, 56, 59, 62]), (a(7) - .4, [38, 57, 62, 65]), (a(9) - .2, [41, 56, 60, 65]), (a(10) - .16, [40, 56, 59, 65]), (e(10) + .28, [41, 57, 60, 65]), (a(12) - .1, [45, 57, 60, 64]), (a(13) - .28, [43, 55, 59, 62]), (a(14), [45, 57, 60, 64]), (TICK - .9, []), (a(15) - .2, [45, 57, 60, 63]), (a(17) - .1, [44, 56, 59, 62]), (a(18) - .1, [45, 57, 60, 64]), (a(19) - .3, [41, 57, 60, 65]), (a(21) - .5, [44, 56, 59, 62]), (a(23) - .5, [40, 56, 59, 65]), (e(23) + .3, [45, 57, 60, 63]), (END, [])]
for (u, L), (o, _) in zip(AK, AK[1:]):
    d = o - u + .7; jagd = u >= a(18) - .2
    for m in L:
        for det in (-.05, .05): put(mus, (sin(hz(m + det), d) + .35 * sin(2 * hz(m + det), d) + .15 * sin(3 * hz(m), d)) * env(d, .5, .7) * (.8 + .2 * np.sin(2 * np.pi * .23 * tt(d) + m)), u, .10 if m > 50 else .20)
    k = u
    while L and k < o - .2 and not (e(10) <= u < TICK): put(mus, fil(sin(hz(L[0]), .22) + .5 * np.sign(sin(hz(L[0]), .22)), 420) * np.exp(-tt(.22) * 13), k, .32 if jagd else .20); k += .27 if jagd else .40
b = e(10) + .5
for i, m in enumerate((76, 72, 69, 72, 76, 77, 76, 74, 71, 67, 71, 74, 71, 72, 69, 64, 69, 72, 71, 69)): f = hz(m + 12); q = b + i * .56; (q < TICK - .8) and put(mus, (sin(f, 1.6) + .4 * sin(f * 2.76, 1.6) * np.exp(-tt(1.6) * 9)) * np.exp(-tt(1.6) * 3.4), q, .13)
for i, m in enumerate((76, 72, 69, 71, 72, 69)): f = hz(m + 12); put(mus, (sin(f, 1.6) + .4 * sin(f * 2.76, 1.6) * np.exp(-tt(1.6) * 9)) * np.exp(-tt(1.6) * 3.4), e(23) + 1.0 + i * .62, .12)
mus = .7 * mus + .3 * fftconvolve(mus, gross)[:N]
h = np.sqrt(fil(voice ** 2, 5).clip(0)); vor = int(.12 * SR); h = np.maximum(h, np.r_[h[vor:], np.zeros(vor)]);  d = np.clip(h / .06, 0, 1); mix = voice + fx * (1 - .60 * d) * .40 + mus * (1 - .50 * d) * .085; mix *= np.clip((END - t) / .25, 0, 1); out = np.tanh(mix * 1.15) / 1.15
q = wave.open('ton/roh_mix.wav', 'wb'); q.setnchannels(1); q.setsampwidth(2); q.setframerate(SR); q.writeframes((np.clip(out / np.abs(out).max() * .9, -1, 1) * 32767).astype(np.int16).tobytes()); q.close()
subprocess.run('ffmpeg -y -v error -i ton/roh_mix.wav -af "loudnorm=I=-14:TP=-1.5:LRA=9" -ar 48000 -ac 2 ton/mix.wav', shell=True, check=True)
r = lambda x: round(20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9), 1); print('Stimme', r(voice[np.abs(voice) > 1e-4]), 'fx', r(fx * .4), 'Musik', r(mus * .085))
for n, u, v in [('Zug', ZUG, SCHN), ('Uhr', TICK, TICK + .5), ('Laternen', AUS[0], AUS[2]), ('Telefon', a(19), e(19)), ('Ende', e(23) + .3, END)]: s = slice(int(u * SR), int(v * SR)); print(n, 'Stimme', r(voice[s]), 'fx', r(fx[s] * .4), 'Musik', r(mus[s] * .085))
