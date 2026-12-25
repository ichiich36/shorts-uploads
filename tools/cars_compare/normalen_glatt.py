"""Schreibt saubere Lack-Normalen ins Modell (an Schnittkanten zacken sonst die Spiegelungen). normalen_glatt.py <modell> [teil,teil]"""
import numpy as np, json, sys, os
from scipy.spatial import cKDTree
n0 = sys.argv[1]; extra = sys.argv[2].split(',') if len(sys.argv) > 2 else []; D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'models/'+n0); meta = json.load(open(D+'.json')); buf = bytearray(open(D+'.bin', 'rb').read()); teile = []
EIN = ('grille', 'mesh2', 'nuestern', 'lampbox', 'lens2', 'mask', 'klinge', 'tlbox', 're_box', 'hoodvent', 'vent'); E = []
for m in meta:
    if m['name'] in EIN: E.append(np.frombuffer(buf, np.float32, m['nv']*3, m['off']).reshape(-1, 3).copy())
EINSATZ = cKDTree(np.concatenate(E)) if E else None
for m in meta:
    if m['mat'] not in ('paint', 'roof') and m['name'] not in extra: continue
    n = m['nv']; o = m['off']; v = np.frombuffer(buf, np.float32, n*3, o).reshape(-1, 3).copy(); q = np.frombuffer(buf, np.int16, n*3, o+n*12).reshape(-1, 3)/32767.
    j = o+n*18; j = (j+3) & ~3; j += n; j = (j+3) & ~3; f = np.frombuffer(buf, np.uint32, m['nf']*3, j).reshape(-1, 3).astype(np.int64); assert f.max() < n
    c = np.cross(v[f[:, 1]]-v[f[:, 0]], v[f[:, 2]]-v[f[:, 0]]); a = np.linalg.norm(c, axis=1)+1e-12; fn = c/a[:, None]
    if (fn*q[f[:, 0]]).sum(1).mean() < 0: fn = -fn
    i = f.ravel(); fi = np.repeat(np.arange(len(f)), 3); s = np.lexsort((-a[fi], i)); erst = np.r_[True, np.diff(i[s]) > 0]; ref = q.copy(); ref[i[s][erst]] = fn[fi[s][erst]]   # groesste anliegende Flaeche
    ok = (fn[fi]*ref[i]).sum(1) > .8; N = np.zeros_like(ref); np.add.at(N, i[ok], fn[fi[ok]]*a[fi[ok]][:, None]); l = np.linalg.norm(N, axis=1); N[l < 1e-11] = ref[l < 1e-11]; l = np.linalg.norm(N, axis=1); N[l < 1e-11] = (0, 1, 0); N /= np.maximum(np.linalg.norm(N, axis=1), 1e-11)[:, None]
    P = v[f].mean(1); T = cKDTree(P)
    for r, kn in ((.012, 40), (.012, 40)):
        out = np.empty_like(N)
        for b in range(0, n, 60000):
            d, k = T.query(v[b:b+60000], kn, workers=4); dot = (N[b:b+60000, None]*fn[k]).sum(2); w = np.sqrt(a[k])*np.exp(-(d/r)**2*2)*(dot > .75)*np.clip(dot, 0, 1)**6; x = (w[..., None]*fn[k]).sum(1); l = np.linalg.norm(x, axis=1); g = l > 1e-12; y = N[b:b+60000].copy(); y[g] = x[g]/l[g, None]; out[b:b+60000] = y
        N = out
    if EINSATZ is not None and m['name'] not in extra:   # Blech rund um Einlaesse und Lampen: Normale breit gemittelt, die eingezogene Kante selbst zaehlt kaum
        dv = EINSATZ.query(v, workers=4)[0]; nah = np.flatnonzero(dv < .15)
        if len(nah):
            z = np.floor(P/.012).astype(np.int64); _, inv = np.unique(z, axis=0, return_inverse=True); inv = inv.ravel(); nz = inv.max()+1; A = np.bincount(inv, a); C = np.stack([np.bincount(inv, P[:, i]*a) for i in range(3)], 1)/A[:, None]; S = np.stack([np.bincount(inv, fn[:, i]*a) for i in range(3)], 1); dc = EINSATZ.query(C)[0]
            S *= (.04+np.clip((dc-.01)/.07, 0, 1)**2)[:, None]; T2 = cKDTree(C); y = N[nah]
            for _ in range(2):
                x = np.empty_like(y)
                for b in range(0, len(nah), 20000):
                    d, k = T2.query(v[nah[b:b+20000]], 220, workers=4); F = S[k]; dot = (y[b:b+20000, None]*F).sum(2)/np.maximum(np.linalg.norm(F, axis=2), 1e-12); w = np.exp(-(d/.075)**2*2)*np.clip((dot-.3)/.3, 0, 1); x[b:b+20000] = (w[..., None]*F).sum(1)
                l = np.linalg.norm(x, axis=1); g = l > 1e-10; y[g] = x[g]/l[g, None]
            t = np.clip((.15-dv[nah])/.06, 0, 1)[:, None]; t = t*t*(3-2*t); y = N[nah]*(1-t)+y*t; N[nah] = y/np.maximum(np.linalg.norm(y, axis=1), 1e-9)[:, None]
    buf[o+n*12:o+n*18] = np.round(N*32767).astype(np.int16).tobytes(); print(m['name'], n, 'mittlere Drehung', round(float(np.degrees(np.arccos(np.clip((N*q).sum(1), -1, 1))).mean()), 2))
open(D+'.bin', 'wb').write(buf)
