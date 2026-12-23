"""Kleiner SDF-Baukasten fuer Automodelle (Meter; x nach vorne, y nach links, z nach oben, Boden z=0, Vorderachse x=0).
Karosserien entstehen als Schnitt aus Seiten-, Drauf- und Frontprofil mit echten Radien, dadurch laufen Lichtkanten sauber."""
import numpy as np, json
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates, distance_transform_edt
import fast_simplification
F = np.float32
import time; T0 = time.time()

def rpoly(pts, r=0.0, n=6):
    """Polygon mit verrundeten Ecken. pts: (u,v) oder (u,v,radius)."""
    out = []; P = [(*p, r) if len(p) == 2 else p for p in pts]; N = len(P)
    for i in range(N):
        a, b, c = np.array(P[i-1][:2], float), np.array(P[i][:2], float), np.array(P[(i+1) % N][:2], float); rr = P[i][2]
        u, v = a-b, c-b; lu, lv = np.hypot(*u), np.hypot(*v)
        if rr <= 0 or lu < 1e-6 or lv < 1e-6: out.append(b); continue
        u, v = u/lu, v/lv; ang = np.arccos(np.clip(u@v, -1, 1))
        if ang > np.pi-0.02: out.append(b); continue
        t = min(rr/np.tan(ang/2), lu*.49, lv*.49); rr = t*np.tan(ang/2)
        m = (u+v)/np.hypot(*(u+v)); cen = b+m*rr/np.sin(ang/2); s, e = b+u*t-cen, b+v*t-cen
        a0 = np.arctan2(s[1], s[0]); d = (np.arctan2(e[1], e[0])-a0+np.pi) % (2*np.pi)-np.pi
        for k in range(n+1): out.append(cen+rr*np.array([np.cos(a0+d*k/n), np.sin(a0+d*k/n)]))
    return np.array(out)

def poly(u, v, pts, r=0.0):
    """Vorzeichenbehafteter Abstand zum (verrundeten) Polygon, innen negativ."""
    P = rpoly(pts, r) if not isinstance(pts, np.ndarray) else pts
    if np.size(v) > 3000 and np.size(u) < 5000 and u.shape[0] == np.size(u):      # gescherte Profile: 2D-Tabelle statt Milliarden Kantenabstaende
        U1 = np.asarray(u).ravel(); V1 = np.arange(v.min()-.01, v.max()+.014, .004, dtype=F); Tb = poly(U1[:, None], V1[None, :], P)
        vv = np.broadcast_to(v, (len(U1),)+np.shape(v)[1:]); k = (vv-V1[0])/.004; i = np.clip(k.astype(np.int32), 0, len(V1)-2); w = k-i; j = np.arange(len(U1)).reshape(-1, *[1]*(vv.ndim-1))
        return (Tb[j, i]*(1-w)+Tb[j, i+1]*w).astype(F)
    u, v = np.broadcast_arrays(u, v); d = np.full(u.shape, 1e9, F); s = np.ones(u.shape, F)
    for i in range(len(P)):
        a, b = P[i], P[i-1]; ex, ey = b-a; wx, wy = u-a[0], v-a[1]
        t = np.clip((wx*ex+wy*ey)/(ex*ex+ey*ey+1e-12), 0, 1); d = np.minimum(d, (wx-ex*t)**2+(wy-ey*t)**2)
        c1, c2, c3 = v >= a[1], v < b[1], ex*wy > ey*wx
        s = np.where((c1 & c2 & c3) | (~c1 & ~c2 & ~c3), -s, s)
    return (s*np.sqrt(d)).astype(F)

def rect(u, v, cu, cv, hu, hv, r=0.0):
    a, b = abs(u-cu)-hu+r, abs(v-cv)-hv+r
    return np.hypot(np.maximum(a, 0), np.maximum(b, 0))+np.minimum(np.maximum(a, b), 0)-r
def slab(x, a, b): return np.maximum(a-x, x-b)
def I(*a, r=0.0):
    d = a[0]
    for b in a[1:]:
        d = np.maximum(d, b) if r <= 0 else np.hypot(np.maximum(d+r, 0), np.maximum(b+r, 0))+np.minimum(np.maximum(d, b), -r)
    return d
