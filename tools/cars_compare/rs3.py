"""Audi RS 3 Sportback (8Y Facelift, ab 2024): 4381 x 1851 x 1430 mm, Radstand 2631 mm (ADAC). Formen aus dem Massblatt des A3 Sportback 8Y, einem Scan der Front und Fotos des RS 3 abgelesen, frei gebaut."""
import sys, bpy
from teile import *
FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
M = Model(); WB = 2.631; R = .325; TF, TB_ = .788, .770
def half(name, mat, f, bb, h=.006, tris=None, nfun=None): M.add(name, mat, f, bb, h, 'half', tris=tris, nfun=nfun)
clip = np.clip
bmp = lambda x, c, w: np.exp(-((x-c)/w)**2)
# ---------- Grundkoerper ----------
LOW = [(.45, .165, .06), (.86, .185, .05), (.928, .240, .035), (.912, .300, .04), (.905, .48, .1), (.893, .700, .05), (.812, .758, .045), (.707, .822, .10), (.564, .886, .3), (.392, .938, .5), (.106, .988, .9), (-.186, 1.018, 1), (-.60, 1.020, .6), (-1.8, 1.020, 2), (-3.0, 1.045, 1), (-3.29, .990, .03), (-3.388, .925, .025), (-3.345, .875, .04), (-3.378, .665, .03), (-3.455, .610, .035), (-3.460, .46, .05), (-3.39, .29, .05), (-3.05, .19, .1)]
PLAN = [(.930, 0, 0), (.895, .36, .9), (.815, .600, .30), (.640, .800, .22), (.36, .905, .30), (0, .924, .8), (-.40, .905, .5), (-.75, .886, 1.5), (-1.75, .888, 1.5), (-2.35, .905, .9), (-2.75, .905, .8), (-3.05, .850, .6), (-3.30, .710, .18), (-3.420, .45, .6), (-3.460, 0, 0), (-3.460, -.6, 0), (.930, -.6, 0)]
FRT = [(-.6, .165, 0), (.79, .165, .05), (.878, .27, .06), (.905, .50, .3), (.922, .68, .2), (.900, .83, .12), (.800, .968, .12), (.60, 1.030, .4), (-.6, 1.075, 0)]
AR = .356
def arch(cx, g=0.): return rpoly([(cx+(AR+g)*np.cos(a), R+.008+(AR+g)*np.sin(a)) for a in np.linspace(-.62, np.pi+.62, 30)])
A0, B0 = arch(0), arch(-WB)
def wells(x, z): return np.minimum(poly(x, z, A0), poly(x, z, B0))
def base(x, y, z):
    lift = .024*bmp(x, .02, .40)+.026*bmp(x, -WB, .44)
    d = I(poly(x, z, LOW, .02), poly(x, abs(y), PLAN), poly2(abs(y), (z-lift*clip((abs(y)-.45)/.3, 0, 1)*clip((z-.6)/.3, 0, 1)), FRT, 'frt'), r=.032)
    # Haube: zwei feine Kanten, die zum Grill zusammenlaufen
    k = .42+.10*clip((.8-x)/1.0, 0, 1); d = d+.009*bmp(abs(y), k, .075)*clip((.74-x)/.3, 0, 1)*clip((x+.35)/.25, 0, 1)*clip((z-.72)/.05, 0, 1)
    # Tuer: weich eingezogene Flaeche, Bogen ueber dem Schweller
    sm = lambda t: (lambda c: c*c*(3-2*c))(clip(t, 0, 1))
    d = d+.030*sm((-.36-x)/.50)*sm((x+2.42)/.55)*sm((.850-z)/.20)*sm((z-.27)/.24)*clip((abs(y)-.60)/.12, 0, 1)
    return S(d, I(poly(x, z, [(-.38, .845), (-2.90, .868), (-2.90, .862), (-.38, .839)]), .5-abs(y), .872-abs(y)), r=.008)
