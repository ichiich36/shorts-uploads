"""Zwei Ferrari-Motoren als Schnittmodelle: F113 (Testarossa, 1984) und F163 (296 GTB, 2022).
F113: 12 Zylinder, 180 Grad, 82 x 78 mm, 4943 cm3, 48 Ventile, zwei Zahnriemen, rote Ventildeckel. F163: V6 mit 120 Grad, 88 x 82 mm, 2992 cm3, zwei Turbos im V, flacher E-Motor zwischen Motor und Getriebe.
Quer durch das vordere Zylinderpaar geschnitten (Blick von vorne, +x). Kurbelwelle = x-Achse bei z=0. Je Bank gelten h (Zylinderrichtung) und q (zur Motormitte hin positiv). Bewegliches: motor/ferrari.js."""
import sys, bpy
from teile import *
from motoren import finish
from motoren_v8 import bau, minr, mix
import motoren_supra as ms
F_ = np.float32

class Baenke:
    """Zwei Zylinderbaenke, jede um Q Grad aus der Senkrechten geneigt (90 = flach liegend)."""
    def __init__(s, M, X, off, B, DK, bw, rm, Q, case, tief):
        s.M, s.X, s.off, s.B, s.DK = M, X, off, B, DK; a = np.radians(Q); s.c, s.s = F_(np.cos(a)), F_(np.sin(a)); d = (X[0]-X[1])/2; n = len(X)
        s.BH = [X[0]+d]+[(X[i]+X[i+1])/2 for i in range(n-1)]+[X[-1]-d]; s.xr, s.xf = s.BH[-1]-.012, s.BH[0]+.012; s.cut = lambda y: X[0]-off*np.sign(y); BH, xr, xf = s.BH, s.xr, s.xf
        def block(x, y, z):
            d = poly(y, z, case)
            for k in (1, -1): h, q = s.bank(y, z, k); d = U(d, I(abs(q)-bw, slab(h, .05, DK)), r=.008)
            d = I(d, slab(x, xr, xf), r=.004)
            for k in (1, -1):
                h, q = s.bank(y, z, k); d = U(d, I(minr([abs(x-b)-.004 for b in BH]), abs(q)-bw-.005, slab(h, .09, DK-.004), r=.002), I(slab(x, xr, xf), abs(q)-bw-.005, abs(h-DK*.72)-.004)); bo = minr([np.hypot(x-e+off*k, q) for e in X])
                d = S(d, I(bo-B, .05-h)); d = S(d, I(B+.006-bo, slab(x, xr+.009, xf-.009), abs(q)-bw+.008, slab(h, DK*.56, DK-.016), r=.004))
            cav = np.maximum(I(np.hypot(y, z)-.079, slab(x, xr+.009, xf)), -minr([abs(x-b)-.009 for b in BH])); return S(S(d, cav, r=.004), np.hypot(y, z)-rm-.001)
        w = max(DK*s.s+bw*s.c, .14)+.012; bau(M, 'block', 'castold' if Q > 80 else 'castneu', block, ((xr-.006, xf+.004), (-w, w), (min(p[1] for p in case)-.008, max(DK*s.c+bw*s.s, .09)+.012)), s.cut, .003, 80000)
        zb = min(p[1] for p in case); s.zb = zb
        def pan(x, y, z): return S(I(slab(x, xr+.004, xf-.004), abs(y)-.108, slab(z, zb-tief, zb+.002), r=.016), I(slab(x, xr+.008, xf), abs(y)-.104, slab(z, zb-tief+.004, zb+.03), r=.012))
        bau(M, 'pan', 'dark', pan, ((xr, xf), (-.115, .115), (zb-tief-.005, zb+.006)), s.cut, .003, 14000)
        M.add('oil', 'oil', lambda x, y, z: I(slab(x, xr+.01, X[0]-off-.002), abs(y)-.102, slab(z, zb-tief+.006, zb-tief*.45)), ((xr, xf), (-.107, .107), (zb-tief, zb)), .004, False)
    def bank(s, y, z, k): return z*s.c+k*y*s.s, z*s.s-k*y*s.c
    def ort(s, h, q, k): return k*(h*s.s-q*s.c), h*s.c+q*s.s                     # (h, q) -> (y, z)
    def box(s, k, h0, h1, q0, q1, r=.004): P = [s.ort(h, q, k) for h in (h0, h1) for q in (q0, q1)]; y, z = zip(*P); return (float(min(y))-r, float(max(y))+r), (float(min(z))-r, float(max(z))+r)
    def auf(s, f, k): return lambda x, y, z: f(x, *s.bank(y, z, k))
    def koepfe(s, mat, deckel, offen, wq, vq=.0195):
        """Zwei Koepfe mit je zwei Nockenwellen. offen: Seite (+1/-1) des Kopfs auf Bank -1, die fuer die Kamera weg ist; wq: Auslass innen (1) oder aussen (-1)"""
        M, X, off, B, DK, BH, xr, xf = s.M, s.X, s.off, s.B, s.DK, s.BH, s.xr, s.xf
        def head(x, h, q, k):
            d = I(slab(x, xr+.004, xf-.004), slab(h, DK+.003, .338), abs(q)-.092, r=.005)
            for c in [c-off*k for c in X]:
                d = S(d, I(np.hypot(x-c, q)-B+.001, h-DK-.004-.0105*np.clip(1-abs(q)/.036, 0, 1))); d = S(d, I(np.hypot(x-c, q)-.0105, .26-h), np.hypot(x-c, q)-.006)
                for v in (c-vq, c+vq):
                    for sd in (1, -1): d = S(d, tube(x, q, h, [(v, sd*.022, .243), (v, sd*.045, .268), (v+(c-v)*.4, sd*.10, .292)], .0135), tube(x, q, h, [(v, sd*.0215, .24), (v, sd*.0515, .365)], .0042))
            return S(d, I(slab(x, xr+.014, xf-.014), abs(q)-.080, slab(h, .302, .345)))
        def roof(x, h, q, k):
            zr = DK+.004+.0105*np.clip(1-abs(q)/.036, 0, 1); d = I(slab(x, xr+.004, xf-.004), abs(q)-.060, slab(h, DK+.002, zr+.006))
            for c in [c-off*k for c in X]:
                d = S(d, I(np.hypot(x-c, q)-B+.001, h-zr), np.hypot(x-c, q)-.006)
                for v in (c-vq, c+vq): d = S(d, np.hypot(x-v, abs(q)-.0215)-.0148)
            return d
        def cover(x, h, q):
            o = U(I(slab(x, xr+.002, xf-.002), abs(abs(q)-.050)-.040, slab(h, .338, .428), r=.020), I(slab(x, xr+.002, xf-.002), abs(q)-.050, slab(h, .338, .404), r=.006), r=.012)
            if deckel == 'rot': o = U(o, *[I(abs(abs(q)-.050-e)-.0022, slab(x, xr+.03, xf-.03), slab(h, .40, .4315), r=.001) for e in (-.018, -.006, .006, .018)])      # Laengsrippen auf dem roten Deckel
            return S(o, U(I(slab(x, xr+.006, xf-.006), abs(abs(q)-.050)-.0365, slab(h, .30, .4245), r=.016), I(slab(x, xr+.006, xf-.006), abs(q)-.050, slab(h, .30, .400))))
        def bridge(x, h, q): return S(I(minr([abs(x-b)-.0055 for b in BH]), poly(abs(q), h, [(-.05, .345, 0), (.030, .345, .01), (.030, .332, .003), (.078, .332, .006), (.078, .380, .012), (.034, .391, .012), (.022, .362, .01), (-.05, .362, 0)])), np.hypot(abs(q)-.052, h-.367)-.0135)
        xx = (xr, xf); g = -offen
        bau(M, 'headL', mat, s.auf(lambda x, h, q: head(x, h, q, 1), 1), (xx, *s.box(1, DK, .342, -.095, .095)), s.cut, .0026, 50000)
        bau(M, 'coverL', deckel, s.auf(cover, 1), (xx, *s.box(1, .335, .434, -.096, .096)), s.cut, .0026, 24000)
        M.add('roofR', mat, s.auf(lambda x, h, q: roof(x, h, q, -1), -1), (xx, *s.box(-1, DK, .256, -.062, .062)), .0019, False, tris=36000)
        M.add('headR', mat, s.auf(lambda x, h, q: np.maximum(head(x, h, q, -1), .0590-g*q), -1), (xx, *s.box(-1, DK, .342, *sorted((g*.05, g*.095)))), .0024, False, tris=46000)
        M.add('headR_cut', 'cut', s.auf(lambda x, h, q: I(head(x, h, np.full_like(q, g*.0592), -1), slab(g*q, .0556, .0586)), -1), (xx, *s.box(-1, DK, .342, *sorted((g*.055, g*.061)))), .0021, False, tris=34000)
        M.add('coverR', deckel, s.auf(cover, -1), (xx, *s.box(-1, .335, .434, -.096, .096)), .0026, False, tris=30000)
        for k, n in ((1, 'L'), (-1, 'R')): M.add('bridge'+n, 'alu2', s.auf(bridge, k), ((xr, xf if k < 0 else X[0]-off-.004), *s.box(k, .330, .393, -.08, .08)), .0018, False, tris=26000)

