"""Zwei BMW-Vierzylinder als Schnittmodelle: M10 2.0 (320i, 1975) und B48 2.0 (320i, heute). Laengsschnitt durch die Zylindermitte, Kamera auf Seite -y.
Masse: M10 = 89 x 80 mm, Zylinderabstand 100 mm; B48 = 82 x 94,6 mm, Abstand 91 mm (encycarpedia, bmwtechinfo ST1512). Kurbelwelle = x-Achse bei z=0, vorne = +x.
Bewegliches: motor/bmw.js."""
import sys, bpy
from teile import *
from motoren import finish, cutpart
from motoren_r4 import unten, mix, minr

def alt():
    M = Model(); X = [.150-.100*i for i in range(4)]; B = .0445; DK = .212; BH, E, bores = unten(M, X, B, DK, .029, .102, .076, 'castold')
    V = [(c-.018, 0) for c in X]+[(c+.018, 1) for c in X]; H0, H1 = DK+.003, DK+.050; CY = .297
    def head(x, y, z):
        d = I(slab(x, -E, E), slab(z, H0, H1), slab(y, -.07, .082), r=.005)
        for c in X: d = S(d, I(np.sqrt(((x-c)/.0435)**2+(y/.042)**2+((z-H0)/.019)**2)-1.)*.016)
        for v, k in V[4:]: d = S(d, tube(x, y, z, [(v, .020, H0+.008), (v, .038, H0+.026), (v, .11, H0+.028)], .0145), r=.003)
        return S(d, I(slab(x, -E+.008, E-.008), abs(y)-.066, H1-.008-z))
    cutpart(M, 'head', 'castneu', head, ((-E-.004, E+.004), (0, .086), (DK, H1+.004)), 0, .0022, 50000)
    M.add('gasket', 'copper', lambda x, y, z: S(I(slab(x, -E, E), slab(y, .0, .078), slab(z, DK-.001, DK+.004)), bores(x, y, B+.001)), ((-E-.004, E+.004), (-.002, .08), (DK-.004, DK+.007)), .002, False, tris=9000)
    def bridge(x, y, z): return S(I(minr([abs(x-b)-.0055 for b in (BH[0]-.012, BH[1], BH[2], BH[3], BH[4]+.012)]), poly(abs(y), z, [(-.05, H1-.010, 0), (.046, H1-.010, .004), (.044, CY+.022, .010), (.030, CY+.029, .010), (.018, CY+.018, .006), (-.05, CY+.018, .006)])), np.hypot(y, z-CY)-.0135)
    M.add('bridge', 'alu2', bridge, ((-E, E), (-.05, .05), (H1-.014, CY+.034)), .0017, False, tris=24000)
    def cov(g): return lambda x, y, z: I(slab(x, -E+g, E-g), abs(y)-.080+g+.55*np.clip(z-CY-.012, 0, 1), slab(z, H1-(.05 if g else 0), CY+.058-g), r=.016)
    co, ci = cov(0), cov(.004)
    def cover(x, y, z): return U(S(co(x, y, z), ci(x, y, z)), I(slab(x, -E, E), slab(y, .068, .090), slab(z, H1, H1+.005)), *[I(abs(x-k*.030)-.0030, slab(y, -.03, .03), slab(z, CY+.056, CY+.0605)) for k in range(-4, 5)])
    cutpart(M, 'cover', 'bluepaint', cover, ((-E-.004, E+.004), (0, .094), (H1-.004, CY+.064)), .030, .0026, 18000)
    # Saugrohre in Schlangenform, Sammler; Kruemmer vorne nur fuer die Ansicht im Motorraum
    zi = H0+.028
    M.add('intake', 'alu2', lambda x, y, z: U(*[tube(x, y, z, [(v, .080, zi), (v, .115, zi+.004), (v, .150, zi+.030), (v, .165, zi+.070)], .0170) for v, k in V[4:]], I(np.hypot(y-.165, z-zi-.095)-.036, slab(x, -.175, .195), r=.02), I(np.hypot(y-.165, z-zi-.095)-.027, slab(x, .18, .245)), *[I(rect(x, z, v, zi, .025, .021, .005), slab(y, .080, .089)) for v, k in V[4:]], r=.008), ((-.18, .25), (.076, .206), (.215, .380)), .003, False, tris=36000)
    M.add('schlauch', 'black', lambda x, y, z: U(*[np.hypot(np.hypot(y-.165, z-zi-.095)-.029, x-.215-k*.008)-.004 for k in range(5)]), ((.205, .255), (.128, .202), (.30, .38)), .0022, False, tris=9000)
    finish(M, 'models/m10')

