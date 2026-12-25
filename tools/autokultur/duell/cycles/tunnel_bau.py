"""Baut den Autotunnel (Alis Bild vom 24.12.: Gewoelbe, zwei Lichtbaender, Luefter, Schilderbruecke, Gelaender, Betonwand mit blauen Leuchten, Wandlampen). Kachel P = 48 m, in x periodisch.
tunnel_bau.py  ->  /tmp/cyc/licht/tunnel.json/.bin (je Teil v, n, f). Achsen wie three.js: x Fahrtrichtung, y oben, z quer. Fahrspuren der Autos bei z = -1.85 und 1.85. Licht backt danach tunnel_backen.py."""
import numpy as np, json, os
P = 48; ZC, B, K = -4.3, 10.6, 8.9; WAND, SCHEITEL = 4.1, 8.4; BAND_Z, BAND_Y = 2.9, 6.55; AUS = '/tmp/cyc/licht/'; os.makedirs(AUS, exist_ok=True); T = {}
def dazu(mat, v, n, f): t = T.setdefault(mat, [[], [], [], 0]); t[0].append(np.asarray(v, np.float32)); t[1].append(np.asarray(n, np.float32)); t[2].append(np.asarray(f, np.int64)+t[3]); t[3] += len(v)
def gitter(a, b, c, d, na, nb): return np.linspace(a, b, na+1), np.linspace(c, d, nb+1)
def netzf(na, nb): i = np.arange((na+1)*(nb+1)).reshape(na+1, nb+1); p, q, r, s = i[:-1, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, 1:].ravel(), i[1:, :-1].ravel(); return np.concatenate([np.stack([p, q, r], 1), np.stack([p, r, s], 1)])
def richten(v, n, f): q = v[f]; k = (np.cross(q[:, 1]-q[:, 0], q[:, 2]-q[:, 0])*n[f[:, 0]]).sum(1) < 0; f = f.copy(); f[k] = f[k][:, ::-1]; return f
def zug(mat, pts, nor, x0=0, x1=P, dx=.25):   # Profil (y, z) mit Normalen entlang x ziehen
    pts, nor = np.asarray(pts, float), np.asarray(nor, float); nx = max(1, round((x1-x0)/dx)); X = np.linspace(x0, x1, nx+1); m = len(pts); v = np.zeros((nx+1, m, 3)); v[:, :, 0] = X[:, None]; v[:, :, 1:] = pts; n = np.zeros_like(v); n[:, :, 1:] = nor; f = netzf(nx, m-1); v, n = v.reshape(-1, 3), n.reshape(-1, 3); dazu(mat, v, n, richten(v, n, f))
def kasten(mat, c, h, seg=.6, ohne=''):   # Quader, Mitte c, halbe Masse h
    c, h = np.array(c, float), np.array(h, float)
    for a in range(3):
        for s in (-1, 1):
            if '+-'[s < 0]+'xyz'[a] in ohne: continue
            u, w = [k for k in range(3) if k != a]; nu, nw = [max(1, int(np.ceil(2*h[k]/seg))) for k in (u, w)]; A, C = np.meshgrid(np.linspace(-h[u], h[u], nu+1), np.linspace(-h[w], h[w], nw+1), indexing='ij'); v = np.zeros((A.size, 3)); v[:, u] = A.ravel(); v[:, w] = C.ravel(); v[:, a] = s*h[a]; n = np.zeros_like(v); n[:, a] = s; dazu(mat, v+c, n, richten(v, n, netzf(nu, nw)))
def rohr(mat, a, b, r, seg=10, laengs=1.0, r2=None, deckel=False, innen=False):
    a, b = np.array(a, float), np.array(b, float); d = b-a; L = np.linalg.norm(d); d /= L; q = np.cross(d, [0, 1, 0] if abs(d[1]) < .9 else [1, 0, 0]); q /= np.linalg.norm(q); w = np.cross(d, q); nl = max(1, round(L/laengs)); th = np.linspace(0, 2*np.pi, seg+1); R = q*np.cos(th)[:, None]+w*np.sin(th)[:, None]
    v = np.concatenate([a+d*L*k/nl+R*(r+((r2 or r)-r)*k/nl) for k in range(nl+1)]); n = np.tile(R, (nl+1, 1))*(-1 if innen else 1); dazu(mat, v, n, richten(v, n, netzf(nl, seg)))
    if deckel:
        for p, s in ((a, -1), (b, 1)): v = np.concatenate([[p], p+R*r]); n = np.tile(d*s, (len(v), 1)); dazu(mat, v, n, richten(v, n, np.array([[0, i, i+1] for i in range(1, seg+1)])))