GP = [(-.17, 0, 0), (-.25, .52, .7), (-.42, .760, .18), (-1.1, .806, 1.0), (-2.2, .796, 1.5), (-2.82, .722, .6), (-3.12, .630, .12), (-3.235, .36, .5), (-3.245, 0, 0), (-3.245, -.5, 0), (-.17, -.5, 0)]
# ---------- Gesicht: schwarze Maske, Sechseck-Grill, Dreieck-Einlaesse, senkrechte Klinge ----------
MASK = [(-.02, .746, 0), (.375, .748, .01), (.505, .692, .02), (.725, .612, .006), (.735, .582, .006), (.560, .503, .008), (.700, .518, .006), (.700, .286, .01), (.47, .234, .03), (-.02, .226, 0)]
GRI = [(-.02, .702, 0), (.300, .700, .02), (.500, .588, .03), (.498, .520, .03), (.405, .266, .025), (-.02, .262, 0)]
EIN = [(.592, .488, .008), (.692, .508, .006), (.692, .296, .006), (.500, .258, .006)]
KLI = [(.712, .520, .008), (.762, .506, .015), (.796, .415, .02), (.752, .282, .015), (.712, .288, .008)]
HL = [(.385, .744, .008), (.60, .786, .05), (.800, .812, .02), (.835, .790, .02), (.812, .622, .02), (.716, .616, .01), (.690, .664, .01), (.53, .694, .03)]
TL = [(.300, .890, .008), (.60, .925, .06), (.900, .935, .02), (.900, .800, .02), (.590, .822, .04)]
RE = [(.60, .545, .01), (.745, .555, .02), (.765, .330, .03), (.655, .345, .02)]
DIF = [(-.02, .435, 0), (.50, .435, .03), (.62, .375, .04), (.715, .20, .03), (.70, .10, 0), (-.02, .10, 0)]
ay = abs
def body(x, y, z):
    fb = base(x, y, z); d = S(fb, I(wells(x, z), .50-y))
    d = S(d, I(poly(ay(y), z, MASK), .42-x, -(fb+.030)), r=.004); d = S(d, I(poly(ay(y), z, GRI)-.014, .55-x, -(fb+.095))); d = S(d, I(poly(ay(y), z, EIN)-.010, .45-x, -(fb+.100)))
    d = S(d, I(poly(ay(y), z, KLI), .40-x, -(fb+.050)), r=.008); d = S(d, I(poly(ay(y), z, HL), .20-x, -(fb+.034)), r=.004)
    d = S(d, I(poly(x, ay(y), GP)+.07, ay(y)-.73, slab(z, .34, 1.6))); d = S(d, I(slab(x, -.42, .62), y-.58, slab(z, .10, 1.2)))
    d = S(d, I(poly(x, z, [(-.375, .74), (-.392, .74), (-.425, .36), (-.408, .36)]), .7-y, -(fb+.03)), r=.003)                      # Luftauslass hinter dem Vorderrad
    d = S(d, I(poly(ay(y), z, RE), x+2.95, -(fb+.030)), r=.006); d = S(d, I(poly(ay(y), z, DIF), x+3.10, -(fb+.030)), r=.006)
    return S(d, I(poly(ay(y), z, TL), x+2.98, -(fb+.030)), r=.004)
