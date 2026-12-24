"""Zwei Charger-V8 als Schnittmodelle: 440 Magnum (1969) und 6.2 Hemi mit Kompressor (Hellcat). Beide mit einer Nockenwelle im V und 16 Stoesselstangen.
Masse: 440 = 109,7 x 95,3 mm, 7206 cm3 (macsmotorcitygarage.com), Zylinderabstand 121,9, Pleuel 171,9, Deck 272,4 mm. Hemi = 103,9 x 90,9 mm, 6166 cm3, Kompressor 2380 cm3, 80 kPa, Uebersetzung 2,36, hoechstens 14600/min (mobilityengineeringtech.com), Zylinderabstand 113,3, Pleuel 157, Deck 235 mm.
Koordinaten wie motoren_v8.py: Kurbelwelle = x-Achse bei z=0, je Bank h (Zylinderrichtung) und q (zur Motormitte positiv). Bewegliches: motor/v8.js, motor/charger.js."""
import sys, bpy
from teile import *
from motoren import finish
from motoren_v8 import bank, minr, bau, K2
clip = np.clip

def unten(M, X, off, B, DK, bw, rm, camz, dz, mat):
    """Block mit zwei Baenken, Kurbelgehaeuse, Wassermantel, Oelwanne. dz: Talboden hoeher als beim Mustang."""
    BH = [X[0]+(X[0]-X[1])/2]+[(X[i]+X[i+1])/2 for i in range(3)]+[X[3]-(X[0]-X[1])/2]; xr = BH[-1]-.012; xf = BH[0]+.012; cut = lambda y: X[0]-off*np.sign(y)
    CASE = [(-.140, -.060), (.140, -.060, .01), (.144, .02, .02), (.130, .090, .02), (.052, .175+dz, .02), (-.052, .175+dz, .02), (-.130, .090, .02), (-.144, .02, .02)]
    def block(x, y, z):
        d = poly(y, z, CASE)
        for s in (1, -1): h, q = bank(y, z, s); d = U(d, I(abs(q)-bw, slab(h, .05, DK)), r=.008)
        d = I(d, slab(x, xr, xf), r=.004)
        for s in (1, -1):
            h, q = bank(y, z, s); xs = [c-off*s for c in X]; bo = minr([np.hypot(x-c, q) for c in xs])
            d = S(d, I(bo-B, .05-h)); d = S(d, I(B+.006-bo, slab(x, xr+.009, xf-.009), abs(q)-bw+.008, slab(h, DK*.58, DK-.016), r=.004))
        cav = I(np.hypot(y, z)-.102, slab(x, xr+.009, xf)); cav = U(cav, I(slab(x, xr+.009, xf), abs(y)-.128, z), r=.01); cav = np.maximum(cav, -minr([abs(x-b)-.010 for b in BH])); d = S(d, cav, r=.004)
        return S(S(d, np.hypot(y, z)-rm-.001), np.hypot(y, z-camz)-.0235)
    bau(M, 'block', mat, block, ((xr-.006, xf+.004), (-.29, .29), (-.066, .29)), cut, .003, 80000)
    def pan(x, y, z): b = -.190+.060*clip((x-.02)/.07, 0, 1); return S(I(slab(x, xr+.004, xf-.004), abs(y)-.124, slab(z, b, -.061), r=.018), I(slab(x, xr+.008, xf), abs(y)-.120, slab(z, b+.004, -.03), r=.014))
    bau(M, 'pan', 'dark', pan, ((xr, xf), (-.13, .13), (-.195, -.055)), cut, .003, 14000)
    M.add('oil', 'oil', lambda x, y, z: I(slab(x, xr+.01, X[0]-off-.002), abs(y)-.118, slab(z, -.184+.060*clip((x-.02)/.07, 0, 1), -.118)), ((xr, xf), (-.125, .125), (-.19, -.11)), .004, False)
    return BH, xr, xf, cut