# ---------- Fahrbahn, Gehweg, Waende, Gewoelbe ----------
zs = np.concatenate([np.arange(ZC-K, ZC+K-.01, .2), [ZC+K]]); zug('asphalt', [(0, z) for z in zs], [(1, 0)]*len(zs))
for s in (-1, 1):
    Z = lambda q: ZC+s*q
    zug('bord', [(0, Z(K)), (.17, Z(K))], [(0, -s)]*2, dx=.5); zug('bord', [(.18, Z(K+.01)), (.18, Z(K+.35)), (.18, Z(B-.5)), (.18, Z(B))], [(1, 0)]*4, dx=.5)
    ys = np.arange(.18, WAND+.01, .14); zug('wand', [(y, Z(B)) for y in ys], [(0, -s)]*len(ys))
    # Sims mit dunklem Band
    kasten('dunkel', (P/2, 3.32, Z(B-.05)), (P/2, .13, .05), 1.5, '+x-x'); zug('stahl', [(3.47, Z(B-.10)), (3.51, Z(B-.10)), (3.51, Z(B))], [(0, -s), (.7, -s*.7), (1, 0)], dx=1)
    zug('bogen', [(WAND, Z(B)), (WAND, Z(B+.18))], [(-1, 0)]*2, dx=1)
# Gewoelbe: Superellipse, Normale nach innen
th = np.linspace(0, np.pi, 91); e = 2/2.35; yy = WAND+(SCHEITEL-WAND)*np.sin(th)**e; zz = ZC+(B+.18)*np.sign(np.cos(th))*np.abs(np.cos(th))**e; tx = np.gradient(np.stack([yy, zz], 1), axis=0); nn = np.stack([-tx[:, 1], tx[:, 0]], 1); nn /= np.linalg.norm(nn, axis=1, keepdims=True)
if nn[45, 0] > 0: nn = -nn
zug('bogen', np.stack([yy, zz], 1), nn)
for x in (0., 24.):   # Rippen
    for xa in (x-.14, x+.14):
        q = np.stack([yy, zz], 1)+nn*.11; v = np.concatenate([np.c_[np.full(91, xa), yy, zz], np.c_[np.full(91, xa), q]]); n = np.tile([np.sign(xa-x), 0, 0], (182, 1)); f = np.concatenate([np.stack([np.arange(90), np.arange(1, 91), np.arange(92, 182)], 1), np.stack([np.arange(90), np.arange(92, 182), np.arange(91, 181)], 1)]); dazu('dunkel', v, n, richten(v, n, f))
    q = np.stack([yy, zz], 1)+nn*.11; zug('dunkel', q, nn, x-.14, x+.14, .28)
# ---------- Lichtbaender: Traeger, Leuchten alle 2 m, Haenger ----------
for s in (-1, 1):
    z = ZC+s*BAND_Z; kasten('stahl', (P/2, BAND_Y+.16, z), (P/2, .07, .15), 1, '+x-x'); y0 = np.interp(-BAND_Z, zz[::-1][:46]-ZC, yy[::-1][:46])
    for k in range(24):
        x = 2*k+1; kasten('dunkel', (x, BAND_Y+.05, z), (.78, .05, .21), 1); kasten('led', (x, BAND_Y-.005, z), (.70, .008, .17), 1, '+y')
    for x in np.arange(2, P, 4.): rohr('dunkel', (x, BAND_Y+.2, z), (x, y0, z), .018, 6, 3); rohr('dunkel', (x, BAND_Y+.2, z), (x, BAND_Y+.32, z), .045, 8, 1)
