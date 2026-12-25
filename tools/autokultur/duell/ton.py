"""Mischung: Stimme (klar), leise Musik (Pixabay, ~24 dB unter der Stimme), Whoosh bei jedem Schnitt, leises Fahrgeraeusch. -14 LUFS.
python ton.py <folge> music/upbeat/<datei>.mp3"""
import sys, os, json, subprocess, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../../cars_compare')
from ton_ende import klar, fertig
SR = 48000; HIER = os.path.dirname(os.path.abspath(__file__)); D = sys.argv[1]; A = HIER + '/../../audio/'
def lade(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).copy()
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 1e-4] ** 2))
Z = json.load(open(D + '/zeiten.json')); n = int((Z['dur'] + .4) * SR)
v = klar(lade(D + '/voice.wav')); m = np.zeros(n, np.float32); m[:len(v)] += v[:n]; ref = rms(v)
mus = lade(A + sys.argv[2]); mus = np.tile(mus, n // len(mus) + 1)[:n]
mus *= ref / rms(mus) * 10 ** (-24 / 20); f = np.ones(n); f[-SR * 2:] = np.linspace(1, 0, SR * 2); f[:SR // 2] = np.linspace(0, 1, SR // 2); m += mus * f
wh = lade(A + 'sfx/whoosh/04_fast_swoosh.mp3'); wh *= ref / rms(wh) * 10 ** (-17 / 20)
for t in Z['starts'][1:]: a = int((t - .25) * SR); m[a:a + len(wh)] += wh[:n - a]
rng = np.random.default_rng(1); road = np.convolve(rng.normal(0, 1, n), np.ones(400) / 400, 'same').astype(np.float32); m += road * ref / rms(road) * 10 ** (-30 / 20)
fertig(m, D + '/mix.wav')
