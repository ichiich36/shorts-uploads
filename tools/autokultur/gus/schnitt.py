"""Zeilen aus ton/roh schneiden, Zeitplan und Mundbewegung -> ton/plan.json, ton/stimme.wav (48 kHz)"""
import json, subprocess, wave, numpy as np
from scipy.signal import resample_poly, butter, sosfilt
FPS = 24; SR = 48000; TEMPO = 1.12
# Rolle, von, bis, Pause davor, Untertitel (*gelb und gross*)
Z = [("gus", .25, 3.12, .12, "My owner says I drink too much."), ("gus", 4.36, 5.10, .22, "He said:"), ("dave", .28, 2.74, .12, "You're drinking too much gas!"), ("gus", 5.40, 6.42, .14, "*TOO MUCH?!*"), ("gus", 6.60, 7.94, .10, "I'm a *V8!*"),
     ("gus", 9.08, 9.90, .34, "Anyway."), ("gus", 10.20, 13.20, .10, "He gave me one drop of gas."), ("gus", 13.48, 14.32, .38, "*ONE!*"), ("gus", 15.10, 16.36, .24, "That's not a meal."), ("gus", 16.50, 17.64, .12, "That's a *smell.*"),
     ("gus", 18.60, 20.44, .40, "So I waited till he was asleep."), ("gus", 21.12, 22.94, .16, "I rolled out the garage."), ("gus", 23.40, 25.08, .16, "I found the *gas station.*"), ("gus", 25.85, 27.60, .30, "I took a little sip."), ("gus", 29.02, 30.96, .40, "Just a *little* sip."),
     ("gus", 32.26, 34.36, .80, "Then his bedroom light came on."), ("gus", 34.62, 35.98, .20, "I raced back home!"), ("gus", 37.30, 38.58, .40, "He looked at me."), ("gus", 39.60, 40.74, .30, "I looked at him."), ("dave", 3.36, 5.44, .45, "Why are you so *round?*"),
     ("gus", 43.45, 44.70, .50, "Tire pressure."), ("gus", 45.85, 47.54, .45, "Then I burped."), ("gus", 48.95, 50.26, 2.95, "*WORTH IT!*")]
MUND = {'a': (1, 1, 0), 'e': (.62, 1.12, 0), 'i': (.5, 1.18, 0), 'o': (.85, .85, .75), 'u': (.55, .8, .95), 'y': (.45, 1.1, 0), 'w': (.3, .8, .9), 'm': (0, 1, 0), 'b': (0, 1, 0), 'p': (0, 1, 0), 'f': (.12, 1.05, 0), 'v': (.12, 1.05, 0)}
roh = {}
for r in {z[0] for z in Z}:
    w = wave.open(f'ton/roh/{r}.wav'); roh[r] = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
t = 0.; P = []; teile = []
for i, (r, a, b, pause, text) in enumerate(Z):
    x = roh[r][int(a * 24000):int(b * 24000)].copy(); n = 240; k = len(x) // n; db = 20 * np.log10(np.sqrt((x[:k * n].reshape(k, n) ** 2).mean(1)) + 1e-9)
    c = np.convolve(np.maximum(db, -70), np.ones(3) / 3, 'same'); laut = np.where(c > c.max() - 28)[0]; e = min(k, laut[-1] + 6); s = max(0, laut[0] - 3); x = x[s * n:e * n]
    # laengere Stille im Satz kuerzen, dann etwas schneller sprechen (Tonhoehe bleibt)
    c = c[s:e]; ok = np.ones(len(c), bool); lauf = 0
    for j, v in enumerate(c): lauf = lauf + 1 if v < c.max() - 27 else 0; ok[j] = lauf <= 9
    st = np.repeat(ok, n); x = x[:len(st)][st]; y = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', '24000', '-ac', '1', '-i', '-', '-af', f'atempo={TEMPO}', '-f', 'f32le', '-'], input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout; x = np.frombuffer(y, np.float32).copy()
    x = resample_poly(x, 2, 1); x = sosfilt(butter(2, 75, 'high', fs=SR, output='sos'), x)
    akt = np.abs(x) > .06 * np.abs(x).max(); x *= .11 / np.sqrt((x[akt] ** 2).mean()); f = int(.012 * SR); x[:f] *= np.linspace(0, 1, f); g = int(.05 * SR); x[-g:] *= np.linspace(1, 0, g)
    t += pause; d = len(x) / SR; m = SR // FPS; h = np.array([np.sqrt((x[max(0, j * m - m // 2):j * m + m + m // 2] ** 2).mean() + 1e-12) for j in range(int(np.ceil(d * FPS)))]); h = np.clip(h / np.percentile(h, 92), 0, 1.15) ** .75
    L = [q for q in text.lower().replace('v8', 'viei') if q in MUND]; ak = np.cumsum(h); ak = ak / ak[-1]; mund = []
    for j, v in enumerate(h): q = MUND[L[min(len(L) - 1, int(ak[j] * len(L)))]] if L else (1, 1, 0); mund.append([round(float(v * (.35 + .65 * q[0])), 3), q[1], q[2]])
    A = np.array(mund); A[1:-1] = (A[:-2] + 2 * A[1:-1] + A[2:]) / 4 if len(A) > 2 else A[1:-1]; A[-1, 0] = 0
    P.append(dict(i=i, wer=r, text=text, t0=round(t, 3), t1=round(t + d, 3), mund=np.round(A, 3).tolist())); teile.append((int(t * SR), x, r)); t += d
ende = t + 1.25; print('Ende', round(ende, 2))
np.savez('ton/teile.npz', **{f'{i:02d}_{r}_{s}': x.astype(np.float32) for i, (s, x, r) in enumerate(teile)})
json.dump(dict(ende=round(ende, 3), z=P), open('ton/plan.json', 'w'))
y = np.zeros(int(ende * SR)); 
for s, x, r in teile: y[s:s + len(x)] += x
w = wave.open('ton/stimme.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())
for p in P: print(p['i'], p['wer'], p['t0'], p['t1'], p['text'])