def U(*a, r=0.0): return -I(*[-x for x in a], r=r)
def S(a, *b, r=0.0): return I(a, *[-x for x in b], r=r)
def cyl(a, b, r): return np.hypot(a, b)-r
def box(x, y, z, c, h, r=0.0):
    q = [abs(p-c[i])-h[i]+r for i, p in enumerate((x, y, z))]
    return np.sqrt(sum(np.maximum(k, 0)**2 for k in q))+np.minimum(np.maximum(np.maximum(q[0], q[1]), q[2]), 0)-r
def capsule(x, y, z, a, b, r):
    a, b = np.array(a, float), np.array(b, float); d = b-a
    t = np.clip(((x-a[0])*d[0]+(y-a[1])*d[1]+(z-a[2])*d[2])/(d@d+1e-12), 0, 1)
    return np.sqrt((x-a[0]-t*d[0])**2+(y-a[1]-t*d[1])**2+(z-a[2]-t*d[2])**2)-r
def tube(x, y, z, pts, r): return U(*[capsule(x, y, z, pts[i], pts[i+1], r) for i in range(len(pts)-1)])

_txt = {}
def text(u, v, s, h, font, cu=0, cv=0, stretch=1.0):
    """Schriftzug als 2D-Abstand, Versalhoehe h, zentriert auf (cu, cv)."""
    from PIL import Image, ImageDraw, ImageFont
    k = (s, font)
    if k not in _txt:
        f = ImageFont.truetype(font, 200); b = f.getbbox(s); W, H = b[2]-b[0]+80, b[3]-b[1]+80
        im = Image.new('L', (W, H), 0); ImageDraw.Draw(im).text((40-b[0], 40-b[1]), s, font=f, fill=255)
        m = np.asarray(im) > 127; _txt[k] = (distance_transform_edt(~m)-distance_transform_edt(m)).astype(F)
    D = _txt[k]; H, W = D.shape; px = h/(H-80); u, v = np.broadcast_arrays(u, v)
    return map_coordinates(D, [H/2-(v-cv)/px, W/2+(u-cu)/px/stretch], order=1, mode='nearest')*px

def _ao(a):
    from mathutils import Vector
    v, n = a; out = np.ones(len(v), F); b0 = np.where(abs(n[:, 2:3]) < .9, np.array([[0, 0, 1.]]), np.array([[1., 0, 0]])); t = np.cross(n, b0); t /= np.linalg.norm(t, axis=1, keepdims=True)+1e-9; b = np.cross(n, t)
    for k in range(len(v)):
        c = 0.; o = Vector(v[k]+n[k]*.014); tt, bb, nn = Vector(t[k]), Vector(b[k]), Vector(n[k])
        for d in _D:
            h = _T.ray_cast(o, tt*d[0]+bb*d[1]+nn*d[2], _dist)[3]
            if h is not None: c += 1-(h/_dist)**.7
        out[k] = 1-c/len(_D)
    return out

