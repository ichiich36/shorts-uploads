"""Beispielauto der Autos-Serie ab 23.12.2026 (Ali: „besseres Auto, 1 zu 1 nach einem echten, nur ohne Logo“).
Mittelklasse-Limousine mit Laengsmotor und Hinterradantrieb. Masse und Linien nach dem BMW 3er G20 (4713 x 1827 x 1440 mm, Radstand 2851 mm; Quelle auto-data.net),
Grill, Leuchten und Schilder sind eigene Entwuerfe ohne Marke. Bauen: /opt/b/bin/python limo.py  (schreibt limo.bin/limo.json)"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import bpy
from teile import *
_tab = {}
def poly2(u, v, pts, key, lo=-.7, hi=1.4, st=.004):      # wie poly, aus einer 2D-Tabelle (schnell, wenn u und v beide im Raum variieren)
    if key not in _tab: g = np.arange(lo, hi, st, dtype=F); _tab[key] = poly(g[:, None], g[None, :], rpoly(pts))
    u, v = np.broadcast_arrays(u, v); return map_coordinates(_tab[key], [(u-lo)/st, (v-lo)/st], order=1, mode='nearest').astype(F)
M = Model(); WB = 2.851; R = .328; TF, TB_ = .795, .802; clip = np.clip; FAST = '--schnell' in sys.argv; Q = 1.6 if FAST else 1.
def half(name, mat, f, bb, h=.006, tris=None, nfun=None): M.add(name, mat, f, bb, h*Q, 'half', tris=tris and int(tris/Q**2), nfun=nfun)
def full(name, mat, f, bb, h=.006, tris=None): M.add(name, mat, f, bb, h*Q, False, tris=tris and int(tris/Q**2))
mn = lambda L: U(*L)
bmp = lambda x, c, w: np.exp(-((x-c)/w)**2)
LOW = [(.50, .160, .06), (.76, .170, .05), (.812, .25, .05), (.830, .42, .10), (.828, .62, .06), (.795, .745, .06), (.735, .795, .10), (.40, .885, .8), (-.10, .962, 1.2), (-.55, 1.010, .5), (-1.8, 1.000, 2), (-2.90, 1.045, 1.5), (-3.45, 1.090, 1), (-3.800, 1.100, .03), (-3.835, 1.060, .05), (-3.815, .96, .05), (-3.850, .80, .05), (-3.870, .62, .06), (-3.860, .45, .08), (-3.76, .22, .06), (-3.42, .175, .1)]
PLAN = [(.838, 0, 0), (.822, .34, .7), (.735, .660, .18), (.50, .838, .28), (.05, .892, .9), (-.75, .876, 1.5), (-1.85, .880, 1.5), (-2.80, .905, .9), (-3.35, .875, .6), (-3.72, .765, .16), (-3.862, .42, .6), (-3.872, 0, 0), (-3.872, -.6, 0), (.838, -.6, 0)]
FRT = [(-.6, .15, 0), (.80, .15, .05), (.866, .24, .06), (.890, .48, .3), (.912, .73, .08), (.880, .885, .05), (.835, .975, .06), (.66, 1.045, .3), (-.6, 1.115, 0)]
AR = .368
def arch(cx, g=0.): return rpoly([(cx+(AR+g)*np.cos(a), R+(AR+g)*np.sin(a)) for a in np.linspace(-.62, np.pi+.62, 30)])
A0, B0 = arch(0), arch(-WB)
def wells(x, z): return np.minimum(poly(x, z, A0), poly(x, z, B0))
def base(x, y, z):
    lift = .016*bmp(x, .02, .42)+.022*bmp(x, -WB, .46)
    d = I(poly(x, z, LOW, .02), poly(x, abs(y), PLAN), poly2(abs(y), (z-lift*clip((abs(y)-.45)/.3, 0, 1)*clip((z-.6)/.3, 0, 1)), FRT, 'frt'), r=.032)
    hz = np.interp(x, [-.58, -.10, .40, .735], [1.012, .964, .887, .800]); d = S(d, I(slab(x, -.60, .70), slab(abs(y), .36-.10*clip(x/.7, 0, 1), .60), hz+.006-z), r=.012)
    d = S(d, I(poly(x, z, [(-.45, .61, .05), (-2.28, .66, .06), (-2.36, .36, .06), (-.47, .30, .05)]), (.874-.022*bmp(x, -1.4, .8))-abs(y)), r=.02)
    crease = I(poly(x, z, [(.30, .838), (-3.60, .925), (-3.60, .918), (.30, .831)]), .5-abs(y)); return S(d, I(crease, .866-abs(y)), r=.008)
GP = [(-.40, 0, 0), (-.50, .50, .7), (-.74, .795, .20), (-1.4, .835, 1.2), (-2.4, .830, 1.6), (-2.95, .775, .8), (-3.30, .690, .20), (-3.45, .40, .5), (-3.47, 0, 0), (-3.47, -.5, 0), (-.40, -.5, 0)]
# ---------- Gesicht: ein breiter sechseckiger Grill, geteilte Leuchten, drei Einlaesse ----------
GR = [(0, .728), (.292, .728, .03), (.350, .640, .03), (.392, .590, .03), (.330, .480, .05), (0, .468), (-.3, .468), (-.3, .728)]
LOWG = [(-.02, .235, 0), (.50, .235, .02), (.565, .300, .02), (.520, .385, .03), (-.02, .385, 0)]
EIN = [(.635, .270, .02), (.775, .285, .03), (.785, .500, .03), (.745, .525, .02), (.690, .420, .02)]
HL = [(.372, .652, .015), (.385, .738, .02), (.60, .762, .03), (.895, .790, .02), (.905, .745, .02), (.74, .672, .03), (.60, .655, .015), (.575, .632, .015)]
def P2(q): q = rpoly(q); return lambda y, z, g=0.: poly(abs(y), z, q)-g
fGR, fLOW, fEIN, fHL = P2(GR), P2(LOWG), P2(EIN), P2(HL)
TL = [(.360, .890, .015), (.360, .985, .02), (.62, 1.000, .02), (.92, .985, .02), (.92, .880, .02), (.80, .850, .02), (.62, .880, .02)]; fTL = P2(TL)
TIEF = .085
def body(x, y, z):
    fb = base(x, y, z); d = S(fb, I(wells(x, z), .50-y))
    d = S(d, I(mn([fLOW(y, z), fEIN(y, z), fGR(y, z)]), .38-x, -(fb+.060)), r=.005)
    d = S(d, I(fHL(y, z), .26-x, -(fb+TIEF)), r=.003)
    d = S(d, I(poly(x, abs(y), GP)+.07, abs(y)-.72, slab(z, .34, 1.6))); d = S(d, I(slab(x, -.42, .56), y-.58, slab(z, .10, 1.2)))
    d = S(d, I(slab(x, -3.62, -3.05), abs(y)-.52, slab(z, .42, .98)))
    return S(d, I(fTL(y, z), x+3.30, -(fb+.050)), r=.003)
half('body', 'paint', body, ((-3.90, .86), (0, .93), (.14, 1.13)), .0050, 240000)
half('hood', 'paint', lambda x, y, z: I(base(x, y, z), -(base(x, y, z)+.020), slab(x, -.48, .70), abs(y)-.64-.03*clip((.2-x)/.6, 0, 1), .755-z, -(fHL(y, z)-.006), -(fGR(y, z)-.010)), ((-.50, .72), (0, .69), (.745, 1.05)), .005)
S_b = surface_y(lambda x, y, z: base(x, y, z))
def xs(y, z, hi=.90, lo=-.1):      # vorderste x-Lage der Karosserie an (y, z)
    g = np.arange(hi, lo, -.001, dtype=F)[:, None, None]; return float(g[np.argmax(base(g, np.full((1, 1, 1), y, F), np.full((1, 1, 1), z, F))[:, 0, 0] < 0), 0, 0])
def xh(y, z): g = np.arange(-3.95, -3.2, .001, dtype=F)[:, None, None]; return float(g[np.argmax(base(g, np.full((1, 1, 1), y, F), np.full((1, 1, 1), z, F))[:, 0, 0] < 0), 0, 0])
half('wells', 'dark', lambda x, y, z: np.minimum(I(abs(poly(x, z, A0)-.007)-.010, slab(y, .48, .85), .19-z), np.minimum(I(abs(poly(x, z, B0)-.007)-.010, slab(y, .48, .855), .19-z), I(wells(x, z), slab(y, .48, .505), .17-z))), ((-WB-.44, .44), (.46, .88), (.17, .72)), .008)
half('skirt', 'clad', lambda x, y, z: I(slab(x, -2.45, -.40), slab(z, .160, .222), abs(base(x, y, z)-.007)-.015, .6-y), ((-2.47, -.38), (.7, .94), (.15, .235)), .005, 14000)
half('archlip', 'gloss', lambda x, y, z: I(slab(wells(x, z), -.002, .010), slab(base(x, y, z), -.010, .0025), .20-z, .5-y), ((-WB-.42, .42), (.62, .92), (.19, .72)), .0042, 30000)
# Einlaesse: Wanne, Wabe, Rahmen
def hexnetz(u, v, a, w):     # Abstand zum Wabennetz, a = Schluesselweite, w = halbe Stegbreite
    s3 = 1.7320508; p, q = a, a*s3; m = None
    for ou, ov in ((0, 0), (p/2, q/2)):
        x = abs((u+ou+50*p+p/2) % p-p/2); y = abs((v+ov+50*q+q/2) % q-q/2); d = np.maximum(x, x*.5+y*s3/2)-a/2; m = d if m is None else np.minimum(m, d)
    return -m-w
half('intakebox', 'black', lambda x, y, z: (lambda q, b: I(U(I(q-.002, slab(b, -.062, -.052)), I(abs(q)-.0035, slab(b, -.062, -.004))), .36-x))(mn([fLOW(y, z), fEIN(y, z), fGR(y, z)]), base(x, y, z)), ((.40, .86), (0, .82), (.21, .75)), .0045, 40000)
half('grille', 'gloss', lambda x, y, z: I(fGR(y, z)+.003, slab(base(x, y, z), -.036, -.012), hexnetz(y, z*1.18, .042, .0026), .5-x), ((.55, .86), (0, .41), (.46, .74)), .0026, 90000)
half('grillebars', 'silver', lambda x, y, z: I(fGR(y, z)+.004, slab(base(x, y, z), -.012, -.004), mn([abs(z-c+.010*(y/.3)**2)-.0028 for c in (.528, .598, .668)]), .5-x), ((.55, .86), (0, .41), (.46, .74)), .0026, 26000)
half('grilleframe', 'chrome', lambda x, y, z: I(abs(fGR(y, z))-.0065, slab(base(x, y, z), -.030, .008), .5-x, r=.0025), ((.55, .88), (0, .42), (.45, .75)), .0030, 40000)
half('radar', 'gloss', lambda x, y, z: I(rect(y, z, 0, .310, .070, .036, .010), slab(base(x, y, z), -.030, -.016), .5-x), ((.7, .85), (0, .08), (.26, .36)), .003, 5000)
half('mesh', 'gloss', lambda x, y, z: I(np.minimum(fLOW(y, z), fEIN(y, z))+.002, slab(base(x, y, z), -.040, -.022), hexnetz(y, z*1.18, .034, .0022), .4-x), ((.45, .85), (0, .80), (.23, .54)), .0028, 90000)
half('rim', 'gloss', lambda x, y, z: I(np.minimum(abs(fLOW(y, z)), abs(fEIN(y, z)))-.006, slab(base(x, y, z), -.020, .006), .4-x, r=.002), ((.45, .87), (0, .80), (.22, .54)), .0032, 34000)
half('blade', 'silver', lambda x, y, z: I(abs(z-.250-.05*clip(y-.45, 0, .2))-.0055, slab(base(x, y, z), -.022, .010), y-.60, .4-x, r=.002), ((.45, .87), (0, .62), (.23, .29)), .0030, 12000)
half('splitter', 'gloss', lambda x, y, z: I(slab(z, .165, .190), poly(x, abs(y), PLAN)-.012, .42-x, r=.004), ((.40, .87), (0, .86), (.155, .20)), .004, 14000)
half('sensors', 'black', lambda x, y, z: I(mn([np.hypot(abs(y)-a, z-c)-.0115 for a, c in ((.45, .425), (.600, .560))]), slab(base(x, y, z), -.004, .0018), .3-x), ((.4, .87), (.40, .66), (.40, .58)), .0026, 6000)
# ---------- Scheinwerfer: Wanne, Lamellen, zwei Linsenmodule, Lichtleiter, Klarglas ----------
half('lampbox', 'black', lambda x, y, z: (lambda q, b: I(U(I(q-.002, slab(b, -TIEF-.004, -TIEF+.008)), I(abs(q)-.0035, slab(b, -TIEF, -.003))), .24-x))(fHL(y, z), base(x, y, z)), ((.24, .85), (.34, .93), (.61, .81)), .0038, 36000)
half('lampfins', 'gun', lambda x, y, z: I(fHL(y, z)+.004, slab(base(x, y, z), -TIEF+.006, -.046), abs((z-.045*(abs(y)-.4)+5) % .013-.0065)-.0016, .24-x), ((.24, .85), (.36, .92), (.62, .80)), .0026, 50000)
MOD = [(c, .703+.045*(c-.4)+.002, xs(c, .706)-.034, r) for c, r in ((.462, .0265), (.560, .0265), (.672, .0245))]
half('lampbowl', 'chrome', lambda x, y, z: I(U(*[I(slab(np.hypot(y-c, z-zc), r-.0035-.12*clip(xc-x, 0, .04), r+.0015), slab(x, xc-.040, xc)) for c, zc, xc, r in MOD]), fHL(y, z)+.002), ((min(m[2] for m in MOD)-.05, max(m[2] for m in MOD)+.01), (.42, .71), (.66, .76)), .0021, 40000)
half('lamplens', 'lens', lambda x, y, z: I(U(*[I(np.sqrt((x-xc+.026)**2+(y-c)**2+(z-zc)**2)-r*.96, xc-.022-x) for c, zc, xc, r in MOD]), fHL(y, z)+.003), ((min(m[2] for m in MOD)-.05, max(m[2] for m in MOD)+.01), (.42, .71), (.66, .76)), .0024, 26000)
def led(y, z):      # Lichtleiter: Bogen unten, Haken aussen, oben offen
    a = abs(y); o = z-.045*(a-.40); return mn([I(abs(o-.664)-.0045, slab(a, .398, .735)), I(abs(a-.735-.55*(o-.664))-.0050, slab(o, .660, .735)), I(abs(o-.735)-.0038, slab(a, .735, .880))])
half('led', 'led', lambda x, y, z: I(led(y, z), fHL(y, z)+.0035, slab(base(x, y, z), -.026, -.009), .24-x), ((.24, .85), (.38, .90), (.64, .79)), .0026, 34000)
half('blinker', 'amber', lambda x, y, z: I(abs((z-.045*(abs(y)-.4))-.7205)-.0050, slab(abs(y), .770, .872), fHL(y, z)+.005, slab(base(x, y, z), -.034, -.020), .24-x), ((.24, .8), (.75, .89), (.70, .78)), .0028, 8000)
half('lamprim', 'gloss', lambda x, y, z: I(abs(fHL(y, z))-.0060, slab(base(x, y, z), -.012, .0024), .24-x, r=.0015), ((.24, .86), (.35, .93), (.61, .81)), .0030, 26000)
half('lampglass', 'lampglass', lambda x, y, z: I(fHL(y, z)+.0015, slab(base(x, y, z), -.0095, -.0005), .24-x), ((.24, .85), (.35, .93), (.61, .81)), .0035, 20000, nfun=base)
# ---------- Dach ----------
GH = [(-.42, .97), (-.54, 1.015, .03), (-1.330, 1.375, .24), (-1.78, 1.440, 1.8), (-2.30, 1.418, 1.8), (-2.72, 1.330, .8), (-3.40, 1.075, .15), (-3.42, .95)]
def tumble(z): return .235*clip((z-1.0)/.44, 0, 1.2)**1.12
def gh(x, y, z): return I(poly(x, z, GH, .02), poly(x, (abs(y)+tumble(z)).astype(F), GP), r=.055)
DW = [(-.80, 1.030, .01), (-1.690, 1.040, .02), (-1.690, 1.372, .02), (-1.40, 1.345, .12)]
QW = [(-1.750, 1.041, .02), (-2.640, 1.055, .015), (-2.800, 1.140, .040), (-2.60, 1.240, .10), (-2.30, 1.342, .3), (-1.750, 1.373, .02)]
def dlo(x, z, g=0.): return np.minimum(poly(x, z, DW), poly(x, z, QW))-g
def wins(x, y, z, g=0.):
    side = I(dlo(x, z, g), .45-y); ws = I(rect(y, z, 0, 1.188, .690-.16*clip((z-1.03)/.35, 0, 1)+g, .158+g, .06), slab(x, -1.40, -.38)); rear = I(rect(y, z, 0, 1.235, .560-.08*clip((z-1.10)/.25, 0, 1)+g, .108+g, .05), x+2.70)
    return U(side, ws, rear)
def cabin(x, y, z): d = gh(x, y, z); return S(np.maximum(S(np.maximum(d, -(d+.04)), wins(x, y, z)), .940-z), I(poly(x, abs(y), GP)+.050, z-1.03, slab(x, -2.90, -.52)))
half('cabin', 'paint', cabin, ((-3.50, -.38), (0, .87), (.93, 1.46)), .0052, 110000)
half('headliner', 'liner', lambda x, y, z: I(slab(gh(x, y, z), -.052, -.041), -wins(x, y, z, .012), 1.05-z), ((-3.40, -.45), (0, .85), (1.03, 1.42)), .009, 30000)
half('gasket', 'gloss', lambda x, y, z: np.maximum(np.maximum(abs(gh(x, y, z)-.001)-.006, abs(wins(x, y, z)-.006)-.010), 1.01-z), ((-3.50, -.38), (0, .87), (1.0, 1.46)), .0042, 80000)
half('chromline', 'chrome', lambda x, y, z: I(slab(np.minimum(poly(x, z, rpoly([(-.785, 1.022, .01), (-2.655, 1.040, .015), (-2.830, 1.140, .04), (-2.62, 1.256, .10), (-2.30, 1.358, .3), (-1.72, 1.389, .3), (-1.39, 1.360, .12)])), 9.), .004, .0105), slab(gh(x, y, z), -.004, .0065), .4-y), ((-2.88, -.74), (.4, .87), (1.0, 1.42)), .0034, 50000)
half('bpillar', 'gloss', lambda x, y, z: I(slab(x, -1.745, -1.695), slab(z, 1.040, 1.372), abs(gh(x, y, z))-.004, .4-y), ((-1.76, -1.68), (.4, .84), (1.03, 1.39)), .004, 4000)
half('glass', 'glass', lambda x, y, z: np.maximum(np.maximum(gh(x, y, z)+.006, -(gh(x, y, z)+.020)), wins(x, y, z)-.004), ((-3.50, -.38), (0, .87), (1.0, 1.46)), .005, 30000, nfun=gh)
W_ = .0030; seam(M, 'd1', S_b, [(-.60, .985), (-.60, .60), (-.64, .24)], W_); seam(M, 'd2', S_b, [(-1.72, .99), (-1.72, .30), (-1.72, .24)], W_); seam(M, 'd3', S_b, [(-.64, .24), (-2.26, .24)], W_); seam(M, 'd4', S_b, [(-2.70, .985), (-2.64, .82), (-2.48, .66), (-2.36, .42), (-2.26, .24)], W_)
seam(M, 'stossh', S_b, [(-3.243, .575), (-3.33, .612), (-3.41, .672), (-3.462, .75), (-3.485, .845)], W_)
topz = lambda x, y: float(np.arange(1.12, .6, -.001)[np.argmax(base(np.full((1, 1, 1), x, F), np.full((1, 1, 1), y, F), np.arange(1.12, .6, -.001, dtype=F)[None, None])[0, 0] < 0)])
for nm, pts in (('hs1', [(x, .66-.05*clip((x-.2)/.5, 0, 1)) for x in np.linspace(-.44, .47, 38)]+[(.500, .634), (.525, .628), (.545, .618), (.558, .606)]), ('hs2', [(.690-.130*(y/.61)**2, y) for y in np.linspace(0, .61, 24)]), ('ks1', [(x, .66) for x in np.linspace(-3.47, -3.70, 12)])): ribbon(M, nm, [(x, y, topz(x, y)+.001) for x, y in pts], .0030, 'seam')
def roofz(x, y): g = np.arange(1.46, 1.0, -.001, dtype=F)[None, None]; return float(g[0, 0][np.argmax(gh(np.full((1, 1, 1), x, F), np.full((1, 1, 1), y, F), g)[0, 0] < 0)])
ribbon(M, 'dachfuge', [(x, .520-.03*((x+1.95)/.7)**2, roofz(x, .520-.03*((x+1.95)/.7)**2)-.0005) for x in np.linspace(-1.42, -2.66, 40)], .0045, 'black')
for k, cx in enumerate((-1.53, -2.52)):
    half(f'handle{k}', 'paint', lambda x, y, z, cx=cx, k=k: U(I(rect(x, z, cx, .912+.022*k, .098, .0125, .012), slab(base(x, y, z), .018, .031), .7-y, r=.005), *[I(rect(x, z, cx+q, .912+.022*k, .016, .010, .008), slab(base(x, y, z), -.004, .024), .7-y) for q in (-.080, .080)]), ((cx-.11, cx+.11), (.78, .97), (.88, .96)), .0030, 9000)
    half(f'handlecup{k}', 'black', lambda x, y, z, cx=cx, k=k: I(rect(x, z, cx, .908+.022*k, .058, .021, .020), slab(base(x, y, z), -.002, .0012), .7-y), ((cx-.07, cx+.07), (.78, .95), (.87, .96)), .0030, 4000)
half('mirror', 'paint', lambda x, y, z: I(rect(y, z, .955, 1.100, .100, .062, .036), slab(x, -.868, -.700), 1.062-z-.4*(x+.86), r=.034) if False else I(rect(y, z, .955, 1.100, .100, .062, .036), slab(x, -.868, -.700), r=.045), ((-.90, -.66), (.80, 1.08), (1.02, 1.18)), .0042, 16000)
half('mirrorfoot', 'gloss', lambda x, y, z: U(box(x, y, z, (-.790, .845, 1.040), (.032, .065, .011), .010), I(rect(y, z, .955, 1.100, .092, .054, .033), slab(x, -.876, -.866))), ((-.90, -.74), (.76, 1.06), (1.02, 1.17)), .0036, 12000)
half('mirrorglass', 'mirror', lambda x, y, z: I(rect(y, z, .955, 1.100, .083, .045, .028), slab(x, -.880, -.874)), ((-.89, -.86), (.86, 1.05), (1.04, 1.16)), .0030, 3000)
half('mirrorled', 'amber', lambda x, y, z: I(rect(y, z, .990, 1.082, .062, .0038, .003), slab(x, -.72, -.694)), ((-.73, -.68), (.92, 1.06), (1.07, 1.10)), .0026, 2500)
wis = [(-.585, .585, 1.030), (-.66, .30, 1.078), (-.665, .04, 1.080)]
half('wiper', 'black', lambda x, y, z: U(tube(x, y, z, wis, .0060), tube(x, y, z, [(-.668, .52, 1.066), (-.690, .02, 1.092)], .0075), I(np.hypot(x+.575, y-.59)-.016, slab(z, 1.005, 1.040))), ((-.72, -.54), (0, .63), (.99, 1.12)), .0036, 9000)
half('cowl', 'clad', lambda x, y, z: I(slab(x, -.585, -.475), slab(z-.10*(-.53-x), .985, 1.004), y-.66, np.maximum(-.004, -(abs((y+5) % .022-.011)-.0035)*np.where(abs(x+.53) < .028, 1, -9)) if False else y-.66), ((-.60, -.46), (0, .68), (.96, 1.03)), .005, 6000)
half('nozzle', 'black', lambda x, y, z: box(x, y, z, (-.36, .28, topz(-.36, .28)+.004), (.014, .011, .006), .004), ((-.39, -.33), (.25, .31), (.95, 1.03)), .0028, 1500)
full('fin', 'paint', lambda x, y, z: I(poly(x, z, [(-2.44, 1.375, 0), (-2.60, 1.36, 0), (-2.625, 1.462, .012), (-2.585, 1.462, .02)]), abs(y)-.020+.115*clip(z-1.37, 0, .1), r=.006), ((-2.65, -2.42), (-.03, .03), (1.35, 1.48)), .0035, 6000)
full('tankklappe', 'seam', lambda x, y, z: I(abs(rect(x, z, -3.02, .865, .082, .075, .028))-.0020, abs(base(x, y, z))-.0025, y+.5), ((-3.12, -2.92), (-.94, -.78), (.77, .96)), .0024, 7000)
# ---------- Heck: dreidimensionale Leuchten mit Lichtstegen ----------
half('tlbox', 'black', lambda x, y, z: (lambda q, b: I(U(I(q-.002, slab(b, -.052, -.043)), I(abs(q)-.0035, slab(b, -.052, -.003))), x+3.28))(fTL(y, z), base(x, y, z)), ((-3.89, -3.26), (.34, .94), (.83, 1.02)), .0040, 30000)
def tll(y, z): a = abs(y); return mn([I(abs(z-.972-.006*np.sin((a-.4)*5))-.0070, slab(a, .372, .93)), I(abs(z-.905+.10*clip(a-.62, 0, .2))-.0070, slab(a, .56, .93)), I(abs(a-.560-.15*(z-.94))-.0070, slab(z, .898, .975))])
half('tl', 'red', lambda x, y, z: I(tll(y, z), fTL(y, z)+.004, slab(base(x, y, z), -.030, -.008), x+3.28), ((-3.89, -3.26), (.36, .93), (.84, 1.01)), .0028, 40000)
half('tlfins', 'tailglow', lambda x, y, z: I(fTL(y, z)+.005, abs((abs(y)+.5*z+5) % .016-.008)-.0022, slab(z, .912, .960), slab(abs(y), .585, .900), slab(base(x, y, z), -.042, -.024), x+3.28), ((-3.89, -3.26), (.56, .92), (.90, .97)), .0026, 40000)
half('tlglass', 'tailglass', lambda x, y, z: I(fTL(y, z)+.0015, slab(base(x, y, z), -.0095, -.0005), x+3.28), ((-3.89, -3.26), (.35, .94), (.83, 1.02)), .0035, 20000, nfun=base)
half('tlrim', 'gloss', lambda x, y, z: I(abs(fTL(y, z))-.0060, slab(base(x, y, z), -.012, .0024), x+3.28, r=.0015), ((-3.89, -3.26), (.34, .95), (.83, 1.02)), .0030, 26000)
half('tlbar', 'gloss', lambda x, y, z: I(rect(y, z, 0, .958, .352, .0070, .003), slab(base(x, y, z), -.004, .0030), x+3.5), ((-3.89, -3.7), (0, .37), (.94, .98)), .0030, 8000)
half('bremse3', 'red', lambda x, y, z: I(rect(y, z, 0, 1.312, .13, .0065, .004), slab(gh(x, y, z), -.020, -.014), x+2.6), ((-2.95, -2.6), (0, .14), (1.29, 1.34)), .0030, 3000)
half('hatch', 'seam', lambda x, y, z: I(abs(rect(y, z, 0, .92, .660, .235, .04))-.0022, abs(base(x, y, z))-.0025, x+3.55, z-1.075), ((-3.89, -3.53), (0, .68), (.67, 1.09)), .0026, 12000)
half('griffleiste', 'black', lambda x, y, z: I(rect(y, z, 0, .880, .20, .010, .006), slab(base(x, y, z), -.004, .003), x+3.6), ((-3.89, -3.7), (0, .21), (.86, .90)), .003, 4000)
half('spoiler', 'gloss', lambda x, y, z: I(slab(x-.05*(abs(y)/.6)**2, -3.800, -3.735), slab(base(x, y, z), -.006, .008+.18*clip(-3.755-x+.05*(abs(y)/.6)**2, 0, .06)), z-1.04 if False else 1.06-z, y-.60, r=.004), ((-3.84, -3.66), (0, .62), (1.05, 1.13)), .0036, 12000)
half('diffusor', 'clad', lambda x, y, z: I(slab(z, .175, .400-.07*clip((abs(y)-.5)/.2, 0, 1)), slab(base(x, y, z), -.030, .009), x+3.40, y-.80), ((-3.90, -3.38), (0, .82), (.165, .42)), .0045, 24000)
half('diffrippen', 'gloss', lambda x, y, z: I(mn([abs(abs(y)-c)-.0045 for c in (.10, .23, .36)]), slab(z, .178, .300), slab(base(x, y, z), -.02, .034), x+3.55, r=.002), ((-3.92, -3.5), (0, .38), (.17, .31)), .0036, 14000)
half('auspuff', 'chrome', lambda x, y, z: I(slab(rect(y, z, .56, .262, .078, .036, .034), -.005, .002), slab(x, -3.812, -3.62), r=.001), ((-3.83, -3.61), (.46, .66), (.21, .32)), .003, 12000)
half('auspuffloch', 'black', lambda x, y, z: I(rect(y, z, .56, .262, .074, .033, .031), slab(x, -3.77, -3.75)), ((-3.78, -3.74), (.46, .66), (.21, .32)), .003, 3000)
half('reflektor', 'red', lambda x, y, z: I(rect(abs(y), z, .700, .460, .070, .0085, .005), slab(base(x, y, z), -.003, .003), x+3.4), ((-3.89, -3.4), (.6, .79), (.43, .49)), .003, 5000)
half('sensorsh', 'black', lambda x, y, z: I(mn([np.hypot(abs(y)-a, z-c)-.0115 for a, c in ((.26, .575), (.62, .585))]), slab(base(x, y, z), -.004, .0018), x+3.3), ((-3.89, -3.4), (.2, .66), (.55, .61)), .0026, 6000)
# ---------- Innenraum ----------
def seat(cx, w, cy, h, rear=False):
    lean = lambda z: .30*(z-.80)
    def f(x, y, z):
        bx = x-(cx-.29)+lean(z); cush = U(box(x, y, z, (cx, cy, .545), (.25, w-.035, .075), .05), *[capsule(x, y, z, (cx-.22, cy+s*(w-.030), .605), (cx+.21, cy+s*(w-.040), .585), .042) for s in (-1, 1)], r=.02)
        back = I(box(bx, y, z, (0, cy, .88), (.055, w-.045, h), .05), 9*0+box(bx, y, z, (0, cy, .88), (.5, 9, 9))); b2 = U(*[capsule(x, y, z, (cx-.255-lean(.68), cy+s*(w-.035), .68), (cx-.265-lean(1.08), cy+s*(w-.065), 1.08), .042) for s in (-1, 1)])
        head = U(box(x, y, z, (cx-.300-lean(1.235), cy, 1.235), (.042, .115, .068), .036), *[capsule(x, y, z, (cx-.30-lean(1.12), cy+s*.05, 1.12), (cx-.30-lean(1.22), cy+s*.05, 1.22), .007) for s in (-1, 1)])
        d = U(U(back, b2, r=.02), cush, r=.015); g = mn([abs(abs(y-cy)-.105)-.0022, I(abs((z+5) % .085-.0425)-.0022, abs(y-cy)-.105, .70-z), I(abs((x+5) % .085-.0425)-.0022, abs(y-cy)-.105, z-.70)]); return U(S(d, I(g, -(d+.006))), head)
    return f
half('seat1', 'interior', seat(-1.38, .245, .37, .30), ((-2.02, -1.06), (.1, .65), (.44, 1.32)), .0055, 60000); half('seat2', 'interior', seat(-2.32, .30, .33, .24), ((-2.95, -2.0), (.0, .66), (.44, 1.32)), .0065, 40000)
half('dash', 'black', lambda x, y, z: S(U(box(x, y, z, (-.82, 0, .925), (.20, .70, .085), .06), I(rect(x, z, -.70, .985, .16, .035, .03), y-.70, r=.02), r=.03), I(slab(z, .935, .955), .985+x if False else x+.985, y-.70)), ((-1.05, -.50), (0, .74), (.82, 1.04)), .007, 30000)
half('dashtrim', 'silver', lambda x, y, z: I(slab(z, .902, .912), slab(x, -1.030, -1.012), y-.68), ((-1.04, -1.0), (0, .70), (.89, .92)), .004, 4000)
full('screen', 'screen', lambda x, y, z: I(rect(y, z, .21, 1.045, .37, .056, .012), slab(x+.10*(y-.21)**2, -1.012, -1.002)), ((-1.05, -.98), (-.18, .60), (.97, 1.12)), .004, 6000)
full('screenback', 'gloss', lambda x, y, z: I(rect(y, z, .21, 1.045, .378, .063, .016), slab(x+.10*(y-.21)**2, -1.004, -.984)), ((-1.05, -.96), (-.19, .61), (.96, 1.13)), .004, 6000)
half('vents', 'gloss', lambda x, y, z: I(U(rect(y, z, .60, .948, .075, .022, .008), rect(y, z, 0, .948, .13, .022, .008)), slab(x, -1.034, -1.000), abs((z+5) % .012-.006)-.0022), ((-1.04, -.99), (0, .70), (.92, .98)), .003, 14000)
half('tuer', 'liner', lambda x, y, z: I(U(slab(poly(x, abs(y), GP), -.082, -.068), I(slab(poly(x, abs(y), GP), -.135, -.068), slab(z, .725, .775), r=.02), r=.01), slab(z, .36, 1.015), slab(x, -2.62, -.78), abs(abs(x+1.72)-.0)-9), ((-2.64, -.76), (.60, .80), (.35, 1.03)), .007, 30000)
half('tuergriff', 'chrome', lambda x, y, z: U(*[I(rect(x, z, c, .885, .055, .010, .008), slab(poly(x, abs(y), GP), -.096, -.080)) for c in (-1.05, -2.05)]), ((-2.13, -.97), (.6, .80), (.86, .91)), .004, 5000)
half('floor', 'carpet', lambda x, y, z: U(box(x, y, z, (-2.0, 0, .31), (1.40, .74, .03)), box(x, y, z, (-.62, 0, .55), (.03, .70, .26)), box(x, y, z, (-1.55, 0, .44), (.85, .115, .16), .05)), ((-3.45, -.5), (0, .76), (.26, .82)), .012)
half('konsole', 'black', lambda x, y, z: S(U(box(x, y, z, (-1.34, 0, .60), (.36, .105, .060), .03), box(x, y, z, (-1.60, 0, .69), (.13, .095, .045), .03), I(slab(x, -1.03, -.92), slab(z, .58, .90), y-.11, r=.02)), *[I(np.hypot(x-c, y)-.036, .62-z) for c in (-1.24, -1.325)]), ((-1.76, -.90), (0, .13), (.52, .92)), .0055, 20000)
full('waehlhebel', 'silver', lambda x, y, z: U(box(x, y, z, (-1.125, 0, .705), (.030, .022, .020), .014), capsule(x, y, z, (-1.11, 0, .64), (-1.12, 0, .70), .011)), ((-1.17, -1.08), (-.03, .03), (.63, .74)), .003, 4000)
half('backwall', 'liner', lambda x, y, z: I(slab(x, -3.30, -2.80), y-.62, slab(z, .97, 1.02)), ((-3.32, -2.78), (0, .64), (.96, 1.03)), .012)
half('gurt', 'black', lambda x, y, z: tube(x, y, z, [(-1.735, .655, 1.30), (-1.735, .690, .62)], .012), ((-1.76, -1.70), (.62, .72), (.6, 1.33)), .005, 3000)
full('innenspiegel', 'gloss', lambda x, y, z: U(I(rect(y, z, 0, 1.262, .115, .034, .022), slab(x, -1.215, -1.190), r=.008), capsule(x, y, z, (-1.19, 0, 1.28), (-1.16, 0, 1.315), .011)), ((-1.23, -1.14), (-.13, .13), (1.22, 1.33)), .004, 6000)
LX, LZ, LS, LC = -1.16, 1.0, .40, .917
def lenk(x, y, z):      # u entlang der Saeule, v im Lenkrad nach oben, w = y
    u = (x-LX)*LC-(z-LZ)*LS; v = (x-LX)*LS+(z-LZ)*LC; w = y-.37; r = np.hypot(v, w)
    ring = np.hypot(r-.175, u)-.0150-.0025*bmp(abs(np.arctan2(v, w)-np.pi/2), .9, .25); hub = I(np.hypot(v*1.10, w)-.068, slab(u, -.030, .035), r=.02)
    sp = U(*[I(abs(v+.012)-.017, slab(s*w, .05, .172), slab(u, -.010, .012), r=.006) for s in (-1, 1)], I(abs(w)-.022+.05*clip(-v-.06, 0, .1), slab(-v, .05, .172), slab(u, -.008, .012), r=.006)); return U(ring, hub, sp, r=.008)
full('steer', 'black', lenk, ((-1.28, -1.02), (.17, .57), (.80, 1.20)), .0042, 40000)
full('steer_taste', 'silver', lambda x, y, z: (lambda u, v, w: I(U(rect(w, v, .092, -.010, .026, .010, .004), rect(w, v, -.092, -.010, .026, .010, .004), abs(np.hypot(v, w)-.030)-.0018), slab(u, -.034, -.008)))((x-LX)*LC-(z-LZ)*LS, (x-LX)*LS+(z-LZ)*LC, y-.37), ((-1.24, -1.10), (.23, .51), (.92, 1.06)), .0030, 9000)
full('saeule', 'black', lambda x, y, z: U(capsule(x, y, z, (LX+.05, .37, LZ-.022), (-.86, .37, .87), .042), *[capsule(x, y, z, (LX+.075, .37+s*.05, LZ-.02), (LX+.055, .37+s*.165, LZ+.02), .0075) for s in (-1, 1)]), ((-1.16, -.80), (.18, .56), (.80, 1.05)), .005, 9000)
# ---------- Fahrwerk (Masse wie beim SUV, 3 cm tiefer) ----------
def tief(name, mat, f, bb, h): half(name, mat, lambda x, y, z: f(x, y, z+.032), (bb[0], bb[1], (bb[2][0]-.032, bb[2][1]-.032)), h)
def quer(x, y, z, cx, ax): return
tief('frame_f', 'dark', lambda x, y, z: U(I(rect(x, y, 0, 0, .24, .44, .05), -rect(x, y, 0, 0, .15, .33, .05), slab(z, .30, .37)), tube(x, y, z, [(.20, .40, .335), (.58, .46, .40)], .035)), ((-.28, .64), (0, .52), (.27, .46)), .007)
tief('frame_r', 'dark', lambda x, y, z: I(rect(x, y, -WB, 0, .22, .42, .05), -rect(x, y, -WB, 0, .13, .30, .05), slab(z, .32, .39)), ((-WB-.26, -WB+.26), (0, .46), (.29, .42)), .007)
tief('arm_f', 'steel', lambda x, y, z: U(capsule(x, y, z, (.16, .38, .32), (0, .70, .29), .022), capsule(x, y, z, (-.20, .38, .32), (0, .70, .29), .024), *[I(np.hypot(x-a, z-.32)-.034, slab(y, .355, .405), r=.006) for a in (.16, -.20)]), ((-.25, .21), (.34, .74), (.25, .36)), .005)
tief('arm_r', 'steel', lambda x, y, z: U(capsule(x, y, z, (-WB-.12, .36, .34), (-WB, .68, .30), .022), capsule(x, y, z, (-WB+.12, .36, .36), (-WB, .68, .34), .018), capsule(x, y, z, (-WB+.62, .60, .38), (-WB+.04, .68, .34), .024), capsule(x, y, z, (-WB+.02, .36, .56), (-WB, .66, .54), .017)), ((-WB-.16, -WB+.66), (.32, .72), (.26, .60)), .005)
tief('hub', 'cast', lambda x, y, z: U(*[U(capsule(x, y, z, (c, .69, .27), (c, .67, .54), .028), capsule(x, y, z, (c, .66, R+.032), (c, .75, R+.032), .052), r=.02) for c in (0, -WB)]), ((-WB-.08, .08), (.60, .78), (.22, .59)), .006)
tief('damper', 'steel', lambda x, y, z: U(capsule(x, y, z, (0, .64, .46), (-.02, .57, .72), .027), capsule(x, y, z, (-.02, .57, .70), (-.03, .555, .92), .012), capsule(x, y, z, (-WB-.10, .62, .34), (-WB-.08, .585, .60), .024), capsule(x, y, z, (-WB-.08, .585, .60), (-WB-.06, .55, .84), .011)), ((-WB-.14, .04), (.5, .68), (.3, .96)), .006)
coil(M, 'coil_f', (-.015, .585, 0), .064, .56, .85, 5, .0085); coil(M, 'coil_r', (-WB+.03, .50, 0), .060, .34, .62, 5, .0090)
M.add('_sway', 'glow', lambda x, y, z: tube(x, y, z, [(-.06, .60, .47), (-.06, .58, .31), (-.27, .44, .33), (-.27, -.44, .33), (-.06, -.58, .31), (-.06, -.60, .47)], .013), ((-.30, -.03), (-.62, .62), (.28, .49)), .005, False)
half('shaft_r', 'steel', lambda x, y, z: U(capsule(x, y, z, (-WB, .10, R), (-WB, .68, R), .016), *[np.hypot(x+WB, np.hypot(y-c, z-R)*.8)-.040 for c in (.20, .56)]), ((-WB-.05, -WB+.05), (.05, .7), (.27, .39)), .005)
full('shaft_k', 'steel', lambda x, y, z: U(capsule(x, y, z, (-1.02, 0, .345), (-WB+.16, 0, R), .030), *[I(np.hypot(y, z-.338)-.046, slab(x, a, a+.03)) for a in (-1.06, -1.88, -WB+.14)]), ((-WB+.10, -1.0), (-.06, .06), (.27, .40)), .006)
full('shaft_diff', 'cast', lambda x, y, z: U(I(np.hypot(x+WB, z-R)-.115, abs(y)-.075, r=.035), capsule(x, y, z, (-WB, 0, R), (-WB+.15, 0, R), .055), *[abs(np.hypot(x+WB, z-R)-.10)-9 for _ in ()], *[I(np.hypot(x+WB-.085*np.cos(a), z-R-.085*np.sin(a))-.010, abs(y)-.083) for a in np.linspace(0, 5.5, 8)], r=.012), ((-WB-.13, -WB+.22), (-.10, .10), (.20, .46)), .005, 16000)
half('exh', 'steel', lambda x, y, z: U(tube(x, y, z, [(-.45, .14, .30), (-1.0, .16, .245), (-2.2, .20, .245), (-2.70, .30, .30), (-3.20, .42, .30)], .026), I(np.hypot((x+3.40)*.62, z-.295)-.075, slab(y, .16, .62), r=.03), I(np.hypot(y-.165, z-.245)-.058, slab(x, -1.45, -1.05), r=.03), capsule(x, y, z, (-3.45, .56, .28), (-3.75, .56, .262), .030)), ((-3.79, -.42), (.06, .66), (.17, .39)), .007, 30000)
half('tank', 'dark', lambda x, y, z: box(x, y, z, (-2.18, 0, .37), (.22, .50, .08), .05), ((-2.42, -1.94), (.05, .54), (.27, .47)), .012)
half('belly', 'dark', lambda x, y, z: I(slab(z, .178, .190), poly(x, abs(y), PLAN)+.085, -wells(x, z)+.01, slab(x, -2.40, .74), -I(slab(x, -2.5, -.9), abs(y)-.24)), ((-2.42, .76), (0, .84), (.17, .20)), .008, 12000)
# 2,0-l-Vierzylinder laengs, Achtgang-Automatik, Turbo rechts, Kuehler (Roentgenblick)
cx = lambda k: .245-k*.095
full('_engine', 'engine', lambda x, y, z: U(box(x, y, z, (.10, 0, .60), (.215, .115, .13), .02), box(x, y, z, (.10, 0, .42), (.20, .10, .06), .03), box(x, y, z, (.10, 0, .77), (.22, .125, .05), .02), *[I(abs((x+5-.05) % .095-.0475)-.004, abs(y)-.122, slab(z, .50, .72)) for _ in (0,)]), ((-.14, .34), (-.14, .14), (.34, .84)), .006)
full('_enginecover', 'black', lambda x, y, z: S(box(x, y, z, (.10, 0, .835), (.20, .105, .022), .015), *[I(abs(abs(y)-c)-.003, .846-z, abs(x-.10)-.17) for c in (.02, .06)]), ((-.12, .32), (-.12, .12), (.80, .87)), .005)
for k in range(4): full(f'_cyl{k}', 'glow', lambda x, y, z, k=k: I(np.hypot(x-cx(k), y)-.040, slab(z, .56, .74), r=.01), ((cx(k)-.05, cx(k)+.05), (-.05, .05), (.54, .76)), .005)
full('_gearbox', 'cast', lambda x, y, z: U(I(np.hypot(y, z-.44)-.165+.09*clip((-.14-x)/.35, 0, 1), slab(x, -.62, -.12), r=.03), I(np.hypot(y, z-.39)-.070, slab(x, -.98, -.55), r=.03), *[I(abs(x-a)-.006, np.hypot(y, z-.44)-.178+.09*clip((-.14-x)/.35, 0, 1)) for a in (-.14, -.26, -.38, -.50)]), ((-1.0, -.10), (-.19, .19), (.25, .63)), .006)
def turbo(x, y, z): r = np.hypot(y+.215, z-.60); return U(np.hypot(r-.046, x-.16)-.032, np.hypot(r-.042, x-.06)-.028, I(r-.028, slab(x, .04, .18)), capsule(x, y, z, (.06, -.17, .64), (.0, -.10, .70), .022), capsule(x, y, z, (.16, -.20, .64), (.30, -.14, .74), .022))
full('_turbo', 'turbo', turbo, ((-.04, .34), (-.32, -.06), (.49, .78)), .005)
full('_radiator', 'gun', lambda x, y, z: U(I(box(x, y, z, (.60, 0, .52), (.020, .34, .19), .008), -I(abs((z+5) % .013-.0065)-.0042, abs(y)-.31, .60-x)), *[box(x, y, z, (.60, s*.355, .52), (.026, .020, .19), .01) for s in (-1, 1)]), ((.56, .64), (-.39, .39), (.32, .72)), .004, 40000)
full('_battery', 'black', lambda x, y, z: U(box(x, y, z, (-3.30, -.36, .55), (.13, .085, .095), .01), *[box(x, y, z, (-3.30+s*.09, -.32, .655), (.014, .014, .014), .003) for s in (-1, 1)]), ((-3.45, -3.15), (-.46, -.26), (.44, .68)), .006)
half('plate', 'plate', lambda x, y, z: box(x, y, z, (.86, 0, .43), (.01, .1, .03)), ((.84, .88), (0, .12), (.39, .47)), .01); half('rearplate', 'plate', lambda x, y, z: box(x, y, z, (-3.87, 0, .8), (.01, .1, .03)), ((-3.89, -3.85), (0, .12), (.76, .84)), .01)
if '--noao' not in sys.argv: M.ao()
M.ground = None
M.save(os.path.join(HERE, 'limo'))
