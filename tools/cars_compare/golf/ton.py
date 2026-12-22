"""Mischung Golf-Folge: Stimme, leiser Wind (nur Kueste), kurze echte Geraeusche auf sichtbare Ereignisse, keine Musik. Aufruf in tools/cars_compare -> golf/mix.wav"""
import json, re, glob, subprocess, numpy as np
SR = 48000; Z = json.load(open('golf/zeiten.json')); D = Z['dur']; N = int(D*SR); B = '../audio/sfx/'
def load(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).copy()
rms = lambda x: np.sqrt(np.mean(x[abs(x) > .02]**2)+1e-9); vo = load('golf/voice.wav'); V = rms(vo); vo = np.pad(vo, (0, max(0, N-len(vo))))[:N]; fx = np.zeros(N, np.float32)
def put(p, t, db, mx=1., fade=.3):
    x = load(B+p)[:int(mx*SR)]; x *= V*10**(db/20)/rms(x); f = min(len(x), int(fade*SR)); x[-f:] *= np.linspace(1, 0, f); i = max(0, int(t*SR)); m = min(len(x), N-i); fx[i:i+m] += x[:m]
W = lambda s, k, n=0: [q for q in Z['words'] if q['s'] == s and re.sub('[^a-z0-9]', '', q['w'].lower()) == k][n]['a']
ST = [0]+[a-.22 for a in Z['starts'][1:]]; cuts = [W(0, 'this', 1)-.2, W(0, 'and')-.15]+ST[1:11]+[W(10, 'this')-.15, W(10, 'at')-.1]+ST[11:]
for i, t in enumerate(cuts): put('whoosh/02_simple_whoosh.mp3' if i % 2 else 'whoosh/05_swoosh_014.mp3', t-.18, -17)
pop = sorted(glob.glob(B+'ui/pop/*.mp3'))[0][len(B):]; met = sorted(glob.glob(B+'impact/metal/*.mp3'))[0][len(B):]
for t in [W(0, 'half')+.05, W(0, 'half')+.17, W(1, '1974'), W(1, 'today'), W(2, '372'), W(2, '800'), W(3, '15'), W(3, '70'), W(4, 'toothed'), W(4, 'single'), W(4, 'valves'), W(5, 'air'), W(5, 'exhaust'), W(6, 'but'), W(7, 'vanes'), W(7, 'exhaust'), W(8, 'slide')+.6, W(8, '2'), W(8, '2')+.3, W(8, 'fuel')-.2, W(8, '4'), W(9, 'more'), W(9, 'more')+.3, W(10, 'thing'), W(10, 'thing')+.15]: put(pop, t, -19, .5, .1)
for s in (3, 6): put(met, ST[s]+.3, -20, .7)          # Haube
put(met, W(8, 'slide')+.45, -21, .5); put(met, W(8, 'press')+.55, -21, .5)      # Nockenstueck rastet ein
wind = load(B+'ambience/wind/02_soft_wind.mp3'); wind = np.tile(wind, N//len(wind)+1)[:N]; wind *= V*10**(-25/20)/rms(wind); env = np.full(N, .35, np.float32)
for a, b in ((cuts[1], ST[1]), (ST[11], D)): env[int(a*SR):int(b*SR)] = 1
k = int(.25*SR); c = np.cumsum(np.pad(env, (k, k), 'edge')); env = ((c[k:]-c[:-k])/k)[:N]
m = vo+fx+wind*env; m[-int(.5*SR):] *= np.linspace(1, 0, int(.5*SR)); m /= max(1, abs(m).max())
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'loudnorm=I=-14:TP=-2:LRA=11,volume=2.3dB,alimiter=limit=0.82:level=0', '-ar', str(SR), '-ac', '2', 'golf/mix.wav'], input=m.astype(np.float32).tobytes(), check=True)