def alt():
    M = Model(); X = [.1829-.1219*i for i in range(4)]; off = .0115; B = .05485; DK = .2724; D_ = DK-.2084; BH, xr, xf, cut = unten(M, X, off, B, DK, .072, .0340, .160, .034, 'castold')
    H0, H1 = DK+.003, DK+.090; dv = .0275
    def head(x, y, z, s):
        h, q = bank(y, z, s); xs = [c-off*s for c in X]; d = I(slab(x, xr+.004, xf-.004), slab(h, H0, H1), slab(q, -.080, .084), r=.006)
        for c in xs:
            d = S(d, I(np.sqrt(((x-c)/.056)**2+((q-.002)/.049)**2+((h-H0)/.018)**2)-1.)*.016)
            for dx, sd in ((-dv, -1), (dv, 1)): d = S(d, tube(x, q, h, [(c+dx, 0, H0+.012), (c+dx, sd*.014, H0+.036), (c+dx*.9, sd*.05, H0+.046), (c+dx*.8, sd*.10, H0+.040)], .0180), np.hypot(x-c-dx, q)-.0046, r=.003)
            d = S(d, I(slab(x, c-.030, c+.030), slab(q, -.066, -.030), slab(h, H0+.062, H0+.076), r=.004))
        return S(d, *[I(abs(x-b)-.012, abs(q)-.05, slab(h, H0+.022, H0+.07), r=.005) for b in BH[1:4]])
    def cover(x, y, z, s): h, q = bank(y, z, s); o = I(slab(x, xr+.006, xf-.006), slab(q, -.056, .084), slab(h, H1, H1+.082), r=.020); return S(o, I(slab(x, xr+.0095, xf-.0095), slab(q, -.0525, .0805), slab(h, H1-.03, H1+.0785), r=.017))
    for s, n in ((1, 'L'), (-1, 'R')):
        bau(M, 'head'+n, 'castold', lambda x, y, z, s=s: head(x, y, z, s), ((xr, xf), (.06, .33) if s > 0 else (-.33, -.06), (.12, .33)), cut, .0027, 50000)
        bau(M, 'cover'+n, 'bluepaint', lambda x, y, z, s=s: cover(x, y, z, s), ((xr, xf), (.14, .38) if s > 0 else (-.38, -.14), (.19, .40)), cut, .003, 14000)
        ex = [c-off*s-dv*.8 for c in X]
        M.add('exh'+n, 'rust', lambda x, y, z, s=s, ex=ex: (lambda h, q: U(capsule(x, q, h, (ex[0], -.119, H0+.030), (ex[3], -.119, H0+.030), .026), *[capsule(x, q, h, (e, -.082, H0+.040), (e, -.119, H0+.030), .021) for e in ex], tube(x, q, h, [(ex[2], -.119, H0+.03), (ex[3]-.02, -.134, H0-.03), (ex[3]-.03, -.104, H0-.13)], .026), r=.010))(*bank(y, z, s)), ((xr-.06, X[0]+.02), (.15, .36) if s > 0 else (-.36, -.15), (.0, .22)), .0035, False, tris=16000)
    # Ansaugspinne und Vierfachvergaser wie motoren_v8.alt, breiter und hoeher
    zz = .0453+.003; yk = .158/.206; CX = .0; cc = lambda y: CX+0*y
    MAN = [(-.158, .268), (-.108, .219, .004), (-.05, .205, .02), (.05, .205, .02), (.108, .219, .004), (.158, .268), (.120, .300, .03), (.075, .325, .03), (.066, .366, .004), (-.066, .366, .004), (-.075, .325, .03), (-.120, .300, .03)]
    MAN = [(p[0]/yk, *p[1:]) for p in MAN]
    def man(x, y, z):
        z = z-zz; d = I(poly(y, z, MAN), slab(x, xr+.02, xf-.03), r=.005); d = S(d, I(slab(x, -.055, .055), rect(y, z, 0, .335, .058, .05, .02)))
        for s in (1, -1):
            for i, c in enumerate(X): px = c-off*s+dv*.8; d = S(d, tube(x, y*s, z, [(clip(px, -.04, .04), .036, .318), ((px+clip(px, -.04, .04))/2, .104, .285), (px, .185, .240)], .0175))
        return S(d, I(minr([abs(x-b)-.02 for b in (X[1]-.055, X[2]-.055)]), abs(y)-.06, z-.262, r=.01))
    bau(M, 'man', 'alu2', man, ((xr, CX+.004), (-.215, .215), (.245, .422)), cc, .0029, 34000, .0018)
    TH = (-.0275, .0275); vr = lambda z: .0215-.0090*np.exp(-((z-.437)/.017)**2)
    def carb(x, y, z):
        z = z-zz; d = U(I(rect(x, y, CX, 0, .064, .056, .012), slab(z, .366, .498)), I(rect(x, y, CX, -.092, .036, .040, .008), slab(z, .402, .474), r=.004), I(np.hypot(x-CX, y)-.066, slab(z, .488, .498)), r=.006)
        for t in TH: d = S(d, np.hypot(x-CX, y-t)-vr(z), np.hypot(x-CX+.050, y-t)-vr(z))
        d = S(d, I(rect(x, y, CX, -.095, .030, .032, .006), slab(z, .410, .467))); return S(d, tube(x-CX, y, z, [(0, -.066, .418), (0, -.040, .437)], .0025), tube(x-CX, y, z, [(0, -.040, .4365), (0, .015, .4365)], .0022))
    bau(M, 'carb', 'brass2', carb, ((CX-.082, CX+.003), (-.136, .070), (.410, .552)), cc, .0018, 28000)
    M.add('nozzle', 'brass', lambda x, y, z: S(U(tube(x-CX, y, z-zz, [(0, -.062, .418), (0, -.040, .437), (0, -.0275, .440)], .0040), tube(x-CX, y, z-zz, [(0, -.040, .4365), (0, .015, .4365), (0, .0275, .440)], .0036)), U(tube(x-CX, y, z-zz, [(0, -.062, .418), (0, -.040, .437), (0, -.014, .441)], .0022), tube(x-CX, y, z-zz, [(0, -.040, .4365), (0, .015, .4365), (0, .040, .444)], .0020))), ((CX-.005, CX+.005), (-.067, .033), (.458, .496)), .0009, False, tris=8000)
    M.add('fuel', 'fuel', lambda x, y, z: I(rect(x, y, CX-.015, -.095, .0145, .0315, .003), slab(z-zz, .4105, .447)), ((CX-.032, CX+.002), (-.129, -.061), (.455, .497)), .0016, False)
    M.add('float', 'brass', lambda x, y, z: I(np.hypot(x-CX+.004, y+.102)-.015, slab(z-zz, .438, .458), r=.003), ((CX-.022, CX+.014), (-.120, -.084), (.482, .510)), .0014, False)
    # Klappen-Wellen am Boden, offener Luftfilter: Deckel und Boden, dazwischen der Papierring
    def filt(x, y, z): z = z-zz; r = np.hypot(x-CX, y); o = I(r-.172, slab(z, .498, .572), r=.012); d = S(o, I(r-.168, slab(z, .502, .568), r=.009)); return S(d, I(r-.058, slab(z, .48, .515)), I(slab(r, .160, .19), slab(z, .512, .556)))
    bau(M, 'filter', 'bluepaint', filt, ((CX-.176, CX+.004), (-.176, .176), (.542, .626)), cc, .0026, 16000)
    M.add('element', 'paper', lambda x, y, z: I(slab(np.hypot(x-CX, y)+.003*np.sin(np.arctan2(y, x)*80), .124, .154), slab(z-zz, .504, .566), x-CX), ((CX-.160, CX+.002), (-.160, .160), (.549, .618)), .0018, False, tris=22000)
    finish(M, 'models/v8_440')

