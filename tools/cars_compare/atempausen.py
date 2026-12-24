"""Gibt dem Sprecher Luft (Ali, 24.12.2026: "stimme kriegt kein luft"): nach jedem Satz mindestens 0,62 s, nach Komma und Doppelpunkt 0,30 s Pause.
python3 atempausen.py <folge> <roh.wav> <neu.wav>     nach wortzeiten.py <folge> <roh.wav>; danach wortzeiten.py <folge> <neu.wav>. Es wird nur Stille eingefuegt, nie gestreckt."""
import sys, json, wave, numpy as np
e, roh, neu = sys.argv[1:4]; w = wave.open(roh); sr = w.getframerate(); y = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float)/32768; W = json.load(open(e+'/zeiten.json'))['words']
n = sr//200; r = np.sqrt(np.convolve(y**2, np.ones(n)/n, 'same')); laut = np.sqrt(np.mean(y[abs(y) > .02]**2)); aus, p, k = [], 0, 0
for a, b in zip(W, W[1:]):
    z = a['w'][-1]
    if z not in '.?!,:': continue
    soll = .62 if z in '.?!' else .30; i, j = int((a['b']-.06)*sr), int((b['a']+.06)*sr)
    if j-i < 10: continue
    m = i+int(np.argmin(r[i:j])); still = r < .045*laut; u = v = m
    if not still[m]: continue                     # kein ruhiger Punkt: nicht hineinschneiden
    while u > 0 and still[u-1]: u -= 1
    while v < len(y)-1 and still[v+1]: v += 1
    d = soll-(v-u)/sr
    if d < .03: continue
    c = (u+v)//2; f = min(120, max(1, (v-u)//2)); L = y[p:c].copy(); L[-f:] *= np.linspace(1, 0, f); aus += [L, np.zeros(int(d*sr))]; y[c:c+f] *= np.linspace(0, 1, f); p = c; k += 1
y = np.concatenate(aus+[y[p:]]); o = wave.open(neu, 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes((np.clip(y, -1, 1)*32767).astype(np.int16).tobytes()); o.close(); print(k, 'Pausen verlaengert, jetzt %.1f s' % (len(y)/sr))
