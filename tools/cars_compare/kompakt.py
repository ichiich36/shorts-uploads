"""Bausatz fuer moderne Kompaktwagen (Fuenftuerer): Rohkarosserie, Hauben, Fenster, Fugen, Spiegel, Innenraum, Fahrwerk und Felgen aus Profilen.
Gesicht und Heck baut jede Datei selbst dazu. Muster: a35.py, golf_r.py. Vorlagen nur zum Messen (Massblatt, Fotos)."""
import sys, bpy
from teile import *
FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
clip, ay = np.clip, abs
bmp = lambda x, c, w: np.exp(-((x-c)/w)**2)
def sm(t): t = clip(t, 0, 1); return t*t*(3-2*t)
def raute(y, z, bx=.092, bz=.058, w=.0050): a, b = y/bx+z/bz+20.5, y/bx-z/bz+20.5; n = 1/np.hypot(1/bx, 1/bz); return np.minimum(abs((a % 1)-.5), abs((b % 1)-.5))*n-w
def waben(y, z, s=.030, w=.0030):
    """Sechseckgitter als Abstand zu den Stegen, Schluesselweite s"""
    a = s; b = s*3**.5; d = np.full(np.broadcast(y, z).shape, 9., F)
    for oy, oz in ((0, 0), (a/2, b/2)):
        u = (y+oy+9.) % a-a/2; v = (z+oz+9.) % b-b/2; h = np.maximum(ay(u), ay(u)*.5+ay(v)*.866); d = np.minimum(d, h)
    return s/2-w-d
def stern(u, v, R):
    """Dreizackstern im Ring"""
    r = np.hypot(u, v); a = np.arctan2(u, v); k = (a+np.pi/3) % (2*np.pi/3)-np.pi/3; p, q = r*np.cos(k), ay(r*np.sin(k))
    return np.minimum(np.maximum(q-.17*R*clip(1-p/(R*.97), 0, 1)-.0006, r-R*.96), ay(r-R*.95)-R*.055)
def reifen(M, R, W, rim, blocks=64):
    """Strassen-/Winterreifen: glatte Flanke, vier Laengsrillen, feine Querrillen nur in der Laufflaeche (tyre aus teile.py wirkt in der Naehe wie ein Gelaendereifen)"""
    def f(x, y, z):
        r = np.hypot(x, z); a = np.arctan2(z, x); d = I(slab(r, rim, R), abs(y)-W/2, r=.030); d = U(d, I(abs(r-(rim+(R-rim)*.50))-.010, abs(y)-W/2-.002), r=.008); p = 2*np.pi/blocks; ya = abs(y)
        quer = np.maximum(abs((a+.5*(ya/W)) % p-p/2)*R-.0030, ya-W*.445); rillen = np.minimum(abs(ya-W*.29), abs(ya-W*.10))-.0045
        return np.maximum(d, -np.maximum(np.minimum(quer, rillen), R-.0085-r))
    M.add('tyre', 'rubber', f, ((-R-.01, R+.01), (-W/2-.02, W/2+.02), (-R-.01, R+.01)), .0034, mirror=False, tris=36000)
