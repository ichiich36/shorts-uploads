import json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('/root/.kokoro/kokoro-v1.0.onnx', '/root/.kokoro/voices-v1.0.bin'); V = .5 * k.get_voice_style('am_eric') + .5 * k.get_voice_style('am_fenrir')
L = json.load(open('/tmp/su/tools/autokultur/folge01_namen/script.json'))['lines']; out = []
for z in L:
    x, sr = k.create(z.replace('Geländewagen', 'Gelaende-vaagen'), voice=V, speed=1.08, lang='en-us')
    n = 240; r = np.array([np.sqrt((x[i:i+n]**2).mean()) for i in range(0, len(x)-n, n)]); on = np.where(r > .02 * np.percentile(r, 95))[0]
    x = x[max(0, on[0]-2)*n:min(len(r), on[-1]+6)*n].copy(); x[:120] *= np.linspace(0, 1, 120); x[-480:] *= np.linspace(1, 0, 480)
    out += [x, np.zeros(int(.5 * sr), np.float32)]
sf.write('/tmp/ak_kok.wav', np.concatenate([np.zeros(2400, np.float32)] + out), 24000); print('ok')
