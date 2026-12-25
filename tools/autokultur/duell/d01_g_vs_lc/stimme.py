"""Stimme der Duelle (Ali 25.12.2026: Probe 16) = Supertonic 3, Stimme M5, Tempo 1.1, lokal, ohne Atmen, ohne Tageslimit (pip install supertonic, HF_HUB_DISABLE_XET=1).
Neue Folge:      python stimme.py <folge> /tmp/roh.wav            danach cars_compare/wortzeiten.py <folge> /tmp/roh.wav
Bilder stehen:   python stimme.py <folge> <folge>/voice.wav fest  setzt jeden Satz auf den Beginn seiner Szene (zeiten.json), das Bild bleibt gleich"""
import sys, json, numpy as np, soundfile as sf
from supertonic import TTS
e, ziel = sys.argv[1:3]; fest = len(sys.argv) > 3; s = TTS(auto_download=True); st = s.get_voice_style(voice_name='M5'); SR = s.sample_rate; L = json.load(open(e + '/script.json'))['lines']
def satz(t, tempo=1.1):
    x = np.asarray(s.synthesize(t, voice_style=st, lang='en', speed=tempo)[0], np.float32).squeeze(); n = SR // 100; r = np.array([np.sqrt((x[i:i+n]**2).mean()) for i in range(0, len(x)-n, n)]); on = np.where(r > .02 * np.percentile(r, 95))[0]
    x = x[max(0, on[0]-2)*n:min(len(r), on[-1]+6)*n].copy(); x[:SR//200] *= np.linspace(0, 1, SR//200); x[-SR//50:] *= np.linspace(1, 0, SR//50); return x
X = [satz(t) for t in L]
if fest:
    Z = json.load(open(e + '/zeiten.json')); T = Z['starts'] + [Z['dur'] - .3]; y = np.zeros(int(Z['dur'] * SR), np.float32)
    for i, x in enumerate(X):
        for tempo in (1.14, 1.18, 1.22):   # mindestens 0.3 s Luft bis zur naechsten Szene
            if T[i+1] - T[i] - .05 - len(x) / SR < .3: x = satz(L[i], tempo)
        a = int((T[i] + .05) * SR); print(i, 'Pause danach %.2f s' % (T[i+1] - T[i] - .05 - len(x) / SR)); y[a:a+len(x)] += x
else: y = np.concatenate([np.zeros(SR // 10, np.float32)] + [q for x in X for q in (x, np.zeros(int(.45 * SR), np.float32))])
sf.write(ziel, y, SR); print('ok')
