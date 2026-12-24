"""Baukasten fuer Autos nach Zeichnung: aus den Linien eines Massblatts (Seite, vorn, hinten, oben) wird die Karosserie geformt.
Masse in Metern, x = 0 an der Vorderachse (nach hinten negativ), y = 0 in der Mitte, z = 0 am Boden.
  K = Karosse(name, WB=..., R=..., AR=..., Wb, Ws, T0, krone, N0, NY, H0, HY, unten, RH, Gb, tumble, ...)      Linien ablesen: zeichnung.py
  K.half / K.full = Bauteil dazu, K.base = Blechhaut unten, K.gh = Dachaufbau, K.innenleben() = Sitze, Motor, Fahrwerk aus limo.py, K.fertig()
Benutzt von eklasse.py, x5.py und x5m.py."""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import bpy
from teile import *
from scipy.ndimage import spline_filter
from scipy.interpolate import PchipInterpolator, CubicSpline
TUNE = '--tuning' in sys.argv      # Tuning-Ausfuehrung: breitere Radlaeufe, Carbon, andere Schuerzen; schreibt <name>_tuning.bin
clip = np.clip; FAST = '--schnell' in sys.argv; Q = 1.6 if FAST else 1.
mn = lambda L: U(*L)
bmp = lambda x, c, w: np.exp(-((x-c)/w)**2)
def st(x, a, b): t = clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def kurve(*p, art=PchipInterpolator): p = sorted(p); f = art([a for a, _ in p], [b for _, b in p]); lo, hi = p[0][0], p[-1][0]; return lambda x: f(clip(x, lo, hi))
def glatt(*p, n=6):
    """geschlossener weicher Umriss durch die Punkte; ein Punkt mit drittem Wert 0 bleibt eine Ecke"""
    P = [np.array(q[:2], float) for q in p]; e = [len(q) > 2 and q[2] == 0 for q in p]; N = len(P); out = []
    for i in range(N):
        a, b, c, d = P[i-1], P[i], P[(i+1) % N], P[(i+2) % N]; L = np.linalg.norm(c-b)
        def tang(q, r, s): l1, l2 = np.linalg.norm(r-q)+1e-9, np.linalg.norm(s-r)+1e-9; return ((r-q)/l1*l2+(s-r)/l2*l1)/(l1+l2)*L
        t0 = (c-b) if e[i] else tang(a, b, c); t1 = (c-b) if e[(i+1) % N] else tang(b, c, d)
        for t in np.arange(n)/n: out.append((2*t**3-3*t**2+1)*b+(t**3-2*t**2+t)*t0+(-2*t**3+3*t**2)*c+(t**3-t**2)*t1)
    return [(float(a), float(b), 0) for a, b in out]
def flaeche(fn, u, v, h=.004):      # 2D-Funktion als Tabelle mit Steigung, damit der Abstand stimmt; kubisch gelesen, sonst zittern die Lichtkanten
    U_, V_ = np.arange(*u, h), np.arange(*v, h); t = fn(U_[:, None], V_[None, :]); g = np.gradient(t, h); k = 1/np.sqrt(1+np.minimum(g[0]**2+g[1]**2, 25)); t, k = spline_filter(t).astype(F), k.astype(F)
    def at(a, b):
        a, b = np.broadcast_arrays(np.asarray(a, F), np.asarray(b, F)); c = [(a-u[0])/h, (b-v[0])/h]; return map_coordinates(t, c, order=3, mode='nearest', prefilter=False), map_coordinates(k, c, order=1, mode='nearest')
    return at
def netz(u, v, a, w):     # Abstand zum Wabennetz, a = Schluesselweite, w = halbe Stegbreite
    s3 = 1.7320508; p, q = a, a*s3; m = None
    for ou, ov in ((0, 0), (p/2, q/2)):
        x = abs((u+ou+50*p+p/2) % p-p/2); y = abs((v+ov+50*q+q/2) % q-q/2); d = np.maximum(x, x*.5+y*s3/2)-a/2; m = d if m is None else np.minimum(m, d)
    return -m-w
