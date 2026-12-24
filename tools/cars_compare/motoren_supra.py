"""Zwei Supra-Sechszylinder als Schnittmodelle: 2JZ-GTE (1993) und B58 (GR Supra, 2025). Beide 3,0 l in Reihe.
Masse: 2JZ = 86 x 86 mm, 2997 cm3 (auto-data.net), zwei gleich grosse Turbos nacheinander (supramania.com); B58 = 82 x 94,6 mm, Zylinderabstand 91 mm, gleicher Baukasten wie der B48 der BMW-Folge, ein Turbo mit zwei Kanaelen.
Kurbelwelle = x-Achse bei z=0, vorne = +x, Kamera auf Seite -y. Die ganze Abgasseite liegt in EINER Schnittebene y = TY, damit man Sammler, Klappe, Kanaele und Raeder zusammen sieht.
Bewegliches: motor/supra.js."""
import sys, bpy
from teile import *
from motoren import finish, cutpart
from motoren_r4 import unten, mix, minr
TY, TZ, ZS = -.170, .160, .292        # Schnittebene, Hoehe der Turboachse, Hoehe des Abgassammlers

def schnitt(M, name, mat, f, bb, h=.0019, tris=30000):
    """Teil hinter der Ebene y = TY behalten, vorn die rote Schnittflaeche"""
    (x0, x1), (y0, y1), z = bb
    M.add(name, mat, lambda x, y, z: np.maximum(f(x, y, z), TY-y), ((x0, x1), (TY-.004, y1), z), h, False, tris=tris)
    M.add(name+'_cut', 'cut', lambda x, y, z: I(f(x, np.full_like(y, TY), z), slab(y, TY-.0016, TY+.001)), ((x0, x1), (TY-.003, TY+.003), z), .0015, False, tris=16000)
def volute(cx, R0, r0, r1):
    def f(x, y, z, g):
        a = (np.arctan2(z-TZ, y-TY)-np.pi/2-.35) % (2*np.pi); rr = r0+(r1-r0)*a/(2*np.pi); return np.hypot(np.hypot(y-TY, z-TZ)-R0-rr*.7, x-cx)-rr+g
    return f
def hebel(r0, r1, R0): return R0+(r0+(r1-r0)*(1-.35/2/np.pi))*.7      # Mitte des Schneckenkanals ganz oben
def rohr(pts, r): return lambda x, y, z, g: tube(x, y, z, pts, r-g)
def verdichter(M, name, cx, k=1., aus=.045):
    vc = volute(cx, .034*k, .008*k, .017*k); top = TZ+hebel(.008*k, .017*k, .034*k); r = lambda y, z: np.hypot(y-TY, z-TZ); ro = rohr([(cx, TY, top), (cx, TY+.03, top+aus)], .0165*k)
    def f(x, y, z): return S(U(vc(x, y, z, 0), I(r(y, z)-.034*k, slab(x, cx-.022*k, cx+.056*k)), ro(x, y, z, 0), r=.006), vc(x, y, z, .0035), I(r(y, z)-.0300*k, slab(x, cx-.017*k, cx+.09*k)), ro(x, y, z, .0035))
    schnitt(M, name, 'alu2', f, ((cx-.03*k, cx+.062*k), (0, TY+.075*k), (TZ-.075*k, top+aus+.025)))
def lager(M, name, a, b): schnitt(M, name, 'castneu', lambda x, y, z: S(U(I(np.hypot(y-TY, z-TZ)-.021, slab(x, a, b), r=.003), I(rect(x, y, (a+b)/2, TY, .011, .014, .003), slab(z, TZ-.046, TZ))), np.hypot(y-TY, z-TZ)-.0065), ((a-.004, b+.004), (0, TY+.03), (TZ-.05, TZ+.028)), .0015, 9000)