class Wagen:
    def __init__(s, C):
        s.C = C; s.M = Model(); s.WB, s.R, s.AR = C['WB'], C['R'], C['AR']; s.taschen = []; W = s
        s.A0, s.B0 = [rpoly([(cx+s.AR*np.cos(a), s.R+.008+s.AR*np.sin(a)) for a in np.linspace(-.62, np.pi+.62, 30)]) for cx in (0, -s.WB)]
        s.LOW, s.PLAN, s.FRT, s.GP, s.GH = (C[k] for k in ('LOW', 'PLAN', 'FRT', 'GP', 'GH')); s.x0, s.x1 = min(p[0] for p in s.LOW), max(p[0] for p in s.LOW)
        s.fall = np.interp if 0 else (lambda z: C['tumble'][0]*clip((z-C['tumble'][1])/C['tumble'][2], 0, 1.2)**C['tumble'][3])
        s.S_b = surface_y(s.base)
    def half(s, name, mat, f, bb, h=.006, tris=None, nfun=None): s.M.add(name, mat, f, bb, h, 'half', tris=tris, nfun=nfun)
    def wells(s, x, z): return np.minimum(poly(x, z, s.A0), poly(x, z, s.B0))
    def base(s, x, y, z):
        C = s.C; a = ay(y); lift = .022*bmp(x, .02, .40)+.024*bmp(x, -s.WB, .44); kr = C.get('krone', .055)*clip(a/.8, 0, 1.2)**2.6*sm((x+.42)/.25)
        zl = (z+kr+C['haube'](x, a)*sm((x+.40)/.2)).astype(F) if 'haube' in C else (z+kr).astype(F)
        d = I(poly(x, zl, s.LOW, .02), poly(x, a, s.PLAN), poly2(a, z-lift*clip((a-.45)/.3, 0, 1)*clip((z-.6)/.3, 0, 1), s.FRT, 'frt'), r=C.get('kante', .036))
        return C['tuer'](d, x, a, z)
    def body(s, x, y, z):
        fb = s.base(x, y, z)+.0015; a = ay(y); d = S(fb, I(s.wells(x, z), .50-y))
        for P, gr, tief, vorn, r in s.taschen: d = S(d, I(poly(a, z, P)-gr, (s.C['xv']-x) if vorn else (x-s.C['xh']), -(fb+tief)), r=r)
        return S(d, I(poly(x, a, s.GP)+.07, a-.73, slab(z, .34, 1.6)))
    def tasche(s, P, gr=0., tief=.03, vorn=True, r=.004): s.taschen.append((P, gr, tief, vorn, r))
    def inner(s, P, a, b, g=.003, vorn=True, r=0.): return lambda x, y, z: I(poly(ay(y), z, P)-g, slab(s.base(x, y, z), a, b), (s.C['xv']-.02-x) if vorn else (x-s.C['xh']-.02), r=r)
    def schale(s):
        C, base, half, WB, R, x0, x1 = s.C, s.base, s.half, s.WB, s.R, s.x0, s.x1
        half('body', 'paint', s.body, ((x0-.03, x1+.03), (0, .94), (.13, 1.10)), .0038, 320000)
        wy = C.get('spurweite', .885)
        half('wells', 'dark', lambda x, y, z: np.minimum(I(abs(poly(x, z, s.A0)-.007)-.010, slab(y, .48, wy-.005), .19-z), np.minimum(I(abs(poly(x, z, s.B0)-.007)-.010, slab(y, .48, wy-.01), .19-z), I(s.wells(x, z), slab(y, .48, .505), .17-z))), ((-WB-.44, .44), (.46, .90), (.17, .74)), .008)
        sy = C.get('schweller', .895); half('sill', 'paint', lambda x, y, z: I(poly(y, z, [(.60, .19), (sy-.015, .19, .01), (sy, .235, .012), (sy-.05, .29, .02), (.60, .30)]), slab(x, -WB+.37, -.375), r=.012), ((-WB+.35, -.36), (.58, .94), (.18, .32)), .005, 14000)
        half('skirt', 'gloss', lambda x, y, z: I(poly(y, z, [(.60, .150), (sy-.004, .150, .006), (sy+.012, .205, .006), (.60, .205)]), slab(x, -WB+.40, -.42), r=.004), ((-WB+.38, -.40), (.58, .95), (.14, .215)), .005, 9000)
        gh = s.gh; g0, g1 = min(p[0] for p in s.GH), max(p[0] for p in s.GH); top = max(p[1] for p in s.GH)+.02
        half('cabin', 'paint', s.cabin, ((g0-.03, g1+.03), (0, .86), (.92, top)), .0042, 130000)
        wins, zg = s.wins, C['gurt']; half('gasket', 'gloss', lambda x, y, z: I(I(abs(gh(x, y, z)-.0005)-.0055, abs(wins(x, y, z)-.006)-.010, r=.005), zg-z), ((g0-.02, g1+.02), (0, .86), (zg-.01, top)), .0028, 150000, nfun=gh)
        if C.get('chrom'): half('leiste', C['chrom'], lambda x, y, z: I(abs(s.dlo(x, z)-.017)-.0035, abs(gh(x, y, z)-.003)-.005, .4-y, C['chromz'](x)-z), ((g0-.02, g1+.02), (.4, .86), (.9, top)), .0036, 16000)
        half('pillar', 'gloss', lambda x, y, z: I(np.minimum.reduce([poly(x, z, p) for p in C['saeulen']]), abs(gh(x, y, z)-.001)-.004, .4-y), ((-2.55, -1.45), (.4, .86), (.90, top)), .0035, 16000, nfun=gh)
        half('glass', 'glass', lambda x, y, z: np.maximum(np.maximum(gh(x, y, z)+.008, -(gh(x, y, z)+.030)), wins(x, y, z)-.004), ((g0-.02, g1+.02), (0, .86), (zg-.01, top)), .006, 28000, nfun=gh)
        cx, cz = C['cowl']; half('cowl', 'black', lambda x, y, z: I(slab(x+.10*(y/.7)**2, cx-.13, cx), y-.70, slab(z+.035*(y/.7)**2-.35*(cx-x)*0, cz-.045, cz+.004), -(gh(x, y, z)-.0)), ((cx-.26, cx+.02), (0, .72), (cz-.09, cz+.02)), .005, 5000)
        for sg, nm in ((1, 'wischer1'), (-1, 'wischer2')):    # Scheibenwischer auf der Scheibe
            q = []; zz = np.arange(1.20, cz-.06, -.001, dtype=F)
            for t in np.linspace(0, 1, 16):
                yy = sg*(.04+.56*t)-.03; xx = cx-.155-.045*t-.10*(yy/.7)**2; g = gh(np.full((1, 1, 1), xx, F), np.full((1, 1, 1), yy, F), zz[None, None]).ravel(); k = int(np.argmax(g < 0))
                if k > 0: q.append((xx, yy, float(zz[k])+.010))
            ribbon(s.M, nm, q, .0065, 'black', mirror=False)
        W_ = .0030
        for n, (pts, sc) in enumerate(C['fugen']): seam(s.M, f'fuge{n}', s.S_b, pts, W_)
        zz = np.arange(1.16, .6, -.001, dtype=F); topz = lambda x, y: float(zz[np.argmax(base(np.full((1, 1, 1), x, F), np.full((1, 1, 1), y, F), zz[None, None])[0, 0] < 0)])
        s.topz = topz; ribbon(s.M, 'hs1', [(x, y, topz(x, y)+.001) for x, y in C['haube_seite']], W_, 'seam'); ribbon(s.M, 'hs2', [(x, y, topz(x, y)+.001) for x, y in C['haube_vorn']], W_, 'seam')
        for k, (hx_, hz_) in enumerate(C['griffe']):
            half(f'griffmulde{k}', 'dark', lambda x, y, z: I(np.hypot((x-hx_)/.100, (z-hz_)/.036)-1, abs(base(x, y, z)-.0002)-.0018, .7-y), ((hx_-.115, hx_+.115), (.76, .95), (hz_-.05, hz_+.05)), .0026, 5000, nfun=base)
            half(f'handle{k}', 'paint', lambda x, y, z: I(rect(x, z+.01*((x-hx_)/.1)**2, hx_, hz_+.004, .108, .0135, .012), abs(base(x, y, z)-.017)-.009, .7-y, r=.005), ((hx_-.12, hx_+.12), (.76, .96), (hz_-.03, hz_+.03)), .0033)
        mx, my, mz = C['spiegel']; mm = C.get('spiegelfarbe', 'gloss')
        half('mirror', mm, lambda x, y, z: I(rect(y, z-.06*(y-my), my, mz, .102, .062, .050), poly(x, y, [(mx+.09, my-.11, .04), (mx+.045, my+.10, .05), (mx-.075, my+.105, .02), (mx-.075, my-.11, .02)]), r=.040), ((mx-.10, mx+.11), (my-.13, my+.13), (mz-.09, mz+.10)), .0045)
        half('spiegelfuss', 'black', lambda x, y, z: capsule(x, y, z, (mx+.01, my-.16, mz-.075), (mx, my-.04, mz-.045), .020), ((mx-.05, mx+.06), (my-.2, my), (mz-.12, mz)), .005, 2500)
        half('spiegelblink', 'amber', lambda x, y, z: I(slab(z-.06*(y-my), mz-.012, mz-.004), poly(x, y, [(mx+.092, my-.09, .03), (mx+.049, my+.102, .05), (mx-.03, my+.107, .02), (mx-.03, my-.09)]), y-my-.12, my+.0-y), ((mx-.05, mx+.10), (my-.02, my+.12), (mz-.03, mz+.02)), .003, 2500)
        half('mirrorglass', 'steel', lambda x, y, z: I(rect(y, z-.06*(y-my), my, mz, .084, .046, .03), slab(x, mx-.082, mx-.073)), ((mx-.09, mx-.065), (my-.10, my+.10), (mz-.07, mz+.07)), .0035)
        # Innenraum
        def seat(cx, w, cy, h): return lambda x, y, z: U(box(x, y, z, (cx, cy, .50), (.25, w, .09), .06), box(x, y, z, (cx-.29-.30*(z-.75), cy, .83), (.065, w-.01, h), .06), box(x, y, z, (cx-.44, cy, 1.15), (.045, .12, .08), .05))
        half('seat1', 'interior', seat(-1.36, .245, .37, .30), ((-1.96, -1.06), (.1, .65), (.39, 1.26)), .008); half('seat2', 'interior', seat(-2.18, .27, .32, .26), ((-2.76, -1.9), (.02, .62), (.39, 1.26)), .009)
        half('dash', 'black', lambda x, y, z: U(box(x, y, z, (-.74, 0, .90), (.24, .66, .08), .05), I(rect(y, z, .16, 1.00, .42, .048, .01), slab(x, -.965, -.950))), ((-1.03, -.46), (0, .70), (.80, 1.07)), .008)
        half('floor', 'dark', lambda x, y, z: U(box(x, y, z, (-1.8, 0, .28), (1.35, .72, .03)), box(x, y, z, (-1.50, 0, .41), (.85, .12, .14), .06)), ((-3.2, -.4), (0, .76), (.23, .57)), .014)
        half('backwall', 'interior', lambda x, y, z: I(slab(x, -3.10, -2.62), y-.58, slab(z, .93, .98)), ((-3.12, -2.6), (0, .60), (.92, .99)), .012)
        s.M.add('steer', 'black', lambda x, y, z: U(np.hypot(np.sqrt(((x+1.12)*.40+(z-.97)*.917)**2+(y-.37)**2)-.175, (x+1.12)*.917-(z-.97)*.40)-.015, capsule(x, y, z, (-1.12, .37, .97), (-.86, .37, .87), .045)), ((-1.24, -.82), (.17, .57), (.77, 1.17)), .006, False)
        # Unterseite
        half('frame', 'dark', lambda x, y, z: U(I(slab(x, -3.2, .62), rect(y, z, .48, .24, .06, .05, .01)), I(slab(x, .48, .64), slab(z, .19, .29), y-.58)), ((-3.22, .66), (0, .60), (.17, .31)), .009)
        half('axle_r', 'cast', lambda x, y, z: U(I(np.hypot(x+WB, z-R)-.030, y-.68), box(x, y, z, (-WB, 0, R), (.13, .12, .10), .05), capsule(x, y, z, (-WB+.42, .54, .30), (-WB, .68, R), .030)), ((-WB-.15, -WB+.47), (0, .72), (.21, .44)), .008)
        half('axle_f', 'cast', lambda x, y, z: U(capsule(x, y, z, (0, .32, .22), (0, .69, .22), .026), capsule(x, y, z, (0, .14, R), (0, .70, R), .018)), ((-.05, .05), (.10, .74), (.18, .36)), .007)
    def gh(s, x, y, z): return I(poly(x, z, s.GH, .02), poly(x, (ay(y)+s.fall(z)).astype(F), s.GP), r=.055)
    def dlo(s, x, z, g=0.): return np.minimum.reduce([poly(x, z, p) for p in s.C['fenster']])-g
    def wins(s, x, y, z, g=0.):
        (a, b, c, d, e), (a2, b2, c2, d2, e2) = s.C['frontscheibe'], s.C['heckscheibe']; side = I(s.dlo(x, z, g), .45-y)
        return U(side, I(rect(y, z, 0, a, b-c*clip((z-a+d)/(2*d), 0, 1)+g, d+g, .05), slab(x, *e)), I(rect(y, z, 0, a2, b2-c2*clip((z-a2+d2)/(2*d2), 0, 1)+g, d2+g, .05), x-e2))
    def cabin(s, x, y, z): d = s.gh(x, y, z); return np.maximum(S(np.maximum(d, -(d+.04)), s.wins(x, y, z)), .930-z)
    def heckfuge(s, name, Q, xa=-3.6, xe=-2.8, r=.0030):
        Q = np.array(Q); L = np.r_[0, np.cumsum(np.hypot(*np.diff(Q, axis=0).T))]; t = np.linspace(0, L[-1], 90); xs = np.arange(xa, xe, .001, dtype=F); p = []
        for y, z in zip(np.interp(t, L, Q[:, 0]), np.interp(t, L, Q[:, 1])): p.append((float(xs[np.argmax(s.base(xs[:, None, None], np.full((1, 1, 1), y, F), np.full((1, 1, 1), z, F))[:, 0, 0] < 0)])-.001, y, z))
        ribbon(s.M, name, p, r, 'seam')
    def raeder(s, W_f, W_r, speichen, farbe, sattel, TF, TB, innen=.247):
        ri = innen
        def rad(W_):
            W = Model(); reifen(W, s.R, W_, ri)
            def rim(x, y, z):
                r = np.hypot(x, z); a = np.arctan2(z, x); f = W_/2-.018-.030*clip((ri-.013-r)/.18, 0, 1)
                return U(I(speichen(r, a), abs(y-f+.014)-.016, r-ri+.007, r=.004), I(r-.062, abs(y-f+.016)-.020, r=.008), I(abs(r-ri+.006)-.008, abs(y)-W_/2+.010), np.hypot(r-ri-.001, abs(y)-W_/2+.012)-.008, r=.006)
            W.add('rim', farbe, rim, ((-.266, .266), (-W_/2-.01, W_/2+.01), (-.266, .266)), .0034, False, tris=36000)
            W.add('cap', 'black', lambda x, y, z: I(np.hypot(x, z)-.031, slab(y, W_/2-.075, W_/2-.030), r=.004), ((-.04, .04), (W_/2-.085, W_/2-.02), (-.04, .04)), .003, False)
            W.add('nuts', 'steel', lambda x, y, z: I(np.hypot(((np.arctan2(z, x)) % (2*np.pi/5)-np.pi/5)*.048, np.hypot(x, z)-.048)-.007, slab(y, W_/2-.075, W_/2-.033)), ((-.07, .07), (W_/2-.085, W_/2-.025), (-.07, .07)), .003, False)
            W.add('disc', 'steel', lambda x, y, z: S(I(slab(np.hypot(x, z), .08, .185), slab(y, .0, .028)), np.hypot(((np.arctan2(z, x)+3*np.hypot(x, z)) % (np.pi/12)-np.pi/24)*.15, abs(np.hypot(x, z)-.145)-.022)-.0035), ((-.195, .195), (-.01, .04), (-.195, .195)), .004, False)
            W.add('caliper', sattel, lambda x, y, z: I(slab(np.hypot(x, z), .112, .210), slab(y, -.03, .060), abs(np.arctan2(z, x)-.5)-.45, r=.012), ((0, .23), (-.04, .07), (-.03, .23)), .005, False); return W
        wheels(s.M, rad(W_f), ((0, 'f', TF, s.R),)); wheels(s.M, rad(W_r), ((-s.WB, 'r', TB, s.R),))
    def fertig(s, name):
        if '--noao' not in sys.argv: s.M.ao()
        s.M.save('models/'+name)
