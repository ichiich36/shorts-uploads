"""Zwei Porsche-Boxer als Schnittmodelle: 930/50 (911 Turbo, 1975) und der 3,6-Liter des 911 Turbo S (2025).
930/50: 6 Zylinder liegend, luftgekuehlt mit Geblaese, 95 x 70,4 mm, 2994 cm3, 2 Ventile, ein Turbo. Neu: 97 x 81 mm, 3591 cm3, 4 Ventile, wassergekuehlt, zwei Turbos mit E-Motor auf der Welle.
+x = Riemenseite (im Auto hinten). Kurbelwelle = x-Achse bei z=0. Bank k: h = k*y (Zylinderrichtung), q = z. Bewegliches: motor/porsche.js, motor/ferrari.js."""
import sys, bpy
from teile import *
from motoren import finish
from motoren_v8 import bau, minr, mix
from motoren_ferrari import Baenke
import motoren_supra as ms
X = [.118, 0., -.118]; OFF = .0295

def turbo_alt(M):
    """Ein grosser Turbo unter Bank -1; beide Bankseiten blasen hinein"""
    k = 1.22; TY, TZ = -.300, -.222; ms.TY, ms.TZ = TY, TZ; R0, r0, r1 = .0330*k, .0065*k, .0145*k; cx = -.062; ry = lambda y, z: np.hypot(y-TY, z-TZ); v = ms.volute(cx, R0, r0, r1)
    xs = [c+OFF for c in X]; xo = [c-OFF for c in X]
    sam = lambda x, y, z, g: U(minr([tube(x, y, z, [(c, -.292, -.088), (c, -.292, -.128)], .0180-g) for c in xs]), capsule(x, y, z, (xs[0], -.292, -.132), (xs[-1], -.292, -.132), .0200-g))
    zul = lambda x, y, z, g: tube(x, y, z, [(cx, -.292, -.135), (cx, TY, TZ+.050)], .0180-g)
    def heiss(x, y, z):
        o = U(sam(x, y, z, 0), zul(x, y, z, 0), v(x, y, z, 0), I(ry(y, z)-.0375*k, slab(x, cx-.082, cx+.020)), r=.007)
        return S(o, sam(x, y, z, .0036), zul(x, y, z, .0036), v(x, y, z, .0036), I(ry(y, z)-.0330*k, slab(x, cx-.09, cx+.016)))
    ms.schnitt(M, 'T_heissR', 'rust', heiss, ((-.155, .180), (0, -.235), (TZ-.072, -.08)), .0021, 44000)
    M.add('T_sam', 'rust', lambda x, y, z: I(U(sam(x, y, z, 0), zul(x, y, z, 0), r=.006), y+.300, -v(x, y, z, 0)), ((-.155, .180), (-.325, -.298), (-.170, -.08)), .0024, False, tris=16000)
    ms.verdichter(M, 'T_compR', .072, 1.20, .012); ms.lager(M, 'T_lagerR', cx+.020, .044)
    # andere Bank: Sammler und Rohr unter der Oelwanne durch zum selben Turbo
    M.add('T_quer', 'rust', lambda x, y, z: U(minr([tube(x, y, z, [(c, .292, -.088), (c, .292, -.128)], .0180) for c in xo]), capsule(x, y, z, (xo[0], .292, -.132), (xo[-1], .292, -.132), .0200), tube(x, y, z, [(xo[-1], .292, -.132), (-.165, .250, -.170), (-.165, .0, -.185), (-.165, -.24, -.165), (xs[-1], -.292, -.132)], .0175), r=.010), ((-.20, .11), (-.30, .32), (-.21, -.08)), .0034, False, tris=30000)
    top = TZ+ms.hebel(.008*1.2, .017*1.2, .034*1.2)
    M.add('T_druck', 'alu2', lambda x, y, z: tube(x, y, z, [(.072, -.272, top+.012), (.150, -.300, -.105), (.232, -.340, -.040), (.238, -.330, .110), (.205, -.240, .270), (.110, -.120, .318), (.03, -.05, .318)], .0205), ((-.0, .27), (-.37, -.02), (-.19, .345)), .0030, False, tris=22000)

