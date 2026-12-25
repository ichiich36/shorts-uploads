"""Glaettet das gebackene Licht auf Lack und Dach (Rauschen der Lichtberechnung gibt sonst Schlieren). licht_glaetten.py <modell> [runden]"""
import numpy as np, json, sys, os, shutil; import scipy.sparse as sp
n0 = sys.argv[1]; K = int(sys.argv[2]) if len(sys.argv) > 2 else 60; L = '/tmp/cyc/licht/'; MO = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../cars_compare/models/'); meta = json.load(open(MO+n0+'.json')); buf = np.memmap(MO+n0+'.bin', np.uint8, 'r')
if not os.path.exists(L+n0+'.roh'): shutil.copy(L+n0+'.f16', L+n0+'.roh')
g = np.fromfile(L+n0+'.roh', np.float16).astype(np.float32); k = 0
for m in meta:
    if m['name'][0] == '_' or m['mat'] in ('glass', 'glas_klar'): continue
    n = m['nv']
    if m['mat'] in ('paint', 'roof', 'gloss', 'clad') and n > 3000:
        o = m['off']; v = np.frombuffer(buf[o:o+n*12].tobytes(), np.float32).reshape(-1, 3); o += n*12; q = np.frombuffer(buf[o:o+n*6].tobytes(), np.int16).reshape(-1, 3)/32767.; o += n*6; o = (o+3) & ~3; o += n; o = (o+3) & ~3; f = np.frombuffer(buf[o:o+m['nf']*12].tobytes(), np.uint32).reshape(-1, 3).astype(np.int64)
        e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); w = np.clip((q[e[:, 0]]*q[e[:, 1]]).sum(1), 0, 1)**24+1e-4; A = sp.coo_matrix((w, (e[:, 0], e[:, 1])), (n, n)).tocsr(); A = A+A.T+sp.identity(n)*.5; A = sp.diags(1/np.asarray(A.sum(1)).ravel())@A; x = g[k:k+n]
        for _ in range(K): x = A@x
        g[k:k+n] = x
    k += n
g.astype(np.float16).tofile(L+n0+'.f16'); print(n0, 'geglaettet')
