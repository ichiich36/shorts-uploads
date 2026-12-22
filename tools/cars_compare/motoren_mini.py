"""Zwei Mini-Motoren als Schnittmodelle: BMC A-Serie 848 (1959, Vierzylinder mit Getriebe in der Oelwanne) und B38 1.5 (heute, Dreizylinder).
Masse: A-Serie 62,9 x 68,3 mm; B38 = 82 x 94,6 mm, Zylinderabstand 91 mm (BMW ST1405). Kurbelwelle = x-Achse bei z=0, vorne = +x. Bewegliches: motor/mini.js, motor/bmw.js."""
import sys, bpy
from teile import *
from motoren import finish, cutpart
from motoren_r4 import unten, mix, minr

def alt():
    M = Model(); X = [.123-.082*i for i in range(4)]; B = .03145; DK = .220; BH, E, bores = unten(M, X, B, DK, .025, .088, .062, 'castold'); M.parts = [p for p in M.parts if p['name'] not in ('pan', 'pan_cut', 'oil')]
    H0, H1 = DK+.003, DK+.074; V = [(X[0]+.0165, 0), (X[0]-.0165, 1), (X[1]+.0165, 1), (X[1]-.0165, 0), (X[2]+.0165, 0), (X[2]-.0165, 1), (X[3]+.0165, 1), (X[3]-.0165, 0)]
    # Getriebegehaeuse statt Oelwanne: Motor und Zahnraeder teilen sich das Oel
    def case(x, y, z):
        o = I(slab(x, -E+.002, E-.002), abs(y)-.098+.10*np.clip(-.16-z, 0, 1), slab(z, -.222, -.053), r=.020); i = I(slab(x, -E+.009, E-.009), abs(y)-.090+.10*np.clip(-.16-z, 0, 1), slab(z, -.215, -.03), r=.016)
        return U(S(o, i), S(I(minr([abs(x-b)-.0045 for b in (.090, -.100)]), abs(y)-.092, slab(z, -.216, -.066)), np.hypot(y, z+.110)-.013, np.hypot(y, z+.170)-.012), I(slab(x, -E, E), abs(y)-.104, abs(z+.058)-.005))
    cutpart(M, 'case', 'castneu', case, ((-E-.002, E+.002), (0, .108), (-.226, -.048)), 0, .0024, 40000)
    M.add('oil', 'oil', lambda x, y, z: I(slab(x, -E+.010, E-.010), slab(y, .002, .080), slab(z, -.213, -.140)), ((-E, E), (0, .09), (-.218, -.135)), .004, False)
    def head(x, y, z):
        d = I(slab(x, -E, E), slab(z, H0, H1), slab(y, -.07, .070), r=.005)
        for c in X: d = S(d, I(np.sqrt(((x-c)/.0335)**2+(y/.028)**2+((z-H0)/.013)**2)-1.)*.012)
        for v, k in V: d = S(d, tube(x, y, z, [(v, 0, H0+.006), (v, .010, H0+.026), (v, .040, H0+.036), (v, .10, H0+.036)], .0118 if k else .0108), np.hypot(x-v, y)-.0044, r=.003)
        return d
    cutpart(M, 'head', 'castold', head, ((-E-.004, E+.004), (0, .076), (DK, H1+.004)), 0, .0022, 50000)
    M.add('gasket', 'copper', lambda x, y, z: S(I(slab(x, -E, E), slab(y, .0, .068), slab(z, DK-.001, DK+.004)), bores(x, y, B+.001)), ((-E-.004, E+.004), (-.002, .072), (DK-.004, DK+.007)), .002, False, tris=9000)
    def cov(g): return lambda x, y, z: I(slab(x, -E+.004+g, E-.004-g), abs(y)-.056+g+.3*np.clip(z-H1-.05, 0, 1), slab(z, H1-(.05 if g else 0), H1+.098-g), r=.018)
    co, ci = cov(0), cov(.0035)
    cutpart(M, 'cover', 'bluepaint', lambda x, y, z: U(S(co(x, y, z), ci(x, y, z)), I(slab(x, -E+.002, E-.002), slab(y, .050, .066), slab(z, H1, H1+.005))), ((-E, E), (0, .070), (H1-.004, H1+.102)), .034, .0026, 16000)
    zi = H0+.036; EXH = [v for v, k in V if not k]; INL = [v for v, k in V if k]; yc = .165
    M.add('exhaust', 'rust', lambda x, y, z: U(*[tube(x, y, z, [(v, .068, zi), (v, .095, zi-.004), (mix(v, 0, .4), .112, zi-.045), (0, .116, zi-.105)], .0135) for v in EXH], capsule(x, y, z, (0, .116, zi-.105), (0, .116, -.04), .018), r=.010), ((-.17, .17), (.066, .145), (-.06, .29)), .003, False, tris=26000)
    M.add('intake', 'alu2', lambda x, y, z: U(*[tube(x, y, z, [(v, .068, zi), (v, .092, zi+.010), (v*.6, .118, zi+.020), (0, .132, zi+.022)], .0130) for v in INL], I(rect(x, z, 0, zi+.022, .034, .028, .008), slab(y, .130, .142)), r=.010), ((-.09, .09), (.066, .148), (.23, .31)), .0026, False, tris=20000)
    zc = zi+.022
    M.add('carb', 'alu2', lambda x, y, z: S(U(I(rect(x, z, 0, zc, .030, .026, .008), slab(y, .142, .205)), I(np.hypot(x, y-yc-.006)-.034, slab(z, zc+.022, zc+.042), r=.004), I(np.hypot(x, y-yc-.006)-.016, slab(z, zc+.03, zc+.100), r=.006), I(np.hypot(x+.045, y-yc)-.021, slab(z, zc-.040, zc+.012), r=.005), r=.004), I(np.hypot(x, z-zc)-.0165, slab(y, .13, .25))), ((-.070, .038), (.138, .212), (zc-.045, zc+.105)), .0018, False, tris=24000)
    M.add('filter', 'bluepaint', lambda x, y, z: S(U(I(np.hypot(x+.06, z-zc-.012)-.070, slab(y, .205, .262), r=.010), capsule(x, y, z, (-.06, .235, zc+.06), (-.17, .235, zc+.085), .018)), np.hypot(np.hypot(y-.235, z-zc-.085)-0, 0)-.0145 if False else I(np.hypot(y-.235, z-zc-.085-(x+.17)*.23)-.014, x+.12)), ((-.20, .02), (.20, .27), (zc-.065, zc+.11)), .0024, False, tris=16000)
    M.add('verteiler', 'black', lambda x, y, z: U(I(np.hypot(x-.03, y+.0-.0-.100)-.016, slab(z, .06, .115)), I(np.hypot(x-.03, y-.100)-.026, slab(z, .115, .148), r=.006)), ((.0, .06), (.07, .13), (.056, .152)), .002, False, tris=6000)
    finish(M, 'models/aserie')

