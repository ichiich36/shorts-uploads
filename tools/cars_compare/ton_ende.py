"""Stimme klarer filtern und die fertige Mischung sauber auf -14 LUFS bringen (feste Verstaerkung statt loudnorm, dadurch kein Pumpen und kaum Begrenzung)."""
import re, subprocess, numpy as np
KLAR = 'highpass=f=75,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=3200:t=q:w=0.9:g=3,highshelf=f=7500:g=2'
def _run(x, sr, af, *out): return subprocess.run(['ffmpeg', '-y', '-hide_banner', '-nostats', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-af', af, *out], input=x.astype(np.float32).tobytes(), capture_output=True, check=True)
def klar(x, sr=48000): return np.frombuffer(_run(x, sr, KLAR, '-f', 'f32le', '-').stdout, np.float32).copy()
def _lufs(x, sr): return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', _run(x, sr, 'ebur128', '-f', 'null', '-').stderr.decode())[-1])
def fertig(m, ziel, sr=48000, soll=-14.0):
    lim = 'alimiter=limit=0.80:attack=4:release=60:level=0'; g = soll-_lufs(m, sr)
    for _ in range(3):
        y = np.frombuffer(_run(m*10**(g/20), sr, lim, '-f', 'f32le', '-').stdout, np.float32); d = soll-_lufs(y, sr); g += d
        if abs(d) < .15: break
    _run(m*10**(g/20), sr, lim, '-ar', str(sr), '-ac', '2', ziel); print(ziel, 'Verstaerkung %.1f dB, begrenzt %.2f %% der Zeit' % (g, 100*np.mean(abs(m*10**(g/20)) > .80)))