def neu():
    M = Model(); X = [.170-.1133*i for i in range(4)]; off = .011; B = .05195; DK = .235; BH, xr, xf, cut = unten(M, X, off, B, DK, .068, .0325, .150, .024, 'castneu')
    H0, H1 = DK+.003, DK+.092; RK, HK = .0841, .018; T = 17*np.pi/180; QV = .0255; HV = H0+.0125       # flache Kugelkalotte, Ventile 17 Grad geneigt
    def head(x, y, z, s, offen=False):
        h, q = bank(y, z, s); xs = [c-off*s for c in X]; d = I(slab(x, xr+.004, xf-.004), slab(h, H0, H1), slab(q, -.092, .100), r=.006)
        for c in xs:
            d = S(d, np.sqrt((x-c)**2+q**2+(h-H0+RK-HK)**2)-RK)
            for sd in (1, -1):
                dx = .007*sd; ax = np.hypot(x-c-dx, (abs(q)*np.where(q*sd > 0, 1, -1)-QV)*np.cos(T)-(h-HV)*np.sin(T)); d = S(d, I(ax-.0046, HV-h))
                d = S(d, tube(x, q*sd, h, [(c+dx, QV+.001, H0+.014), (c+dx, .045, H0+.040), (c+dx, .070, H0+.046), (c+dx, .12, H0+.036)], .0190), r=.003)
            for px in (-.031, .031): d = S(d, I(np.hypot(x-c-px, q)-.0125, H0+.036-h), np.hypot(x-c-px, q)-.0062)
        return S(d, *[I(abs(x-b)-.010, abs(q)-.06, slab(h, H0+.022, H0+.072), r=.005) for b in BH[1:4]])
    def cover(x, y, z, s): h, q = bank(y, z, s); o = I(slab(x, xr+.006, xf-.006), slab(q, -.090, .100), slab(h, H1, H1+.074), r=.020); d = S(o, I(slab(x, xr+.0095, xf-.0095), slab(q, -.0865, .0965), slab(h, H1-.03, H1+.0705), r=.017)); return S(d, *[np.hypot(x-c+off*s-px, q)-.0135 for c in X for px in (-.031, .031)])
    for s, n in ((1, 'L'), (-1, 'R')):
        bau(M, 'head'+n, 'castneu', lambda x, y, z, s=s: head(x, y, z, s), ((xr, xf), (.04, .31) if s > 0 else (-.31, -.04), (.09, .32)), cut, .0026, 60000)
        bau(M, 'cover'+n, 'orangepaint', lambda x, y, z, s=s: cover(x, y, z, s), ((xr, xf), (.13, .36) if s > 0 else (-.36, -.13), (.15, .38)), cut, .003, 20000)
        ex = [c-off*s-.007 for c in X]
        M.add('exh'+n, 'rust', lambda x, y, z, s=s, ex=ex: (lambda h, q: U(capsule(x, q, h, (ex[0], -.128, H0+.028), (ex[3], -.128, H0+.028), .025), *[capsule(x, q, h, (e, -.094, H0+.040), (e, -.128, H0+.028), .021) for e in ex], tube(x, q, h, [(ex[2], -.128, H0+.03), (ex[3]-.02, -.142, H0-.03), (ex[3]-.03, -.11, H0-.12)], .026), r=.010))(*bank(y, z, s)), ((xr-.06, X[0]+.03), (.13, .34) if s > 0 else (-.34, -.13), (-.02, .19)), .0035, False, tris=16000)
    # Kompressor: Gehaeuse oben offen (Schnittebene z = ZC), Schrauben = motor/charger.js, daneben je ein Ladeluftkuehler
    ZC = .405; A = .040; RO = .0535; L0, L1 = -.125, .105       # Achsen bei y = +-A, Schrauben von L0 bis L1
    achs = lambda y, z: np.hypot(abs(y)-A, z-ZC)-RO
    def geh(x, y, z):
        a = abs(y); d = U(I(np.minimum(achs(y, z)-.009, I(a-.150, slab(z, ZC-.062, ZC+.02))), slab(x, L0-.014, L1+.014)), I(a-.115+.5*clip(z-.30, 0, 1), slab(z, .262, ZC-.045), slab(x, xr+.02, xf-.04)), r=.010)
        for s in (1, -1):      # Stutzen zu den Einlasskanaelen
            for c in X: px = c-off*s+.007; d = U(d, capsule(x, y*s, z, (clip(px, -.13, .10), .075, .330), (px, .118, .268), .026), r=.008)
        d = I(d, slab(x, xr+.015, xf-.020), -I(a-.02, .262-z)*0+z-ZC)
        hf = I(achs(y, z)-.0008, slab(x, L0, L1)); d = S(d, hf)
        d = S(d, I(slab(a, .100, .143), slab(z, ZC-.054, ZC+.03), slab(x, L0+.004, L1-.004), r=.004))      # Schacht der Kuehler
        for s in (1, -1):
            for c in X: px = c-off*s+.007; d = S(d, capsule(x, y*s, z, (clip(px, -.105, .085), .118, .345), (px, .122, .262), .0185))
        for s in (1, -1): h, q = bank(y, z, s); d = S(d, I(h-H1-.0, q-.101, .0-y*s))
        return d
    M.add('geh', 'alu2', lambda x, y, z: np.maximum(geh(x, y, z), z-ZC+.0012), ((xr, xf), (-.165, .165), (.225, ZC+.004)), .0026, False, tris=80000)
    M.add('geh_cut', 'cut', lambda x, y, z: I(geh(x, y, np.full_like(z, ZC-.0012)), slab(z, ZC-.0022, ZC+.0006)), ((xr, xf), (-.165, .165), (ZC-.0045, ZC+.003)), .0014, False, tris=40000)
    M.add('kuehler', 'kuehl', lambda x, y, z: I(slab(abs(y), .102, .141), slab(z, ZC-.052, ZC-.004), slab(x, L0+.007, L1-.007), U(abs((x+5) % .0062-.0031)-.0011, slab(abs(y), .117, .126))), ((L0, L1), (-.143, .143), (ZC-.055, ZC)), .0015, False, tris=90000)
    # Nase mit Riemenscheibenlager vorn, Drosselklappe hinten
    M.add('nase', 'alu2', lambda x, y, z: S(U(I(np.hypot(y-A, z-ZC)-.030, slab(x, L1+.012, .225)), I(np.hypot(y-A, z-ZC)-.046, slab(x, L1+.012, L1+.034)), r=.010), np.hypot(y-A, z-ZC)-.0135), ((L1, .23), (-.01, .09), (ZC-.05, ZC+.05)), .0024, False, tris=12000)
    M.add('einlass', 'black', lambda x, y, z: S(U(I(np.hypot(y, z-ZC)-.054, slab(x, L0-.105, L0-.050)), I(rect(y, z, 0, ZC, .082+.4*(x-L0+.012), .052, .03), slab(x, L0-.055, L0-.012)), r=.012), I(np.hypot(y, z-ZC)-.048, x-L0+.045), I(rect(y, z, 0, ZC, .076+.4*(x-L0+.012), .046, .026), L0-.052-x)), ((L0-.11, L0), (-.09, .09), (ZC-.06, ZC+.06)), .0026, False, tris=20000)
    M.add('klappe', 'brass', lambda x, y, z: I(np.hypot(y, z-ZC)-.0465, abs((x-L0+.080)*.85+(z-ZC)*.5)-.0014), ((L0-.12, L0-.04), (-.05, .05), (ZC-.05, ZC+.05)), .0016, False, tris=5000)
    finish(M, 'models/v8_hemi')
if __name__ == '__main__': {'alt': alt, 'neu': neu}[sys.argv[1]]()
