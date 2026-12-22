"""Ton der Motor-Szenen mischen und in die fertige mix.wav einsetzen: alt 0-21,1 | Block A | alt bis 48,167 | Block B | Rest. -> motor/mix_neu.wav
Aufruf in tools/cars_compare: python3 motor/ton.py (vorher python3 ton.py)"""
import json, re, subprocess, glob, numpy as np
SR = 48000; Z = json.load(open('motor/zeiten.json')); B = '../audio/sfx/'
def load(p, ch=1): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).copy()
def lufs(x): return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'ebur128', '-f', 'null', '-'], input=x.astype(np.float32).tobytes(), capture_output=True).stderr.decode())[-1])
rms = lambda x: np.sqrt(np.mean(x[abs(x) > .02]**2)+1e-9); vo = load('motor/voice.wav'); V = rms(vo); N = int(39.7*SR); vo = np.pad(vo, (0, max(0, N-len(vo))))[:N]; fx = np.zeros(N, np.float32)
def put(p, t, db, mx=1., fade=.3):
    x = load(B+p)[:int(mx*SR)]; x *= V*10**(db/20)/rms(x); f = min(len(x), int(fade*SR)); x[-f:] *= np.linspace(1, 0, f); i = max(0, int(t*SR)); m = min(len(x), N-i); fx[i:i+m] += x[:m]
W = lambda k, n=0: [q for q in Z['words'] if re.sub('[^a-z0-9]', '', q['w'].lower()) == k][n]['a']
for i, t in enumerate([W('fuel')-.42, W('exhaust')-.32, W('fuel', 2)-.55, W('side')-.4]): put('whoosh/02_simple_whoosh.mp3' if i % 2 else 'whoosh/05_swoosh_014.mp3', t-.18, -17)
pop = sorted(glob.glob(B+'ui/pop/*.mp3'))[0][len(B):]
for t in [W('camshaft'), W('rods'), W('valves'), W('fuel')+.3, W('pulls'), W('long', 1), W('camshafts'), W('camshafts')+.2, W('4'), W('spins'), W('extra')-.3, W('sprayed')+.25, W('6'), W('4', 1), W('small', 1), W('small', 1)+.2]: put(pop, t, -19, .5, .1)
wind = load(B+'ambience/wind/02_soft_wind.mp3'); wind = np.tile(wind, N//len(wind)+1)[:N]; wind *= V*10**(-25/20)/rms(wind)*.35
m = vo+fx+wind; old = load('mix.wav'); m *= 10**((lufs(old)-lufs(m))/20); m = np.tanh(np.clip(m, -3, 3)/.84)*.84 if abs(m).max() > .84 else m
e = int(.012*SR)
def seg(x, a, b): y = x[int(round(a*SR)):int(round(b*SR))].copy(); y[:e] *= np.linspace(0, 1, e); y[-e:] *= np.linspace(1, 0, e); return y
out = np.concatenate([seg(old, 0, 21.1), seg(m, *[0, 16.2]), seg(old, 21.1, 1445/30), seg(m, 16.6, 39.7), seg(old, 1445/30, 72.3)])
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'volume=1dB,alimiter=limit=0.84:level=0', '-ar', str(SR), '-ac', '2', 'motor/mix_neu.wav'], input=out.tobytes(), check=True); print(len(out)/SR, lufs(load('motor/mix_neu.wav')))
