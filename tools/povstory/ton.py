"""Stimmen + selbst erzeugte Geraeusche und Musik -> ton/mix.wav (-14 LUFS)"""
import json, subprocess, wave, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; J = json.load(open('ton/plan.json')); END = J['ende']; N = int(SR * END); Z = J['z']; rng = np.random.default_rng(7); T0 = lambda i: Z[i]['t0']; T1 = lambda i: Z[i]['t1']
tt = lambda d: np.arange(int(SR * d)) / SR
def fil(x, a, art='low', o=2): return sosfilt(butter(o, a, art, fs=SR, output='sos'), x)
def env(d, a=.01, r=.2): t = tt(d); return np.clip(np.minimum(t / a, (d - t) / r), 0, 1)
def put(b, x, t, g=1.): i = int(t * SR); x = x[:max(0, N - i)]; b[i:i + len(x)] += x * g
rau = lambda d: rng.standard_normal(int(SR * d)); sin = lambda f, d: np.sin(2 * np.pi * np.cumsum(np.full(int(SR * d), f) if np.isscalar(f) else np.interp(tt(d), np.linspace(0, d, len(f)), f)) / SR); t = np.arange(N) / SR
hall = lambda d, tief=3500: fil(rau(d), tief) * np.exp(-tt(d) * 6.9 / d); raum = hall(.45); raum /= np.sqrt((raum ** 2).sum()); gross = hall(2.2, 2600); gross /= np.sqrt((gross ** 2).sum())
# Stimmen
X = np.load('ton/teile.npz'); voice = np.zeros(N)
for k in X.files:
    i, r, s = k.split('_'); x = X[k].astype(float); x = np.r_[x, np.zeros(int(.6 * SR))]
    if r == 'pa': x = np.tanh(fil(fil(x, 420, 'high'), 3300) * 5) * .16; x = x + .35 * fftconvolve(x, gross)[:len(x)]
    else: x = x + (.10 if r != 'ivy' else .06) * fftconvolve(x, raum)[:len(x)]
    if r == 'con': x += .22 * fil(x, 160)
    voice[int(s):int(s) + len(x)] += x[:N - int(s)]
fx = np.zeros(N); mus = np.zeros(N)
# Zugfahrt, bremst ab 34.6 bis 36.6
v = np.clip(1 - (t - 34.4) / 2.3, 0, 1); rum = fil(rau(END)[:N], 95, o=2) * 7 + fil(rau(END)[:N], [180, 420], 'band') * .55 * (1 + .3 * np.sin(2 * np.pi * .7 * t)); fx += .055 * rum * v ** .7
k = .2
while k < 36.4:
    sp = float(np.clip(1 - (k - 34.4) / 2.3, .12, 1))
    for d, g in ((0, 1), (.13, .75)): put(fx, (fil(rau(.09), [140, 1500], 'band') * np.exp(-tt(.09) * 55) + .8 * sin(74, .09) * np.exp(-tt(.09) * 40)), k + d, .11 * sp * g)
    k += .78 / sp
b = sin([2650, 2500, 1900, 1500], 2.2) * (.6 + .4 * np.sin(2 * np.pi * 27 * tt(2.2))) + .5 * sin([3300, 3100, 2500, 2100], 2.2); put(fx, fil(b, 1200, 'high') * env(2.2, .5, .5), 34.5, .028); put(fx, fil(rau(.35), 200) * np.exp(-tt(.35) * 12), 36.55, .5)
# Papier, Schritte, Stoff
for a, d, g in ((7.75, .5, .10), (8.3, .25, .08), (21.35, .55, .12), (23.7, .2, .05)): x = fil(rau(d), 2500, 'high') * np.abs(fil(rau(d), 22)) * 9 * env(d, .03, .1); put(fx, x, a, g)
for i in range(4): put(fx, fil(rau(.12), 260) * np.exp(-tt(.12) * 34) * 2.2 + fil(rau(.12), [900, 2500], 'band') * np.exp(-tt(.12) * 90) * .25, 17.05 + i * .47, .22)
for i in range(6): put(fx, fil(rau(.10), 300) * np.exp(-tt(.10) * 40) * 2.2, 35.8 + i * .27, .20)
for i in range(5): put(fx, fil(rau(.10), [700, 3800], 'band') * np.exp(-tt(.10) * 30), 37.35 + i * .25, .10)   # Schnee
# Lichtflackern, Gong, Tueren, Warnton, Wind
for a in (26.42, 27.35, 28.35, 29.25, 29.95): x = (np.sign(sin(100, .34)) * .25 + rau(.34) * .12) * env(.34, .02, .12); put(fx, fil(x, 2600), a - .17, .11)
for f, d in ((659.3, 0), (523.3, .42)): put(fx, (sin(f, 1.2) + .3 * sin(2 * f, 1.2)) * np.exp(-tt(1.2) * 3.6), 28.62 + d, .10); 
put(fx, (sin(523.3, .9) + .3 * sin(1046.6, .9)) * np.exp(-tt(.9) * 5), 54.02, .09)
zisch = lambda d: fil(rau(d), 1800, 'high') * env(d, .04, d * .7); put(fx, zisch(.9), 36.8, .13); put(fx, zisch(1.1), 54.6, .10); put(fx, fil(rau(.3), 240) * np.exp(-tt(.3) * 16) * 2, 37.38, .3)
k = 54.75
while k < END - .6: put(fx, (sin(988, .11) + .25 * sin(1976, .11)) * env(.11, .004, .03), k, .028); k += .5
w = fil(rau(END)[:N], [260, 900], 'band') * (.55 + .45 * np.sin(2 * np.pi * .17 * t) * np.sin(2 * np.pi * .41 * t + 1)); fx += .055 * w * np.clip((t - 36.9) / .5, 0, 1)
# Uebergaenge und Schlaege
whoosh = lambda d=.38: fil(rau(d), [500, 4200], 'band') * np.sin(np.pi * tt(d) / d) ** 2
for a in (4.02, 11.05, 13.1, 18.3, 26.6, 32.0, 39.3, 45.0, 48.0, 50.95, 57.25): put(fx, whoosh(), a - .14, .10)
schlag = lambda: np.tanh(2.2 * (sin([95, 48, 38, 34], 1.5) * np.exp(-tt(1.5) * 3.2) + .25 * fil(rau(1.5), 500) * np.exp(-tt(1.5) * 16)))
for a, g in ((.02, .20), (13.2, .16), (24.0, .26), (33.62, .30), (45.12, .28), (51.1, .26), (58.75, .28), (60.38, .26)): x = np.r_[schlag(), np.zeros(SR)]; put(fx, x + .5 * fftconvolve(x, gross)[:len(x)], a, g)
steig = lambda d: fil(rau(d), [700, 5200], 'band') * (tt(d) / d) ** 3 + .6 * sin([200, 260, 400, 820], d) * (tt(d) / d) ** 3
put(fx, steig(1.9), 35.45, .07); put(fx, steig(1.5), 58.9, .07); put(fx, steig(1.1), 32.5, .05)
k = 45.4
while k < END - .3:
    for d, g in ((0, 1), (.20, .65)): put(fx, sin([68, 50, 42], .2) * np.exp(-tt(.2) * 16), k + d, .26 * g)
    k += .86 if k < 54 else .66
