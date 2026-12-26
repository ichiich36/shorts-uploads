"""Gemeinsame Teile: Reifen, Fahrwerk, Fugen."""
from sdf import *

def tyre(M, R, W, rim, blocks=34, name='tyre'):
    """Reifen um den Ursprung (Achse = y), Aussenseite bei +y."""
    def f(x, y, z):
        r = np.hypot(x, z); a = np.arctan2(z, x)
        d = I(slab(r, rim, R), abs(y)-W/2, r=0.035)
        d = U(d, I(abs(r-(rim+(R-rim)*.55))-.012, abs(y)-W/2-.003), r=.006)
        p = 2*np.pi/blocks; w = R*p
        def g(off, y0, y1, wd): return np.maximum(abs((a+off) % p-p/2)*R-wd, np.maximum(y0-abs(y), abs(y)-y1))
        cut = U(g(0, W*.27, W, .008), g(p/2, W*.08, W*.27, .005), abs(abs(y)-W*.27)-.004, abs(abs(y)-W*.08)-.004)
        return np.maximum(d, -np.maximum(cut, R-.013-r))
    M.add(name, 'rubber', f, ((-R-.01, R+.01), (-W/2-.02, W/2+.02), (-R-.01, R+.01)), .0045, mirror=False, tris=11000)

def seam(M, name, side, pts, r=.0032, closed=False, mat='seam', h=.006):
    """Blechfuge: duenne dunkle Linie, die auf der Karosserie liegt. pts in (x,z); side(x,z)->y der Oberflaeche."""
    P = np.array(pts, float)
    if closed: P = np.vstack([P, P[:1]])
    Q = []
    for a, b in zip(P[:-1], P[1:]):
        n = max(1, int(np.hypot(*(b-a))/.04)); Q += [a+(b-a)*k/n for k in range(n)]
    Q.append(P[-1]); Q = np.array(Q); y = side(Q[:, 0], Q[:, 1]); path = np.column_stack([Q[:, 0], y, Q[:, 1]])
    ribbon(M, name, path, r, mat)

def ribbon(M, name, path, r, mat, mirror=True, sides=6):
    """Schlauch entlang eines 3D-Pfads (direkt als Netz)."""
    path = np.asarray(path, float); T = np.gradient(path, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True)+1e-9
    ref = np.array([.31, .87, .38]); A = np.cross(T, ref); A /= np.linalg.norm(A, axis=1, keepdims=True); B = np.cross(T, A)
    th = np.arange(sides)*2*np.pi/sides; n = (A[:, None]*np.cos(th)[None, :, None]+B[:, None]*np.sin(th)[None, :, None]); v = path[:, None]+n*r
    f = []
    for i in range(len(path)-1):
        for j in range(sides):
            a, b, c, d = i*sides+j, i*sides+(j+1) % sides, (i+1)*sides+(j+1) % sides, (i+1)*sides+j; f += [[a, b, c], [a, c, d]]
    v, n, f = v.reshape(-1, 3), n.reshape(-1, 3), np.array(f)
    fn = np.cross(v[f[:, 1]]-v[f[:, 0]], v[f[:, 2]]-v[f[:, 0]])
    if (fn*n[f[:, 0]]).sum() < 0: f = f[:, ::-1]
    if mirror: m = np.array([1, -1, 1]); L = len(v); v, n, f = np.vstack([v, v*m]), np.vstack([n, n*m]), np.vstack([f, f[:, ::-1]+L])
    M.parts.append(dict(name=name, mat=mat, v=v.astype(F), n=n.astype(F), f=f.astype(np.uint32)))

def surface_y(f, y_hi=1.1, y_lo=.2):
    """Liefert side(x,z): aeusserste y-Lage der Oberflaeche von f."""
    def side(x, z):
        x, z = np.asarray(x, F), np.asarray(z, F); ys = np.arange(y_hi, y_lo, -.002, dtype=F)
        D = f(x[:, None, None], ys[None, :, None], z[:, None, None]); D = np.broadcast_to(D, (len(x), len(ys), 1))[:, :, 0]
        return ys[np.argmax(D < 0, axis=1)]
    return side

def coil(M, name, c, R, h0, h1, turns, r, mat='spring'):
    t = np.linspace(0, 1, int(turns*18)); a = t*turns*2*np.pi
    ribbon(M, name, np.column_stack([c[0]+R*np.cos(a), c[1]+R*np.sin(a), h0+(h1-h0)*t]), r, mat, sides=8)

_tab = {}
def poly2(u, v, pts, key, lo=-.7, hi=1.4, st=.004):
    """Wie poly, aber aus einer 2D-Tabelle: schnell, wenn u und v beide im Raum variieren."""
    if key not in _tab: g = np.arange(lo, hi, st, dtype=F); _tab[key] = poly(g[:, None], g[None, :], rpoly(pts))
    u, v = np.broadcast_arrays(u, v); return map_coordinates(_tab[key], [(u-lo)/st, (v-lo)/st], order=1, mode='nearest').astype(F)

