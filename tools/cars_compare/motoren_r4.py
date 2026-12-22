"""Zwei Golf-Vierzylinder als Schnittmodelle: 1.5 (1974) und 1.5 TSI (heute). Laengs durch die Zylindermitte geschnitten, Kamera auf Seite -y.
Masse: 1974 = 76,5 x 80 mm, Zylinderabstand 88 mm (auto-data.net, Wikipedia EA827); TSI = 74,5 x 85,9 mm (VW SSP 821223). Kurbelwelle = x-Achse bei z=0, vorne (Zahnriemen) = +x.
Bewegliches: motor/r4.js."""
import sys, bpy
from teile import *
from motoren import finish, cutpart
def mix(a, b, t): return a+(b-a)*np.clip(t, 0, 1)
def minr(L): return np.minimum.reduce(L)

def unten(M, X, B, DK, rm, w0, w1, mat, bw=.0085):
    """Block, Oelwanne und Oel: fuer beide Motoren gleich aufgebaut."""
    a = X[0]-X[1]; BH = [X[0]+a/2]+[(X[i]+X[i+1])/2 for i in range(len(X)-1)]+[X[-1]-a/2]; E = BH[0]+.008; bores = lambda x, y, r: minr([np.hypot(x-c, y)-r for c in X])
    def block(x, y, z):
        d = I(slab(x, -E, E), slab(z, -.052, DK), abs(y)-mix(w0, w1, (z-.055)/.05), r=.006)
        d = U(d, I(minr([abs(x-b)-.0045 for b in BH]), abs(y)-mix(w0+.007, w1+.006, (z-.055)/.05), slab(z, -.045, DK-.012), r=.002), I(slab(x, -E, E), abs(y)-w1-.007, abs(z-.145)-.004))
        d = S(d, I(bores(x, y, B), .06-z)); d = S(d, I(-bores(x, y, B+.0055), slab(x, -E+.008, E-.008), abs(y)-w1+.009, slab(z, .112, DK-.012), r=.004))
        cav = np.maximum(I(slab(x, -E+.008, E-.008), abs(y)-w0+.010, z-.072), -minr([abs(x-b)-bw for b in BH])); return S(S(d, cav, r=.004), np.hypot(y, z)-rm-.001)
    cutpart(M, 'block', mat, block, ((-E-.008, E+.008), (0, w0+.012), (-.058, DK+.006)), 0, .0024, 60000)
    def pan(x, y, z): b = -.142+.045*np.clip((x-.0)/.06, 0, 1); return S(I(slab(x, -E+.002, E-.002), abs(y)-w0+.004, slab(z, b, -.053), r=.016), I(slab(x, -E+.006, E-.006), abs(y)-w0+.008, slab(z, b+.004, -.03), r=.012))
    cutpart(M, 'pan', 'dark', pan, ((-E, E), (0, w0), (-.148, -.048)), 0, .0026, 12000)
    M.add('oil', 'oil', lambda x, y, z: I(slab(x, -E+.007, E-.007), slab(y, .002, w0-.009), slab(z, -.137+.045*np.clip(x/.06, 0, 1), -.100)), ((-E, E), (0, w0), (-.142, -.095)), .004, False)
    return BH, E, bores

