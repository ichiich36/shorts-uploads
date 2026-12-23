"""Zwei Civic-Vierzylinder als Schnittmodelle: EB1 1.2 (1973, 70 x 76 mm) und 2.0 Atkinson (Civic Hybrid heute, 81 x 96,7 mm). Laengsschnitt durch die Zylindermitte, Kamera auf Seite -y.
Quellen: en.wikipedia.org/wiki/Honda_E_engine, hondanews.com. EB1: Zahnriemen, Einlass hinten, Auslass vorn (1stgencivic.com). Kurbelwelle = x-Achse bei z=0, Riemen/Kette = +x.
Bewegliches und die beiden Antriebe (4-Gang-Getriebe, Zwei-Motoren-Hybrid): motor/civic.js."""
import sys, bpy
from teile import *
import motoren
from motoren import finish, cutpart
from motoren_r4 import unten, mix, minr

def alt():
    M = Model(); X = [.126-.084*i for i in range(4)]; B = .035; DK = .212; BH, E, bores = unten(M, X, B, DK, .027, .092, .064, 'castneu')
    H0, H1 = DK+.003, DK+.050; CY = .297; dv = .0165
    M.add('liner', 'steel', lambda x, y, z: I(slab(bores(x, y, B), 0, .0022), slab(z, .062, DK), .001-y), ((-E, E), (0, .042), (.058, DK+.004)), .0014, False, tris=14000)
    def head(x, y, z):
        d = I(slab(x, -E, E), slab(z, H0, H1), slab(y, -.07, .074), r=.005)
        for c in X: d = S(d, I(np.sqrt(((x-c)/.0342)**2+(y/.036)**2+((z-H0)/.018)**2)-1.)*.015); d = S(d, tube(x, y, z, [(c+dv, .020, H0+.008), (c+dv, .036, H0+.026), (c+dv, .11, H0+.028)], .0130), r=.003)
        return S(d, I(slab(x, -E+.008, E-.008), abs(y)-.060, H1-.008-z))
    cutpart(M, 'head', 'castneu', head, ((-E-.004, E+.004), (0, .080), (DK, H1+.004)), 0, .0022, 50000)
    M.add('gasket', 'copper', lambda x, y, z: S(I(slab(x, -E, E), slab(y, .0, .070), slab(z, DK-.001, DK+.004)), bores(x, y, B+.001)), ((-E-.004, E+.004), (-.002, .074), (DK-.004, DK+.007)), .002, False, tris=9000)
    def bridge(x, y, z): return S(I(minr([abs(x-b)-.0052 for b in (BH[0]-.012, BH[1], BH[2], BH[3], BH[4]+.012)]), poly(abs(y), z, [(-.05, H1-.010, 0), (.046, H1-.010, .004), (.044, CY+.022, .010), (.030, CY+.029, .010), (.018, CY+.018, .006), (-.05, CY+.018, .006)])), np.hypot(y, z-CY)-.0135)
    M.add('bridge', 'alu2', bridge, ((-E, E), (-.05, .05), (H1-.014, CY+.034)), .0017, False, tris=24000)
    def cov(g): return lambda x, y, z: I(slab(x, -E+g, E-g), abs(y)-.072+g+.55*np.clip(z-CY-.012, 0, 1), slab(z, H1-(.05 if g else 0), CY+.054-g), r=.014)
    co, ci = cov(0), cov(.004)
    cutpart(M, 'cover', 'bluepaint', lambda x, y, z: U(S(co(x, y, z), ci(x, y, z)), I(slab(x, -E, E), slab(y, .060, .080), slab(z, H1, H1+.005))), ((-E-.004, E+.004), (0, .084), (H1-.004, CY+.060)), .030, .0026, 18000)
    zi = H0+.028; yc = .165
    M.add('intake', 'alu2', lambda x, y, z: U(*[tube(x, y, z, [(c+dv, .072, zi), (c+dv, .098, zi+.008), ((c+dv)*.6, .138, zi+.026), (0, yc, zi+.036)], .0150) for c in X], I(rect(x, y, 0, yc, .036, .032, .01), slab(z, zi+.034, zi+.056), r=.004), r=.010), ((-.17, .17), (.070, .205), (.215, .305)), .003, False, tris=30000)
    zc = zi+.056
    M.add('carb', 'alu2', lambda x, y, z: S(U(I(rect(x, y, 0, yc, .032, .028, .008), slab(z, zc, zc+.066), r=.003), I(rect(x, y, .045, yc, .026, .024, .008), slab(z, zc+.020, zc+.060), r=.004), I(np.hypot(x, y-yc)-.034, slab(z, zc+.058, zc+.072)), r=.004), np.hypot(x, y-yc)-.018), ((-.040, .076), (yc-.038, yc+.038), (zc-.003, zc+.076)), .0017, False, tris=20000)
    M.add('filter', 'bluepaint', lambda x, y, z: S(U(I(np.hypot(x, y-yc)-.092, slab(z, zc+.072, zc+.126), r=.012), I(np.hypot(x, y-yc)-.013, slab(z, zc+.12, zc+.136), r=.003), capsule(x, y, z, (-.05, yc, zc+.10), (-.175, yc, zc+.10), .021)), I(np.hypot(y-yc, z-zc-.10)-.017, x+.12)), ((-.20, .10), (yc-.10, yc+.10), (zc+.068, zc+.14)), .0024, False, tris=20000)
    finish(M, 'models/eb1')
if __name__ == '__main__': {'alt': alt, 'neu': lambda: motoren.neu(B=.0405, vs=.0180, turbo=False, ziel='models/civic_neu')}[sys.argv[1]]()