class Model:
    def __init__(s): s.parts = []; s.report = []
    def add(s, name, mat, f, bb, h=0.006, mirror=True, tris=None, nfun=None, skin=None):
        """f(x,y,z) auf Gitter mit Maschenweite h auswerten; mirror=True rechnet nur y>=0 und spiegelt.
        skin = glatte Aussenflaeche ohne Ausschnitte: Punkte, die darauf liegen, bekommen deren Normale (keine Schlieren an Lampen und Radlaeufen)."""
        (x0, x1), (y0, y1), (z0, z1) = bb; 
        if mirror == 'half' and y0 <= 0: y0 = -2*h      # Haelften ueberlappen etwas, sonst reisst die Mitte auf
        ax = [np.arange(a, b+h, h, dtype=F) for a, b in ((x0, x1), (y0, y1), (z0, z1))]
        X, Y, Z = ax[0][:, None, None], ax[1][None, :, None], ax[2][None, None, :]
        V = np.broadcast_to(f(X, Y, Z), (len(ax[0]), len(ax[1]), len(ax[2]))).astype(F)
        P = V.copy()   # Rand schliessen (ausser Spiegelebene)
        P[0] = P[-1] = 1e-3+abs(P[0]).max()*0+h; P[:, -1] = h; P[:, :, 0] = P[:, :, -1] = h
        if mirror != 'half' or y0 > 0: P[:, 0] = h
        if P.min() >= 0: raise SystemExit(f'{name}: leer')
        v, fc, _, _ = marching_cubes(P, 0.0)
        n0 = len(fc); keep = tris or max(1500, int(n0*(.13 if mat in ('paint', 'white', 'roof') else .07)))
        if n0 > keep: v, fc = fast_simplification.simplify(v.astype(F), fc.astype(np.int32), target_reduction=1-keep/n0, agg=2)
        G = np.gradient(V if nfun is None else np.broadcast_to(nfun(X, Y, Z), V.shape).astype(F)); org = np.array([x0, y0, z0], F)
        def sample_n(p):
            m = np.stack([map_coordinates(q, ((p-org)/h).T, order=1, mode='nearest') for q in G], 1); m /= np.linalg.norm(m, axis=1, keepdims=True)+1e-9
            if skin is not None:
                on = np.flatnonzero(abs(skin(*p.T)) < .0012); q = p[on].T; e = np.eye(3)*.002; g = np.stack([skin(*(q+a[:, None]))-skin(*(q-a[:, None])) for a in e], 1); m[on] = g/(np.linalg.norm(g, axis=1, keepdims=True)+1e-9)
            return m
        v = v*h+org; n = sample_n(v)
        t = v[fc]; fn = np.cross(t[:, 1]-t[:, 0], t[:, 2]-t[:, 0])
        if (fn*n[fc[:, 0]]).sum() < 0: fc = fc[:, ::-1]
        if mat in ('paint', 'white', 'roof'):      # lange Dreiecke teilen, damit Schatten und Normalen fein genug sitzen
            for _ in range(5):
                t = v[fc]; L = np.stack([np.linalg.norm(t[:, i]-t[:, (i+1) % 3], axis=1) for i in range(3)], 1); k = L.argmax(1); big = L.max(1) > .055
                if not big.any(): break
                q = fc[big]; r = k[big]; i = np.arange(len(q)); A, B, D = q[i, r], q[i, (r+1) % 3], q[i, (r+2) % 3]
                e = np.sort(np.stack([A, B], 1), 1); ue, inv = np.unique(e, axis=0, return_inverse=True); mid = len(v)+inv.reshape(-1); mv = (v[ue[:, 0]]+v[ue[:, 1]])/2; v = np.vstack([v, mv])
                n = np.vstack([n, sample_n(mv)]); fc = np.vstack([fc[~big], np.stack([A, mid, D], 1), np.stack([mid, B, D], 1)])
        # Knickkanten: weicht die weiche Normale stark von der Flaeche ab, gilt die Flaeche
        t = v[fc]; fn = np.cross(t[:, 1]-t[:, 0], t[:, 2]-t[:, 0]); fl = np.linalg.norm(fn, axis=1, keepdims=True); fn /= fl+1e-12; ok = fl > 1e-9      # entartete Dreiecke haben keine Richtung (gaben schwarze Punkte im Lack)
        cn = n[fc]; hard = (cn*fn[:, None]).sum(2) < (.955 if nfun is None else -9); hard &= ok; cn = np.where(hard[:, :, None], fn[:, None], cn).reshape(-1, 3); key = np.column_stack([fc.reshape(-1), np.round(cn*60).astype(np.int64)*hard.reshape(-1, 1)])
        _, ix, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); v = v[fc.reshape(-1)[ix]]; n = cn[ix]; fc = inv.reshape(-1, 3)
        if mirror:
            m = np.array([1, -1, 1], F); L = len(v)
            v, n, fc = np.vstack([v, v*m]), np.vstack([n, n*m]), np.vstack([fc, fc[:, ::-1]+L])
        s.parts.append(dict(name=name, mat=mat, v=v.astype(F), n=n.astype(F), f=fc.astype(np.uint32)))
        import time, sys; print(f'{name} {time.time()-T0:.1f}s {len(fc)}', file=sys.stderr, flush=True); s.report.append((name, len(fc)))
    def copy(s, name, new, off, flip=False, group=None):
        for p in [q for q in s.parts if q['name'] == name]:
            v, n, f = p['v'].copy(), p['n'].copy(), p['f']
            if flip: v[:, 1] *= -1; n[:, 1] *= -1; f = f[:, ::-1]
            s.parts.append(dict(name=new, mat=p['mat'], v=v+np.array(off, F), n=n, f=f))
    def ao(s, rays=40, dist=0.45):
        """Umgebungsverdeckung je Vertex mit Blender-BVH (weiche Schatten in Fugen, Radkaesten, unterm Auto)."""
        from mathutils.bvhtree import BVHTree; from mathutils import Vector
        occ = [p for p in s.parts if p['mat'] not in ('glass', 'ghost') and not p['name'].startswith('_')]
        o = 0; V = []; Fc = []
        for p in occ: V.append(p['v']); Fc.append(p['f']+o); o += len(p['v'])
        g = np.array([[-20, -20, 0], [20, -20, 0], [20, 20, 0], [-20, 20, 0]], F); V.append(g); Fc.append(np.array([[0, 1, 2], [0, 2, 3]])+o)
        T = BVHTree.FromPolygons(np.vstack(V).tolist(), np.vstack(Fc).tolist(), all_triangles=True)
        i = np.arange(rays)+.5; ph = i*np.pi*(1+5**.5); z = np.sqrt(1-i/rays); q = np.sqrt(i/rays); D = np.stack([q*np.cos(ph), q*np.sin(ph), z], 1)
        global _T, _D, _dist; _T, _D, _dist = T, D.tolist(), dist
        AV, AN, own = [], [], []
        for p in s.parts:      # Stuetzpunkte: pro 2-cm-Zelle und Normalenrichtung einer, danach weich interpoliert
            if p['mat'] == 'glass': continue
            k = np.column_stack([np.round(p['v']/.02), np.round(p['n']*1.8)]).astype(np.int32); _, i = np.unique(k, axis=0, return_index=True); AV.append(p['v'][i]); AN.append(p['n'][i]); own.append(len(i))
        AV, AN = np.vstack(AV), np.vstack(AN); idx = np.array_split(np.arange(len(AV)), 64)
        from multiprocessing import get_context
        with get_context('fork').Pool(4) as pool: R = np.concatenate(pool.map(_ao, [(AV[i], AN[i]) for i in idx]))
        gx, gy = np.meshgrid(np.arange(-5.2, 2.0, .06), np.arange(-2.0, 2.0, .06)); GV = np.column_stack([gx.ravel(), gy.ravel(), np.full(gx.size, .001)]); T2 = _T; s.ground = None; _dist = 1.1
        with get_context('fork').Pool(4) as pool: s.ground = np.concatenate(pool.map(_ao, [(GV[i], np.tile([0, 0, 1.], (len(i), 1))) for i in np.array_split(np.arange(len(GV)), 32)])).reshape(gx.shape)
        from scipy.spatial import cKDTree
        o = 0; it = iter(own)
        for p in s.parts:
            if p['mat'] == 'glass': p['ao'] = np.ones(len(p['v']), F); continue
            m = next(it); v, n, a = AV[o:o+m], AN[o:o+m], R[o:o+m]; o += m; K = min(20, m)
            d, j = cKDTree(np.hstack([v, n*.12])).query(np.hstack([p['v'], p['n']*.12]), K); d, j = d.reshape(-1, K), j.reshape(-1, K); w = 1/(d+.012)**2; p['ao'] = ((a[j]*w).sum(1)/w.sum(1)).astype(F)
    def save(s, path):
        buf = b''; meta = []
        for p in s.parts:
            a = p.get('ao', np.ones(len(p['v']), F)); m = dict(name=p['name'], mat=p['mat'], nv=len(p['v']), nf=len(p['f']), off=len(buf))
            buf += p['v'].tobytes()+(np.clip(p['n'], -1, 1)*32767).astype('<i2').tobytes(); buf += b'\0'*(-len(buf) % 4)
            buf += (np.clip(a, 0, 1)*255).astype(np.uint8).tobytes(); buf += b'\0'*(-len(buf) % 4); buf += p['f'].tobytes(); meta.append(m)
        open(path+'.bin', 'wb').write(buf); json.dump(meta, open(path+'.json', 'w'))
        if getattr(s, 'ground', None) is not None:
            from PIL import Image; Image.fromarray((255*np.clip(s.ground, 0, 1)).astype(np.uint8)).resize((480, 268), Image.BICUBIC).save(path+'_boden.png')
        print(path, len(buf)//1000, 'kB', sum(m['nf'] for m in meta), 'Dreiecke')