def alt():
    M = Model(); X = [.235-.094*i for i in range(6)]; CASE = [(-.112, -.074, .012), (.112, -.074, .012), (.120, .0, .02), (.105, .076, .02), (.04, .096, .02), (-.04, .096, .02), (-.105, .076, .02), (-.120, .0, .02)]
    G = Baenke(M, X, .0105, .041, .232, .056, .0315, 90, CASE, .068); G.koepfe('castold', 'rot', 1, -1); xr, xf = G.xr, G.xf
    # Ansaugung oben auf dem Motor: zwei Sammler laengs, je Zylinder ein Rohr in den Kopf
    for k, n in ((1, 'L'), (-1, 'R')):
        xs = [c-.0105*k for c in X]
        M.add('intake'+n, 'alu2', lambda x, y, z, k=k, xs=xs: U(I(np.hypot(y-k*.098, z-.215)-.046, slab(x, -.275, .272), r=.02), minr([tube(x, y, z, [(c, k*.292, .094), (c, k*.292, .140), (c, k*.240, .195), (c, k*.140, .215)], .0185) for c in xs]), I(slab(x, xs[-1]-.024, xs[0]+.024), abs(y-k*.292)-.024, abs(z-.100)-.0045, r=.002), r=.008), ((-.29, .29), (.045, .33) if k > 0 else (-.33, -.045), (.092, .266)), .0032, False, tris=36000)
        M.add('drossel'+n, 'castold', lambda x, y, z, k=k: U(I(np.hypot(y-k*.098, z-.215)-.036, slab(x, .268, .315), r=.003), I(np.hypot(y-k*.098, z-.215)-.041, slab(x, .305, .314))), ((.26, .32), (k*.098-.045, k*.098+.045), (.17, .26)), .0024, False, tris=9000)
        M.add('exh'+n, 'rust', lambda x, y, z, k=k, xs=xs: U(*[tube(x, y, z, [(c, k*.292, -.094), (c, k*.290, -.130), (c+(.0-c)*.30, k*.265, -.165)], .0165) for c in xs], capsule(x, y, z, (xs[0]*.7, k*.262, -.168), (xs[-1]*.7-.06, k*.262, -.168), .023), r=.010), ((-.29, .26), (.235, .315) if k > 0 else (-.315, -.235), (-.195, -.090)), .0034, False, tris=26000)
    M.add('bruecke', 'black', lambda x, y, z: U(*[I(rect(x, z, c, .216, .013, .012, .004), abs(y)-.10) for c in (-.17, 0, .17)]), ((-.19, .19), (-.07, .07), (.20, .232)), .0026, False, tris=6000)
    finish(M, 'models/f113')