def alt():
    M = Model(); X = [.132-.088*i for i in range(4)]; B = .03825; DK = .212; BH, E, bores = unten(M, X, B, DK, .027, .098, .070, 'castold')
    V = [(X[0]+.0205, 0), (X[0]-.0205, 1), (X[1]+.0205, 0), (X[1]-.0205, 1), (X[2]+.0205, 1), (X[2]-.0205, 0), (X[3]+.0205, 1), (X[3]-.0205, 0)]      # 0 Auslass, 1 Einlass
    H0, H1 = DK+.003, DK+.092
    def head(x, y, z):
        d = I(slab(x, -E, E), slab(z, H0, H1), slab(y, -.07, .078), r=.005)
        for c in X: d = S(d, I(np.sqrt(((x-c)/.0385)**2+(y/.036)**2+((z-H0)/.013)**2)-1.)*.012)
        for v, k in V:                                                    # beide Kanaele biegen zur selben Seite ab
            zz = H0+(.046 if k else .030); d = S(d, tube(x, y, z, [(v, 0, H0+.006), (v, .010, H0+.026), (v, .045, zz), (v, .10, zz)], .0135 if k else .0125), np.hypot(x-v, y)-.0044, r=.003)
            d = S(d, I(np.hypot(x-v, y)-.0185, H0+.058-z))                 # Tassenstoessel-Bohrung
        return S(d, I(slab(x, -E+.008, E-.008), abs(y)-.050, z-H1+.012, H1-.024-z) if False else I(slab(x, -E+.008, E-.008), abs(y)-.044, H1-.012-z))
    cutpart(M, 'head', 'castneu', head, ((-E-.004, E+.004), (0, .082), (DK, H1+.004)), 0, .0022, 60000)
    M.add('gasket', 'copper', lambda x, y, z: S(I(slab(x, -E, E), slab(y, .0, .076), slab(z, DK-.001, DK+.004)), bores(x, y, B+.001)), ((-E-.004, E+.004), (-.002, .08), (DK-.004, DK+.007)), .002, False, tris=9000)
    CZ = DK+.121
    def bridge(x, y, z): return S(I(minr([abs(x-b)-.006 for b in (BH[0]-.010, BH[1], BH[2], BH[3], BH[4]+.010)]), poly(y, z, [(-.030, H1-.014, .003), (.030, H1-.014, .003), (.026, CZ+.010, .012), (.0, CZ+.022, .012), (-.026, CZ+.010, .012)])), np.hypot(y, z-CZ)-.0135)
    M.add('bridge', 'alu2', bridge, ((-E, E), (-.034, .034), (H1-.018, CZ+.026)), .0016, False, tris=22000)
    def cover(x, y, z): o = I(slab(x, -E, E), abs(y)-.060+.25*np.clip(z-CZ, 0, 1), slab(z, H1, CZ+.052), r=.016); return S(o, I(slab(x, -E+.004, E-.004), abs(y)-.056+.25*np.clip(z-CZ, 0, 1), slab(z, H1-.05, CZ+.048), r=.013))
    cutpart(M, 'cover', 'bluepaint', lambda x, y, z: U(cover(x, y, z), I(slab(x, -E, E), slab(y, .050, .070), slab(z, H1, H1+.005))), ((-E-.004, E+.004), (0, .074), (H1-.004, CZ+.056)), .030, .0026, 16000)
    # Kruemmer und Saugrohr uebereinander auf derselben Seite, darauf der Vergaser
    EXH = [v for v, k in V if not k]; INL = [v for v, k in V if k]; ze, zi = H0+.030, H0+.046; yc = .170
    M.add('exhaust', 'rust', lambda x, y, z: U(*[tube(x, y, z, [(v, .076, ze), (v, .105, ze-.004), (mix(v, 0, .35), .125, ze-.045), (0, .128, ze-.105)], .0155) for v in EXH], capsule(x, y, z, (0, .128, ze-.105), (0, .128, -.06), .021), *[I(rect(x, z, v, ze, .024, .019, .005), slab(y, .078, .086)) for v in EXH], r=.010), ((-.19, .19), (.074, .16), (-.08, .28)), .0032, False, tris=30000)
    M.add('intake', 'alu2', lambda x, y, z: U(*[tube(x, y, z, [(v, .076, zi), (v, .100, zi+.010), (v*.62, .140, zi+.034), (0, yc, zi+.046)], .0165) for v in INL], I(rect(x, y, 0, yc, .042, .036, .01), slab(z, zi+.045, zi+.070), r=.004), *[I(rect(x, z, v, zi, .024, .019, .005), slab(y, .078, .086)) for v in INL], r=.010), ((-.17, .17), (.074, .215), (.235, .335)), .003, False, tris=30000)
    zc = zi+.070
    M.add('carb', 'alu2', lambda x, y, z: S(U(I(rect(x, y, 0, yc, .034, .030, .008), slab(z, zc, zc+.074), r=.003), I(rect(x, y, .050, yc, .030, .026, .008), slab(z, zc+.022, zc+.066), r=.004), I(np.hypot(x, y-yc)-.036, slab(z, zc+.066, zc+.080)), capsule(x, y, z, (-.055, yc, zc+.030), (-.03, yc, zc+.030), .013), r=.004), np.hypot(x, y-yc)-.021), ((-.072, .085), (yc-.04, yc+.04), (zc-.003, zc+.084)), .0017, False, tris=24000)
    def filt(x, y, z):
        r = np.hypot(x, y-yc); return S(U(I(r-.098, slab(z, zc+.080, zc+.140), r=.012), I(r-.014, slab(z, zc+.13, zc+.150), r=.003), I(rect(x, z, .10, zc+.108, .07, .020, .008), abs(y-yc)-.024)), I(rect(x, z, .15, zc+.108, .08, .017, .008), abs(y-yc)-.021), I(r-.093, slab(z, zc+.084, zc+.136), r=.009), I(r-.025, slab(z, zc+.07, zc+.10)))
    M.add('filter', 'bluepaint', filt, ((-.104, .176), (yc-.104, yc+.104), (zc+.076, zc+.154)), .0024, False, tris=20000)
    # Verteiler
    M.add('verteiler', 'black', lambda x, y, z: U(I(np.hypot(x-.115, y-.112)-.019, slab(z, .09, .150)), I(np.hypot(x-.115, y-.112)-.029, slab(z, .150, .185), r=.006), *[I(np.hypot(x-.115-.018*np.cos(a), y-.112-.018*np.sin(a))-.0055, slab(z, .18, .200)) for a in np.arange(4)*np.pi/2]), ((.08, .15), (.08, .145), (.086, .204)), .0017, False, tris=12000)
    finish(M, 'models/r4_alt')