half('body', 'paint', body, ((-3.49, .95), (0, .94), (.15, 1.09)), .006, 120000)
half('hood', 'paint', lambda x, y, z: I(base(x, y, z), -(base(x, y, z)+.020), slab(x, -.44, .72), ay(y)-.62-.03*clip((.2-x)/.6, 0, 1), .77-z), ((-.46, .74), (0, .67), (.76, 1.06)), .006)
S_b = surface_y(lambda x, y, z: base(x, y, z))
half('wells', 'dark', lambda x, y, z: np.minimum(I(abs(poly(x, z, A0)-.007)-.010, slab(y, .48, .885), .19-z), np.minimum(I(abs(poly(x, z, B0)-.007)-.010, slab(y, .48, .875), .19-z), I(wells(x, z), slab(y, .48, .505), .17-z))), ((-WB-.44, .44), (.46, .90), (.17, .72)), .008)
half('sill', 'paint', lambda x, y, z: I(poly(y, z, [(.60, .19), (.905, .19, .01), (.922, .235, .012), (.860, .285, .02), (.60, .30)]), slab(x, -2.27, -.38), r=.012), ((-2.29, -.36), (.58, .94), (.18, .32)), .005, 14000)
half('skirt', 'gloss', lambda x, y, z: I(poly(y, z, [(.60, .150), (.915, .150, .006), (.932, .205, .006), (.60, .205)]), slab(x, -2.24, -.42), r=.004), ((-2.26, -.40), (.58, .95), (.14, .215)), .005, 9000)
half('vent', 'black', lambda x, y, z: I(poly(x, z, [(-.37, .745), (-.396, .745), (-.43, .355), (-.402, .355)]), slab(base(x, y, z), -.030, -.018), .7-y), ((-.44, -.36), (.75, .94), (.34, .76)), .004, 4000)
def inner(P, a, b, g=.003): return lambda x, y, z: I(poly(ay(y), z, P)-g, slab(base(x, y, z), a, b), .38-x)
half('mask', 'gloss', lambda x, y, z: S(I(poly(ay(y), z, MASK)+.002, slab(base(x, y, z), -.034, -.003), .42-x, r=.003), poly(ay(y), z, GRI), poly(ay(y), z, EIN), r=.005), ((.42, .94), (0, .75), (.21, .76)), .0036, 60000)
half('grille', 'black', lambda x, y, z: U(inner(GRI, -.075, -.062, .012)(x, y, z), inner(EIN, -.085, -.070, .009)(x, y, z), inner(KLI, -.052, -.036)(x, y, z)), ((.42, .92), (0, .82), (.21, .76)), .006, 16000)
def raute(y, z, bx=.092, bz=.058, w=.0050):    # Rautengitter, abgeflachte Spitzen, zwei Ebenen
    a, b = y/bx+z/bz+20.5, y/bx-z/bz+20.5; n = 1/np.hypot(1/bx, 1/bz); return np.minimum(abs((a % 1)-.5), abs((b % 1)-.5))*n-w
half('mesh', 'gloss', lambda x, y, z: I(poly(ay(y), z, GRI)-.002, slab(base(x, y, z), -.050, -.016), raute(y, z-.030)+.10*(-.016-base(x, y, z))*0, .5-x, r=.0015), ((.55, .92), (0, .52), (.25, .72)), .0030, 90000)
half('mesh2', 'gloss', lambda x, y, z: I(poly(ay(y), z, EIN)-.002, slab(base(x, y, z), -.055, -.022), raute(y, z, .080, .048, .0042), .4-x), ((.45, .90), (.47, .72), (.24, .53)), .0030, 40000)
half('klinge', 'gloss', lambda x, y, z: I(poly(ay(y), z, [(.700, .515), (.722, .515), (.738, .40), (.722, .285), (.700, .290)]), slab(base(x, y, z), -.050, .002), .4-x, r=.003), ((.42, .84), (.68, .76), (.27, .53)), .0035, 8000)
half('grillrand', 'gloss', lambda x, y, z: I(abs(poly(ay(y), z, GRI)-.006)-.006, slab(base(x, y, z), -.02, .003), .5-x, r=.002), ((.55, .94), (0, .53), (.24, .73)), .0034, 24000)
half('lippe', 'black', lambda x, y, z: I(slab(z, .150, .172), poly(x, ay(y), PLAN)-.010, .46-x, r=.005), ((.44, .96), (0, .95), (.14, .18)), .005, 9000)
M.add('ringe', 'silver', lambda x, y, z: I(np.minimum.reduce([abs(np.hypot(y-c, z-.690)-.0385)-.0048 for c in (-.0765, -.0255, .0255, .0765)]), slab(base(x, y, z), -.012, .010), .6-x, r=.002), ((.82, .95), (-.13, .13), (.63, .75)), .0024, False, tris=16000)
M.add('ringfuss', 'gloss', lambda x, y, z: I(rect(y, z, 0, .700, .115, .010, .008), slab(base(x, y, z), -.050, -.010), .6-x), ((.80, .92), (-.13, .13), (.68, .72)), .004, False, tris=1500)
# Scheinwerfer: Tagfahrlicht als Schachbrett oben, zwei Linsen, Klarglas
half('lampbox', 'black', lambda x, y, z: I(poly(ay(y), z, HL)-.004, slab(base(x, y, z), -.036, -.026), .18-x), ((.18, .90), (.36, .94), (.60, .83)), .004, 16000)
oben = lambda y: np.interp(y, [.385, .60, .80, .86], [.744, .782, .809, .812])
def tagf(x, y, z):
    a = ay(y); o = oben(a)-z; u = (a-.42)/.030; feld = I(slab(a, .425, .800), slab(o, .012, .012+.040*clip((a-.40)/.12, 0, 1)))
    fuge = np.minimum(abs((u % 1)-.5)*.030, abs(o-.031)); L = I(slab(a, .803, .810), slab(z, .650, .775))
    return I(U(I(feld, .0036-fuge), L), poly(ay(y), z, HL)+.006, slab(base(x, y, z), -.020, -.005), .2-x)