def alt():
    M = Model(); a = .094; X = [.235-a*i for i in range(6)]; B = .043; DK = .232; BH, E, bores = unten(M, X, B, DK, .031, .100, .076, 'castold'); YC = .056; vs = .0195
    M.add('liner', 'steel', lambda x, y, z: I(slab(bores(x, y, B), 0, .0022), slab(z, .070, DK), .001-y), ((-E, E), (0, .05), (.066, .236)), .0015, False, tris=18000)
    VX = [(c+s) for c in X for s in (-vs, vs)]
    def roof(x, y, z):
        k = .0105*np.clip(1-abs(y)/.036, 0, 1); d = I(slab(x, -E, E), slab(y, -.0, .06), slab(z, DK+.002, DK+.010+k)); d = S(d, I(bores(x, y, B-.001), z-DK-.004-k))
        d = S(d, minr([np.hypot(x-v, y-.0215) for v in VX])-.0145); return S(d, minr([np.hypot(x-c, y) for c in X])-.006)
    M.add('roof', 'castold', roof, ((-E-.004, E+.004), (-.002, .064), (DK, DK+.028)), .0019, False, tris=26000)
    def head(x, y, z):
        d = I(slab(x, -E, E), slab(z, DK+.003, .338), abs(y)-.092, r=.005)
        for c in X:
            for v in (c-vs, c+vs): d = S(d, tube(x, y, z, [(v, .022, .243), (v, .045, .268), (v+(c-v)*.4, .10, .292)], .0135))
        return S(d, I(slab(x, -E+.012, E-.012), abs(y)-.074, slab(z, .302, .345)))
    cutpart(M, 'head', 'castold', head, ((-E-.006, E+.006), (YC, .10), (DK, .345)), YC, .0024, 46000)
    def bridge(x, y, z): return S(I(minr([abs(x-b)-.0055 for b in BH]), poly(abs(y), z, [(-.05, .345, 0), (.030, .345, .01), (.030, .332, .003), (.078, .332, .006), (.078, .380, .012), (.034, .391, .012), (.022, .362, .01), (-.05, .362, 0)])), np.hypot(abs(y)-.052, z-.367)-.0135)
    M.add('bridge', 'alu2', bridge, ((-E, E), (-.082, .082), (.328, .395)), .0018, False, tris=26000)
    def cover(x, y, z): return S(I(slab(x, -E, E), abs(y)-.092, slab(z, .338, .425), r=.016), I(slab(x, -E+.004, E-.004), abs(y)-.088, slab(z, .30, .421), r=.012))
    cutpart(M, 'cover', 'bluepaint', cover, ((-E-.006, E+.006), (.072, .10), (.332, .43)), .074, .0026, 14000)
    M.add('intake', 'alu2', lambda x, y, z: U(I(np.hypot(y-.225, z-.290)-.044, slab(x, -.265, .275), r=.02), minr([tube(x, y, z, [(c, .09, .292), (c, .15, .312), (c, .20, .302)], .019) for c in X]), I(np.hypot(y-.225, z-.290)-.032, slab(x, .25, .325), r=.004), r=.010), ((-.28, .33), (.088, .275), (.24, .345)), .0032, False, tris=30000)
    # Sammler fuer alle sechs Zylinder, zwei Fallrohre, zwei gleiche Turbos (Turbine bei cx-.045, Verdichter bei cx+.045)
    CX = (.135, -.135); R0, r0, r1 = .0265, .0065, .0150; top = TZ+hebel(r0, r1, R0)
    sam = rohr([(X[0], TY, ZS), (X[-1], TY, ZS)], .0205); port = lambda x, y, z, g: minr([tube(x, y, z, [(c, -.092, ZS), (c, TY, ZS)], .0165-g) for c in X])
    def fall(cx): return rohr([(cx-.045, TY, ZS), (cx-.045, TY, top)], .0165)
    f1, f2 = fall(CX[0]), fall(CX[1]); v1, v2 = [volute(c-.045, R0, r0, r1) for c in CX]; ry = lambda y, z: np.hypot(y-TY, z-TZ)
    def heiss(x, y, z):
        o = U(sam(x, y, z, 0), port(x, y, z, 0), f1(x, y, z, 0), f2(x, y, z, 0), v1(x, y, z, 0), v2(x, y, z, 0), *[I(ry(y, z)-.0290, slab(x, c-.108, c-.026)) for c in CX], r=.007)
        n = U(sam(x, y, z, .0040), port(x, y, z, .0040), f1(x, y, z, .0040), f2(x, y, z, .0040)); return S(o, n, v1(x, y, z, .0038), v2(x, y, z, .0038), *[I(ry(y, z)-.0252, slab(x, c-.12, c-.030)) for c in CX])
    schnitt(M, 'T_heiss', 'rust', heiss, ((-.262, .262), (0, -.088), (TZ-.058, ZS+.026)), .0021, 70000)
    for i, c in enumerate(CX): verdichter(M, f'T_comp{i+1}', c+.045, .82); lager(M, f'T_lager{i+1}', c-.026, c+.028)
    finish(M, 'models/supra_2jz')