def P2(q): q = rpoly(q); return lambda y, z, g=0.: poly(abs(y), z, q)-g
def PX(q): q = rpoly(q); return lambda x, z, g=0.: poly(x, z, q)-g
class Karosse:
    def __init__(s, name, **k):
        s.name = name; s.M = Model(); s.__dict__.update(k); WB, AR, R = s.WB, s.AR, s.R
        arch = lambda cx: rpoly([(cx+AR*np.cos(a), R+AR*np.sin(a)) for a in np.linspace(-.62, np.pi+.62, 40)]); s.A0, s.B0 = arch(0), arch(-WB)
        xb, zt = (-s.L_h-.12, s.L_v+.12), (.05, s.H+.12)
        fl = getattr(s, 'fluss', .115); fu = .04 if fl > .12 else 0.      # fluss = wie weit die Radlaufbreite ausfliesst; groesser = weicherer Uebergang
        def seite(x, z):
            w = s.Wb(x)+s.Ws(z)+s.falten(x, z)
            for c, a in zip((0, -WB), s.radlauf): r = np.hypot(x-c, z-R); w = w+a*np.exp(-(np.maximum(r-AR, 0)/fl)**2)*st(z, R-.17-fu, R+.03-fu)*(1-st(z, R+AR+.09-fu, R+AR+.24+fu))
            return w
        s.fW, s.fT = flaeche(seite, xb, zt), flaeche(s.oben, xb, (-.1, 1.15))
        nz, hz = getattr(s, 'bugz', None) or (lambda y, z: 0.), getattr(s, 'heckz', None) or (lambda y, z: 0.)      # Kanten, die nur in einem Teil der Breite laufen
        s.fN = flaeche(lambda y, z: s.N0(z)-s.NY(abs(y))*s.nk(z)+nz(abs(y), z), (-.1, 1.15), zt); s.fH = flaeche(lambda y, z: s.H0(z)-s.HY(abs(y))+hz(abs(y), z), (-.1, 1.15), zt)
        s.fR = flaeche(s.dach, xb, (-.1, 1.1)); s.fG = flaeche(lambda x, z: s.Gb(x)-s.tumble(z), xb, (.8, s.H+.15))
        s.GP = [(s.kab[0], 0, 0)]+[(float(a), float(s.Gb(a)), 0) for a in np.linspace(s.kab[0]-.04, s.kab[1]+.05, 34)]+[(s.kab[1], 0, 0), (s.kab[1], -.5, 0), (s.kab[0], -.5, 0)]
        s.PLAN = [(s.L_v-.05, 0, 0), (s.L_v-.09, .40, 0)]+[(float(a), float(s.Wb(a))-.02, 0) for a in np.linspace(s.L_v-.24, -s.L_h+.28, 40)]+[(-s.L_h+.12, .5, 0), (-s.L_h+.05, 0, 0), (-s.L_h+.05, -.6, 0), (s.L_v-.05, -.6, 0)]
    def half(s, name, mat, f, bb, h=.006, tris=None, nfun=None, skin=None): s.M.add(name, mat, f, bb, h*Q, 'half', tris=tris and int(tris/Q**2), nfun=nfun, skin=skin)
    def full(s, name, mat, f, bb, h=.006, tris=None): s.M.add(name, mat, f, bb, h*Q, False, tris=tris and int(tris/Q**2))
    def wells(s, x, z): return np.minimum(poly(x, z, s.A0), poly(x, z, s.B0))
    def base(s, x, y, z):
        y = abs(y); w, kw = s.fW(x, z); t, kt = s.fT(x, y); n, kn = s.fN(y, z); h, kh = s.fH(y, z)
        d = I((y-w)*kw, (z-t)*kt, r=s.rund[0]); d = I(d, (x-n)*kn, r=s.rund[1]); d = I(d, (-x-h)*kh, r=s.rund[2]); return I(d, s.unten(x)-z, r=.02).astype(F)
    def gh(s, x, y, z):
        y = abs(y); t, kt = s.fR(x, y); w, kw = s.fG(x, z); return I(I((z-t)*kt, (y-w)*kw, r=s.rund[3]), slab(x, *s.gx)).astype(F)
    def S_b(s, x, z):      # Flankenlage, zwischen den Stuetzstellen interpoliert, sonst zittern die Fugen
        out = []; g = np.arange(1.1, .5, -.004, dtype=F)
        for a, c in zip(np.atleast_1d(x), np.atleast_1d(z)): d = s.base(np.full(len(g), a, F), g, np.full(len(g), c, F)); i = max(1, int(np.argmax(d < 0))); out.append(g[i-1]-.004*d[i-1]/(d[i-1]-d[i]))
        return np.array(out)
    def xs(s, y, z, hi=None, lo=-.1):
        g = np.arange(hi or s.L_v+.05, lo, -.001, dtype=F)
        return float(g[np.argmax(s.base(g, np.full(len(g), y, F), np.full(len(g), z, F)) < 0)])
    def topz(s, x, y, f=None):
        g = np.arange(s.H+.05, .6, -.004, dtype=F); d = (f or s.base)(np.full(len(g), x, F), np.full(len(g), y, F), g); i = max(1, int(np.argmax(d < 0))); return float(g[i-1]-.004*d[i-1]/(d[i-1]-d[i]))
    def dachz(s, x, y): return s.topz(x, y, s.gh)
    def fuge(s, name, pts, r=.0030): seam(s.M, name, s.S_b, pts, r)
    def linie(s, name, xy, r=.0028, mat='seam', dz=.0008, f=None): ribbon(s.M, name, [(x, y, s.topz(x, y, f)+dz) for x, y in xy], r, mat)
    def dlo(s, x, z, g=0.): return U(*[poly(x, z, q) for q in s.scheiben])-g
    def wins(s, x, y, z, g=0.):
        a, b = s.front, s.heck; f = lambda q: rect(y, z, 0, (q[0]+q[1])/2, q[2]+(q[3]-q[2])*clip((z-q[0])/(q[1]-q[0]), 0, 1)+g, (q[1]-q[0])/2+g, q[4])
        return U(I(s.dlo(x, z, g), .45-y), I(f(a), slab(x, *a[5])), I(f(b), slab(x, *b[5])))
    def rohbau(s, tris=460000):
        """Karosserie, Haube, Radhaeuser, Dach mit Scheiben"""
        WB, R, AR, base, gh, wells, half = s.WB, s.R, s.AR, s.base, s.gh, s.wells, s.half; g1, g0 = s.kab; zg = s.gurt; e = s.L_v
        def body(x, y, z):
            fb = base(x, y, z); d = S(fb, I(wells(x, z), s.TR-.29-y))
            for f, t, r in s.mulden: d = S(d, I(f(x, y, z), -(fb+t)), r=r)
            d = S(d, I(poly(x, abs(y), s.GP)+.07, abs(y)-.76, slab(z, s.boden, 1.9), slab(x, g0+.21, g1-.22))); d = S(d, I(slab(x, -.42, .50), y-.58, slab(z, .10, s.topz(.2, 0)+.2)))
            return S(d, I(slab(x, *s.koffer), abs(y)-.52, slab(z, s.boden+.08, zg-.03)))
        w = float(max(s.Wb(np.linspace(-s.L_h, e, 50))))+.06
        half('body', 'paint', body, ((-s.L_h-.03, e+.02), (0, w), (.14, zg+.16)), .0040, tris, skin=base)
        nah = s.lampe; zh = s.topz(.60, 0)-.10
        # die Haube liegt 1 mm ueber dem Ausschnittrand der Karosserie und laeuft aussen auf null aus, sonst flimmert der Rand durch
        half('hood', 'paint', lambda x, y, z: I(base(x, y, z)-.0010*(1-st(y, .59, .635))*(1-st(x, .52, .59)), -(base(x, y, z)+.020), slab(x, -.60, .60), abs(y)-.64, zh-z, -(nah(x, y, z)-.006)), ((-.62, .62), (0, .66), (zh, zg+.12)), .0046, 40000, skin=base)
        i, a = s.TR-.31, 1.08      # dunkle Radhausschale bis kurz vor die Blechkante, sonst sieht man dort Wagenfarbe
        half('wells', 'dark', lambda x, y, z: np.minimum(I(np.minimum(abs(poly(x, z, s.A0)+.002)-.0065, abs(poly(x, z, s.B0)+.002)-.0065), y-1.1, i-y, base(x, y, z)+.016, getattr(s, 'schalez', .19)-z), I(wells(x, z), slab(y, i, i+.025), getattr(s, 'schalez', .19)-.02-z)), ((-WB-AR-.08, AR+.08), (i-.02, a+.02), (.17, R+AR+.04)), .008)
        wins, GP = s.wins, s.GP; CB = ((s.gx[0]-.02, s.gx[1]+.02), (0, .92), (zg-.08, s.H+.03))
        def heckab(y, z): h, kh = s.fH(y, z); return lambda x: (-x-h)*kh+.006      # der Dachaufbau darf hinten nicht aus der Klappe ragen
        lampe_h = getattr(s, 'ruecklicht', None) or (lambda x, y, z: 1.)      # auch das Blech des Dachaufbaus muss aus der Rueckleuchte heraus, sonst steht dort eine graue Flaeche
        def cabin(x, y, z): d = np.maximum(gh(x, y, z), heckab(abs(y), z)(x)); d = S(np.maximum(S(np.maximum(d, -(d+.04)), wins(x, y, z)), zg-.075-z), I(poly(x, abs(y), GP)+.050, z-zg-.015, slab(x, g0+.45, g1-.10))); return S(d, np.maximum(lampe_h(x, y, z)-.001, x+2.9))
        half('cabin', 'paint', cabin, CB, .0050, 130000, skin=gh)
        half('headliner', 'liner', lambda x, y, z: I(slab(gh(x, y, z), -.052, -.041), -wins(x, y, z, .012), zg+.05-z), (CB[0], CB[1], (zg+.02, s.H)), .009, 30000)
        half('gasket', 'gloss', lambda x, y, z: np.maximum(np.maximum(abs(gh(x, y, z)-.0005)-.0045, abs(wins(x, y, z)-.005)-.0085), np.maximum(zg-.03-z, heckab(abs(y), z)(x))), CB, .0040, 90000, nfun=gh)
        half('glass', 'glass', lambda x, y, z: np.maximum(np.maximum(gh(x, y, z)+.006, -(gh(x, y, z)+.020)), wins(x, y, z)-.004), CB, .005, 30000, nfun=gh)
    def lampen(s, f, bb, module, led, tief=.080, blink=None):
        """Scheinwerfer: Wanne, Lamellen, Linsenmodule, Tagfahrlicht, Klarglas. f(x,y,z) = Umriss, module = [(y, z, r)]"""
        base, half = s.base, s.half; vb = -bb[0][0]
        half('lampbox', 'black', lambda x, y, z: (lambda q, b: I(U(I(q-.002, slab(b, -tief-.004, -tief+.008)), I(abs(q)-.0035, slab(b, -tief, -.003)))))(f(x, y, z), base(x, y, z)), bb, .0036, 44000)
        half('lampfins', 'gun', lambda x, y, z: I(f(x, y, z)+.004, slab(base(x, y, z), -tief+.006, -.046), abs((z-.20*(abs(y)-.4)+5) % .013-.0065)-.0016), bb, .0026, 56000)
        MOD = [(c, zc, s.xs(c, zc)-.036, r) for c, zc, r in module]; MB = ((min(m[2] for m in MOD)-.05, max(m[2] for m in MOD)+.012), (min(m[0]-m[3] for m in MOD)-.01, max(m[0]+m[3] for m in MOD)+.01), (min(m[1]-m[3] for m in MOD)-.01, max(m[1]+m[3] for m in MOD)+.01))
        half('lampbowl', 'chrome', lambda x, y, z: I(U(*[I(slab(np.hypot(y-c, z-zc), r-.0035-.12*clip(xc-x, 0, .04), r+.0015), slab(x, xc-.040, xc)) for c, zc, xc, r in MOD]), f(x, y, z)+.002), MB, .0020, 44000)
        half('lamplens', 'lens', lambda x, y, z: I(U(*[I(np.sqrt((x-xc+.026)**2+(y-c)**2+(z-zc)**2)-r*.96, xc-.022-x) for c, zc, xc, r in MOD]), f(x, y, z)+.003), MB, .0022, 32000)
        half('led', 'led', lambda x, y, z: I(led(x, y, z), f(x, y, z)+.0050, slab(base(x, y, z), -.026, -.009)), bb, .0020, 100000)
        if blink: half('blinker', 'amber', lambda x, y, z: I(blink(x, y, z), f(x, y, z)+.006, slab(base(x, y, z), -.038, -.024)), bb, .0027, 12000)
        half('lamprim', 'gloss', lambda x, y, z: I(abs(f(x, y, z))-.0045, slab(base(x, y, z), -.012, .0014), r=.0015), bb, .0024, 44000, nfun=base)
        half('lampglass', 'lampglass', lambda x, y, z: I(f(x, y, z)+.0015, slab(base(x, y, z), -.0095, -.0005)), bb, .0035, 24000, nfun=base)
    def rueckleuchten(s, f, bb, licht, lamellen, tief=.050):
        base, half = s.base, s.half
        half('tlbox', 'black', lambda x, y, z: (lambda q, b: I(U(I(q-.002, slab(b, -tief-.002, -tief+.007)), I(abs(q)-.0035, slab(b, -tief-.002, -.003)))))(f(x, y, z), base(x, y, z)), bb, .0038, 40000)
        half('tl', 'red', lambda x, y, z: I(licht(x, y, z), f(x, y, z)+.004, slab(base(x, y, z), -.028, -.008)), bb, .0024, 60000)
        half('tlfins', 'tailglow', lambda x, y, z: I(lamellen(x, y, z), f(x, y, z)+.010, slab(base(x, y, z), -.042, -.024)), bb, .0025, 60000)
        half('tlglass', 'tailglass', lambda x, y, z: I(f(x, y, z)+.0015, slab(base(x, y, z), -.0095, -.0005)), bb, .0035, 24000, nfun=base)
        half('tlrim', 'gloss', lambda x, y, z: I(slab(f(x, y, z), -.0045, .0055), slab(base(x, y, z), -.012, .0016), r=.0015), bb, .0024, 44000, nfun=base)
    def griffe(s, lage, mat='chrome', L=.104):
        for k, (cx, cz, n) in enumerate(lage):
            q = lambda x, z: z-n*(x-cx)
            s.half(f'handle{k}', mat, lambda x, y, z: U(I(rect(x, q(x, z), cx, cz, L, .0140-.004*clip((x-cx)/L, -1, 1), .010), slab(s.base(x, y, z), .018, .033), .7-y, r=.006), *[I(rect(x, q(x, z), cx+p, cz, .016, .010, .008), slab(s.base(x, y, z), -.010, .026), .7-y) for p in (-L+.02, L-.02)]), ((cx-L-.02, cx+L+.02), (.75, 1.06), (cz-.06, cz+.06)), .0028, 10000)
            s.half(f'handlecup{k}', 'black', lambda x, y, z: I(rect(x, q(x, z), cx, cz-.003, .064, .023, .022), slab(s.base(x, y, z), -.002, .0010), .7-y), ((cx-.07, cx+.07), (.75, 1.02), (cz-.04, cz+.04)), .0030, 4000)
    def spiegel(s, um, y0, y1, fuss, glasx, streifen):
        """um(x,z,g) = Umriss von der Seite, y0..y1 = innen/aussen, glasx = Lage des Glases, streifen(x,y,z) = Blinkerband"""
        yc = (y0+y1)/2; hw = (y1-y0)/2
        def sp(x, y, z, g=0.): return I(um(x-.35*(np.maximum(y-yc, 0))**2/hw, z-.12*(y-yc), g), abs(y-yc)-hw-g, glasx-x, r=.050)
        X, Y, Z = s.sbox; bb = (X, Y, Z); zm = um.zm
        s.half('mirror', getattr(s, 'spiegelmat', 'paint'), lambda x, y, z: I(sp(x, y, z), zm-z+.10*(y-yc)), bb, .0036, 26000)
        s.half('mirrorfoot', 'gloss', lambda x, y, z: U(I(sp(x, y, z, -.0015), z-zm-.10*(y-yc)), tube(x, y, z, fuss, .019)), (X, (Y[0]-.08, Y[1]), (Z[0]-.04, Z[1])), .0034, 18000)
        s.half('mirrorglass', 'mirror', lambda x, y, z: I(sp(glasx+.02, y, z, -.012), slab(x, glasx-.004, glasx+.003)), ((glasx-.02, glasx+.02), Y, Z), .0030, 5000)
        s.half('mirrorled', 'amber', lambda x, y, z: I(streifen(x, y, z), slab(sp(x, y, z), -.004, .0020), y0+.06-y, glasx+.015-x), bb, .0024, 5000)
    def innenleben(s, dx, dz, motor=0.):
        """Sitze, Lenkrad, Fahrwerk, Motor aus limo.py, verschoben um dx/dz; nichts darf durch Blech oder Scheibe ragen"""
        q = open(os.path.join(HERE, 'limo.py'), encoding='utf-8').read(); a, b, c, e = q.index('# ---------- Innenraum'), q.index('# ---------- Fahrwerk (Masse'), q.index('# 2,0-l-Vierzylinder'), q.index("if '--noao'"); dr = s.R-.328; ky = s.TR/.800
        def lauf(code, dx, dz, ky=1., R=s.R):
            haut = lambda x, y, z: np.minimum(s.gh(x, y, z), s.base(x, y, z))+.030
            def wrap(mk):
                def add(name, mat, f, bb, h=.006, tris=None, **k):
                    if '_rad' in name: h = max(h, .004)
                    if name == 'exh': mat = getattr(s, 'topf', mat)
                    in_ = name in ('dash', 'dashtrim', 'tuer', 'floor', 'backwall', 'exh', 'vents')
                    def g(x, y, z): d = f(x-dx, y/ky, z-dz); d = np.maximum(d, -3.40-x) if name == 'exh' else np.maximum(d, x-.56) if name == 'belly' else d; return np.maximum(d, haut(x, y, z)) if in_ else d
                    if name in ('plate', 'rearplate'): g = f
                    mk(name, mat, g, bb if name in ('plate', 'rearplate') else ((bb[0][0]+dx, bb[0][1]+dx), (bb[1][0]*ky-.002, bb[1][1]*ky+.002), (bb[2][0]+dz, bb[2][1]+dz)), h, tris)
                return add
            class MM:      # Stabilisator und Federn gehen direkt ins Modell
                parts = s.M.parts
                @staticmethod
                def add(name, mat, f, bb, h, *_): s.full(name, mat, lambda x, y, z: f(x-dx, y/ky, z-dz), ((bb[0][0]+dx, bb[0][1]+dx), (bb[1][0]*ky, bb[1][1]*ky), (bb[2][0]+dz, bb[2][1]+dz)), h)
            def coil_(M, name, c, r, h0, h1, *k): coil(s.M, name, (c[0]+dx, c[1]*ky, 0), r, h0+dz, h1+dz, *k)
            ns = dict(globals()); ns.update(half=wrap(s.half), full=wrap(s.full), M=MM, coil=coil_, WB=s.WB, R=R, base=s.base, gh=s.gh, wells=s.wells, PLAN=s.PLAN, GP=[(x-dx, y/ky, r) for x, y, r in s.GP]); exec(compile(code, 'limo.py', 'exec'), ns)
        lauf(q[a:b], dx, dz); lauf(q[b:c], 0, dr, ky, .328); lauf(q[c:e], 0, motor)
    def lippe(s, name, x0, x1, vor, zo=lambda x, y: 0., dick=.020, bb=None):
        """Carbonkante unter Front oder Schweller: folgt dem Umriss, steht vor(x, y) Meter vor"""
        def f(x, y, z): u = s.unten(x)+zo(x, y); return I(slab(z-u, -dick+.006, .006), slab(s.base(x, y, np.maximum(z, s.unten(x)+.045)), -.070, vor(x, y)), slab(x, x0, x1), r=.004)
        s.half(name, 'carbon', f, bb, .0036, 40000)
    def fertig(s):
        if '--noao' not in sys.argv: s.M.ao()
        s.M.ground = None; s.M.save(os.path.join(HERE, s.name))
