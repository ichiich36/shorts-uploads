"""Bekommt der Sprecher Luft? python3 stimme_klang.py <wav> ...   je Aufnahme: mittlere Tonhoehe und Anteil tiefer, knarrender Stimme (unter 105 Hz).
Gut (von Ali gelobt): Mini und BMW 152 Hz, 18 %. Schlecht ("kriegt kein luft", Civic v1): Bloecke mit 116 bis 130 Hz und 30 %. Regel: jeder Block mindestens 140 Hz und hoechstens 20 %, sonst diesen Block neu aufnehmen."""
import sys, numpy as np, parselmouth
def klang(p):
    s = parselmouth.Sound(p); f = s.to_pitch_ac(.01, 60, voicing_threshold=.35, pitch_ceiling=320).selected_array['frequency']; v = f[f > 0]; return np.median(v), np.mean(v < 105)
if __name__ == '__main__':
    for p in sys.argv[1:]: m, k = klang(p); print(f'{p[-40:]:42s} {m:4.0f} Hz  tief {100*k:3.0f} %  ', 'gut' if m >= 140 and k <= .20 else 'NEU AUFNEHMEN')
