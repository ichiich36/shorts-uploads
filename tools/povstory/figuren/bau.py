"""Figurenbaukasten: glatte 3D-Figuren mit Skelett (Koerper, Kopf, Haare, Haende mit 15 Fingerknochen) aus Abstandsfunktionen.
Aufruf: python bau.py <figur|alle>  ->  figuren/<name>.json/.bin. Achsen: x = links der Figur, y = oben, z = vorn, Meter."""
import numpy as np, json, sys, os
from skimage.measure import marching_cubes
HIER = os.path.dirname(os.path.abspath(__file__)); AUS = os.environ.get('FIG_AUS', HIER + '/modelle'); os.makedirs(AUS, exist_ok=True)
v3 = lambda *a: np.array(a, np.float32)
def smin(a, b, k):
    h = np.clip(.5+.5*(b-a)/k, 0, 1); return b*(1-h)+a*h-k*h*(1-h)
def U(*d, k=.02):
    r = d[0]
    for e in d[1:]: r = smin(r, e, k)
    return r
def smax(a, b, k=.01): return -smin(-a, -b, k)
def ell(P, c, r, p=2.):
    q = np.abs((P-v3(*c))/v3(*r)); s = (q**p).sum(-1)**(1/p); return (s-1)*min(r)
def caps(P, a, b, ra, rb=None):
    a, b = v3(*a), v3(*b); rb = ra if rb is None else rb; d = b-a; t = np.clip(((P-a)@d)/max(d@d, 1e-9), 0, 1); return np.linalg.norm(P-a-t[..., None]*d, axis=-1)-(ra+(rb-ra)*t)
def kette(P, pts, k=.01):   # [(x,y,z,r), ...]
    r = None
    for a, b in zip(pts[:-1], pts[1:]):
        c = caps(P, a[:3], b[:3], a[3], b[3]); r = c if r is None else smin(r, c, k)
    return r
def loft(P, prof, p=2.4, cap=.012):   # prof: (y, halbbreite, tiefe_vorn, tiefe_hinten)
    A = np.array(sorted(prof), np.float32); y = P[..., 1]; w, f, b = (np.interp(y, A[:, 0], A[:, i]) for i in (1, 2, 3)); zc = (f-b)/2; dz = (f+b)/2
    s = ((np.abs(P[..., 0])/w)**p+(np.abs(P[..., 2]-zc)/dz)**p)**(1/p); d = (s-1)*np.minimum(w, dz); return smax(smax(d, y-A[-1, 0], cap), A[0, 0]-y, cap)
def box(P, c, h, r=.01):
    q = np.abs(P-v3(*c))-(v3(*h)-r); return np.linalg.norm(np.maximum(q, 0), axis=-1)+np.minimum(q.max(-1), 0)-r
def dreh(P, c, ax, w):   # um Achse x/y/z drehen (Punkte zurueckdrehen)
    Q = P-v3(*c); i, j = {'x': (1, 2), 'y': (2, 0), 'z': (0, 1)}[ax]; co, si = np.cos(w), np.sin(w); R = Q.copy(); R[..., i] = co*Q[..., i]+si*Q[..., j]; R[..., j] = -si*Q[..., i]+co*Q[..., j]; return R+v3(*c)
def netz(f, bb, h):
    lo, hi = v3(*bb[0])-2*h, v3(*bb[1])+2*h; ax = [np.arange(lo[i], hi[i]+h, h, np.float32) for i in range(3)]; V = np.empty([len(a) for a in ax], np.float32); Y, Z = np.meshgrid(ax[1], ax[2], indexing='ij')
    for i in range(0, len(ax[0]), 12):
        xs = ax[0][i:i+12]; P = np.stack([np.broadcast_to(xs[:, None, None], (len(xs),)+Y.shape), np.broadcast_to(Y, (len(xs),)+Y.shape), np.broadcast_to(Z, (len(xs),)+Y.shape)], -1); V[i:i+12] = f(P)
    v, t, _, _ = marching_cubes(V, 0., spacing=(h, h, h)); v = v.astype(np.float32)+lo; e = h*.6
    n = np.stack([f(v+e*v3(*d))-f(v-e*v3(*d)) for d in np.eye(3)], -1); n /= np.linalg.norm(n, axis=1)[:, None]+1e-9
    c = np.cross(v[t[:, 1]]-v[t[:, 0]], v[t[:, 2]]-v[t[:, 0]])
    if (c*n[t[:, 0]]).sum() < 0: t = t[:, ::-1]
    return v, n.astype(np.float32), t.astype(np.uint32)