half('led', 'led', tagf, ((.20, .90), (.38, .92), (.62, .82)), .0026, 30000)
half('lens2', 'lens', lambda x, y, z: I(np.minimum.reduce([rect(ay(y), z, c, .703+.006*k, .030, .018, .008) for k, c in enumerate((.600, .680, .757))]), slab(base(x, y, z), -.028, -.010), .2-x), ((.3, .90), (.55, .80), (.67, .75)), .003, 9000)
half('lampsteg', 'gun', lambda x, y, z: I(slab(ay(y), .52, .80), abs(z-.678+.03*(ay(y)-.6))-.004, slab(base(x, y, z), -.028, -.008), poly(ay(y), z, HL)+.004, .2-x), ((.3, .90), (.50, .82), (.65, .70)), .003, 4000)
# ---------- Dach ----------
GH = [(-.17, .98), (-.28, 1.008, .03), (-.985, 1.352, .16), (-1.22, 1.408, .8), (-1.55, 1.430, 1.8), (-1.95, 1.430, 2), (-2.40, 1.400, 1.8), (-2.86, 1.325, .05), (-2.88, 1.275, .05), (-3.245, 1.000), (-3.245, .92)]
def tumble(z): return .250*clip((z-1.0)/.42, 0, 1.2)**1.10
def gh(x, y, z): return I(poly(x, z, GH, .02), poly(x, (ay(y)+tumble(z)).astype(F), GP), r=.055)
DW = [(-.60, .985, .01), (-1.530, 1.012, .02), (-1.600, 1.345, .02), (-1.35, 1.348, .3), (-1.15, 1.318, .2), (-.92, 1.222, .3)]
QW = [(-1.630, 1.015, .02), (-2.300, 1.036, .015), (-2.215, 1.325, .02), (-1.95, 1.348, .5), (-1.700, 1.346, .02)]
CW = [(-2.330, 1.037, .015), (-2.665, 1.052, .03), (-2.40, 1.262, .05), (-2.250, 1.316, .02)]
def dlo(x, z, g=0.): return np.minimum.reduce([poly(x, z, DW), poly(x, z, QW), poly(x, z, CW)])-g
def wins(x, y, z, g=0.):
    side = I(dlo(x, z, g), .45-y); ws = I(rect(y, z, 0, 1.180, .668-.130*clip((z-1.03)/.30, 0, 1)+g, .150+g, .05), slab(x, -1.06, -.10)); rear = I(rect(y, z, 0, 1.158, .560-.09*clip((z-1.05)/.24, 0, 1)+g, .104+g, .05), x+2.80)
    return U(side, ws, rear)
