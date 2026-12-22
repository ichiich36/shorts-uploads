"""Mischung: Stimme + leiser Wind (nur Wueste) + echte Aufnahmen auf sichtbare Ereignisse, keine Musik (Content-ID-Regel). -> mix.wav, -14 LUFS"""
import sys, json, subprocess, numpy as np
sys.path.insert(0, '../audio'); import sfxlib as A
SR = 48000; T = json.load(open('timing.json')); D = T['dur']; N = int(D*SR)
def load(p, g=1.): x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).copy(); return x*g
vo = load('voice.wav'); vo = np.pad(vo, (0, max(0, N-len(vo))))[:N]; B = '../audio/sfx/'
fx = np.zeros(N, np.float32); rms = lambda x: np.sqrt(np.mean(x[abs(x) > .02]**2)+1e-9); V = rms(vo)
def put(p, t, db, mx=2.2, fade=.3):
    x = load(B+p)[:int(mx*SR)]; x *= V*10**(db/20)/rms(x); f = min(len(x), int(fade*SR)); x[-f:] *= np.linspace(1, 0, f); i = int(t*SR); m = min(len(x), N-i); 
    if m > 0: fx[i:i+m] += x[:m]
W = lambda s, k, n=0: [q for q in T['words'] if q['s'] == s and q['w'].lower().strip('.,:?') == k][n]['a']
ST = [0]+[a-.22 for a in T['starts'][1:]]
for i in range(1, 12): put('whoosh/02_simple_whoosh.mp3' if i % 2 else 'whoosh/05_swoosh_014.mp3', ST[i]-.18, -17, 1.0)
pops = [W(1, '1960'), W(1, 'today'), W(2, '3.84'), W(3, '3.9'), W(3, 'six'), W(3, '125'), W(3, '3'), W(7, 'turbo'), W(7, 'electric'), W(7, '2.6'), W(9, 'disconnect')]
import glob; pop = sorted(glob.glob(B+'ui/pop/*.mp3'))[0][len(B):]; met = sorted(glob.glob(B+'impact/metal/*.mp3'))[0][len(B):]
for t in pops: put(pop, t, -19, .5, .1)
put(met, W(9, 'disconnect')+.05, -17, .9)
wind = load(B+'ambience/wind/02_soft_wind.mp3'); wind = np.tile(wind, N//len(wind)+1)[:N]; wind *= V*10**(-25/20)/rms(wind); env = np.full(N, .35, np.float32)
for i in (0, 4, 8, 11): a, b = int(ST[i]*SR), int((ST[i+1] if i < 11 else D)*SR); env[a:b] = 1
k = int(.25*SR); env = np.convolve(np.pad(env, (k, k), 'edge'), np.ones(k)/k, 'same')[k:-k]
m = vo+fx+wind*env; m[-int(.5*SR):] *= np.linspace(1, 0, int(.5*SR)); m /= max(1, abs(m).max())
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), '-ac', '2', 'mix.wav'], input=m.astype(np.float32).tobytes(), check=True)
