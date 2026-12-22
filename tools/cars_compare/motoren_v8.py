"""Zwei Mustang-V8 als Schnittmodelle: 289 (1965) und 5.0 Coyote (heute). Quer durch das vordere Zylinderpaar geschnitten, Blick von vorne (+x).
Masse: 289 = 101,6 x 72,9 mm (enginefacts.com), Coyote = 93,0 x 92,7 mm (Ford Technical Specs). Kurbelwelle = x-Achse bei z=0.
Je Bank gelten h (Zylinderrichtung) und q (zur Motormitte hin positiv). Bewegliches: motor/teile.js und motor/v8.js."""
import sys, bpy
from teile import *
from motoren import finish
K2 = np.sqrt(.5).astype(F); mix = lambda a, b, t: a+(b-a)*np.clip(t, 0, 1)
def bank(y, z, s): return (z+s*y)*K2, (z-s*y)*K2          # s=+1: y>0 (links), s=-1: rechts
def minr(L): return np.minimum.reduce(L)

def bau(M, name, mat, f, bb, cut=None, h=.003, tris=None, ch=.0024):
    """f bis zur Schnittebene x<cut(y) und die rote Schnittflaeche davor."""
    if cut is None: M.add(name, mat, f, bb, h, False, tris=tris); return
    M.add(name, mat, lambda x, y, z: np.maximum(f(x, y, z), x-cut(y)+.0012), bb, h, False, tris=tris)
    (x0, x1), Y, Z = bb; c = cut(np.array([-1., 1.])); 
    for i, (sg, cx) in enumerate(((-1, c[0]), (1, c[1]))):
        yy = (Y[0], min(Y[1], .0)) if sg < 0 else (max(Y[0], .0), Y[1])
        if yy[1]-yy[0] < .004: continue
        M.add(f'{name}_cut{i}', 'cut', lambda x, y, z: I(f(np.full_like(x, cx-.0012), y, z), slab(x, cx-.0022, cx+.0006)), ((cx-.0045, cx+.003), yy, Z), min(ch, .0015) if (Z[1]-Z[0]) < .16 else ch, False, tris=22000)

def gemeinsam(M, X, off, B, DK, bw, rm, camz):
    """Block mit zwei Baenken, Kurbelgehaeuse und Wassermantel."""
    BH = [X[0]+(X[0]-X[1])/2]+[(X[i]+X[i+1])/2 for i in range(3)]+[X[3]-(X[0]-X[1])/2]; xr = BH[-1]-.012; xf = BH[0]+.012
    cut = lambda y: X[0]-off*np.sign(y)
    CASE = [(-.128, -.060), (.128, -.060, .01), (.132, .02, .02), (.120, .085, .02), (.05, .175, .02), (-.05, .175, .02), (-.120, .085, .02), (-.132, .02, .02)]
    def block(x, y, z):
        d = poly(y, z, CASE)
        for s in (1, -1): h, q = bank(y, z, s); d = U(d, I(abs(q)-bw, slab(h, .05, DK)), r=.008)
        d = I(d, slab(x, xr, xf), r=.004)
        for s in (1, -1):
            h, q = bank(y, z, s); xs = [c-off*s for c in X]; bo = minr([np.hypot(x-c, q) for c in xs])
            d = S(d, I(bo-B, .05-h)); d = S(d, I(B+.006-bo, slab(x, xr+.009, xf-.009), abs(q)-bw+.008, slab(h, DK*.58, DK-.016), r=.004))
        cav = I(np.hypot(y, z)-.092, slab(x, xr+.009, xf)); cav = U(cav, I(slab(x, xr+.009, xf), abs(y)-.118, z-.0), r=.01); cav = np.maximum(cav, -minr([abs(x-b)-.009 for b in BH])); d = S(d, cav, r=.004)
        d = S(d, np.hypot(y, z)-rm-.001)
        if camz: d = S(d, np.hypot(y, z-camz)-.0235, I(slab(z, .150, .30), abs(y)-.055+.0*z, r=.01) if False else np.hypot(y, z-camz)-.0235)
        return d
    bau(M, 'block', 'castold' if camz else 'castneu', block, ((xr-.006, xf+.004), (-.24, .24), (-.066, .24)), cut, .003, 70000)
    def pan(x, y, z): b = -.175+.055*np.clip((x-.02)/.07, 0, 1); return S(I(slab(x, xr+.004, xf-.004), abs(y)-.112, slab(z, b, -.061), r=.018), I(slab(x, xr+.008, xf), abs(y)-.108, slab(z, b+.004, -.03), r=.014))
    bau(M, 'pan', 'dark', pan, ((xr, xf), (-.12, .12), (-.18, -.055)), cut, .003, 14000)
    M.add('oil', 'oil', lambda x, y, z: I(slab(x, xr+.01, X[0]-off-.002), abs(y)-.106, slab(z, -.169+.055*np.clip((x-.02)/.07, 0, 1), -.108)), ((xr, xf), (-.11, .11), (-.175, -.10)), .004, False)
    return BH, xr, xf, cut

