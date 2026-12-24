"""Mischung Charger-Folge: Stimme, leiser Wind (nur Kulisse), kurze echte Geraeusche auf sichtbare Ereignisse, keine Musik. Aufruf in tools/cars_compare -> charger/mix.wav"""
import sys; sys.path.insert(0, '.'); from ton_ende import klar, fertig
import json, re, glob, subprocess, numpy as np
SR = 48000; Z = json.load(open('charger/zeiten.json')); D = Z['dur']; N = int(D*SR); B = '../audio/sfx/'
def load(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).copy()
rms = lambda x: np.sqrt(np.mean(x[abs(x) > .02]**2)+1e-9); vo = klar(load('charger/voice.wav')); V = rms(vo); vo = np.pad(vo, (0, max(0, N-len(vo))))[:N]; fx = np.zeros(N, np.float32)
def put(p, t, db, mx=1., fade=.3):
    x = load(B+p)[:int(mx*SR)]; x *= V*10**(db/20)/rms(x); f = min(len(x), int(fade*SR)); x[-f:] *= np.linspace(1, 0, f); i = max(0, int(t*SR)); m = min(len(x), N-i); fx[i:i+m] += x[:m]
W = lambda s, k, n=0: [q for q in Z['words'] if q['s'] == s and re.sub('[^a-z0-9]', '', q['w'].lower()) == k][n]['a']
ST = [0]+[a-.22 for a in Z['starts'][1:]]
cuts = sorted([W(0, 'this', 1)-.2, W(0, 'that', 1)-.15, W(0, 'and')-.15, W(2, 'the', 1)-.2]+ST[1:])
for i, t in enumerate(cuts): put('whoosh/02_simple_whoosh.mp3' if i % 2 else 'whoosh/05_swoosh_014.mp3', t-.18, -17)
pop = sorted(glob.glob(B+'ui/pop/*.mp3'))[0][len(B):]; met = sorted(glob.glob(B+'impact/metal/*.mp3'))[0][len(B):]
for t in [W(1, '1969'), W(1, 'hellcat'), W(2, '18'), W(2, '2'), W(2, '4'), W(2, '4')+.18, W(2, 'and'), W(3, '72'), W(3, '375'), W(4, 'camshaft'), W(4, 'open'), W(5, 'carburetor'), W(5, 'fuel'), W(6, '62'), W(6, 'but'), W(7, 'valves'), W(8, 'belt'), W(8, 'screws'), W(8, 'up'), W(9, 'hot'), W(9, 'coolers'), W(9, 'more'), W(10, 'smaller'), W(10, 'twice'), W(11, 'wide'), W(12, 'which'), W(12, 'which')+.3]: put(pop, t, -19, .5, .1)
for s in (3, 6): put(met, ST[s]+.3, -20, .7)          # Haube
wind = load(B+'ambience/wind/02_soft_wind.mp3'); wind = np.tile(wind, N//len(wind)+1)[:N]; wind *= V*10**(-25/20)/rms(wind); env = np.full(N, .35, np.float32)
for a, b in ((W(0, 'and')-.15, ST[1]), (W(0, 'this', 1)-.2, W(0, 'that', 1)-.15), (W(9, 'grab')-.3, W(9, 'more')), (ST[12], D)): env[int(a*SR):int(b*SR)] = 1
k = int(.25*SR); c = np.cumsum(np.pad(env, (k, k), 'edge')); env = ((c[k:]-c[:-k])/k)[:N]
m = vo+fx+wind*env; m[-int(.5*SR):] *= np.linspace(1, 0, int(.5*SR)); m /= max(1, abs(m).max())
fertig(m, 'charger/mix.wav')