def alt():
    M = Model(); B, DK, CY = .0475, .226, .311; a = .118; BH = [.177, .059, -.059, -.177]; xf, xr = BH[0]+.030, BH[-1]-.030; cut = lambda y: X[0]-OFF*np.sign(y); mit = lambda k: [c-OFF*k for c in X]
    CASE = [(-.070, -.105, .02), (.070, -.105, .02), (.098, -.060, .02), (.098, .060, .02), (.070, .100, .03), (-.070, .100, .03), (-.098, .060, .02), (-.098, -.060, .02)]
    def block(x, y, z):
        d = I(poly(y, z, rpoly(CASE)), slab(x, xr, xf), r=.006)
        for k in (1, -1):
            h = k*y; L = [np.hypot(x-c, z) for c in mit(k)]; b = minr(L)
            zyl = I(b-B-.007, slab(h, .07, DK)); qd = minr([np.maximum(abs(x-c)-.0545, abs(z)-.068) for c in mit(k)]); rippen = I(qd, b-.075, slab(h, .108, DK-.004), abs((h+5) % .0105-.00525)-.00155)
            d = U(d, zyl, rippen); d = S(d, I(b-B, .05-h))
        cav = np.maximum(I(np.hypot(y, z)-.074, slab(x, xr+.010, xf)), -minr([abs(x-c)-.007 for c in (.1475+.0295-.0295*0-.0, .0885, .0295, -.0295, -.0885)])); return S(S(d, I(cav, abs(y)-.10), r=.003), np.hypot(y, z)-.0310)
    bau(M, 'block', 'castold', block, ((xr-.006, xf+.004), (-.232, .232), (-.112, .108)), cut, .0024, 130000)
    M.add('oilpan', 'castold', lambda x, y, z: U(I(abs(z+.112)-.010, abs(y)-.072, slab(x, xr+.01, .085), r=.004), I(abs(z+.124)-.004, np.hypot(x+.04, y)-.052)), ((xr, .095), (-.08, .08), (-.132, -.098)), .003, False, tris=8000)
    # Einzelkoepfe mit Kuehlrippen, Einlass oben, Auslass unten
    H0, H1 = DK+.003, DK+.052
    def kopf(x, h, q, k):
        o = None
        for c in mit(k):
            d = I(abs(x-c)-.0555, abs(q)-.078, slab(h, H0, H1), r=.006); d = S(d, I(abs(abs(q)-.076)-.020, slab(h, H0+.006, H1-.008), .0016-abs((h+5) % .0085-.00425), abs(abs(x-c)-.045)*-1+.0))
            d = S(d, I(np.sqrt(((x-c)/.0465)**2+(q/.045)**2+((h-H0)/.020)**2)-1.)*.016)
            for dx, s in ((-.018, 1), (.018, -1)): d = S(d, tube(x, q, h, [(c+dx, s*.020, H0+.008), (c+dx, s*.040, H0+.026), (c+dx, s*.11, H0+.030)], .0150), r=.003)
            o = d if o is None else np.minimum(o, d)
        return S(o, I(slab(x, xr-.02, xf+.02), abs(q)-.058, H1-.010-h))
    def kasten(x, h, q): return S(I(slab(x, xr+.004, xf-.004), abs(q)-.070, slab(h, H1-.004, H1+.026), r=.004), I(slab(x, xr+.009, xf-.009), abs(q)-.063, slab(h, H1-.02, H1+.05)))
    def deckel(x, h, q): return S(I(slab(x, xr+.002, xf-.002), abs(q)-.074+.45*np.clip(h-CY-.012, 0, 1), slab(h, H1+.022, CY+.060), r=.014), I(slab(x, xr+.006, xf-.006), abs(q)-.070+.45*np.clip(h-CY-.012, 0, 1), slab(h, 0, CY+.056), r=.012))
    def rippe(x, h, q): return I(minr([abs(x-j*.030)-.0026 for j in range(-6, 7)]), abs(q)-.036, slab(h, CY+.055, CY+.0635))
    lag = [.190, .0885, .0, -.0885, -.190]
    def bock(x, h, q, k): return S(I(minr([abs(x-b)-.0055 for b in (BH[0]+.010, BH[1]-0*k, BH[2], BH[3]-.010)]), poly(abs(q), h, [(-.05, H1-.010, 0), (.050, H1-.010, .004), (.046, CY+.022, .010), (.030, CY+.029, .010), (.018, CY+.018, .006), (-.05, CY+.018, .006)])), np.hypot(q, h-CY)-.0135)
    P = lambda k: (lambda f: (lambda x, y, z: f(x, k*y, z)))
    yy = lambda k, a, b: (a, b) if k > 0 else (-b, -a)
    bau(M, 'headL', 'castneu', lambda x, y, z: kopf(x, y, z, 1), ((xr-.03, xf+.03), (DK, H1+.004), (-.082, .082)), cut, .0021, 80000)
    M.add('headR', 'castneu', lambda x, y, z: np.maximum(kopf(x, -y, z, -1), x-cut(-1.)+.0012), ((xr-.03, xf+.05), (-H1-.004, -DK), (-.082, .082)), .0021, False, tris=80000)
    M.add('headR_cut', 'cut', lambda x, y, z: I(kopf(np.full_like(x, X[0]+OFF-.0012), -y, z, -1), slab(x, X[0]+OFF-.0022, X[0]+OFF+.0006)), ((X[0]+OFF-.0045, X[0]+OFF+.003), (-H1-.004, -DK), (-.082, .082)), .0015, False, tris=16000)
    for k, n in ((1, 'L'), (-1, 'R')):
        M.add('box'+n, 'castneu', lambda x, y, z, k=k: kasten(x, k*y, z), ((xr, xf), yy(k, H1-.008, H1+.030), (-.074, .074)), .0024, False, tris=16000)
        M.add('cover'+n, 'black', lambda x, y, z, k=k: U(deckel(x, k*y, z), rippe(x, k*y, z)), ((xr, xf), yy(k, H1+.018, CY+.066), (-.078, .078)), .0026, False, tris=30000)
        M.add('bridge'+n, 'alu2', lambda x, y, z, k=k: bock(x, k*y, z, k), ((xr, xf), yy(k, H1-.014, CY+.034), (-.055, .055)), .0018, False, tris=20000)
        M.add('runner'+n, 'alu2', lambda x, y, z, k=k: U(minr([tube(x, y, z, [(c-.018, k*(H0+.029), .078), (c-.018, k*(H0+.029), .135), (c-.018, k*.215, .235), (c-.018, k*.105, .300)], .0190) for c in mit(k)]), I(slab(x, -.18, .165), minr([np.maximum(abs(x-c+.018)-.027, abs(y-k*(H0+.029))-.027) for c in mit(k)]), slab(z, .078, .087)), r=.004), ((-.185, .175), yy(k, .09, .29), (.074, .325)), .0030, False, tris=26000)
    M.add('plenum', 'alu2', lambda x, y, z: U(I(slab(x, -.185, .125), abs(y)-.085, slab(z, .268, .345), r=.026), *[I(abs(y-j*.030)-.0028, slab(x, -.15, .095), slab(z, .342, .3505), r=.001) for j in (-1.5, -.5, .5, 1.5)], r=.003), ((-.195, .135), (-.095, .095), (.26, .355)), .0030, False, tris=22000)
    # Geblaese: Ring, Lichtmaschine, Luftfuehrung ueber der hinteren Bank (vordere offen gezeigt)
    ZF, xa, xb = .205, .238, .312
    r = lambda y, z: np.hypot(y, z-ZF)
    M.add('F_ring', 'dark', lambda x, y, z: U(I(abs(r(y, z)-.1265)-.0035, slab(x, xa, xb)), I(np.hypot(r(y, z)-.1285, x-xb)-.0065), *[I(abs(np.sin(w)*y-np.cos(w)*(z-ZF))-.0045, slab(np.cos(w)*y+np.sin(w)*(z-ZF), .03, .126), slab(x, xa, xa+.010)) for w in (.52, 1.57, 2.62, 3.67, 4.71, 5.76)]), ((xa-.004, xb+.010), (-.138, .138), (ZF-.138, ZF+.138)), .0026, False, tris=40000)
    M.add('F_lima', 'alu2', lambda x, y, z: U(I(r(y, z)-.056, slab(x, .150, .240), r=.010), *[I(r(y, z)-.0585, abs(x-c)-.0022) for c in (.165, .178, .191, .204, .217)]), ((.145, .245), (-.062, .062), (ZF-.062, ZF+.062)), .0026, False, tris=16000)
    dach = lambda y: .098+.020*np.clip(1-abs(y-.16)/.16, 0, 1)
    M.add('F_dach', 'bluepaint', lambda x, y, z: U(I(abs(z-dach(y)-.0)-.0028, slab(x, -.215, .215), slab(y, .055, .272), r=.001), I(abs(y-.272)-.0028, slab(x, -.215, .215), slab(z, .072, .100)), I(abs(x-.215)-.0028, slab(y, .055, .272), slab(z, .072, dach(y))), r=.004), ((-.222, .222), (.050, .278), (.068, .128)), .0024, False, tris=18000)
    turbo_alt(M); finish(M, 'models/p930')