def cabin(x, y, z): d = gh(x, y, z); return np.maximum(S(np.maximum(d, -(d+.04)), wins(x, y, z)), .940-z)
half('cabin', 'paint', cabin, ((-3.27, -.14), (0, .84), (.93, 1.45)), .006, 70000)
half('gasket', 'gloss', lambda x, y, z: np.maximum(np.maximum(abs(gh(x, y, z)-.001)-.006, abs(wins(x, y, z)-.006)-.010), .980-z), ((-3.24, -.16), (0, .84), (.97, 1.44)), .0045, 70000)
half('pillar', 'gloss', lambda x, y, z: I(np.minimum(poly(x, z, [(-1.525, 1.010), (-1.635, 1.013), (-1.705, 1.350), (-1.595, 1.350)]), poly(x, z, [(-2.295, 1.036), (-2.335, 1.037), (-2.255, 1.322), (-2.210, 1.328)])), abs(gh(x, y, z)-.001)-.004, .4-y), ((-2.36, -1.51), (.4, .84), (1.0, 1.36)), .004, 8000)
half('glass', 'glass', lambda x, y, z: np.maximum(np.maximum(gh(x, y, z)+.008, -(gh(x, y, z)+.030)), wins(x, y, z)-.004), ((-3.24, -.16), (0, .84), (.97, 1.44)), .006, 28000, nfun=gh)
half('cowl', 'black', lambda x, y, z: I(slab(x, -.42, -.16), y-.70+.10*clip((x+.42)/.2, 0, 1), slab(z, .985, 1.022+.10*(-.16-x)*.3)), ((-.44, -.14), (0, .72), (.98, 1.04)), .005, 5000)
half('dachspoiler', 'paint', lambda x, y, z: I(poly(x, (z+.028*(y/.5)**2).astype(F), [(-2.70, 1.358, .01), (-2.985, 1.338, .008), (-2.998, 1.318, .006), (-2.88, 1.292, .02), (-2.76, 1.30, .01)]), y-.545, r=.008), ((-3.02, -2.68), (0, .57), (1.23, 1.37)), .0045)
half('spoilerlippe', 'gloss', lambda x, y, z: I(poly(x, (z+.028*(y/.5)**2).astype(F), [(-2.80, 1.300, .006), (-2.985, 1.322, .005), (-2.990, 1.312, .004), (-2.88, 1.285, .01)]), y-.535), ((-3.01, -2.78), (0, .55), (1.22, 1.34)), .0045, 5000)
M.add('antenne', 'black', lambda x, y, z: I(poly(x, z, [(-2.38, 1.39), (-2.52, 1.39), (-2.515, 1.468, .006), (-2.495, 1.468, .006)]), abs(y)-.020+.012*clip((z-1.40)/.07, 0, 1), r=.006), ((-2.54, -2.36), (-.03, .03), (1.385, 1.48)), .003, False, tris=2000)
W_ = .0030; seam(M, 'd1', S_b, [(-.50, .975), (-.448, .86), (-.448, .60), (-.475, .30)], W_); seam(M, 'd2', S_b, [(-1.555, .99), (-1.545, .80), (-1.540, .31)], W_); seam(M, 'd3', S_b, [(-.475, .30), (-2.07, .315)], W_); seam(M, 'd4', S_b, [(-2.46, .99), (-2.525, .94), (-2.49, .86), (-2.36, .58), (-2.25, .39), (-2.07, .315)], W_)
seam(M, 'stoss_v', S_b, [(.52, .640), (.345, .600)], .0026); seam(M, 'stoss_h', S_b, [(-2.98, .66), (-3.15, .66)], .0026)
topz = lambda x, y: float(np.arange(1.14, .6, -.001)[np.argmax(base(np.full((1, 1, 1), x, F), np.full((1, 1, 1), y, F), np.arange(1.14, .6, -.001, dtype=F)[None, None])[0, 0] < 0)])
for nm, pts in (('hs1', [(x, .700-.10*clip((x-.1)/.6, 0, 1)) for x in np.linspace(-.40, .62, 40)]), ('hs2', [(.805-.18*(y/.60)**2.4, y) for y in np.linspace(0, .60, 24)])): ribbon(M, nm, [(x, y, topz(x, y)+.001) for x, y in pts], .0030, 'seam')
for k, cx in enumerate((-1.44, -2.33)): half(f'handle{k}', 'paint', lambda x, y, z: I(rect(x, z+.01*((x-cx)/.1)**2, cx, .885, .100, .016, .013), abs(base(x, y, z)-.012)-.011, .7-y, r=.005), ((cx-.115, cx+.115), (.78, .95), (.85, .91)), .0035)
half('mirror', 'gloss', lambda x, y, z: U(I(rect(y, z, .905, 1.085, .100, .058, .050), slab(x, -.86, -.66), r=.075), box(x, y, z, (-.70, .82, 1.015), (.03, .06, .012), .01)), ((-.88, -.63), (.74, 1.02), (.99, 1.16)), .005)
half('mirrorglass', 'steel', lambda x, y, z: I(rect(y, z, .905, 1.085, .080, .041, .03), slab(x, -.868, -.858)), ((-.88, -.85), (.81, 1.0), (1.03, 1.14)), .0035)
# ---------- Heck ----------
half('tlbox', 'gloss', lambda x, y, z: I(poly(ay(y), z, TL)-.003, slab(base(x, y, z), -.032, -.014), x+2.97), ((-3.42, -2.96), (.28, .93), (.78, .95)), .004, 14000)
def rueck(x, y, z):
    a = ay(y); m = np.interp(a, [.30, .59, .90], [.888, .872, .868]); streben = np.minimum.reduce([abs(a-c-.55*abs(z-.868))-.008 for c in (.62, .68, .74, .80)])
    return I(poly(a, z, TL)+.006, U(I(abs(poly(a, z, TL)+.012)-.005), I(abs(z-m)-.007, a-.60), I(streben, .60-a)), slab(base(x, y, z), -.018, -.002), x+2.98)