# ---------- Skelett ----------
FING = {'i': (.0335, [.043, .027, .021], .0094, .09), 'm': (.0113, [.047, .030, .022], .0097, .02), 'r': (-.0109, [.043, .028, .021], .0093, -.05), 'k': (-.0322, [.034, .021, .018], .0083, -.12)}
def skelett(s=1., schulter=.185, arm=1., bein=1., hand=1., hals=1.):
    B = {}
    def b(n, e, p, ende): B[n] = (e, v3(*p), v3(*ende))
    H = .94*bein; b('becken', None, (0, H, 0), (0, H+.12, 0)); b('ruecken', 'becken', (0, H+.13, 0), (0, H+.30, 0)); b('brust', 'ruecken', (0, H+.31, 0), (0, H+.50, 0)); b('hals', 'brust', (0, H+.52, -.01), (0, H+.52+.08*hals, 0)); b('kopf', 'hals', (0, H+.52+.08*hals, 0), (0, H+.80, 0))
    for q, l in ((1, 'l'), (-1, 'r')):
        S = v3(q*schulter, H+.475, -.005); E = S+v3(q*.022, -.285*arm, -.005); W = E+v3(q*.008, -.255*arm, .018)
        b('arm_'+l, 'brust', S, E); b('unter_'+l, 'arm_'+l, E, W); b('hand_'+l, 'unter_'+l, W, W+v3(0, -.09*hand, 0))
        for f, (z, L, r, a) in FING.items():
            p = W+hand*v3(0, -.088 if f != 'k' else -.080, z); d = v3(0, -np.cos(a), np.sin(a)); e = 'hand_'+l
            for i, le in enumerate(L): b(f'{f}{i}_{l}', e, p, p+d*le*hand); e = f'{f}{i}_{l}'; p = p+d*le*hand
        T = [(-.004, -.022, .024), (-.013, -.056, .050), (-.016, -.086, .064), (-.017, -.110, .071)]; e = 'hand_'+l
        for i in range(3): b(f'd{i}_{l}', e, W+hand*v3(q*T[i][0], *T[i][1:]), W+hand*v3(q*T[i+1][0], *T[i+1][1:])); e = f'd{i}_{l}'
        h = v3(q*.088, H-.02, 0); k = v3(q*.094, .50*bein, .012); a = v3(q*.098, .085, -.015); b('ober_'+l, 'becken', h, k); b('schien_'+l, 'ober_'+l, k, a); b('fuss_'+l, 'schien_'+l, a, a+v3(q*.012, -.05, .14))
    return {n: (e, p*s, q*s) for n, (e, p, q) in B.items()}
def hand_sdf(P, B, l, g=1.):   # klare Form: Handteller als Block, Finger einzeln, kaum Haut dazwischen
    q = 1 if l == 'l' else -1; W = B['hand_'+l][1]; Q = (P-W)/g; y = -Q[..., 1]; X = q*Q[..., 0]
    br = np.interp(y, [.0, .02, .05, .088, .10], [.0235, .030, .0385, .0425, .0415]); mi = np.interp(y, [0, .05, .09], [.0, .001, .001]); di = np.interp(y, [0, .03, .07, .095], [.0165, .0165, .0140, .0112])
    d = ((np.abs((Q[..., 2]-mi)/br)**3.2+np.abs((X+.001)/di)**2.6)**(1/2.9)-1)*di; d = smax(smax(d, y-.098, .012), -.02-y, .01)
    d = smin(d, ell(np.stack([X, Q[..., 1], Q[..., 2]], -1), (-.009, -.040, .021), (.0135, .030, .0165)), .012); d = smin(d, ell(np.stack([X, Q[..., 1], Q[..., 2]], -1), (-.007, -.045, -.022), (.0115, .032, .013)), .012)   # Ballen
    F = None
    for f, (z, L, r, a) in FING.items():
        pts = [(B[f'{f}{i}_{l}'][1]-W)/g for i in range(3)]+[(B[f'{f}2_{l}'][2]-W)/g]; c = kette(Q, [(*p, rr) for p, rr in zip(pts, (r*1.06, r*1.0, r*.95, r*.84))], .0012); F = c if F is None else smin(F, c, .0012)
    d = smin(d, F, .0065); pts = [(B[f'd{i}_{l}'][1]-W)/g for i in range(3)]+[(B[f'd2_{l}'][2]-W)/g]; d = smin(d, kette(Q, [(*p, rr) for p, rr in zip(pts, (.0165, .0128, .0116, .0100))], .003), .010)
    return smin(d, caps(Q, (0, .032, 0), (0, -.012, 0), .0195, .0205), .012)*g
def nagel_sdf(P, B, l, g=1.):
    q = 1 if l == 'l' else -1; d = None
    for f in 'imrk':
        a, e = B[f'{f}2_{l}'][1:]; r = FING[f][2]*g; c = a*.18+e*.82+v3(q*r*.74, 0, 0); m = ell(P, c, (.0022*g, .0085*g, r*.66), 2.6); d = m if d is None else np.minimum(d, m)
    a, e = B[f'd2_{l}'][1:]; return np.minimum(d, ell(P, a*.12+e*.88+g*v3(q*.0072, .001, .0015), (.0024*g, .0098*g, .0078*g), 2.6))