zug('dunkel', [(SCHEITEL-.09, ZC-.16), (SCHEITEL-.09, ZC+.16)], [(-1, 0)]*2, dx=2)
# ---------- Luefter ----------
for s in (-1, 1):
    z, y, x = ZC+s*1.25, 6.95, 34.; rohr('stahl', (x-1.1, y, z), (x+1.1, y, z), .50, 28, .5); rohr('stahl', (x-1.75, y, z), (x-1.1, y, z), .56, 28, .3); rohr('stahl', (x+1.1, y, z), (x+1.75, y, z), .56, 28, .3); rohr('dunkel', (x-1.75, y, z), (x+1.75, y, z), .52, 28, .5, innen=True)
    for e_ in (-1, 1):
        rohr('dunkel', (x+e_*1.35, y, z), (x+e_*1.45, y, z), .16, 14, 1, deckel=True); th2 = np.linspace(0, 2*np.pi, 29)
        for r in (.27, .38, .5): pts = np.stack([np.full(29, x+e_*1.6), y+r*np.cos(th2), z+r*np.sin(th2)], 1); [rohr('stahl', pts[i], pts[i+1], .012, 5, 1) for i in range(28)]
        for a in np.arange(9)*2*np.pi/9: c_, s_ = np.cos(a), np.sin(a); v = np.array([[x+e_*1.42-.05, y+.14*c_-.03*s_, z+.14*s_+.03*c_], [x+e_*1.42+.05, y+.14*c_+.05*s_, z+.14*s_-.05*c_], [x+e_*1.42+.05, y+.49*c_+.13*s_, z+.49*s_-.13*c_], [x+e_*1.42-.05, y+.49*c_-.06*s_, z+.49*s_+.06*c_]]); [dazu('stahl', v+[w*.003, 0, 0], np.tile([w, 0, 0], (4, 1)), richten(v, np.tile([w, 0, 0], (4, 1)), np.array([[0, 1, 2], [0, 2, 3]]))) for w in (-1, 1)]
    for xa in (x-.8, x+.8):
        for dz in (-.42, .42): rohr('dunkel', (xa, y+.28, z+dz), (xa, SCHEITEL-.15, z+dz), .022, 6, 2)
# ---------- Schilderbruecke bei x = 12, Flaechen mit Bild bekommen in three.js ihre Textur ----------
yb = 5.55; rohr_z = lambda y, x, m, r: rohr(m, (x, y, ZC-8.6), (x, y, ZC+8.6), r, 8, .5); kasten('dunkel', (12, yb, ZC), (.10, .09, 8.6), .8)
for z in np.arange(-8, 8.1, .8): kasten('stahl', (12, yb-.10, ZC+z), (.13, .03, .05), 1)
for z in (-7.2, 7.2): rohr('stahl', (12, yb, ZC+z), (12, np.interp(z, zz[::-1]-ZC, yy[::-1]), ZC+z), .03, 8, 1)
schilder = []
for z, w, h, art in ((-7.0, .36, .36, 'x'), (-5.2, .42, .42, '50'), (-3.2, .36, .36, 'x'), (0, 1.75, .52, 'text'), (2.5, .36, .36, 'pfeil'), (4.2, .42, .42, '50'), (6.15, .36, .36, 'pfeil')):
    y = yb-.14-h; kasten('dunkel', (12, y, ZC+z), (.13, h, w), .6); rohr('stahl', (12, yb, ZC+z-.6*w), (12, y+h, ZC+z-.6*w), .025, 6, 1); rohr('stahl', (12, yb, ZC+z+.6*w), (12, y+h, ZC+z+.6*w), .025, 6, 1); schilder.append([12, y, ZC+z, w-.05, h-.05, art])
