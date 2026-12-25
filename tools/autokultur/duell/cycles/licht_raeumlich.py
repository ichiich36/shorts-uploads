"""Glaettet das gebackene Licht raeumlich ueber alle Lackteile (Schnittkanten zacken nicht, verdecktes Blech unter der Haube faellt nicht auf).
licht_raeumlich.py <modell> [vorsatz, z. B. t_ oder ao (glaettet die Verdeckung im Modell selbst)]. Eingabe <vorsatz><modell>.roh (sonst .f16), Ausgabe .f16"""
import numpy as np, json, sys, os, shutil
from scipy.spatial import cKDTree
n0 = sys.argv[1]; p = sys.argv[2] if len(sys.argv) > 2 else ''; AO = p == 'ao'; L = '/tmp/cyc/licht/'+('' if AO else p)+n0
MO = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../cars_compare/models/'); meta = json.load(open(MO+n0+'.json')); buf = open(MO+n0+'.bin', 'rb').read()
def ab(m): return (m['off']+m['nv']*18+3) & ~3
if not os.path.exists(L+'.roh'): shutil.copy(L+'.f16', L+'.roh')
g = np.fromfile(L+'.roh', np.float16).astype(np.float32); k = 0
if AO: g = np.concatenate([np.frombuffer(buf, np.uint8, m['nv'], ab(m)) for m in meta if not (m['name'][0] == '_' or m['mat'] in ('glass', 'glas_klar'))]).astype(np.float32)
teile = []
for m in meta:
    if m['name'][0] == '_' or m['mat'] in ('glass', 'glas_klar'): continue
    n = m['nv']
    if m['mat'] in ('paint', 'roof'):
        v = np.frombuffer(buf, np.float32, n*3, m['off']).reshape(-1, 3); q = np.frombuffer(buf, np.int16, n*3, m['off']+n*12).reshape(-1, 3)/32767.
        teile.append((k, n, v, q, m))
    k += n
V = np.concatenate([t[2] for t in teile]); Q = np.concatenate([t[3] for t in teile]).astype(np.float32); G = np.concatenate([g[t[0]:t[0]+t[1]] for t in teile])
# gleichmaessige Stuetzpunkte: 8-mm-Raster, je Zelle und Normalenrichtung der obere Wert
def raster(V, Q, G, c, quant):
    z = np.c_[np.floor(V/c), np.round(Q*1.5)].astype(np.int64); _, inv = np.unique(z, axis=0, return_inverse=True); inv = inv.ravel(); o = np.lexsort((G, inv)); s = np.r_[0, np.flatnonzero(np.diff(inv[o]))+1, len(o)]
    i = o[np.minimum((s[:-1]+(s[1:]-s[:-1])*quant).astype(int), s[1:]-1)]; return V[i], Q[i], G[i]
def mitteln(V, Q, P, NP, W, r, kn, quant=None):
    out = np.empty(len(V), np.float32); T = cKDTree(P)
    for a in range(0, len(V), 60000):
        d, i = T.query(V[a:a+60000], kn, workers=4); w = np.exp(-(d/r)**2*2)*np.clip((Q[a:a+60000, None]*NP[i]).sum(2), 0, 1)**12+1e-9; x = W[i]
        if quant is not None:
            o = np.argsort(x, 1); xs = np.take_along_axis(x, o, 1); c = np.cumsum(np.take_along_axis(w, o, 1), 1); j = (c < c[:, -1:]*quant).sum(1); out[a:a+60000] = xs[np.arange(len(xs)), np.minimum(j, kn-1)]
        else: out[a:a+60000] = (w*x).sum(1)/w.sum(1)
    return out
P, N, W = raster(V, Q, G, .012, .6)
W = mitteln(P, N, P, N, W, .06, 64, .62)
for _ in range(4): W = mitteln(P, N, P, N, W, .05, 48)
R = mitteln(V, Q, P, N, W, .03, 16); a = 0
buf = bytearray(buf)
for k, n, _, _, m in teile:
    g[k:k+n] = R[a:a+n]; a += n
    if AO: buf[ab(m):ab(m)+n] = np.clip(np.round(g[k:k+n]), 0, 255).astype(np.uint8).tobytes()
if AO: open(MO+n0+'.bin', 'wb').write(buf); print(n0, 'Verdeckung geglaettet'); sys.exit()
g.astype(np.float16).tofile(L+'.f16'); print(n0, len(P), 'raeumlich geglaettet')