def neu():
    M = Model(); X = [.123-.082*i for i in range(4)]; B = .03725; DK = .214; BH, E, bores = unten(M, X, B, DK, .025, .092, .068, 'castneu')
    M.add('liner', 'steel', lambda x, y, z: I(slab(bores(x, y, B), 0, .0018), slab(z, .062, DK), .001-y), ((-E, E), (0, .045), (.058, DK+.004)), .0013, False, tris=14000)
    VX = [(c+s) for c in X for s in (-.0145, .0145)]; CY, CZ = .0637, .3361
    def roof(x, y, z):
        k = .0095*np.clip(1-abs(y)/.032, 0, 1); d = I(slab(x, -E, E), slab(y, -.0, .052), slab(z, DK+.002, DK+.0095+k)); d = S(d, I(bores(x, y, B-.001), z-DK-.004-k))
        for v in VX: d = S(d, np.hypot(x-v, y-.0180)-.0120)
        return S(d, *[np.hypot(x-c, y)-.006 for c in X])
    M.add('roof', 'castneu', roof, ((-E-.004, E+.004), (-.002, .056), (DK-.002, DK+.026)), .0016, False, tris=20000)
    yc = .054; H1 = .306
    def head(x, y, z):
        d = I(slab(x, -E, E), slab(z, DK+.003, H1), slab(y, .02, .086), r=.005)
        for v in VX: d = S(d, tube(x, y, z, [(v, .020, DK+.012), (v, .042, DK+.034), (v, .10, DK+.056)], .0115))
        return S(d, I(slab(x, -E+.008, E-.008), y-.074, H1-.028-z))
    cutpart(M, 'head', 'castneu', head, ((-E-.004, E+.004), (yc, .092), (DK, H1+.004)), yc, .0021, 40000)
    P = [(-.05, .318, 0), (.036, .318, .008), (.036, .304, .003), (.088, .304, .006), (.088, .350, .012), (.046, .361, .012), (.030, .336, .008), (-.05, .336, 0)]
    M.add('bridge', 'alu2', lambda x, y, z: S(I(minr([abs(x-b)-.0055 for b in (.158, 0, -.158)]), poly(abs(y), z, P)), np.hypot(abs(y)-CY, z-CZ)-.0128), ((-E, E), (-.092, .092), (.300, .366)), .0016, False, tris=20000)
    def cover(x, y, z): o = I(slab(x, -E, E), abs(y)-.094, slab(z, H1, .392), r=.016); return S(o, I(slab(x, -E+.004, E-.004), abs(y)-.090, slab(z, .27, .388), r=.012))
    cutpart(M, 'cover', 'orangepaint', cover, ((-E-.004, E+.004), (.070, .10), (H1-.004, .396)), .078, .0024, 12000)
    M.add('intake', 'black', lambda x, y, z: U(I(np.hypot(y-.190, z-.240)-.044, slab(x, -.165, .165), r=.02), *[tube(x, y, z, [(c, .088, .268), (c, .135, .288), (c, .180, .268)], .019) for c in X], I(np.hypot(y-.19, z-.24)-.030, slab(x, -.215, -.13), r=.004), r=.010), ((-.22, .17), (.084, .24), (.19, .312)), .003, False, tris=26000)
    # Turbolader mit verstellbaren Leitschaufeln: Turbinengehaeuse vorne (zur Kamera, -x-Seite) offen; Achse x, Mitte y=TY z=TZ
    TY, TZ = -.175, .185
    def volute(cx, R0, r0, r1, a0, sg):
        def f(x, y, z, g):
            a = (sg*(np.arctan2(z-TZ, y-TY)-a0)) % (2*np.pi); rr = r0+(r1-r0)*a/(2*np.pi); return np.hypot(np.hypot(y-TY, z-TZ)-R0-rr*.6, x-cx)-rr+g
        return f
    vt, vc = volute(-.055, .044, .008, .018, np.pi/2, -1), volute(.060, .033, .008, .019, np.pi/2, 1)
    def tur(x, y, z):
        ry = np.hypot(y-TY, z-TZ); o = U(vt(x, y, z, 0), I(ry-.052, slab(x, -.066, -.036)), r=.006); o = U(o, capsule(x, y, z, (-.055, TY+.042, TZ+.045), (-.035, -.085, .262), .021), r=.008)
        return S(o, vt(x, y, z, .0042), I(ry-.0475, slab(x, -.10, -.045)), capsule(x, y, z, (-.055, TY+.042, TZ+.045), (-.030, -.06, .275), .0165), -.057-x if False else I(ry-.070, x+.0585))
    M.add('T_turbine', 'rust', tur, ((-.085, -.02), (TY-.09, -.066), (.095, .295)), .0019, False, tris=40000)
    def com(x, y, z):
        ry = np.hypot(y-TY, z-TZ); o = U(vc(x, y, z, 0), I(ry-.032, slab(x, .05, .115)), I(ry-.036, slab(x, .036, .072)), r=.006); o = U(o, capsule(x, y, z, (.060, TY-.02, TZ+.05), (.060, TY-.02, TZ+.115), .018), r=.006)
        return S(o, vc(x, y, z, .004), I(ry-.0282, slab(x, .045, .13)), capsule(x, y, z, (.060, TY-.02, TZ+.05), (.060, TY-.02, TZ+.14), .0145))
    M.add('T_comp', 'alu2', com, ((.03, .12), (TY-.085, -.10), (.11, .305)), .0018, False, tris=32000)
    M.add('T_center', 'castneu', lambda x, y, z: S(U(I(np.hypot(y-TY, z-TZ)-.024, slab(x, -.036, .038), r=.003), I(np.hypot(y-TY, z-TZ)-.012, slab(x, -.01, .01), TZ-z+.0) if False else I(rect(x, y, 0, TY, .012, .012, .003), slab(z, TZ+.01, TZ+.036))), np.hypot(y-TY, z-TZ)-.006), ((-.04, .042), (TY-.028, TY+.028), (TZ-.028, TZ+.04)), .0015, False)
    finish(M, 'models/r4_neu')
if __name__ == '__main__': {'alt': alt, 'neu': neu}[sys.argv[1]]()
