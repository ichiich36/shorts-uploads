"""Eigene Stimme ohne Tageslimit: Kokoro (Apache 2.0) laeuft auf diesem Rechner, zwei Stimmen darin werden zu einer neuen gemischt.
Einrichten: uv venv -p 3.12 k && uv pip install -p k/bin/python kokoro-onnx soundfile ; kokoro-v1.0.onnx und voices-v1.0.bin aus github.com/thewh1teagle/kokoro-onnx (Release model-files-v1.0) nach ~/.kokoro/
Neue Folge:    k/bin/python stimme_kokoro.py <folge> <roh.wav>                danach wortzeiten.py <folge> <roh.wav>
Fertiges Bild: k/bin/python stimme_kokoro.py <folge> <folge>/voice.wav <zeiten.py>   jeder Satzteil liegt auf der alten Zeit; das Tempo regelt die Stimme selbst, nichts wird nachtraeglich gestreckt."""
import sys, re, json, os, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
STIMMEN = {'9': {'am_michael': .6, 'bm_george': .4}, '10': {'am_michael': .5, 'am_onyx': .5}, '11': {'bm_george': .5, 'bm_lewis': .5}}
SR = 24000; H = os.path.expanduser('~/.kokoro/'); wahl = os.environ.get('STIMME', '9')
k = Kokoro(H+'kokoro-v1.0.onnx', H+'voices-v1.0.bin'); V = sum(w*k.get_voice_style(n) for n, w in STIMMEN[wahl].items()); LG = 'en-gb' if wahl == '11' else 'en-us'
def sag(t, tempo=1.0):
    x, sr = k.create(t, voice=V, speed=float(tempo), lang=LG); assert sr == SR
    n = 240; r = np.array([np.sqrt((x[i:i+n]**2).mean()) for i in range(0, len(x)-n, n)]); on = np.where(r > .02*np.percentile(r, 95))[0]; x = x[max(0, on[0]-2)*n:min(len(r), on[-1]+6)*n].copy(); g = 120; x[:g] *= np.linspace(0, 1, g); x[-g*4:] *= np.linspace(1, 0, g*4); return x
e, ziel = sys.argv[1:3]
if len(sys.argv) > 3:
    src = open(sys.argv[3]).read(); ns = {}; i = src.index('SEG = ['); exec(src[i:src.index('SAY')], ns); SEG = ns['SEG']; dur = float(re.search(r'dur=([\d.]+)', src).group(1)); o = np.zeros(int(dur*SR)+SR, np.float32)
    for q, (s, a, b, t) in enumerate(SEG):
        frei = (SEG[q+1][1] if q+1 < len(SEG) else dur-.3)-a-.10; soll = min(b-a+.04, frei); v = 1.0; x = sag(t, v)
        for _ in range(3):
            v = float(np.clip(v*len(x)/SR/soll, .90, 1.22)); x = sag(t, v)
        if len(x)/SR > frei+.09: print('ZU LANG', end=' ')
        print(f'{v:.2f} {len(x)/SR-(b-a):+.2f} {t}'); p = int(max(0, a-.02)*SR); o[p:p+len(x)] += x
    o = o[:int(dur*SR)]
else:
    T = []
    for z in json.load(open(e+'/script.json'))['lines']: T += [sag(z, 1.0), np.zeros(int(.42*SR), np.float32)]
    o = np.concatenate(T)
sf.write(ziel, np.clip(o*.8/abs(o).max(), -1, 1), SR, subtype='PCM_16')
