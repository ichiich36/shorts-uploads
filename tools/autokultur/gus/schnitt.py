"""Im Ordner der Folge aufrufen (f02: python3 ../schnitt.py, liest dort folge.py; Folge 1 hier). Zeilen aus ton/roh schneiden, Zeitplan und Mundbewegung -> ton/plan.json, ton/stimme.wav (48 kHz)"""
import json, os, subprocess, sys, wave, numpy as np
from scipy.signal import resample_poly, butter, sosfilt
FPS = 24; SR = 48000; TEMPO = 1.12
BAND = {'gus', 'namir'}  # Stimme Puck (Alis Wahl, Probe 4): wie ein Tonband schneller, Tempo und Hoehe zusammen
# Rolle, von, bis, Pause davor, Untertitel (*gelb und gross*)
Z = [("gus", 0.00, 1.85, .12, "Mi owner seh mi drink too much."), ("gus", 1.85, 2.41, .22, "Him seh:"), ("dave", .28, 2.74, .12, "You're drinking too much gas!"), ("gus", 2.58, 3.42, .16, "*TOO MUCH?!*"), ("gus", 3.53, 4.54, .14, "Mi a *V8!*"),
     ("gus", 5.16, 5.60, .40, "Anyway."), ("gus", 6.00, 7.68, .25, "Him give mi one drop a gas."), ("gus", 7.68, 8.41, .45, "*ONE!*"), ("gus", 9.03, 10.22, .35, "Dat's not a meal."), ("gus", 10.22, 11.26, .22, "Dat's a *smell.*"),
     ("gus", 11.83, 13.53, .60, "So mi wait till him fall asleep."), ("gus", 13.83, 15.26, .25, "Mi roll outta di garage."), ("gus", 15.30, 16.68, .25, "Mi find di *gas station.*"), ("gus", 16.78, 18.21, .45, "Mi tek a likkle sip."), ("gus", 18.22, 19.42, .70, "Just a *likkle* sip."),
     ("gus", 19.83, 21.36, 1.05, "Den him bedroom light come on."), ("gus", 21.42, 22.46, .22, "Mi race back home!"), ("gus", 22.63, 23.44, .70, "Him look at mi."), ("gus", 23.58, 24.40, .60, "Mi look at him."), ("dave", 3.36, 5.44, .60, "Why are you so *round?*"),
     ("gus", 24.75, 25.45, .60, "Tire pressure."), ("gus", 25.99, 26.77, .70, "Den mi burp."), ("gus", 27.08, 28.13, 2.95, "It was *WORTH IT!*")]
if os.path.exists('folge.py'): sys.path.insert(0, '.'); from folge import Z, TEMPO, ENDE
else: ENDE = 1.25; TEMPO = {'dave': TEMPO, 'gus': 1.17}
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
    st = np.repeat(ok, n); x = x[:len(st)][st]; y = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', '24000', '-ac', '1', '-i', '-', '-af', (f'asetrate={int(24000 * TEMPO[r.rstrip('2')])},aresample=24000' if r.rstrip('2') in BAND else f'atempo={TEMPO.get(r.rstrip('2'), 1.0)}'), '-f', 'f32le', '-'], input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout; x = np.frombuffer(y, np.float32).copy()
    x = resample_poly(x, 2, 1); x = sosfilt(butter(2, 75, 'high', fs=SR, output='sos'), x)
    akt = np.abs(x) > .06 * np.abs(x).max(); x *= .11 / np.sqrt((x[akt] ** 2).mean()); f = int(.012 * SR); x[:f] *= np.linspace(0, 1, f); g = int(.05 * SR); x[-g:] *= np.linspace(1, 0, g)
    t += pause; d = len(x) / SR; m = SR // FPS; h = np.array([np.sqrt((x[max(0, j * m - m // 2):j * m + m + m // 2] ** 2).mean() + 1e-12) for j in range(int(np.ceil(d * FPS)))]); h = np.clip(h / np.percentile(h, 92), 0, 1.15) ** .75
    L = [q for q in text.lower().replace('v8', 'viei') if q in MUND]; ak = np.cumsum(h); ak = ak / ak[-1]; mund = []
    for j, v in enumerate(h): q = MUND[L[min(len(L) - 1, int(ak[j] * len(L)))]] if L else (1, 1, 0); mund.append([round(float(v * (.35 + .65 * q[0])), 3), q[1], q[2]])
    A = np.array(mund); A[1:-1] = (A[:-2] + 2 * A[1:-1] + A[2:]) / 4 if len(A) > 2 else A[1:-1]; A[-1, 0] = 0
    P.append(dict(i=i, wer=r.rstrip('2'), text=text, t0=round(t, 3), t1=round(t + d, 3), mund=np.round(A, 3).tolist())); teile.append((int(t * SR), x, r.rstrip('2'))); t += d
ende = t + ENDE; print('Ende', round(ende, 2))
np.savez('ton/teile.npz', **{f'{i:02d}_{r}_{s}': x.astype(np.float32) for i, (s, x, r) in enumerate(teile)})
json.dump(dict(ende=round(ende, 3), z=P), open('ton/plan.json', 'w'))
y = np.zeros(int(ende * SR)); 
for s, x, r in teile: y[s:s + len(x)] += x
w = wave.open('ton/stimme.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())
for p in P: print(p['i'], p['wer'], p['t0'], p['t1'], p['text'])