def neu():
    M = Model(); X = [.1365-.091*i for i in range(4)]; B = .041; DK = .2175; BH, E, bores = unten(M, X, B, DK, .027, .096, .072, 'castneu')
    M.add('liner', 'steel', lambda x, y, z: I(slab(bores(x, y, B), 0, .0018), slab(z, .062, DK), .001-y), ((-E, E), (0, .049), (.058, DK+.004)), .0014, False, tris=14000)
    VX = [(c+s) for c in X for s in (-.0160, .0160)]; yc = .054; H1 = .309
    def roof(x, y, z):
        k = .0095*np.clip(1-abs(y)/.036, 0, 1); d = I(slab(x, -E, E), slab(y, -.0, .055), slab(z, DK+.002, DK+.0095+k)); d = S(d, I(bores(x, y, B-.001), z-DK-.004-k))
        for v in VX: d = S(d, np.hypot(x-v, y-.0180)-.0130)
        return S(d, *[np.hypot(x-c, y)-.006 for c in X])
    M.add('roof', 'castneu', roof, ((-E-.004, E+.004), (-.002, .058), (DK-.002, DK+.026)), .0017, False, tris=20000)
    def head(x, y, z):
        d = I(slab(x, -E, E), slab(z, DK+.003, H1), slab(y, .02, .088), r=.005)
        for v in VX: d = S(d, tube(x, y, z, [(v, .020, DK+.012), (v, .042, DK+.034), (v, .10, DK+.050)], .0115))
        return S(d, I(slab(x, -E+.008, E-.008), y-.076, H1-.028-z))
    cutpart(M, 'head', 'castneu', head, ((-E-.004, E+.004), (yc, .094), (DK, H1+.004)), yc, .0021, 40000)
    M.add('bridge', 'alu2', lambda x, y, z: S(I(minr([abs(x-b)-.0055 for b in (.176, 0, -.176)]), poly(y, z, [(.02, .312, .004), (.088, .308, .006), (.088, .354, .012), (.046, .362, .012), (.02, .336, .008)])), np.hypot(y-.0640, z-.3396)-.0128), ((-E, E), (.015, .092), (.300, .366)), .0016, False, tris=14000)
    def cover(x, y, z): return S(I(slab(x, -E, E), abs(y)-.100, slab(z, H1, .432), r=.018), I(slab(x, -E+.004, E-.004), abs(y)-.096, slab(z, .27, .428), r=.014))
    cutpart(M, 'cover', 'orangepaint', cover, ((-E-.004, E+.004), (.070, .106), (H1-.004, .436)), .078, .0024, 12000)
    # Kruemmer mit zwei getrennten Kanaelen (Zylinder 1+4 und 2+3) und Turbinengehaeuse mit zwei Spiralen; Achse x, Mitte y=TY z=TZ
    TY, TZ, ze = .185, .175, DK+.050
    def spir(cx):
        def f(x, y, z, g):
            a = (-(np.arctan2(z-TZ, TY-y)-np.pi/2)) % (2*np.pi); rr = .007+.0085*a/(2*np.pi); return np.hypot(np.hypot(y-TY, z-TZ)-.040-rr*.7, (x-cx))-rr+g
        return f
    A1, A2 = spir(-.036), spir(-.012)
    def paar(ids, cx, h): return lambda x, y, z: U(*[tube(x, y, z, [(X[i], .088, ze), (X[i], .108, ze), (mix(X[i], cx, .45), .124, ze+h*.5), (cx, .137, ze+h), (cx, TY-.046, TZ+.055), (cx, TY-.046, TZ+.012)], .0125) for i in ids], *[I(rect(x, z, X[i], ze, .021, .017, .005), slab(y, .088, .096)) for i in ids], r=.008)
    M.add('T_paar14', 'rust', paar((0, 3), -.036, .018), ((-.17, .17), (.084, .16), (.17, .315)), .0026, False, tris=30000)
    M.add('T_paar23', 'rust', paar((1, 2), -.012, -.004), ((-.08, .08), (.084, .16), (.17, .295)), .0026, False, tris=24000)
    def tur(x, y, z):
        ry = np.hypot(y-TY, z-TZ); o = U(A1(x, y, z, 0), A2(x, y, z, 0), I(ry-.046, slab(x, -.050, .002)), r=.005); return S(o, A1(x, y, z, .0035), A2(x, y, z, .0035), I(ry-.0385, slab(x, -.0485, -.0245)), I(ry-.0385, slab(x, -.0225, .0)), I(ry-.026, slab(x, -.10, .01)))
    M.add('T_turbine', 'rust', tur, ((-.056, .010), (TY-.068, TY+.068), (TZ-.068, TZ+.068)), .0018, False, tris=40000)
    M.add('T_aus', 'rust', lambda x, y, z: S(I(np.hypot(y-TY, z-TZ)-.030, slab(x, -.095, -.048)), np.hypot(y-TY, z-TZ)-.0265), ((-.10, -.044), (TY-.034, TY+.034), (TZ-.034, TZ+.034)), .002, False, tris=9000)
    def vc(x, y, z, g): a = (np.arctan2(z-TZ, TY-y)-np.pi/2) % (2*np.pi); rr = .008+.011*a/(2*np.pi); return np.hypot(np.hypot(y-TY, z-TZ)-.034-rr*.6, x-.075)-rr+g
    def com(x, y, z): ry = np.hypot(y-TY, z-TZ); return S(U(vc(x, y, z, 0), I(ry-.032, slab(x, .065, .130)), I(ry-.036, slab(x, .052, .086)), r=.006), vc(x, y, z, .004), I(ry-.0282, slab(x, .060, .15)))
    M.add('T_comp', 'alu2', com, ((.046, .136), (TY-.07, TY+.07), (TZ-.07, TZ+.07)), .0018, False, tris=30000)
    M.add('T_center', 'castneu', lambda x, y, z: S(U(I(np.hypot(y-TY, z-TZ)-.024, slab(x, .0, .056), r=.003), I(rect(x, y, .028, TY, .012, .012, .003), slab(z, TZ+.01, TZ+.036))), np.hypot(y-TY, z-TZ)-.006), ((-.004, .06), (TY-.028, TY+.028), (TZ-.028, TZ+.04)), .0015, False)
    finish(M, 'models/b48')
if __name__ == '__main__': {'alt': alt, 'neu': neu}[sys.argv[1]]()
