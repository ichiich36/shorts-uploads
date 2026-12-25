"""Hebt die Haube einmalig um 3 mm an, damit das Blech darunter nicht durchflimmert. haube_anheben.py <modell>"""
import numpy as np, json, sys, os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'models/'+sys.argv[1]); meta = json.load(open(D+'.json')); buf = bytearray(open(D+'.bin', 'rb').read())
for m in meta:
    if m['name'] == 'hood' and not m.get('angehoben'):
        n = m['nv']; o = m['off']; v = np.frombuffer(buf, np.float32, n*3, o).reshape(-1, 3); q = np.frombuffer(buf, np.int16, n*3, o+n*12).reshape(-1, 3)/32767.; buf[o:o+n*12] = (v+q*.003).astype(np.float32).tobytes(); m['angehoben'] = 1; print('Haube angehoben')
open(D+'.bin', 'wb').write(buf); json.dump(meta, open(D+'.json', 'w'))