def neu():
    M = Model(); CASE = [(-.112, -.080, .012), (.112, -.080, .012), (.122, .0, .02), (.108, .078, .02), (.04, .098, .02), (-.04, .098, .02), (-.108, .078, .02), (-.122, .0, .02)]
    G = Baenke(M, X, OFF, .0485, .232, .058, .0325, 90, CASE, .060); G.koepfe('castneu', 'orangepaint', 1, -1); xr, xf = G.xr, G.xf
    for k, n in ((1, 'L'), (-1, 'R')):
        xs = [c-OFF*k for c in X]
        M.add('intake'+n, 'black', lambda x, y, z, k=k, xs=xs: U(I(np.hypot(y-k*.120, z-.190)-.042, slab(x, -.190, .190), r=.02), minr([tube(x, y, z, [(c, k*.292, .094), (c, k*.290, .130), (c, k*.235, .182), (c, k*.150, .192)], .0200) for c in xs]), I(slab(x, xs[-1]-.026, xs[0]+.026), abs(y-k*.292)-.025, abs(z-.100)-.0045, r=.002), r=.008), ((-.20, .20), (.070, .33) if k > 0 else (-.33, -.070), (.092, .240)), .0032, False, tris=30000)
    # je Seite ein Turbo unter dem Kopf; Bank -1 laengs geschnitten: Turbine, E-Motor, Verdichter
    TYa, TZ = .300, -.208; R0, r0, r1 = .0330, .0065, .0140; cx = -.092; cv = .092
    for k, n in ((-1, 'R'), (1, 'L')):
        xs = [c-OFF*k for c in X]; ty = k*TYa; ms.TY, ms.TZ = ty, TZ; v = ms.volute(cx, R0, r0, r1); ry = lambda y, z, ty=ty: np.hypot(y-ty, z-TZ)
        sam = lambda x, y, z, g, xs=xs, k=k: U(minr([tube(x, y, z, [(c, k*.292, -.094), (c, k*.294, -.126)], .0170-g) for c in xs]), capsule(x, y, z, (xs[0], k*.295, -.128), (xs[-1], k*.295, -.128), .0180-g))
        zul = lambda x, y, z, g, ty=ty: tube(x, y, z, [(cx, ty, -.130), (cx, ty, TZ+.042)], .0155-g)
        def heiss(x, y, z, v=v, sam=sam, zul=zul, ry=ry): 
            o = U(sam(x, y, z, 0), zul(x, y, z, 0), v(x, y, z, 0), I(ry(y, z)-.0375, slab(x, cx-.068, cx+.018)), r=.007)
            return S(o, sam(x, y, z, .0036), zul(x, y, z, .0036), v(x, y, z, .0036), I(ry(y, z)-.0330, slab(x, cx-.08, cx+.014)))
        gx = (cx+.018, cv-.022)
        def gehl(x, y, z, ry=ry): return S(I(ry(y, z)-.0450, slab(x, *gx), r=.004), I(ry(y, z)-.0385, slab(x, gx[0]+.008, gx[1]-.008)), ry(y, z)-.0065)
        if k < 0:
            ms.schnitt(M, 'T_heissR', 'rust', heiss, ((-.170, .170), (0, -.235), (TZ-.062, -.088)), .0021, 40000)
            M.add('T_sam', 'rust', lambda x, y, z: I(U(sam(x, y, z, 0), zul(x, y, z, 0), r=.006), y-ty+.0, -v(x, y, z, 0)), ((-.170, .170), (-.322, -.298), (-.160, -.088)), .0024, False, tris=14000)
            ms.verdichter(M, 'T_compR', cv, 1., .010); ms.schnitt(M, 'T_gehR', 'castneu', gehl, ((gx[0]-.004, gx[1]+.004), (0, ty+.05), (TZ-.05, TZ+.05)), .0016, 16000)
            M.add('T_statorR', 'kupfer', lambda x, y, z: I(U(I(ry(y, z)-.0375, .0225-ry(y, z), slab(x, gx[0]+.026, gx[1]-.026)), I(np.hypot(ry(y, z)-.0300, abs(x-(gx[0]+gx[1])/2)-(gx[1]-gx[0])/2+.022)-.0065), r=.002), -(abs((np.arctan2(z-TZ, y-ty)+np.pi/12) % (np.pi/6)-np.pi/12)*.03-.0016), ty-y+.0015), ((gx[0], gx[1]), (ty-.002, ty+.042), (TZ-.042, TZ+.042)), .0014, False, tris=40000)
        else:
            M.add('T_heissL', 'rust', heiss, ((-.170, .170), (.235, .360), (TZ-.062, -.088)), .0026, False, tris=36000)
            vc = ms.volute(cv, .034, .008, .017); M.add('T_compL', 'alu2', lambda x, y, z: S(U(vc(x, y, z, 0), I(ry(y, z)-.034, slab(x, cv-.022, cv+.056)), r=.006), I(ry(y, z)-.0300, cv-.016-x)), ((cv-.03, cv+.062), (.23, .375), (TZ-.07, TZ+.07)), .0024, False, tris=20000)
            M.add('T_gehL', 'castneu', lambda x, y, z: I(ry(y, z)-.0450, slab(x, *gx), r=.004), ((gx[0]-.004, gx[1]+.004), (.25, .35), (TZ-.05, TZ+.05)), .0024, False, tris=8000)
    # Doppelkupplungsgetriebe hinter dem flachen E-Motor
    r = lambda y, z: np.hypot(y, z); GBP = [(-.322, .150), (-.360, .160, .03), (-.470, .138, .06), (-.660, .115, .04), (-.710, .080, .03), (-.710, -.105, .04), (-.600, -.160, .06), (-.360, -.165, .04), (-.322, -.160)]
    def gb(x, y, z):
        d = I(poly(x, z, rpoly(GBP)), abs(y)-mix(.168, .116, (-x-.36)/.28), r=.030); d = U(d, I(r(y, z)-.172, slab(x, -.334, -.322), r=.003), I(np.hypot(x+.440, z+.030)-.066, abs(y)-.178, r=.010), r=.012)
        rip = I(np.minimum(abs((x+5) % .062-.031), abs(z-.01))-.0028, poly(x, z, rpoly(GBP))+.004, abs(y)-mix(.176, .124, (-x-.36)/.28), slab(x, -.685, -.350)); return U(d, rip, r=.004)
    M.add('GB', 'castold', gb, ((-.72, -.316), (-.19, .19), (-.18, .18)), .0032, False, tris=60000)
    M.add('GB_flansch', 'steel', lambda x, y, z: I(np.hypot(x+.440, z+.030)-.044, abs(abs(y)-.186)-.010, r=.002), ((-.49, -.39), (-.20, .20), (-.08, .02)), .0024, False, tris=9000)
    finish(M, 'models/p992')
if __name__ == '__main__': {'alt': alt, 'neu': neu}[sys.argv[1]]()
