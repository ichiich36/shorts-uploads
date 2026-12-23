"""Mischung G-Klasse-Folge: Stimme, leiser Wind (nur Kulisse), kurze echte Geraeusche auf sichtbare Ereignisse, keine Musik. Aufruf in tools/cars_compare -> gklasse/mix.wav"""
import sys; sys.path.insert(0, '.'); from ton_ende import klar, fertig
import json, re, glob, subprocess, numpy as np
SR = 48000; Z = json.load(open('gklasse/zeiten.json')); D = Z['dur']; N = int(D*SR); B = '../audio/sfx/'
def load(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).copy()
rms = lambda x: np.sqrt(np.mean(x[abs(x) > .02]**2)+1e-9); vo = klar(load('gklasse/voice.wav')); V = rms(vo); vo = np.pad(vo, (0, max(0, N-len(vo))))[:N]; fx = np.zeros(N, np.float32)
def put(p, t, db, mx=1., fade=.3):
    x = load(B+p)[:int(mx*SR)]; x *= V*10**(db/20)/rms(x); f = min(len(x), int(fade*SR)); x[-f:] *= np.linspace(1, 0, f); i = max(0, int(t*SR)); m = min(len(x), N-i); fx[i:i+m] += x[:m]
W = lambda s, k, n=0: [q for q in Z['words'] if q['s'] == s and re.sub('[^a-z0-9]', '', q['w'].lower()) == k][n]['a']
ST = [0]+[a-.22 for a in Z['starts'][1:]]
cuts = sorted([W(0, 'this', 1)-.15, W(0, 'and')-.15, W(4, 'one')-.15, W(5, 'but')-.15, W(6, 'with')-.12, W(9, 'and', 1)-.05, W(10, 'and', 1)-.1]+ST[1:])
for i, t in enumerate(cuts): put('whoosh/02_simple_whoosh.mp3' if i % 2 else 'whoosh/05_swoosh_014.mp3', t-.18, -17)
pop = sorted(glob.glob(B+'ui/pop/*.mp3'))[0][len(B):]; met = sorted(glob.glob(B+'impact/metal/*.mp3'))[0][len(B):]
for t in [W(1, '1979'), W(1, 'today'), W(2, '41'), W(2, '18'), W(2, 'is', 1), W(3, '23'), W(3, '4'), W(4, 'carburetor'), W(4, 'mixes'), W(4, 'chain'), W(4, 'camshaft'), W(4, '2'), W(5, '128'), W(5, 'mud'), W(5, 'rocks'), W(5, 'snow'), W(6, '4'), W(6, 'turbos'), W(6, 'turbos')+.25, W(7, 'orange'), W(7, 'blue'), W(7, 'pushes'), W(8, '44'), W(9, 'spins'), W(9, 'stands'), W(9, 'red'), W(10, 'hinges'), W(10, 'spare'), W(10, 'spare')+.15, W(11, 'which'), W(11, 'which')+.3]: put(pop, t, -19, .5, .1)
for s in (3, 6): put(met, ST[s]+.3, -20, .7)          # Haube
put(met, W(9, 'locks')+.12, -15, .8)                  # Ring rastet ein
wind = load(B+'ambience/wind/02_soft_wind.mp3'); wind = np.tile(wind, N//len(wind)+1)[:N]; wind *= V*10**(-25/20)/rms(wind); env = np.full(N, .35, np.float32)
for a, b in ((W(0, 'and')-.15, ST[1]), (ST[5], ST[6]), (ST[8], ST[9]), (W(9, 'and', 1)-.05, ST[10]), (ST[11], D)): env[int(a*SR):int(b*SR)] = 1
k = int(.25*SR); c = np.cumsum(np.pad(env, (k, k), 'edge')); env = ((c[k:]-c[:-k])/k)[:N]
m = vo+fx+wind*env; m[-int(.5*SR):] *= np.linspace(1, 0, int(.5*SR)); m /= max(1, abs(m).max())
fertig(m, 'gklasse/mix.wav')