class Figur:
    def __init__(F, name, **sk): F.name = name; F.B = skelett(**sk); F.g = sk.get('s', 1.)*sk.get('hand', 1.); F.namen = list(F.B); F.teile = []
    def add(s, name, mat, f, bb, h, bones, sig=.016):
        v, n, t = netz(f, bb, h); D = []
        for b in bones: _, a, e = s.B[b]; D.append(caps(v, a, e, 0.))
        D = np.stack(D, 1)
        if name.startswith('hand_'):
            l = name[-1]; w0 = s.B['hand_'+l][1]; D[:, 0] = np.min([caps(v, w0, s.B[f'{f}0_{l}'][1], 0.) for f in 'imrk'], 0); kn = np.array(['imrkd'.index(b[0]) if b[0] in 'imrkd' and b[1] in '012' else -1 for b in bones]); m = np.stack([D[:, kn == k].min(1) for k in range(5)], 1); nah = m.argmin(1); D[(kn[None] >= 0) & (kn[None] != nah[:, None])] = 9.
        W = np.exp(-(D-D.min(1, keepdims=True))/sig); o = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, o, 1)
        if w.shape[1] < 4: z = 4-w.shape[1]; w = np.pad(w, ((0, 0), (0, z))); o = np.pad(o, ((0, 0), (0, z)))
        w /= w.sum(1, keepdims=True); idx = np.array([s.namen.index(b) for b in bones], np.uint8)[o]; s.teile.append((name, mat, v, n, t, idx, w.astype(np.float32))); print(' ', s.name, name, len(v))
    def haende(s, mat='haut', h=.0017):
        for l in 'lr':
            W = s.B['hand_'+l][1]; g = s.g; bb = (W-g*v3(.045, .215, .066), W+g*v3(.045, .055, .092)); fb = [n for n in s.namen if n[0] in 'imrkd' and n.endswith('_'+l) and n[1] in '012']
            s.add('hand_'+l, mat, lambda P: hand_sdf(P, s.B, l, g), bb, h*g, ['hand_'+l]+fb, .0045*g); s.add('nagel_'+l, 'nagel', lambda P: nagel_sdf(P, s.B, l, g), bb, .0016*g, [n for n in fb if n[1] == '2'], .003)
    def schreiben(s):
        off = 0; meta = {'bones': [{'n': n, 'e': s.namen.index(e) if e else -1, 'p': [round(float(x), 5) for x in p], 'q': [round(float(x), 5) for x in q]} for n, (e, p, q) in s.B.items()], 'teile': []}
        with open(f'{AUS}/{s.name}.bin', 'wb') as F:
            for name, mat, v, n, t, i, w in s.teile:
                meta['teile'].append({'name': name, 'mat': mat, 'off': off, 'nv': len(v), 'nf': len(t)})
                for a in (v, np.c_[np.round(n*32767), np.zeros(len(v))].astype(np.int16), i, np.round(w*65535).astype(np.uint16), t): off += F.write(a.tobytes())
        json.dump(meta, open(f'{AUS}/{s.name}.json', 'w')); print(s.name, sum(len(x[2]) for x in s.teile), 'Punkte')
# ---------- Kopf ----------
def kopf_sdf(P, o, K):   # K: b breite, h hoehe, kinn, kiefer, nase
    Q = (P-o)/K.get('g', 1.); b = K.get('b', 1.); kb = K.get('kiefer', 1.); ki = K.get('kinn', 0.)
    d = U(ell(Q, (0, .163, -.008), (.0905*b, .106, .108)), ell(Q, (0, .078-ki*.5, .018), (.0705*kb, .072+ki*.5, .080), 2.5), ell(Q, (0, .118, .030), (.083*b, .062, .072), 2.4), k=.035)
    for q in (1, -1): d = smin(d, ell(Q, (q*.047, .100, .070), (.030, .026, .030)), .02)   # Wangen
    n = K.get('nase', 1.); d = smin(d, kette(Q, [(0, .150, .094, .0075), (0, .122, .104, .0095*n), (0, .104, .110+.008*n, .0135*n)], .008), .012)
    for q in (1, -1):
        d = smin(d, ell(Q, (q*.0125*n, .101, .104+.004*n), (.0085*n, .0075*n, .0095)), .006); e = ell(dreh(Q, (q*.088*b, .118, -.008), 'y', q*.45), (q*.090*b, .118, -.012), (.0085, .033, .021)); d = smin(d, smax(e, -ell(dreh(Q, (q*.088*b, .118, -.008), 'y', q*.45), (q*.099*b, .121, -.009), (.0075, .021, .012)), .004), .006)
    d = smin(d, caps(Q, (0, -.09, -.022), (0, .07, -.018), .049*K.get('hals', 1.), .047*K.get('hals', 1.)), .022)
    return d*K.get('g', 1.)
def kugelkopf(Q, b=1., d=.0): return U(ell(Q, (0, .163, -.008), (.0905*b+d, .106+d, .108+d)), ell(Q, (0, .118, -.012), (.080*b+d, .075+d, .085+d)), k=.03)
def straehnen(Q, L, k=.006):
    d = None
    for p in L: m = kette(Q, p, .006); d = m if d is None else smin(d, m, k)
    return d