def pony(u, v, h, cu=0, cv=0):
    """Galoppierendes Pferd als 2D-Abstand (Hoehe h, Kopf bei -u)."""
    P = [(-1.02, .40), (-.96, .30), (-.80, .34), (-.70, .26), (-.62, .04), (-.86, -.10), (-1.10, -.02), (-1.16, -.10), (-.92, -.22), (-.56, -.14), (-.30, -.16), (.10, -.10), (.34, -.20), (.62, -.40), (.92, -.44), (1.0, -.36), (.72, -.28), (.56, -.10), (.60, .06), (.86, -.02), (1.12, .16), (1.30, .12), (1.08, .28), (.80, .20), (.56, .26), (.10, .20), (-.26, .24), (-.48, .46), (-.70, .56), (-.78, .62), (-.82, .52)]
    k = h/1.06; return poly((u-cu).astype(F), (v-cv).astype(F), rpoly([(a*k, b*k) for a, b in P], .03*k))

def vw(u, v, R, w=.13):
    """Rundes VW-Zeichen als 2D-Abstand, Radius R."""
    def st(a, b):
        ax, ay, bx, by = a[0]*R, a[1]*R, b[0]*R, b[1]*R; dx, dy = bx-ax, by-ay; t = np.clip(((u-ax)*dx+(v-ay)*dy)/(dx*dx+dy*dy), 0, 1); return np.hypot(u-ax-t*dx, v-ay-t*dy)-w*R*.5
    r = np.hypot(u, v); q = [st((-.40, .82), (0, .10)), st((.40, .82), (0, .10)), st((-.78, .36), (-.38, -.76)), st((-.38, -.76), (0, .02)), st((0, .02), (.38, -.76)), st((.38, -.76), (.78, .36))]
    return np.minimum(np.maximum(np.minimum.reduce(q), r-R*.93), abs(r-R*.94)-w*R*.5)

def wheels(M, W, spots):
    """W um jedes (cx, tag, spur, R) kopieren; caliper bleibt stehen."""
    for cx, tag, tr, R in spots:
        for p in W.parts:
            for sgn, t in ((1, 'l'), (-1, 'r')):
                v, n, f = p['v'].copy(), p['n'].copy(), p['f']
                if sgn < 0: v[:, 1] *= -1; n[:, 1] *= -1; f = f[:, ::-1]
                pre = 'hub_' if p['name'] == 'caliper' else 'wheel_'
                M.parts.append(dict(name=f'{pre}{tag}{t}_{p["name"]}', mat=p['mat'], v=(v+np.array([cx, sgn*tr, R])).astype(F), n=n, f=f))

def bmw(M, name, uv, tiefe, bb, R, font, h=.0013):
    """Rundes BMW-Zeichen auf einer Flaeche: uv(x,y,z) -> (rechts, oben) gesehen vom Betrachter, tiefe = Abstand zur Karosserie."""
    def lage(q, a, b):
        def f(x, y, z): u, v = uv(x, y, z); return I(q(u, v, np.hypot(u, v)), slab(tiefe(x, y, z), a, b))
        return f
    M.add(name+'_ring', 'gloss', lage(lambda u, v, r: slab(r, R*.58, R), -.003, .0035), bb, h, False, tris=9000)
    M.add(name+'_rand', 'chrome', lage(lambda u, v, r: np.minimum(abs(r-R)-R*.035, abs(r-R*.60)-R*.025), -.003, .0050), bb, h, False, tris=12000)
    M.add(name+'_weiss', 'white', lage(lambda u, v, r: np.maximum(r-R*.58, -np.where(u*v > 0, 1, -1)*np.minimum(abs(u), abs(v))), -.003, .0036), bb, h, False, tris=5000)
    M.add(name+'_blau', 'blau', lage(lambda u, v, r: np.maximum(r-R*.58, np.where(u*v > 0, 1, -1)*np.minimum(abs(u), abs(v))), -.003, .0036), bb, h, False, tris=5000)
    M.add(name+'_text', 'chrome', lage(lambda u, v, r: np.minimum.reduce([text(u, v, c, R*.27, font, R*.79*np.cos(a), R*.79*np.sin(a), 1.0) for c, a in (('B', 2.45), ('M', np.pi/2), ('W', .69))]), -.001, .0052), bb, h, False, tris=9000)

ROSS = [(-.30, .98), (-.20, 1.0), (-.12, .92), (.02, .80), (.12, .62), (.20, .44), (.34, .36), (.44, .50), (.52, .70), (.66, .78), (.58, .60), (.54, .38), (.42, .24), (.34, .16), (.36, .02), (.20, -.14), (.30, -.34), (.22, -.52), (.10, -.52), (.14, -.34), (.02, -.14), (-.04, -.30), (.02, -.54), (-.12, -.54), (-.14, -.28), (-.12, -.02), (-.10, .18), (-.26, .14), (-.44, .02), (-.52, .10), (-.32, .26), (-.22, .32), (-.40, .36), (-.58, .30), (-.62, .40), (-.36, .50), (-.16, .54), (-.14, .68), (-.24, .74), (-.42, .70), (-.46, .80), (-.34, .90)]
def ross(u, v, h, cu=0, cv=0):
    """Steigendes Pferd als 2D-Abstand (Hoehe h, Kopf oben bei -u)."""
    k = h/1.54; return poly((u-cu).astype(F), (v-cv-.23*-k).astype(F), rpoly([(a*k, b*k) for a, b in ROSS], .02*k))

def glatt(pts, n=60):
    """Weiche Kurve durch die Punkte (fuer Tuerfugen mit Schwung)."""
    from scipy.interpolate import PchipInterpolator
    P = np.array(pts, float); t = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; g = np.linspace(0, t[-1], n); return np.column_stack([PchipInterpolator(t, P[:, i])(g) for i in (0, 1)]).tolist()
