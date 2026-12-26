"""Mischung Land-Rover-Folge: Stimme, leiser Wind (nur Kulisse), kurze echte Geraeusche auf sichtbare Ereignisse, keine Musik. Aufruf in tools/cars_compare -> land/mix.wav"""
import sys; sys.path.insert(0, '.'); from ton_ende import klar, fertig
import json, re, glob, subprocess, numpy as np
SR = 48000; Z = json.load(open('land/zeiten.json')); D = Z['dur']; N = int(D*SR); B = '../audio/sfx/'
def load(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).copy()
rms = lambda x: np.sqrt(np.mean(x[abs(x) > .02]**2)+1e-9); vo = klar(load('land/voice.wav')); V = rms(vo); vo = np.pad(vo, (0, max(0, N-len(vo))))[:N]; fx = np.zeros(N, np.float32)
def put(p, t, db, mx=1., fade=.3):
    x = load(B+p)[:int(mx*SR)]; x *= V*10**(db/20)/rms(x); f = min(len(x), int(fade*SR)); x[-f:] *= np.linspace(1, 0, f); i = max(0, int(t*SR)); m = min(len(x), N-i); fx[i:i+m] += x[:m]
W = lambda s, k, n=0: [q for q in Z['words'] if q['s'] == s and re.sub('[^a-z0-9]', '', q['w'].lower()) == k][n]['a']
ST = [0]+[a-.22 for a in Z['starts'][1:]]
cuts = sorted([W(5, 'the', 1)-.15, W(7, 'so')-.15, W(9, 'the', 1)-.15]+ST[1:])
for i, t in enumerate(cuts): put('whoosh/02_simple_whoosh.mp3' if i % 2 else 'whoosh/05_swoosh_014.mp3', t-.18, -17)
pop = sorted(glob.glob(B+'ui/pop/*.mp3'))[0][len(B):]; met = sorted(glob.glob(B+'impact/metal/*.mp3'))[0][len(B):]
for t in [W(0, 'leans'), W(0, 'one'), W(0, 'oil'), W(1, '1983'), W(1, '2025'), W(2, 'steel'), W(2, 'steel')+.3, W(2, 'body', 1), W(3, 'whole'), W(3, 'simple'), W(4, '35'), W(4, '2'), W(4, '114'), W(5, 'no'), W(5, 'body'), W(5, 'aluminum'), W(6, 'bag'), W(6, 'more'), W(7, 'oil'), W(7, 'in'), W(7, 'the', 2), W(7, 'flat'), W(8, '44'), W(8, '2'), W(8, '626'), W(9, 'half'), W(9, 'one', 2), W(10, 'all'), W(11, 'which'), W(11, 'which')+.3]: put(pop, t, -19, .5, .1)
for t in (ST[2]+.5, W(3, 'when')+.2, ST[4]+.3, W(5, 'no'), ST[8]+.3): put(met, t, -20, .7)          # Kran, Stempel, Haube
wind = load(B+'ambience/wind/02_soft_wind.mp3'); wind = np.tile(wind, N//len(wind)+1)[:N]; wind *= V*10**(-25/20)/rms(wind); env = np.full(N, .35, np.float32)
for a, b in ((0, ST[1]), (W(6, 'bag')-.2, ST[7]), (W(7, 'so')-.2, ST[8]), (ST[11], D)): env[int(a*SR):int(b*SR)] = 1
k = int(.25*SR); c = np.cumsum(np.pad(env, (k, k), 'edge')); env = ((c[k:]-c[:-k])/k)[:N]
m = vo+fx+wind*env; m[-int(.5*SR):] *= np.linspace(1, 0, int(.5*SR)); m /= max(1, abs(m).max())
fertig(m, 'land/mix.wav')
