"""Zeilen aus ton/roh schneiden, Zeitplan und Mundbewegung -> ton/plan.json, ton/stimme.wav (48 kHz)"""
import json, wave, numpy as np
from scipy.signal import resample_poly, butter, sosfilt
FPS = 30; SR = 48000
# Rolle, von, bis, Pause davor, Text im Untertitel
Z = [("con", 18.56, 19.20, .75, "Ticket."), ("sam", 13.40, 15.70, .30, "I... I don't have one."), ("con", 20.14, 21.86, .22, "Everyone has one."), ("con", 22.66, 23.74, .20, "Check your pocket."),
     ("sam", 18.26, 19.20, 1.45, "That's my name."), ("sam", 19.58, 20.68, .25, "But I never bought this."), ("con", 24.47, 26.05, .45, "Nobody does."), ("con", 27.03, 28.70, .45, "Stay in your seat."), ("con", 29.45, 31.22, .25, "Until the last stop."),
     ("marta", .22, 2.30, 1.65, "Psst! Turn it over."), ("sam", 22.33, 23.62, 1.35, "Get off at Hollow Vale."), ("sam", 24.83, 27.20, .60, "That's... my handwriting."), ("marta", 2.80, 4.45, .45, "You write it every night."),
     ("pa", 12.75, 15.15, .75, "Next stop: Hollow Vale."), ("sam", 28.53, 29.80, .45, "What do you mean, every night?"), ("sam", 31.78, 32.65, 1.00, "Where did she go?"),
     ("ivy", .20, 1.36, 2.50, "Sam!"), ("sam", 34.53, 35.10, .75, "Ivy?"), ("sam", 35.91, 37.80, .35, "You've been missing for three years!"), ("ivy", 1.72, 3.72, .30, "You promised you'd come home!"), ("con", 32.34, 34.98, .60, "That is not your sister."),
     ("ivy", 4.30, 5.45, .25, "He's lying!"), ("ivy", 5.50, 6.84, .12, "Look at his watch!"), ("sam", 39.29, 40.16, .95, "Three-oh-seven."), ("sam", 40.53, 41.62, .30, "It's not moving."), ("pa", 16.86, 18.10, .45, "Doors closing."),
     ("ivy", 7.20, 8.44, .30, "Take my hand!"), ("con", 35.92, 36.74, .45, "If you get off..."), ("con", 37.60, 38.68, .50, "you forget her again.")]
MUND = {'a': (1, 1, 0), 'e': (.62, 1.12, 0), 'i': (.5, 1.18, 0), 'o': (.85, .85, .75), 'u': (.55, .8, .95), 'y': (.45, 1.1, 0), 'w': (.3, .8, .9), 'm': (0, 1, 0), 'b': (0, 1, 0), 'p': (0, 1, 0), 'f': (.12, 1.05, 0), 'v': (.12, 1.05, 0)}
roh = {}
for r in {z[0] for z in Z}:
    w = wave.open(f'ton/roh/{r}.wav'); roh[r] = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
t = 0.; P = []; teile = []
for i, (r, a, b, pause, text) in enumerate(Z):
    x = roh[r][int(a * 24000):int(b * 24000)].copy(); n = 240; k = len(x) // n; db = 20 * np.log10(np.sqrt((x[:k * n].reshape(k, n) ** 2).mean(1)) + 1e-9)
    c = np.convolve(np.maximum(db, -70), np.ones(3) / 3, 'same'); laut = np.where(c > c.max() - 34)[0]; e = min(k, laut[-1] + 9); s = max(0, laut[0] - 4); x = x[s * n:e * n]
    x = resample_poly(x, 2, 1); x = sosfilt(butter(2, 75, 'high', fs=SR, output='sos'), x)
    akt = np.abs(x) > .06 * np.abs(x).max(); x *= .11 / np.sqrt((x[akt] ** 2).mean()); f = int(.012 * SR); x[:f] *= np.linspace(0, 1, f); g = int(.05 * SR); x[-g:] *= np.linspace(1, 0, g)
    t += pause; d = len(x) / SR; m = SR // FPS; h = np.array([np.sqrt((x[max(0, j * m - m // 2):j * m + m + m // 2] ** 2).mean() + 1e-12) for j in range(int(np.ceil(d * FPS)))]); h = np.clip(h / np.percentile(h, 92), 0, 1.15) ** .75
    L = [q for q in text.lower() if q in MUND]; ak = np.cumsum(h); ak = ak / ak[-1]; mund = []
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