half('tl', 'red', rueck, ((-3.42, -2.97), (.29, .92), (.79, .94)), .003, 26000)
M.add('ringe_h', 'silver', lambda x, y, z: I(np.minimum.reduce([abs(np.hypot(y-c, z-.950)-.0325)-.0040 for c in (-.0645, -.0215, .0215, .0645)]), abs(base(x, y, z)-.002)-.006, x+3.2), ((-3.44, -3.25), (-.11, .11), (.90, 1.0)), .0024, False, tris=12000)
M.add('rs3', 'gun', lambda x, y, z: I(text(-y, z, 'RS 3', .040, FONT, .43, .715, 1.3), abs(base(x, y, z)-.001)-.004, x+3.2), ((-3.44, -3.25), (-.56, -.30), (.68, .75)), .0022, False, tris=9000)
half('plate', 'white', lambda x, y, z: I(rect(y, z, 0, .790, .26, .055, .006), slab(base(x, y, z), .002, .009), x+3.2), ((-3.44, -3.25), (0, .27), (.72, .86)), .004)
for nm, pts in (('hk1', [(.60, 1.0), (.612, .90), (.585, .80), (.51, .665), (.45, .655), (0, .652)]),):
    Q = np.array(pts); L = np.r_[0, np.cumsum(np.hypot(*np.diff(Q, axis=0).T))]; s = np.linspace(0, L[-1], 90); yy, zz = np.interp(s, L, Q[:, 0]), np.interp(s, L, Q[:, 1]); xs = np.arange(-3.50, -2.9, .001, dtype=F)
    ribbon(M, nm, [(float(xs[np.argmax(base(xs[:, None, None], np.full((1, 1, 1), y, F), np.full((1, 1, 1), z, F))[:, 0, 0] < 0)])-.001, y, z) for y, z in zip(yy, zz)], .0030, 'seam')