# Musik: dunkle Flaeche in a-Moll, Puls, Spieldose bei der Schwester
hz = lambda m: 440 * 2 ** ((m - 69) / 12); AK = [(0, [45, 57, 60, 64]), (8, [41, 57, 60, 65]), (16, [38, 57, 62, 65]), (22, [40, 56, 59, 64]), (28.5, [45, 57, 60, 64]), (33.6, [44, 56, 59, 62]), (37.4, [41, 57, 60, 65]), (41.5, [43, 55, 59, 62]), (45.1, [45, 57, 60, 63]), (51, [44, 56, 59, 62]), (55.7, [41, 57, 60, 65]), (58.6, [40, 56, 59, 65]), (END, [])]
for (a, L), (e, _) in zip(AK, AK[1:]):
    d = e - a + .7
    for m in L:
        for det in (-.05, .05): put(mus, (sin(hz(m + det), d) + .35 * sin(2 * hz(m + det), d) + .15 * sin(3 * hz(m), d)) * env(d, .6, .7) * (.8 + .2 * np.sin(2 * np.pi * .23 * tt(d) + m)), a, .10 if m > 50 else .20)
    k = a
    while k < e - .2 and not (37.4 <= a < 45): put(mus, fil(sin(hz(L[0]), .22) + .5 * np.sign(sin(hz(L[0]), .22)), 420) * np.exp(-tt(.22) * 13), k, .30 if a > 11 else .18); k += .36 if a < 51 else .30
SP = [(37.7, 76), (38.2, 72), (38.7, 69), (39.4, 72), (40.1, 76), (40.6, 77), (41.1, 76), (41.6, 74), (42.1, 71), (42.6, 67), (43.2, 71), (43.8, 74), (44.4, 71), (56.0, 76), (56.5, 72), (57.0, 69), (61.0, 76), (61.6, 72), (62.2, 69), (62.8, 71), (63.4, 72), (64.0, 76)]
for a, m in SP: f = hz(m + 12); x = (sin(f, 1.6) + .4 * sin(f * 2.76, 1.6) * np.exp(-tt(1.6) * 9)) * np.exp(-tt(1.6) * 3.4); put(mus, x, a, .13)
mus = .7 * mus + .3 * fftconvolve(mus, gross)[:N]
h = np.sqrt(fil(voice ** 2, 5).clip(0)); duck = 1 - .50 * np.clip(h / .06, 0, 1); mix = voice + fx * (1 - .30 * np.clip(h / .06, 0, 1)) * .36 + mus * duck * .085
mix *= np.clip((END - t) / .25, 0, 1); pk = 1.; out = np.tanh(mix * 1.15) / 1.15
q = wave.open('ton/roh_mix.wav', 'wb'); q.setnchannels(1); q.setsampwidth(2); q.setframerate(SR); q.writeframes((np.clip(out / np.abs(out).max() * .9, -1, 1) * 32767).astype(np.int16).tobytes()); q.close()
subprocess.run('ffmpeg -y -v error -i ton/roh_mix.wav -af "loudnorm=I=-14:TP=-1.5:LRA=9" -ar 48000 -ac 2 ton/mix.wav', shell=True, check=True)
r = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); print('Stimme', r(voice[voice != 0]), 'fx', r(fx * .36), 'Musik', r(mus * .085))