def alt():
    M = Model(); X = [.167-.1113*i for i in range(4)]; off = .0105; B = .0508; DK = .2084; BH, xr, xf, cut = gemeinsam(M, X, off, B, DK, .068, .0287, .125)
    H0, H1 = DK+.003, DK+.090
    def head(x, y, z, s):
        h, q = bank(y, z, s); xs = [c-off*s for c in X]; d = I(slab(x, xr+.004, xf-.004), slab(h, H0, H1), slab(q, -.076, .080), r=.006)
        for c in xs:
            d = S(d, I(np.sqrt(((x-c)/.052)**2+((q-.002)/.046)**2+((h-H0)/.018)**2)-1.)*.016)
            for dx, sd in ((-.0255, -1), (.0255, 1)):        # Auslass nach aussen, Einlass zur Mitte
                d = S(d, tube(x, q, h, [(c+dx, 0, H0+.012), (c+dx, sd*.014, H0+.036), (c+dx*.9, sd*.05, H0+.046), (c+dx*.8, sd*.10, H0+.040)], .0165), np.hypot(x-c-dx, q)-.0046, r=.003)
            d = S(d, I(slab(x, c-.030, c+.030), slab(q, -.066, -.030), slab(h, H0+.062, H0+.076), r=.004))
        d = S(d, *[I(abs(x-b)-.012, abs(q)-.05, slab(h, H0+.022, H0+.07), r=.005) for b in BH[1:4]]); return d
    def cover(x, y, z, s):
        h, q = bank(y, z, s); o = I(slab(x, xr+.006, xf-.006), slab(q, -.052, .080), slab(h, H1, H1+.080), r=.020); return U(S(o, I(slab(x, xr+.0095, xf-.0095), slab(q, -.0485, .0765), slab(h, H1-.03, H1+.0765), r=.017)), I(slab(x, xr+.002, xf-.002), slab(q, -.058, .086), slab(h, H1, H1+.004)) if False else S(o, I(slab(x, xr+.0095, xf-.0095), slab(q, -.0485, .0765), slab(h, H1-.03, H1+.0765), r=.017)))
    for s, n in ((1, 'L'), (-1, 'R')):
        yb = (.02, .29) if s > 0 else (-.29, -.02)
        bau(M, 'head'+n, 'castold', lambda x, y, z, s=s: head(x, y, z, s), ((xr, xf), yb, (.08, .29)), cut, .0027, 45000)
        bau(M, 'cover'+n, 'bluepaint', lambda x, y, z, s=s: cover(x, y, z, s), ((xr, xf), (.10, .34) if s > 0 else (-.34, -.10), (.15, .35)), cut, .003, 14000)
        ex = [c-off*s-.0204 for c in X]
        M.add('exh'+n, 'rust', lambda x, y, z, s=s, ex=ex: (lambda h, q: U(capsule(x, q, h, (ex[0], -.115, H0+.030), (ex[3], -.115, H0+.030), .024), *[capsule(x, q, h, (e, -.078, H0+.040), (e, -.115, H0+.030), .0195) for e in ex], tube(x, q, h, [(ex[2], -.115, H0+.03), (ex[3]-.02, -.13, H0-.03), (ex[3]-.03, -.10, H0-.12)], .024), r=.010))(*bank(y, z, s)), ((xr-.06, X[0]+.02), (.12, .31) if s > 0 else (-.31, -.12), (-.03, .16)), .0035, False, tris=16000)
    # Ansaugspinne: hinter der Vergasermitte (x=CX) erhalten
    CX = .0; cc = lambda y: CX+0*y
    MAN = [(-.158, .268), (-.108, .219, .004), (-.05, .205, .02), (.05, .205, .02), (.108, .219, .004), (.158, .268), (.120, .300, .03), (.075, .325, .03), (.066, .366, .004), (-.066, .366, .004), (-.075, .325, .03), (-.120, .300, .03)]
    def man(x, y, z):
        d = I(poly(y, z, MAN), slab(x, xr+.02, xf-.03), r=.005); d = S(d, I(slab(x, -.055, .055), rect(y, z, 0, .335, .048, .05, .02)))
        for s in (1, -1):
            for i, c in enumerate(X): px = c-off*s+.0204; d = S(d, tube(x, y*s, z, [(np.clip(px, -.04, .04), .030, .318), ((px+np.clip(px, -.04, .04))/2, .080, .285), (px, .142, .240)], .0155))
        return S(d, I(minr([abs(x-b)-.02 for b in (X[1]-.055, X[2]-.055)]), abs(y)-.05, z-.262, r=.01))
    bau(M, 'man', 'alu2', man, ((xr, CX+.004), (-.165, .165), (.200, .372)), cc, .0028, 30000, .0018)
    # Vergaser mit zwei sichtbaren Schaechten
    TH = (-.0235, .0235); vr = lambda z: .0185-.0082*np.exp(-((z-.437)/.016)**2)
    def carb(x, y, z):
        d = U(I(rect(x, y, CX, 0, .055, .049, .012), slab(z, .366, .498)), I(rect(x, y, CX, -.084, .032, .040, .008), slab(z, .402, .474), r=.004), I(np.hypot(x-CX, y)-.062, slab(z, .488, .498)), r=.006)
        for t in TH: d = S(d, np.hypot(x-CX, y-t)-vr(z), np.hypot(x-CX+.047, y-t)-vr(z))
        d = S(d, I(rect(x, y, CX, -.087, .026, .032, .006), slab(z, .410, .467))); return S(d, tube(x-CX, y, z, [(0, -.058, .418), (0, -.034, .437)], .0025), tube(x-CX, y, z, [(0, -.034, .4365), (0, .013, .4365)], .0022))
    bau(M, 'carb', 'brass2', carb, ((CX-.075, CX+.003), (-.128, .066), (.362, .502)), cc, .0018, 26000)
    M.add('nozzle', 'brass', lambda x, y, z: S(U(tube(x-CX, y, z, [(0, -.054, .418), (0, -.034, .437), (0, -.0235, .440)], .0038), tube(x-CX, y, z, [(0, -.034, .4365), (0, .013, .4365), (0, .0235, .440)], .0034)), U(tube(x-CX, y, z, [(0, -.054, .418), (0, -.034, .437), (0, -.012, .441)], .0021), tube(x-CX, y, z, [(0, -.034, .4365), (0, .013, .4365), (0, .035, .444)], .0019))), ((CX-.005, CX+.005), (-.058, .028), (.412, .446)), .0009, False, tris=8000)
    M.add('fuel', 'fuel', lambda x, y, z: I(rect(x, y, CX-.013, -.087, .0125, .0315, .003), slab(z, .4105, .447)), ((CX-.027, CX+.002), (-.121, -.053), (.408, .449)), .0016, False)
    M.add('float', 'brass', lambda x, y, z: I(np.hypot(x-CX+.004, y+.094)-.015, slab(z, .438, .458), r=.003), ((CX-.022, CX+.014), (-.112, -.076), (.435, .461)), .0014, False)
    def filt(x, y, z):
        r = np.hypot(x-CX, y); o = I(r-.145, slab(z, .498, .572), r=.012); d = S(o, I(r-.141, slab(z, .502, .568), r=.009)); return S(d, I(r-.052, slab(z, .48, .515)), I(slab(r, .134, .16), slab(z, .520, .545), abs(np.sin(np.arctan2(y, x)*8))-.8))
    bau(M, 'filter', 'bluepaint', filt, ((CX-.150, CX+.004), (-.150, .150), (.494, .576)), cc, .0026, 16000)
    M.add('element', 'paper', lambda x, y, z: I(slab(np.hypot(x-CX, y)+.003*np.sin(np.arctan2(y, x)*70), .092, .118), slab(z, .504, .566), x-CX), ((CX-.125, CX+.002), (-.125, .125), (.501, .569)), .0018, False, tris=18000)
    finish(M, 'models/v8_alt')