def neu():
    M = Model(); X = [.091-.091*i for i in range(3)]; B = .041; DK = .2175; BH, E, bores = unten(M, X, B, DK, .027, .096, .072, 'castneu')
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
    M.add('bridge', 'alu2', lambda x, y, z: S(I(minr([abs(x-b)-.0055 for b in (.1315, -.1315)]), poly(y, z, [(.02, .312, .004), (.088, .308, .006), (.088, .354, .012), (.046, .362, .012), (.02, .336, .008)])), np.hypot(y-.0640, z-.3396)-.0128), ((-E, E), (.015, .092), (.300, .366)), .0016, False, tris=14000)
    def cover(x, y, z): return S(I(slab(x, -E, E), abs(y)-.100, slab(z, H1, .432), r=.018), I(slab(x, -E+.004, E-.004), abs(y)-.096, slab(z, .27, .428), r=.014))
    cutpart(M, 'cover', 'orangepaint', cover, ((-E-.004, E+.004), (.070, .106), (H1-.004, .436)), .078, .0024, 12000)
    # Kruemmer und Turbinengehaeuse in einem Teil; Achse x, Mitte y=TY z=TZ
    TY, TZ, ze = .185, .175, DK+.050; CX = -.024
    def A(x, y, z, g): a = (-(np.arctan2(z-TZ, TY-y)-np.pi/2)) % (2*np.pi); rr = .008+.013*a/(2*np.pi); return np.hypot(np.hypot(y-TY, z-TZ)-.040-rr*.6, x-CX)-rr+g
    M.add('T_kruemmer', 'rust', lambda x, y, z: U(*[tube(x, y, z, [(c, .088, ze), (c, .112, ze), (mix(c, CX, .5), .128, ze+.002), (CX, .138, ze-.006), (CX, TY-.047, TZ+.050), (CX, TY-.047, TZ+.012)], .0150) for c in X], *[I(rect(x, z, c, ze, .023, .018, .005), slab(y, .088, .096)) for c in X], r=.010), ((-.13, .13), (.084, .165), (.17, .30)), .0026, False, tris=36000)
    def tur(x, y, z):
        ry = np.hypot(y-TY, z-TZ); o = U(A(x, y, z, 0), I(ry-.046, slab(x, -.050, .002)), r=.005); return S(o, A(x, y, z, .0035), I(ry-.0385, slab(x, -.0485, .0)), I(ry-.026, slab(x, -.10, .01)))
    M.add('T_turbine', 'rust', tur, ((-.060, .010), (TY-.070, TY+.070), (TZ-.070, TZ+.070)), .0018, False, tris=40000)
    M.add('T_aus', 'rust', lambda x, y, z: S(I(np.hypot(y-TY, z-TZ)-.030, slab(x, -.095, -.048)), np.hypot(y-TY, z-TZ)-.0265), ((-.10, -.044), (TY-.034, TY+.034), (TZ-.034, TZ+.034)), .002, False, tris=9000)
    def vc(x, y, z, g): a = (np.arctan2(z-TZ, TY-y)-np.pi/2) % (2*np.pi); rr = .008+.011*a/(2*np.pi); return np.hypot(np.hypot(y-TY, z-TZ)-.034-rr*.6, x-.075)-rr+g
    def com(x, y, z): ry = np.hypot(y-TY, z-TZ); return S(U(vc(x, y, z, 0), I(ry-.032, slab(x, .065, .130)), I(ry-.036, slab(x, .052, .086)), r=.006), vc(x, y, z, .004), I(ry-.0282, slab(x, .060, .15)))
    M.add('T_comp', 'alu2', com, ((.046, .136), (TY-.07, TY+.07), (TZ-.07, TZ+.07)), .0018, False, tris=30000)
    M.add('T_center', 'castneu', lambda x, y, z: S(U(I(np.hypot(y-TY, z-TZ)-.024, slab(x, .0, .056), r=.003), I(rect(x, y, .028, TY, .012, .012, .003), slab(z, TZ+.01, TZ+.036))), np.hypot(y-TY, z-TZ)-.006), ((-.004, .06), (TY-.028, TY+.028), (TZ-.028, TZ+.04)), .0015, False)
    finish(M, 'models/b38')
if __name__ == '__main__': {'alt': alt, 'neu': neu}[sys.argv[1]]()
