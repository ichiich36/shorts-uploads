"""Zeilen aus ton/roh schneiden, Zeitplan und Mundbewegung -> ton/plan.json, ton/stimme.wav (48 kHz)"""
import json, wave, numpy as np
from scipy.signal import resample_poly, butter, sosfilt
FPS = 30; SR = 48000
# Rolle, von, bis, Pause davor, Text im Untertitel
Z = [("ivy", .22, 1.10, .75, "Got you!"), ("sam", .28, 3.40, .75, "Ivy... your hand is freezing."), ("ivy", 1.80, 3.30, .35, "We don't have much time."), ("ivy", 4.02, 7.32, .30, "Stay close. And don't look at the train."),
     ("sam", 5.52, 9.06, 3.60, "That clock says 3:07 too."), ("ivy", 8.08, 9.24, .30, "It always does."), ("ivy", 10.46, 14.04, .35, "The second it moves... we run."),
     ("sam", 11.42, 12.90, 1.10, "Missing posters?"), ("sam", 14.45, 15.00, .75, "Wait."), ("sam", 16.24, 19.10, .55, "That's... my face."), ("sam", 21.66, 24.68, .55, "Missing for three years?!"),
     ("ivy", 14.86, 16.88, .95, "I never vanished, Sam."), ("ivy", 17.66, 18.54, .70, "You did."), ("sam", 27.30, 29.78, .75, "No, I just woke up on that train."), ("ivy", 19.82, 22.68, .45, "You wake up there every night."),
     ("ivy", 23.50, 24.48, 2.10, "It moved."), ("con", .18, 2.12, 3.10, "Passenger Reed."), ("con", 3.08, 4.92, .55, "You left your seat."), ("ivy", 25.14, 26.04, .40, "Run!"),
     ("sam", 32.00, 33.74, 2.70, "Why is that phone ringing?"), ("ivy", 26.96, 28.30, .25, "Don't answer it!"), ("con", 7.00, 8.42, .75, "It's for you, Sam."), ("sam", 35.45, 36.76, 1.18, "Who's calling?"), ("ivy", 29.08, 29.92, 1.00, "You are.")]
MUND = {'a': (1, 1, 0), 'e': (.62, 1.12, 0), 'i': (.5, 1.18, 0), 'o': (.85, .85, .75), 'u': (.55, .8, .95), 'y': (.45, 1.1, 0), 'w': (.3, .8, .9), 'm': (0, 1, 0), 'b': (0, 1, 0), 'p': (0, 1, 0), 'f': (.12, 1.05, 0), 'v': (.12, 1.05, 0)}
roh = {}
for r in {z[0] for z in Z}:
    w = wave.open(f'ton/roh/{r}.wav'); roh[r] = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
t = 0.; P = []; teile = []
for i, (r, a, b, pause, text) in enumerate(Z):
    x = roh[r][int(a * 24000):int(b * 24000)].copy(); n = 240; k = len(x) // n; db = 20 * np.log10(np.sqrt((x[:k * n].reshape(k, n) ** 2).mean(1)) + 1e-9)
    c = np.convolve(np.maximum(db, -70), np.ones(3) / 3, 'same'); laut = np.where(c > c.max() - 34)[0]; e = min(k, laut[-1] + 9); s = max(0, laut[0] - (14 if text.startswith('Who') else 4)); x = x[s * n:e * n]
    c = c[s:e]; ok = np.ones(len(c), bool); lauf = 0 # Stille im Satz auf 0,24 s kuerzen
    for j, v in enumerate(c): lauf = lauf + 1 if v < c.max() - 30 else 0; ok[j] = lauf <= 24
    x = x[:len(c) * n][np.repeat(ok, n)[:len(x)]]
    x = resample_poly(x, 2, 1); x = sosfilt(butter(2, 75, 'high', fs=SR, output='sos'), x)
    akt = np.abs(x) > .06 * np.abs(x).max(); x *= .11 / np.sqrt((x[akt] ** 2).mean()); f = int(.012 * SR); x[:f] *= np.linspace(0, 1, f); g = int(.05 * SR); x[-g:] *= np.linspace(1, 0, g)
    t += pause; d = len(x) / SR; m = SR // FPS; h = np.array([np.sqrt((x[max(0, j * m - m // 2):j * m + m + m // 2] ** 2).mean() + 1e-12) for j in range(int(np.ceil(d * FPS)))]); h = np.clip(h / np.percentile(h, 92), 0, 1.15) ** .75
    L = [q for q in text.lower().replace('3:07', 'priiosewen') if q in MUND]; ak = np.cumsum(h); ak = ak / ak[-1]; mund = []
    for j, v in enumerate(h): q = MUND[L[min(len(L) - 1, int(ak[j] * len(L)))]] if L else (1, 1, 0); mund.append([round(float(v * (.35 + .65 * q[0])), 3), q[1], q[2]])
    A = np.array(mund); A[1:-1] = (A[:-2] + 2 * A[1:-1] + A[2:]) / 4 if len(A) > 2 else A[1:-1]; A[-1, 0] = 0
    P.append(dict(i=i, wer=r, text=text, t0=round(t, 3), t1=round(t + d, 3), mund=np.round(A, 3).tolist())); teile.append((int(t * SR), x, r)); t += d
ende = t + 5.6; print('Ende', round(ende, 2))
for r in ['alle']: pass
np.savez('ton/teile.npz', **{f'{i:02d}_{r}_{s}': x.astype(np.float32) for i, (s, x, r) in enumerate(teile)})
json.dump(dict(ende=round(ende, 3), z=P), open('ton/plan.json', 'w'))
y = np.zeros(int(ende * SR)); 
for s, x, r in teile: y[s:s + len(x)] += x
w = wave.open('ton/stimme.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())
for p in P: print(p['i'], p['wer'], p['t0'], p['t1'], p['text'])