def neu():
    M = Model(); X = [.150-.100*i for i in range(4)]; off = .0095; B = .0465; DK = .232; BH, xr, xf, cut = gemeinsam(M, X, off, B, DK, .060, .0277, 0)
    def head(x, h, q, s, offen):
        xs = [c-off*s for c in X]; d = I(slab(x, xr+.004, xf-.004), slab(h, DK+.003, .338), abs(q)-.092, r=.005)
        for c in xs:
            d = S(d, I(np.hypot(x-c, q)-B+.001, h-DK-.004-.0105*np.clip(1-abs(q)/.036, 0, 1))); d = S(d, I(np.hypot(x-c, q)-.0105, .26-h), np.hypot(x-c, q)-.006)
            for v in (c-.0195, c+.0195):
                for sd in (1, -1): d = S(d, tube(x, q, h, [(v, sd*.022, .243), (v, sd*.045, .268), (v+(c-v)*.4, sd*.10, .292)], .0135), tube(x, q, h, [(v, sd*.0215, .24), (v, sd*.0515, .365)], .0042))
        return S(d, I(slab(x, xr+.014, xf-.014), abs(q)-.080, slab(h, .302, .345)))
    def roof(x, h, q, s):
        zr = DK+.004+.0105*np.clip(1-abs(q)/.036, 0, 1); d = I(slab(x, xr+.004, xf-.004), slab(q, -.060, .060), slab(h, DK+.002, zr+.006)); xs = [c-off*s for c in X]
        for c in xs:
            d = S(d, I(np.hypot(x-c, q)-B+.001, h-zr), np.hypot(x-c, q)-.006)
            for v in (c-.0195, c+.0195): d = S(d, np.hypot(x-v, abs(q)-.0215)-.0148)
        return d
    def cover(x, h, q): o = I(slab(x, xr+.004, xf-.004), abs(q)-.094, slab(h, .338, .428), r=.016); return S(o, I(slab(x, xr+.0075, xf-.0075), abs(q)-.0905, slab(h, .30, .4245), r=.012))
    def bridge(x, h, q): return S(I(minr([abs(x-b)-.0055 for b in BH]), poly(abs(q), h, [(-.05, .345, 0), (.030, .345, .01), (.030, .332, .003), (.078, .332, .006), (.078, .380, .012), (.034, .391, .012), (.022, .362, .01), (-.05, .362, 0)])), np.hypot(abs(q)-.052, h-.367)-.0135)
    b = lambda f, s: (lambda x, y, z: f(x, *bank(y, z, s)))
    LB = (.06, .37); 
    # linke Bank: geschlossen und geschnitten; rechte Bank (zur Kamera): Kopf aussen weg, alle 16 Ventile sichtbar
    bau(M, 'headL', 'castneu', b(lambda x, h, q: head(x, h, q, 1, 0), 1), ((xr, xf), (.09, .32), (.09, .31)), cut, .0026, 50000)
    bau(M, 'coverL', 'orangepaint', b(cover, 1), ((xr, xf), (.16, .38), (.16, .38)), cut, .003, 14000)
    M.add('roofR', 'castneu', b(lambda x, h, q: roof(x, h, q, -1), -1), ((xr, xf), (-.225, -.115), (.115, .225)), .0019, False, tris=24000)
    M.add('headR', 'castneu', b(lambda x, h, q: np.maximum(head(x, h, q, -1, 1), .058-q), -1), ((xr, xf), (-.22, -.09), (.19, .31)), .0024, False, tris=36000)
    M.add('headR_cut', 'cut', b(lambda x, h, q: I(head(x, h, np.full_like(q, .0592), -1, 1), slab(q, .0572, .0590)), -1), ((xr, xf), (-.22, -.09), (.18, .31)), .0021, False, tris=26000)
    M.add('coverR', 'orangepaint', b(lambda x, h, q: np.maximum(cover(x, h, q), .076-q), -1), ((xr, xf), (-.28, -.16), (.28, .38)), .0026, False, tris=9000)
    for s, n in ((1, 'L'), (-1, 'R')): M.add('bridge'+n, 'alu2', b(bridge, s), ((xr, xf if s < 0 else X[0]-off-.004), (.17, .33) if s > 0 else (-.33, -.17), (.17, .33)), .0018, False, tris=22000)
    # Ansaugmodul im V und zwei Drosselklappen vorne
    M.add('plenum', 'black', lambda x, y, z: U(I(rect(y, z, 0, .345, .088, .042, .03), slab(x, xr+.02, .13), r=.02), *[tube(x, y*s, z, [(c-off*s, .05, .345), (c-off*s, .085, .315), (c-off*s, .135, .262)], .019) for s in (1, -1) for c in X[1:]], *[I(np.hypot(y-t, z-.345)-.036, slab(x, .11, .185), r=.004) for t in (-.044, .044)], r=.010), ((xr, .19), (-.165, .165), (.235, .392)), .003, False, tris=36000)
    M.add('throttle', 'alu2', lambda x, y, z: minr([I(slab(np.hypot(y-t, z-.345), .029, .038), slab(x, .175, .205), r=.002) for t in (-.044, .044)]), ((.17, .21), (-.09, .09), (.30, .39)), .002, False, tris=9000)
    M.add('flaps', 'brass', lambda x, y, z: minr([I(np.hypot(y-t, z-.345)-.0285, abs((x-.192)*.8+(z-.345)*.6)-.0012) for t in (-.044, .044)]), ((.16, .225), (-.09, .09), (.31, .38)), .0014, False, tris=6000)
    for s, n in ((1, 'L'), (-1, 'R')): M.add('exh'+n, 'rust', b(lambda x, h, q, s=s: U(capsule(x, q, h, (X[0]-off*s, -.128, .272), (X[3]-off*s, -.128, .272), .023), *[capsule(x, q, h, (c-off*s, -.094, .288), (c-off*s, -.128, .272), .019) for c in X], tube(x, q, h, [(X[3]-off*s, -.128, .272), (X[3]-.04, -.13, .20), (X[3]-.04, -.10, .10)], .023), r=.01), s), ((xr-.07, X[0]+.03), (.12, .34) if s > 0 else (-.34, -.12), (-.03, .16)), .0035, False, tris=16000)
    finish(M, 'models/v8_neu')
if __name__ == '__main__': {'alt': alt, 'neu': neu}[sys.argv[1]]()
