"""Mischung Mini-Folge: Stimme, leiser Wind (nur Kueste), kurze echte Geraeusche auf sichtbare Ereignisse, keine Musik. Aufruf in tools/cars_compare -> mini/mix.wav"""
import json, re, glob, subprocess, numpy as np
SR = 48000; Z = json.load(open('mini/zeiten.json')); D = Z['dur']; N = int(D*SR); B = '../audio/sfx/'
def load(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).copy()
rms = lambda x: np.sqrt(np.mean(x[abs(x) > .02]**2)+1e-9); vo = load('mini/voice.wav'); V = rms(vo); vo = np.pad(vo, (0, max(0, N-len(vo))))[:N]; fx = np.zeros(N, np.float32)
def put(p, t, db, mx=1., fade=.3):
    x = load(B+p)[:int(mx*SR)]; x *= V*10**(db/20)/rms(x); f = min(len(x), int(fade*SR)); x[-f:] *= np.linspace(1, 0, f); i = max(0, int(t*SR)); m = min(len(x), N-i); fx[i:i+m] += x[:m]
W = lambda s, k, n=0: [q for q in Z['words'] if q['s'] == s and re.sub('[^a-z0-9]', '', q['w'].lower()) == k][n]['a']
ST = [0]+[a-.22 for a in Z['starts'][1:]]; cuts = [W(0, 'this', 1)-.2, W(0, 'but')-.12, W(0, 'and')-.15]+ST[1:]
for i, t in enumerate(cuts): put('whoosh/02_simple_whoosh.mp3' if i % 2 else 'whoosh/05_swoosh_014.mp3', t-.18, -17)
pop = sorted(glob.glob(B+'ui/pop/*.mp3'))[0][len(B):]; met = sorted(glob.glob(B+'impact/metal/*.mp3'))[0][len(B):]
for t in [W(0, '4')-.3, W(0, '4'), W(1, '1959'), W(1, 'today'), W(2, '305'), W(2, '600'), W(3, '085'), W(3, '34'), W(4, 'camshaft'), W(4, 'long'), W(4, 'rocker'), W(5, 'gearbox'), W(5, 'oil'), W(6, 'but'), W(7, 'turbo'), W(7, 'after'), W(8, 'green')-.1, W(9, 'but')-.1, W(9, 'but')+.3, W(10, 'thing'), W(10, 'thing')+.15, W(10, 'big')-.1, W(10, 'big')+.1]: put(pop, t, -19, .5, .1)
for s in (3, 6): put(met, ST[s]+.3, -20, .7)          # Haube
put(met, W(8, 'make'), -21, .6)      # Ruetteln
wind = load(B+'ambience/wind/02_soft_wind.mp3'); wind = np.tile(wind, N//len(wind)+1)[:N]; wind *= V*10**(-25/20)/rms(wind); env = np.full(N, .35, np.float32)
for a, b in ((cuts[2], ST[1]), (ST[11], D)): env[int(a*SR):int(b*SR)] = 1
k = int(.25*SR); c = np.cumsum(np.pad(env, (k, k), 'edge')); env = ((c[k:]-c[:-k])/k)[:N]
m = vo+fx+wind*env; m[-int(.5*SR):] *= np.linspace(1, 0, int(.5*SR)); m /= max(1, abs(m).max())
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'loudnorm=I=-14:TP=-2:LRA=11,volume=2.3dB,alimiter=limit=0.82:level=0', '-ar', str(SR), '-ac', '2', 'mini/mix.wav'], input=m.astype(np.float32).tobytes(), check=True)
