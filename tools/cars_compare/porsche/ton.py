"""Mischung Porsche-Folge: Stimme, leiser Wind (nur Kulisse), kurze echte Geraeusche auf sichtbare Ereignisse, keine Musik. Aufruf in tools/cars_compare -> porsche/mix.wav"""
import sys; sys.path.insert(0, '.'); from ton_ende import klar, fertig
import json, re, glob, subprocess, numpy as np
SR = 48000; Z = json.load(open('porsche/zeiten.json')); D = Z['dur']; N = int(D*SR); B = '../audio/sfx/'
def load(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).copy()
rms = lambda x: np.sqrt(np.mean(x[abs(x) > .02]**2)+1e-9); vo = klar(load('porsche/voice.wav')); V = rms(vo); vo = np.pad(vo, (0, max(0, N-len(vo))))[:N]; fx = np.zeros(N, np.float32)
def put(p, t, db, mx=1., fade=.3):
    x = load(B+p)[:int(mx*SR)]; x *= V*10**(db/20)/rms(x); f = min(len(x), int(fade*SR)); x[-f:] *= np.linspace(1, 0, f); i = max(0, int(t*SR)); m = min(len(x), N-i); fx[i:i+m] += x[:m]
W = lambda s, k, n=0: [q for q in Z['words'] if q['s'] == s and re.sub('[^a-z0-9]', '', q['w'].lower()) == k][n]['a']
ST = [0]+[a-.22 for a in Z['starts'][1:]]
cuts = sorted([W(0, 'this', 1)-.2, W(0, 'no')-.15, W(6, 'but')-.15]+ST[1:])
for i, t in enumerate(cuts): put('whoosh/02_simple_whoosh.mp3' if i % 2 else 'whoosh/05_swoosh_014.mp3', t-.18, -17)
pop = sorted(glob.glob(B+'ui/pop/*.mp3'))[0][len(B):]; met = sorted(glob.glob(B+'impact/metal/*.mp3'))[0][len(B):]
for t in [W(0, 'one'), W(0, 'wait'), W(0, '2'), W(0, 'electric'), W(1, '1975'), W(1, '2025'), W(2, '26'), W(2, 'engine'), W(3, '3'), W(3, '256'), W(4, 'lie'), W(4, '3'), W(4, '3')+.3, W(4, 'no'), W(4, 'a'), W(4, 'to'), W(5, 'exhaust'), W(5, 'but'), W(5, 'press'), W(5, 'that'), W(6, '36'), W(6, 'cooled'), W(7, 'between'), W(7, 'electric'), W(7, 'spins'), W(8, 'the'), W(8, 'generator'), W(9, 'electric'), W(9, 'gearbox'), W(9, '701'), W(10, 'and'), W(11, 'engine'), W(11, 'behind'), W(12, 'which'), W(12, 'which')+.3]: put(pop, t, -19, .5, .1)
for s in (3, 6): put(met, ST[s]+.3, -20, .7)          # Haube
wind = load(B+'ambience/wind/02_soft_wind.mp3'); wind = np.tile(wind, N//len(wind)+1)[:N]; wind *= V*10**(-25/20)/rms(wind); env = np.full(N, .35, np.float32)
for a, b in ((0, W(0, 'wait')-.5), (W(0, 'electric'), ST[1]), (W(4, 'blows')-.2, ST[5]), (ST[5], W(5, 'but')), (W(7, 'spins'), ST[9]), (ST[10], ST[11]), (ST[12], D)): env[int(a*SR):int(b*SR)] = 1
k = int(.25*SR); c = np.cumsum(np.pad(env, (k, k), 'edge')); env = ((c[k:]-c[:-k])/k)[:N]
m = vo+fx+wind*env; m[-int(.5*SR):] *= np.linspace(1, 0, int(.5*SR)); m /= max(1, abs(m).max())
fertig(m, 'porsche/mix.wav')
