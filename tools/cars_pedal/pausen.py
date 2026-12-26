"""Setzt an jeder Abschnittsgrenze 0,3 s mehr Pause (an der leisesten Stelle), wenn die Stimme zu kurz für 63,5 s ist.  python3 align.py voice.mp3; python3 pausen.py [Sekunden]; python3 align.py voice.mp3"""
import json, subprocess, sys, wave, numpy as np
D = float(sys.argv[1]) if len(sys.argv) > 1 else 0.3
w = wave.open('voice.wav'); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16); T = json.load(open('timeline.json'))['words']
cuts = []
for a, b in zip(T, T[1:]):
    if a['seg'] != b['seg']:
        i0, i1 = int((a['end'] - .05) * sr), int((b['start'] + .05) * sr); n = sr // 50; e = [np.abs(x[i:i + n].astype(float)).mean() for i in range(i0, i1 - n, n // 2)]; cuts.append(i0 + int(np.argmin(e)) * (n // 2) + n // 2)
out, p = [], 0
for c in cuts: out += [x[p:c], np.zeros(int(D * sr), np.int16)]; p = c
y = np.concatenate(out + [x[p:]]); o = wave.open('voice.wav', 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes(y.tobytes()); o.close()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'voice.wav', '-c:a', 'libmp3lame', '-q:a', '2', 'voice.mp3'], check=True); print(len(cuts), 'Pausen,', round(len(y) / sr, 1), 's')