half('re_box', 'black', lambda x, y, z: I(poly(ay(y), z, RE)-.003, slab(base(x, y, z), -.032, -.022), x+2.96), ((-3.45, -2.9), (.58, .78), (.32, .57)), .005, 6000)
half('re_gitter', 'gloss', lambda x, y, z: I(poly(ay(y), z, RE), slab(base(x, y, z), -.024, -.006), raute(y, z, .080, .048, .0042), x+2.96), ((-3.45, -2.9), (.58, .78), (.32, .57)), .0032, 16000)
half('reflektor', 'red', lambda x, y, z: I(poly(ay(y), z, [(.758, .55), (.772, .55), (.790, .36), (.776, .36)]), abs(base(x, y, z)-.001)-.004, x+2.9), ((-3.40, -2.9), (.74, .81), (.34, .57)), .003, 4000)
half('diffusor', 'gloss', lambda x, y, z: U(I(poly(ay(y), z, DIF)-.002, slab(base(x, y, z), -.034, -.012), x+3.08, .17-z), I(np.minimum.reduce([abs(ay(y)-c)-.006 for c in (.10, .24, .38)]), slab(z, .165, .37), slab(x, -3.44, -3.15), base(x, y, z)-.004, r=.003), I(rect(y, z, 0, .425, .56, .010, .006), abs(base(x, y, z)-.002)-.010, x+3.1)), ((-3.49, -3.06), (0, .74), (.155, .45)), .005, 26000)
M.add('reflektor_m', 'red', lambda x, y, z: I(rect(y, z, 0, .29, .012, .085, .004), slab(base(x, y, z), -.014, .004), x+3.2), ((-3.48, -3.25), (-.02, .02), (.19, .39)), .003, False, tris=1200)
oval = lambda y, z, g: (np.hypot((ay(y)-.545)/(.098+g), (z-.292)/(.058+g))-1)*(.058+g)
half('exh_tips', 'steel', lambda x, y, z: U(I(oval(y, z, 0), -oval(y, z, -.007), slab(x, -3.398, -3.20), r=.002), I(oval(y, z, 0), slab(x, -3.26, -3.25))), ((-3.46, -3.18), (.43, .66), (.22, .37)), .0035, 12000)
half('exh_in', 'black', lambda x, y, z: I(oval(y, z, -.006), slab(x, -3.30, -3.26)), ((-3.32, -3.24), (.43, .66), (.22, .37)), .005, 2000)
half('hatch', 'black', lambda x, y, z: I(U(capsule(x, y, z, (-3.235, 0, 1.055), (-3.215, .30, 1.075), .008), capsule(x, y, z, (-3.24, -.01, 1.045), (-3.24, .03, 1.045), .018))), ((-3.30, -3.15), (0, .32), (1.01, 1.12)), .004, 3000) if False else None
# ---------- Innenraum ----------
def seat(cx, w, cy, h): return lambda x, y, z: U(box(x, y, z, (cx, cy, .50), (.25, w, .09), .06), box(x, y, z, (cx-.29-.30*(z-.75), cy, .83), (.065, w-.01, h), .06), box(x, y, z, (cx-.44, cy, 1.15), (.045, .11, .07), .04))
half('seat1', 'interior', seat(-1.36, .245, .37, .30), ((-1.96, -1.06), (.1, .65), (.39, 1.24)), .008); half('seat2', 'interior', seat(-2.18, .27, .32, .26), ((-2.76, -1.9), (.02, .62), (.39, 1.24)), .009)
half('dash', 'black', lambda x, y, z: U(box(x, y, z, (-.74, 0, .92), (.24, .68, .08), .05), I(rect(y, z, .24, 1.02, .33, .050, .01), slab(x, -.965, -.950))), ((-1.03, -.46), (0, .70), (.82, 1.09)), .008)
half('floor', 'dark', lambda x, y, z: U(box(x, y, z, (-1.8, 0, .28), (1.35, .74, .03)), box(x, y, z, (-1.50, 0, .41), (.85, .12, .14), .06)), ((-3.2, -.4), (0, .76), (.23, .57)), .014)
half('backwall', 'interior', lambda x, y, z: I(slab(x, -3.16, -2.62), y-.60, slab(z, .93, .98)), ((-3.18, -2.6), (0, .62), (.92, .99)), .012)
M.add('steer', 'black', lambda x, y, z: U(np.hypot(np.sqrt(((x+1.12)*.40+(z-.97)*.917)**2+(y-.37)**2)-.175, (x+1.12)*.917-(z-.97)*.40)-.015, capsule(x, y, z, (-1.12, .37, .97), (-.86, .37, .87), .045)), ((-1.24, -.82), (.17, .57), (.77, 1.17)), .006, False)
# ---------- Unterseite ----------
half('frame', 'dark', lambda x, y, z: U(I(slab(x, -3.2, .62), rect(y, z, .48, .24, .06, .05, .01)), I(slab(x, .48, .64), slab(z, .19, .29), y-.58)), ((-3.22, .66), (0, .60), (.17, .31)), .009)
half('axle_r', 'cast', lambda x, y, z: U(I(np.hypot(x+WB, z-R)-.030, y-.68), box(x, y, z, (-WB, 0, R), (.13, .12, .10), .05), capsule(x, y, z, (-WB+.42, .54, .30), (-WB, .68, R), .030)), ((-WB-.15, -WB+.47), (0, .72), (.21, .44)), .008)
half('axle_f', 'cast', lambda x, y, z: U(capsule(x, y, z, (0, .32, .22), (0, .69, .22), .026), capsule(x, y, z, (0, .14, R), (0, .70, R), .018)), ((-.05, .05), (.10, .74), (.18, .36)), .007)
# ---------- Raeder 19 Zoll: zehn Speichen, aussen gegabelt ----------
def rad(W_):
    W = Model(); tyre(W, R, W_, .243, 40)
    def rim(x, y, z):
        r = np.hypot(x, z); a = np.arctan2(z, x); p = 2*np.pi/10; u = ((a+p/2) % p-p/2); f = W_/2-.018-.030*clip((.23-r)/.18, 0, 1)
        sp = I(abs(abs(u)*r-.034*clip((r-.115)/.115, 0, 1))-(.0085-.002*clip((r-.06)/.17, 0, 1)), abs(y-f+.014)-.016, r-.236, r=.004)
        return U(sp, I(r-.062, abs(y-f+.016)-.020, r=.008), I(abs(r-.237)-.008, abs(y)-W_/2+.010), np.hypot(r-.244, abs(y)-W_/2+.012)-.008, r=.006)
    W.add('rim', 'gun', rim, ((-.262, .262), (-W_/2-.01, W_/2+.01), (-.262, .262)), .0036, False, tris=30000)
    W.add('cap', 'silver', lambda x, y, z: I(np.hypot(x, z)-.030, slab(y, W_/2-.075, W_/2-.031), r=.004), ((-.04, .04), (W_/2-.085, W_/2-.025), (-.04, .04)), .003, False)
    W.add('nuts', 'steel', lambda x, y, z: I(np.hypot(((np.arctan2(z, x)) % (2*np.pi/5)-np.pi/5)*.048, np.hypot(x, z)-.048)-.007, slab(y, W_/2-.075, W_/2-.033)), ((-.07, .07), (W_/2-.085, W_/2-.025), (-.07, .07)), .003, False)
    W.add('disc', 'steel', lambda x, y, z: S(I(slab(np.hypot(x, z), .08, .188), slab(y, .0, .028)), np.hypot(((np.arctan2(z, x)+3*np.hypot(x, z)) % (np.pi/12)-np.pi/24)*.15, abs(np.hypot(x, z)-.145)-.022)-.0035), ((-.195, .195), (-.01, .04), (-.195, .195)), .004, False)
    W.add('caliper', 'red', lambda x, y, z: I(slab(np.hypot(x, z), .115, .212), slab(y, -.03, .060), abs(np.arctan2(z, x)-.5)-.45, r=.012), ((0, .23), (-.04, .07), (-.03, .23)), .005, False); return W
wheels(M, rad(.265), ((0, 'f', TF, R),)); wheels(M, rad(.245), ((-WB, 'r', TB_, R),))
if '--noao' not in sys.argv: M.ao()
M.save('models/rs3')
