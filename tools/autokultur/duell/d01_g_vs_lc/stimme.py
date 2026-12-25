"""Stimme der Duelle (Ali 25.12.2026: Probe 7) = Kokoro af_heart, en-us, Tempo 1.05, lokal, ohne Atmen, ohne Tageslimit.
/opt/k/bin/python stimme.py <folge> /tmp/roh.wav   danach cars_compare/wortzeiten.py <folge> /tmp/roh.wav"""
import sys, json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('/root/.kokoro/kokoro-v1.0.onnx', '/root/.kokoro/voices-v1.0.bin'); out = [np.zeros(2400, np.float32)]
for z in json.load(open(sys.argv[1] + '/script.json'))['lines']:
    x, sr = k.create(z, voice='af_heart', speed=1.05, lang='en-us')
    n = 240; r = np.array([np.sqrt((x[i:i+n]**2).mean()) for i in range(0, len(x)-n, n)]); on = np.where(r > .02 * np.percentile(r, 95))[0]
    x = x[max(0, on[0]-2)*n:min(len(r), on[-1]+6)*n].copy(); x[:120] *= np.linspace(0, 1, 120); x[-480:] *= np.linspace(1, 0, 480); out += [x, np.zeros(int(.45 * sr), np.float32)]
sf.write(sys.argv[2], np.concatenate(out), 24000); print('ok')
