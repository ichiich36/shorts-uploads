"""Mischung Civic-Folge: Stimme, leiser Wind (nur Kueste), kurze echte Geraeusche auf sichtbare Ereignisse, keine Musik. Aufruf in tools/cars_compare -> civic/mix.wav"""
import sys; sys.path.insert(0, '.'); from ton_ende import klar, fertig
import json, re, glob, subprocess, numpy as np
SR = 48000; Z = json.load(open('civic/zeiten.json')); D = Z['dur']; N = int(D*SR); B = '../audio/sfx/'
def load(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).copy()
rms = lambda x: np.sqrt(np.mean(x[abs(x) > .02]**2)+1e-9); vo = klar(load('civic/voice.wav')); V = rms(vo); vo = np.pad(vo, (0, max(0, N-len(vo))))[:N]; fx = np.zeros(N, np.float32)
def put(p, t, db, mx=1., fade=.3):
    x = load(B+p)[:int(mx*SR)]; x *= V*10**(db/20)/rms(x); f = min(len(x), int(fade*SR)); x[-f:] *= np.linspace(1, 0, f); i = max(0, int(t*SR)); m = min(len(x), N-i); fx[i:i+m] += x[:m]
W = lambda s, k, n=0: [q for q in Z['words'] if q['s'] == s and re.sub('[^a-z0-9]', '', q['w'].lower()) == k][n]['a']
ST = [0]+[a-.22 for a in Z['starts'][1:]]; cuts = [W(0, 'this', 1)-.15, W(0, 'but')-.12, W(0, 'and')-.15]+ST[1:]
for i, t in enumerate(cuts): put('whoosh/02_simple_whoosh.mp3' if i % 2 else 'whoosh/05_swoosh_014.mp3', t-.18, -17)
pop = sorted(glob.glob(B+'ui/pop/*.mp3'))[0][len(B):]; met = sorted(glob.glob(B+'impact/metal/*.mp3'))[0][len(B):]
g5 = W(5, 'every')
for t in [W(0, '4', 1)-.3, W(0, '4', 1), W(1, '1973'), W(1, 'today'), W(2, '355'), W(2, '700'), W(3, '12'), W(3, '50'), W(4, 'belt'), W(4, 'camshaft'), W(4, 'rocker'), W(5, 'blue'), W(6, 'plus')-.1, W(6, 'together')-.1, W(7, 'green'), W(7, 'orange'), W(8, 'red'), W(9, 'but')-.1, W(9, 'but')+.3, W(10, 'same'), W(10, 'same')+.15, W(10, 'big')-.1, W(10, 'big')+.1]: put(pop, t, -19, .5, .1)
for s in (3, 6): put(met, ST[s]+.3, -20, .7)          # Haube
for t in [W(0, 'gears')-.5, W(0, 'gears'), W(0, 'gears')+.5, g5+.55, g5+1.1, g5+1.65, W(5, 'locks')]: put(met, t, -25, .25, .1)      # Gang rastet ein
put(met, W(8, 'closes'), -20, .5)      # Kupplung schliesst
wind = load(B+'ambience/wind/02_soft_wind.mp3'); wind = np.tile(wind, N//len(wind)+1)[:N]; wind *= V*10**(-25/20)/rms(wind); env = np.full(N, .35, np.float32)
for a, b in ((cuts[2], ST[1]), (ST[11], D)): env[int(a*SR):int(b*SR)] = 1
k = int(.25*SR); c = np.cumsum(np.pad(env, (k, k), 'edge')); env = ((c[k:]-c[:-k])/k)[:N]
m = vo+fx+wind*env; m[-int(.5*SR):] *= np.linspace(1, 0, int(.5*SR)); m /= max(1, abs(m).max())
fertig(m, 'civic/mix.wav')