def neu():
    M = Model(); X = [.2275-.091*i for i in range(6)]; B = .041; DK = .2175; BH, E, bores = unten(M, X, B, DK, .027, .096, .072, 'castneu')
    M.add('liner', 'steel', lambda x, y, z: I(slab(bores(x, y, B), 0, .0018), slab(z, .062, DK), .001-y), ((-E, E), (0, .049), (.058, DK+.004)), .0015, False, tris=18000)
    VX = [(c+s) for c in X for s in (-.0160, .0160)]; yc = .054; H1 = .309
    def roof(x, y, z):
        k = .0095*np.clip(1-abs(y)/.036, 0, 1); d = I(slab(x, -E, E), slab(y, -.0, .055), slab(z, DK+.002, DK+.0095+k)); d = S(d, I(bores(x, y, B-.001), z-DK-.004-k))
        d = S(d, minr([np.hypot(x-v, y-.0180) for v in VX])-.0130); return S(d, minr([np.hypot(x-c, y) for c in X])-.006)
    M.add('roof', 'castneu', roof, ((-E-.004, E+.004), (-.002, .058), (DK-.002, DK+.026)), .0019, False, tris=26000)
    def head(x, y, z):
        d = I(slab(x, -E, E), slab(z, DK+.003, H1), slab(y, .02, .088), r=.005); d = S(d, minr([tube(x, y, z, [(v, .020, DK+.012), (v, .042, DK+.034), (v, .10, DK+.050)], .0115) for v in VX]))
        return S(d, I(slab(x, -E+.008, E-.008), y-.076, H1-.028-z))
    cutpart(M, 'head', 'castneu', head, ((-E-.006, E+.006), (yc, .094), (DK, H1+.004)), yc, .0024, 46000)
    M.add('bridge', 'alu2', lambda x, y, z: S(I(minr([abs(x-b)-.0055 for b in (.267, .091, -.091, -.267)]), poly(y, z, [(.02, .312, .004), (.088, .308, .006), (.088, .354, .012), (.046, .362, .012), (.02, .336, .008)])), np.hypot(y-.0640, z-.3396)-.0128), ((-E, E), (.015, .092), (.300, .366)), .0018, False, tris=16000)
    def cover(x, y, z): return S(I(slab(x, -E, E), abs(y)-.100, slab(z, H1, .432), r=.018), I(slab(x, -E+.004, E-.004), abs(y)-.096, slab(z, .27, .428), r=.014))
    cutpart(M, 'cover', 'orangepaint', cover, ((-E-.006, E+.006), (.070, .106), (H1-.004, .436)), .078, .0026, 14000)
    M.add('intake', 'black', lambda x, y, z: U(I(np.hypot(y-.215, z-.285)-.046, slab(x, -.255, .265), r=.02), minr([tube(x, y, z, [(c, .088, .268), (c, .14, .300), (c, .19, .295)], .019) for c in X]), I(np.hypot(y-.215, z-.285)-.032, slab(x, .24, .315), r=.004), r=.010), ((-.27, .32), (.086, .265), (.235, .345)), .0032, False, tris=30000)
    # Zwei getrennte Sammler (Zylinder 1-3 und 4-6), jeder mit eigenem Kanal bis an das eine Turbinenrad
    d = .0165; R0, r0, r1 = .0365, .0070, .0150; top = TZ+hebel(r0, r1, R0); ry = lambda y, z: np.hypot(y-TY, z-TZ)
    sA, sB = [rohr([(s*.2275, TY, ZS), (s*.052, TY, ZS), (s*d, TY, ZS-.036), (s*d, TY, top)], .0190) for s in (1, -1)]; vA, vB = volute(d, R0, r0, r1), volute(-d, R0, r0, r1); wand = lambda x: .0022-abs(x)
    port = lambda x, y, z, g: minr([tube(x, y, z, [(c, -.088, ZS), (c, TY, ZS)], .0160-g) for c in X])
    def heiss(x, y, z):
        o = U(sA(x, y, z, 0), sB(x, y, z, 0), port(x, y, z, 0), vA(x, y, z, 0), vB(x, y, z, 0), I(ry(y, z)-.0400, slab(x, -.090, .030)), r=.007); n = U(sA(x, y, z, .0040), sB(x, y, z, .0040), port(x, y, z, .0040), vA(x, y, z, .0036), vB(x, y, z, .0036))
        return S(o, np.maximum(n, wand(x)), I(ry(y, z)-.0360, slab(x, -.10, .025)))
    schnitt(M, 'T_heiss', 'rust', heiss, ((-.252, .252), (0, -.084), (TZ-.072, ZS+.026)), .0021, 70000)
    verdichter(M, 'T_comp1', .112, 1.12); lager(M, 'T_lager1', .030, .088)
    finish(M, 'models/supra_b58')
if __name__ == '__main__': {'alt': alt, 'neu': neu}[sys.argv[1]]()