# ---------- Mittelwand, Pfosten mit blauer Leuchte, Gelaender ----------
prof = np.array([(0, .32), (.10, .32), (.32, .20), (.95, .13), (1.0, .10), (1.0, 0)])
for k in range(12):
    x0, x1 = 4*k+.17, 4*k+3.83
    for s in (-1, 1): a = prof[:-1]; d = np.diff(prof, axis=0); n = np.stack([-d[:, 1], d[:, 0]], 1); n /= np.linalg.norm(n, axis=1, keepdims=True); [zug('beton', [(p[0], ZC+s*p[1]), (q[0], ZC+s*q[1])], [(m[0], s*abs(m[1]))]*2, x0, x1, .4) for p, q, m in zip(prof[:-1], prof[1:], n)]
    for xe, sx in ((x0, -1), (x1, 1)): r = np.concatenate([np.c_[prof[:, 0], prof[:, 1]], np.c_[prof[::-1, 0], -prof[::-1, 1]]]); v = np.c_[np.full(12, xe), r[:, 0], ZC+r[:, 1]]; n = np.tile([sx, 0, 0], (12, 1)); dazu('beton', v, n, richten(v, n, np.array([[0, i, i+1] for i in range(1, 11)])))
    x = 4*k; rohr('dunkel', (x, 0, ZC), (x, 1.12, ZC), .11, 14, .4); rohr('blau', (x, 1.12, ZC), (x, 1.26, ZC), .105, 14, 1); rohr('dunkel', (x, 1.26, ZC), (x, 1.33, ZC), .13, 14, 1, deckel=True); rohr('stahl', (x, 1.10, ZC), (x, 1.125, ZC), .14, 14, 1, deckel=True)
for s in (-1, 1):
    z = ZC+s*(K+.16); rohr('stahl', (0, 1.16, z), (P, 1.16, z), .045, 10, 1)
    for y in (.45, .68, .91): rohr('stahl', (0, y, z), (P, y, z), .018, 6, 1)
    for x in np.arange(0, P, 1.5): kasten('dunkel', (x, .66, z+s*.02), (.035, .48, .05), 1)
    # Wandlampen, Kabelrohre, Notausgang, Tuer, orange Punkte
    zw = ZC+s*B; rohr('dunkel', (0, 4.02, zw-s*.42), (P, 4.02, zw-s*.42), .035, 8, 1.5)
    for x in np.arange(1.5, P, 3.): kasten('dunkel', (x, 3.99, zw-s*.22), (.02, .02, .22), 1); kasten('stahl', (x, 3.92, zw-s*.40), (.20, .045, .07), 1); kasten('led', (x, 3.872, zw-s*.40), (.17, .004, .05), 1, '+y')
    for x in np.arange(0, P, 1.5): kasten('orange', (x+.75, 3.32, zw-s*.103), (.05, .055, .004), 1)
    for y in (2.72, 2.80, 2.88): rohr('stahl', (6, y, zw-s*.06), (19, y, zw-s*.06), .022, 6, 1)
    for x in (6, 12.5, 19): kasten('dunkel', (x, 2.80, zw-s*.06), (.07, .19, .07), 1)
    kasten('dunkel', (28, 1.28, zw-s*.02), (.62, 1.1, .03), .5); kasten('stahl', (28, 1.24, zw-s*.05), (.52, 1.02, .02), .4); kasten('dunkel', (28.4, 1.2, zw-s*.09), (.02, .12, .03), 1); schilder.append([28, 2.72, zw-s*.12, .42, .2, 'exit']); kasten('stahl', (28, 2.72, zw-s*.05), (.46, .24, .05), 1)
    for x in np.arange(3, P, 6.): kasten('gruen', (x, 1.02, zw-s*.012), (.035, .11, .006), 1); kasten('dunkel', (x, 1.02, zw-s*.008), (.07, .16, .006), 1)
    for x in (22., 43.): kasten('rot', (x, 1.45, zw-s*.10), (.28, .42, .10), .6); kasten('stahl', (x, 1.45, zw-s*.205), (.20, .33, .006), .6)
off = 0; meta = []; out = open(AUS+'tunnel.bin', 'wb')
for m, (v, n, f, _) in T.items(): v, n, f = np.concatenate(v), np.concatenate(n), np.concatenate(f).astype(np.uint32); b = v.tobytes()+n.tobytes()+f.tobytes(); meta.append(dict(name=m, nv=len(v), nf=len(f), off=off)); out.write(b); off += len(b); print(m, len(v), len(f))
json.dump(dict(P=P, zc=ZC, B=B, band=[BAND_Y, BAND_Z], schilder=schilder, teile=meta), open(AUS+'tunnel.json', 'w')); print('FERTIG', off//10**6, 'MB')