def neu():
    M = Model(); X = [.100, .0, -.100]; CASE = [(-.110, -.078, .012), (.110, -.078, .012), (.128, -.01, .02), (.115, .070, .02), (.045, .128, .02), (-.045, .128, .02), (-.115, .070, .02), (-.128, -.01, .02)]
    G = Baenke(M, X, .0105, .044, .232, .058, .0325, 60, CASE, .055); G.koepfe('castneu', 'rot', -1, 1); xr, xf = G.xr, G.xf
    # Saugrohre aussen unten
    for k, n in ((1, 'L'), (-1, 'R')):
        xs = [c-.0105*k for c in X]; y0, z0 = G.ort(.292, -.094, k); P = (float(y0+k*.062), float(z0-.050))
        M.add('intake'+n, 'black', lambda x, y, z, k=k, xs=xs, P=P, y0=float(y0), z0=float(z0): U(I(np.hypot(y-P[0], z-P[1])-.040, slab(x, -.150, .160), r=.02), minr([tube(x, y, z, [(c, y0, z0), (c, y0+k*.030, z0-.018), (c, *P)], .0180) for c in xs]), r=.010), ((-.16, .17), tuple(sorted((float(y0)-k*.012, P[0]+k*.046))), (P[1]-.045, float(z0)+.03)), .0032, False, tris=20000)
    # Turbos im V: Achse laengs, Turbine hinten, Verdichter vorn. Der vordere (Bank -1) ist laengs geschnitten
    TY, TZ = .106, .292; ms.TY, ms.TZ = -TY, TZ; R0, r0, r1 = .0330, .0065, .0140; cx = -.040; ry = lambda y, z, k: np.hypot(y-k*TY, z-TZ)
    for k, n in ((-1, 'R'), (1, 'L')):
        xs = [c-.0105*k for c in X]; y0, z0 = [float(v) for v in G.ort(.292, .094, k)]; ms.TY = k*TY; v = ms.volute(cx, R0, r0, r1); ys, zs = k*.166, .262
        sam = lambda x, y, z, g, xs=xs, k=k, y0=y0, z0=z0: U(minr([tube(x, y, z, [(c, y0, z0), (c, y0-k*.014, z0+.018), (c, ys, zs)], .0160-g) for c in xs]), capsule(x, y, z, (xs[0], ys, zs), (xs[-1], ys, zs), .0180-g))
        zul = lambda x, y, z, g, k=k: tube(x, y, z, [(cx, k*.166, .262), (cx, k*.150, .240), (cx, k*TY, TZ-.044)], .0150-g)
        def heiss(x, y, z, v=v, sam=sam, zul=zul, k=k):
            o = U(sam(x, y, z, 0), zul(x, y, z, 0), v(x, y, z, 0), I(ry(y, z, k)-.0375, slab(x, cx-.070, cx+.018)), r=.007)
            return S(o, sam(x, y, z, .0036), zul(x, y, z, .0036), v(x, y, z, .0036), I(ry(y, z, k)-.0330, slab(x, cx-.08, cx+.014)))
        if k < 0:
            ms.schnitt(M, 'T_heissR', 'rust', lambda x, y, z: heiss(x, y, z), ((-.130, .125), (0, -.050), (TZ-.062, TZ+.062)), .0021, 40000)
            M.add('T_samR', 'rust', lambda x, y, z: I(U(sam(x, y, z, 0), zul(x, y, z, 0), r=.006), y+TY+.004, -v(x, y, z, 0), ry(y, z, k)*-1+.040), ((-.135, .115), (-.225, -.105), (.215, .290)), .0024, False, tris=24000)
            ms.verdichter(M, 'T_compR', .070, .94, .030); ms.lager(M, 'T_lagerR', cx+.018, .050)
        else:
            M.add('T_heissL', 'rust', lambda x, y, z: heiss(x, y, z), ((-.130, .125), (.045, .225), (TZ-.062, TZ+.062)), .0026, False, tris=40000)
            vc = ms.volute(.070, .034*.94, .008*.94, .017*.94)
            M.add('T_compL', 'alu2', lambda x, y, z: S(U(vc(x, y, z, 0), I(ry(y, z, k)-.032, slab(x, .049, .122)), I(ry(y, z, k)-.021, slab(x, cx+.018, .05)), tube(x, y, z, [(.070, TY, TZ+.040), (.070, TY-.028, TZ+.074)], .0155), r=.006), I(ry(y, z, k)-.0282, .054-x)), ((-.03, .126), (.045, .17), (TZ-.062, TZ+.096)), .0024, False, tris=26000)
    M.add('T_steg', 'castneu', lambda x, y, z: I(slab(x, -.115, .105), abs(y)-.030, slab(z, .120, .190), r=.01), ((-.12, .11), (-.035, .035), (.115, .195)), .003, False, tris=6000)
    # Gehaeuse des flachen E-Motors (zur Kamera hin offen) und Doppelkupplungsgetriebe
    r = lambda y, z: np.hypot(y, z); xe, xg = -.170, -.246
    def em(x, y, z): return S(U(I(r(y, z)-.178, slab(x, xg, xe), r=.004), *[I(np.hypot(y-.178*np.cos(a), z-.178*np.sin(a))-.012, slab(x, xg, xe), r=.002) for a in np.arange(8)*np.pi/4+.2]), I(r(y, z)-.168, slab(x, xg+.006, xe-.006)), r(y, z)-.036)
    M.add('EM_case', 'castneu', lambda x, y, z: np.maximum(em(x, y, z), -(y+.0)), ((xg-.004, xe+.004), (-.004, .195), (-.195, .195)), .0024, False, tris=36000)
    M.add('EM_case_cut', 'cut', lambda x, y, z: I(em(x, np.zeros_like(y), z), slab(y, -.0012, .0012)), ((xg-.004, xe+.004), (-.003, .003), (-.195, .195)), .0016, False, tris=9000)
    GBP = [(-.250, .160), (-.300, .165, .03), (-.420, .140, .06), (-.640, .118, .04), (-.690, .080, .03), (-.690, -.110, .04), (-.560, -.168, .06), (-.300, -.172, .04), (-.250, -.165)]
    def gb(x, y, z):
        d = I(poly(x, z, rpoly(GBP)), abs(y)-mix(.172, .118, (-x-.30)/.28), r=.030); d = U(d, I(r(y, z)-.178, slab(x, -.262, -.250), r=.003), I(np.hypot(x+.560, z+.040)-.070, abs(y)-.178, r=.010), r=.012)
        rip = I(np.minimum(abs((x+5) % .062-.031), abs(z-.01))-.0028, poly(x, z, rpoly(GBP))+.004, abs(y)-mix(.180, .126, (-x-.30)/.28), slab(x, -.665, -.285)); return U(d, rip, r=.004)
    M.add('GB', 'castold', gb, ((-.70, -.245), (-.19, .19), (-.19, .19)), .0032, False, tris=70000)
    M.add('GB_flansch', 'steel', lambda x, y, z: I(np.hypot(x+.560, z+.040)-.046, abs(abs(y)-.186)-.010, r=.002), ((-.61, -.51), (-.20, .20), (-.09, .01)), .0024, False, tris=9000)
    finish(M, 'models/f163')
if __name__ == '__main__': {'alt': alt, 'neu': neu}[sys.argv[1]]()
