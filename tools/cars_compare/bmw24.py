"""BMW 3er G20 LCI (heute), 320i Limousine: 4713 x 1827 x 1440 mm, Radstand 2851 mm (Quelle: auto-data.net)."""
import sys, bpy
from teile import *
FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
M = Model(); WB = 2.851; R = .328; TF, TB_ = .795, .802
def half(name, mat, f, bb, h=.006, tris=None, nfun=None): M.add(name, mat, f, bb, h, 'half', tris=tris, nfun=nfun)
clip = np.clip
def mix(a, b, t): return a+(b-a)*clip(t, 0, 1)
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
    hz = np.interp(x, [-.58, -.10, .40, .735], [1.012, .964, .887, .800]); d = S(d, I(slab(x, -.60, .70), slab(abs(y), .36-.10*clip(x/.7, 0, 1), .60), hz+.006-z), r=.012)      # Haubenkanten
    # eingezogene Tueren, Kante durch die Griffe und Gegenkante unten
    d = S(d, I(poly(x, z, [(-.45, .61, .05), (-2.28, .66, .06), (-2.36, .36, .06), (-.47, .30, .05)]), (.874-.022*bmp(x, -1.4, .8))-abs(y)), r=.02)
    crease = I(poly(x, z, [(.30, .838), (-3.60, .925), (-3.60, .918), (.30, .831)]), .5-abs(y)); return S(d, I(crease, .866-abs(y)), r=.008)
GP = [(-.40, 0, 0), (-.50, .50, .7), (-.74, .795, .20), (-1.4, .835, 1.2), (-2.4, .830, 1.6), (-2.95, .775, .8), (-3.30, .690, .20), (-3.45, .40, .5), (-3.47, 0, 0), (-3.47, -.5, 0), (-.40, -.5, 0)]
LOWG = [(-.02, .235, 0), (.52, .235, .02), (.600, .300, .02), (.560, .400, .03), (-.02, .400, 0)]
EIN = [(.640, .300, .02), (.770, .300, .03), (.780, .500, .03), (.735, .520, .02), (.690, .420, .02)]      # Lufteinlass aussen
HL = [(.372, .640, .02), (.385, .738, .02), (.60, .762, .03), (.895, .790, .02), (.905, .745, .02), (.74, .672, .03), (.60, .655, .015), (.575, .632, .015)]
NIERE = lambda y, z, g=0.: poly(abs(y), z, NP)-g
NP = rpoly([(.012, .532, .03), (.020, .742, .035), (.285, .746, .05), (.325, .690, .05), (.285, .536, .06)])
def body(x, y, z):
    d = S(base(x, y, z), I(wells(x, z), .50-y)); fb = base(x, y, z)
    d = S(d, I(poly(abs(y), z, LOWG), .55-x), r=.008); d = S(d, I(np.minimum.reduce([poly(abs(y), z, HL), NIERE(y, z), poly(abs(y), z, EIN)]), .30-x, -(fb+.040)), r=.004)
    d = S(d, I(poly(x, abs(y), GP)+.07, abs(y)-.72, slab(z, .34, 1.6))); d = S(d, I(slab(x, -.42, .60), y-.58, slab(z, .10, 1.2)))
    return S(d, I(poly(abs(y), z, TL), x+3.30, -(fb+.030)), r=.004)
TL = [(.400, .905, .015), (.400, .985, .02), (.62, 1.000, .02), (.92, .985, .02), (.92, .880, .02), (.80, .850, .02), (.62, .895, .02)]
half('body', 'paint', body, ((-3.90, .86), (0, .93), (.14, 1.13)), .0058, 150000)
half('hood', 'paint', lambda x, y, z: I(base(x, y, z), -(base(x, y, z)+.020), slab(x, -.48, .70), abs(y)-.64-.03*clip((.2-x)/.6, 0, 1), .755-z, -(poly(abs(y), z, HL)-.006), -(NIERE(y, z)-.006)), ((-.50, .72), (0, .69), (.745, 1.05)), .006)
S_b = surface_y(lambda x, y, z: base(x, y, z))
half('wells', 'dark', lambda x, y, z: np.minimum(I(abs(poly(x, z, A0)-.007)-.010, slab(y, .48, .85), .19-z), np.minimum(I(abs(poly(x, z, B0)-.007)-.010, slab(y, .48, .855), .19-z), I(wells(x, z), slab(y, .48, .505), .17-z))), ((-WB-.44, .44), (.46, .88), (.17, .72)), .008)
half('skirt', 'clad', lambda x, y, z: I(slab(x, -2.45, -.40), slab(z, .165, .225), abs(base(x, y, z)-.004)-.012, .6-y), ((-2.47, -.38), (.7, .94), (.155, .235)), .005, 10000)
half('archlip', 'clad', lambda x, y, z: I(abs(wells(x, z)-.006)-.006, abs(base(x, y, z)-.001)-.004, .22-z, .5-y), ((-WB-.42, .42), (.68, .91), (.2, .70)), .0038, 16000) if False else None
# ---------- Gesicht: breite Nieren, L-Leuchten, Lufteinlaesse ----------
half('grille', 'black', lambda x, y, z: I(U(poly(abs(y), z, LOWG), poly(abs(y), z, EIN))-.004, slab(base(x, y, z), -.050, -.038), .4-x), ((.45, .85), (0, .80), (.22, .54)), .005, 14000)
half('mesh', 'gloss', lambda x, y, z: I(poly(abs(y), z, LOWG)+.003, slab(base(x, y, z), -.040, -.018), np.minimum(abs((z+.5) % .034-.017)-.0045, abs((abs(y)+5) % .085-.0425)-.0030), .5-x), ((.55, .85), (0, .62), (.23, .41)), .0035, 40000)
half('rim', 'gloss', lambda x, y, z: I(np.minimum(abs(poly(abs(y), z, LOWG)), abs(poly(abs(y), z, EIN)))-.006, abs(base(x, y, z)-.001)-.006, .4-x), ((.45, .86), (0, .80), (.22, .54)), .0035, 18000)
half('niereback', 'black', lambda x, y, z: I(NIERE(y, z)-.004, slab(base(x, y, z), -.048, -.036), .5-x), ((.66, .84), (0, .36), (.49, .77)), .005, 6000)
half('niere', 'chrome', lambda x, y, z: I(abs(NIERE(y, z))-.0085, slab(base(x, y, z), -.030, .014), .5-x, r=.003), ((.66, .87), (0, .37), (.48, .77)), .0032, 26000)
half('nieregitter', 'gloss', lambda x, y, z: I(NIERE(y, z)+.004, slab(base(x, y, z), -.036, .000), abs((abs(y)-.020) % .034-.017)-.0055, .5-x), ((.66, .85), (0, .36), (.49, .77)), .0032, 26000)
half('lampbox', 'black', lambda x, y, z: I(poly(abs(y), z, HL)+.001, slab(base(x, y, z), -.036, -.026), .30-x), ((.30, .85), (.36, .92), (.62, .81)), .004, 14000)
half('lamprim', 'gloss', lambda x, y, z: I(abs(poly(abs(y), z, HL))-.0055, abs(base(x, y, z)-.001)-.006, .30-x), ((.30, .86), (.35, .93), (.61, .81)), .0032, 16000)
def led(y, z):      # zwei liegende L: oben Strich, aussen nach unten
    a = abs(y); o = z-.018*(a-.40)/.45; return U(*[I(U(I(slab(a, c, c+.150), abs(o-.728)-.0062), I(abs(a-c-.146+.10*(o-.728))-.0065, slab(o, .682, .733)))) for c in (.425, .640)])
half('led', 'led', lambda x, y, z: I(led(y, z), poly(abs(y), z, HL)+.004, slab(base(x, y, z), -.018, -.004), .30-x), ((.30, .85), (.38, .90), (.66, .79)), .0028, 16000)
half('lens2', 'lens', lambda x, y, z: I(np.minimum.reduce([rect(abs(y), z, c, .700+k*.004, .040, .013, .006) for k, c in enumerate((.475, .690))]), slab(base(x, y, z), -.026, -.010), .30-x), ((.4, .85), (.42, .75), (.67, .73)), .003, 8000)
bmw(M, 'zeichen_v', lambda x, y, z: (y, (.725-x)*1.02), base, ((.66, .80), (-.048, .048), (.745, .84)), .041, FONT)
# ---------- Dach ----------
GH = [(-.42, .97), (-.54, 1.015, .03), (-1.330, 1.375, .24), (-1.78, 1.440, 1.8), (-2.30, 1.418, 1.8), (-2.72, 1.330, .8), (-3.40, 1.075, .15), (-3.42, .95)]
def tumble(z): return .235*clip((z-1.0)/.44, 0, 1.2)**1.12
def gh(x, y, z): return I(poly(x, z, GH, .02), poly(x, (abs(y)+tumble(z)).astype(F), GP), r=.055)
DW = [(-.80, 1.030, .01), (-1.690, 1.040, .02), (-1.690, 1.372, .02), (-1.40, 1.345, .12)]
QW = [(-1.750, 1.041, .02), (-2.600, 1.055, .015), (-2.740, 1.125, .030), (-2.60, 1.232, .10), (-2.30, 1.342, .3), (-1.750, 1.373, .02)]      # Hofmeister-Knick
def dlo(x, z, g=0.): return np.minimum(poly(x, z, DW), poly(x, z, QW))-g
def wins(x, y, z, g=0.):
    side = I(dlo(x, z, g), .45-y); ws = I(rect(y, z, 0, 1.188, .690-.16*clip((z-1.03)/.35, 0, 1)+g, .158+g, .06), slab(x, -1.40, -.38)); rear = I(rect(y, z, 0, 1.235, .560-.08*clip((z-1.10)/.25, 0, 1)+g, .108+g, .05), x+2.70)
    return U(side, ws, rear)
def cabin(x, y, z): d = gh(x, y, z); return np.maximum(S(np.maximum(d, -(d+.04)), wins(x, y, z)), .940-z)
half('cabin', 'paint', cabin, ((-3.50, -.38), (0, .87), (.93, 1.46)), .006, 60000)
half('gasket', 'gloss', lambda x, y, z: np.maximum(np.maximum(abs(gh(x, y, z)-.001)-.006, abs(wins(x, y, z)-.006)-.010), 1.01-z), ((-3.50, -.38), (0, .87), (1.0, 1.46)), .0045, 60000)
half('bpillar', 'gloss', lambda x, y, z: I(slab(x, -1.745, -1.695), slab(z, 1.040, 1.372), abs(gh(x, y, z))-.004, .4-y), ((-1.76, -1.68), (.4, .84), (1.03, 1.39)), .004, 4000)
half('glass', 'glass', lambda x, y, z: np.maximum(np.maximum(gh(x, y, z)+.008, -(gh(x, y, z)+.030)), wins(x, y, z)-.004), ((-3.50, -.38), (0, .87), (1.0, 1.46)), .006, 24000, nfun=gh)
W_ = .0030; seam(M, 'd1', S_b, [(-.60, .985), (-.60, .60), (-.64, .24)], W_); seam(M, 'd2', S_b, [(-1.72, .99), (-1.72, .30), (-1.72, .24)], W_); seam(M, 'd3', S_b, [(-.64, .24), (-2.26, .24)], W_); seam(M, 'd4', S_b, [(-2.70, .985), (-2.64, .82), (-2.48, .66), (-2.36, .42), (-2.26, .24)], W_)
topz = lambda x, y: float(np.arange(1.12, .6, -.001)[np.argmax(base(np.full((1, 1, 1), x, F), np.full((1, 1, 1), y, F), np.arange(1.12, .6, -.001, dtype=F)[None, None])[0, 0] < 0)])
for nm, pts in (('hs1', [(x, .66-.05*clip((x-.2)/.5, 0, 1)) for x in np.linspace(-.44, .47, 38)]+[(.500, .634), (.525, .628), (.545, .618), (.558, .606)]), ('hs2', [(.690-.130*(y/.61)**2, y) for y in np.linspace(0, .61, 24)]), ('ks1', [(x, .66) for x in np.linspace(-3.47, -3.70, 12)])): ribbon(M, nm, [(x, y, topz(x, y)+.001) for x, y in pts], .0030, 'seam')
for k, cx in enumerate((-1.53, -2.52)): half(f'handle{k}', 'paint', lambda x, y, z, cx=cx, k=k: I(rect(x, z, cx, .912+.022*k, .095, .015, .013), abs(base(x, y, z)-.010)-.010, .7-y, r=.004), ((cx-.11, cx+.11), (.78, .95), (.88, .96)), .0035)
half('mirror', 'paint', lambda x, y, z: U(I(rect(y, z, .950, 1.095, .098, .060, .035), slab(x, -.86, -.70), r=.045), box(x, y, z, (-.79, .84, 1.035), (.03, .06, .012), .01)), ((-.90, -.66), (.76, 1.07), (1.01, 1.18)), .005)
half('mirrorglass', 'steel', lambda x, y, z: I(rect(y, z, .950, 1.095, .083, .044, .03), slab(x, -.868, -.858)), ((-.88, -.85), (.85, 1.05), (1.04, 1.15)), .0035)
# ---------- Heck: L-Leuchten ----------
half('tlbox', 'gloss', lambda x, y, z: I(poly(abs(y), z, TL)-.003, slab(base(x, y, z), -.030, -.012), x+3.30), ((-3.89, -3.28), (.38, .94), (.84, 1.02)), .004, 14000)
def tll(y, z): a = abs(y); return U(I(abs(z-.972-.006*np.sin((a-.4)*5))-.0095, slab(a, .412, .93)), I(abs(z-.915+.10*clip(a-.62, 0, .2))-.0095, slab(a, .60, .93)), I(abs(a-.600-.15*(z-.94))-.0095, slab(z, .908, .975)))
half('tl', 'red', lambda x, y, z: I(poly(abs(y), z, TL)+.006, tll(y, z), slab(base(x, y, z), -.014, -.001), x+3.30), ((-3.89, -3.28), (.40, .93), (.85, 1.01)), .003, 20000)
bmw(M, 'zeichen_h', lambda x, y, z: (-y, z-.985), base, ((-3.88, -3.76), (-.048, .048), (.93, 1.04)), .041, FONT)
M.add('schrift', 'chrome', lambda x, y, z: I(text(-y, z, '320i', .036, FONT, .30, .905, 1.2) if False else text(-y, z, '320i', .036, FONT, .50, .862, 1.2), abs(base(x, y, z)-.001)-.004, x+3.6), ((-3.89, -3.7), (-.60, -.40), (.83, .90)), .0022, False, tris=9000)
half('plate', 'white', lambda x, y, z: I(rect(y, z, 0, .800, .26, .055, .006), slab(base(x, y, z), .002, .009), x+3.7), ((-3.90, -3.78), (0, .27), (.73, .87)), .004)
half('hatch', 'seam', lambda x, y, z: I(abs(rect(y, z, 0, .92, .660, .235, .04))-.0025, abs(base(x, y, z))-.003, x+3.55, 1.07-z if False else z-1.075), ((-3.89, -3.53), (0, .68), (.67, 1.09)), .003, 9000)
half('diffusor', 'clad', lambda x, y, z: I(slab(z, .18, .42-.07*clip((abs(y)-.5)/.2, 0, 1)), abs(base(x, y, z)-.003)-.010, x+3.45, y-.80), ((-3.90, -3.43), (0, .82), (.17, .44)), .005, 14000)
half('auspuff', 'chrome', lambda x, y, z: I(slab(rect(y, z, .52, .270, .075, .038, .035), -.006, .002), slab(x, -3.90, -3.74)), ((-3.91, -3.73), (.43, .61), (.22, .32)), .003, 8000)
half('auspuffloch', 'black', lambda x, y, z: I(rect(y, z, .52, .270, .072, .035, .033), slab(x, -3.875, -3.86)), ((-3.885, -3.85), (.43, .61), (.22, .32)), .003, 3000)
half('reflektor', 'red', lambda x, y, z: I(U(rect(abs(y), z, .70, .44, .012, .060, .006)), abs(base(x, y, z)-.001)-.004, x+3.4), ((-3.89, -3.4), (.67, .73), (.36, .52)), .003, 4000)
# ---------- Innenraum ----------
def seat(cx, w, cy, h): return lambda x, y, z: U(box(x, y, z, (cx, cy, .55), (.25, w, .09), .06), box(x, y, z, (cx-.29-.30*(z-.80), cy, .88), (.065, w-.01, h), .06), box(x, y, z, (cx-.45, cy, 1.21), (.045, .11, .07), .04))
half('seat1', 'interior', seat(-1.38, .245, .37, .30), ((-1.98, -1.08), (.1, .65), (.44, 1.30)), .008); half('seat2', 'interior', seat(-2.32, .27, .32, .24), ((-2.90, -2.02), (.02, .62), (.44, 1.30)), .009)
half('dash', 'black', lambda x, y, z: U(box(x, y, z, (-.84, 0, .95), (.18, .70, .08), .05), I(rect(y, z, .24, 1.055, .33, .055, .01), slab(x, -.985, -.970))), ((-1.05, -.64), (0, .72), (.85, 1.12)), .008)
half('floor', 'dark', lambda x, y, z: U(box(x, y, z, (-2.0, 0, .31), (1.40, .74, .03)), box(x, y, z, (-1.55, 0, .44), (.85, .12, .14), .06)), ((-3.45, -.5), (0, .76), (.26, .60)), .014)
half('backwall', 'interior', lambda x, y, z: I(slab(x, -3.30, -2.80), y-.62, slab(z, .97, 1.02)), ((-3.32, -2.78), (0, .64), (.96, 1.03)), .012)
M.add('steer', 'black', lambda x, y, z: U(np.hypot(np.sqrt(((x+1.16)*.40+(z-1.0)*.917)**2+(y-.37)**2)-.175, (x+1.16)*.917-(z-1.0)*.40)-.015, capsule(x, y, z, (-1.16, .37, 1.0), (-.90, .37, .90), .045)), ((-1.28, -.86), (.17, .57), (.80, 1.20)), .006, False)
# ---------- Unterseite ----------
half('frame', 'dark', lambda x, y, z: U(I(slab(x, -3.6, .60), rect(y, z, .48, .26, .06, .05, .01)), I(slab(x, .48, .64), slab(z, .21, .31), y-.58)), ((-3.62, .66), (0, .60), (.19, .33)), .009)
half('axle_r', 'cast', lambda x, y, z: U(I(np.hypot(x+WB-.14, z-R)-.034, y-.66), capsule(x, y, z, (-WB+.42, .56, .32), (-WB, .68, R), .030)), ((-WB-.05, -WB+.47), (0, .72), (.25, .37)), .008)
half('axle_f', 'cast', lambda x, y, z: U(capsule(x, y, z, (0, .32, .23), (0, .69, .23), .026), capsule(x, y, z, (0, .14, R), (0, .70, R), .018)), ((-.05, .05), (.10, .74), (.19, .35)), .007)
half('exh', 'steel', lambda x, y, z: U(tube(x, y, z, [(-.2, .10, .24), (-1.2, .12, .23), (-2.2, .18, .23), (-2.90, .40, .36), (-3.60, .50, .28)], .030), I(np.hypot((x+3.45)*.6, z-.30)-.07, slab(y, .20, .62), r=.02)), ((-3.63, -.16), (.06, .66), (.18, .42)), .010)
# ---------- Raeder 17 Zoll: sieben V-Speichen ----------
W_ = .225; W = Model(); tyre(W, R, W_, .232, 40)
def rim(x, y, z):
    r = np.hypot(x, z); a = np.arctan2(z, x); p = 2*np.pi/7; u = ((a+p/2) % p-p/2); f = W_/2-.020-.026*clip((.20-r)/.15, 0, 1)
    sp = I(abs(abs(u)*r-(.004+.038*clip((r-.05)/.17, 0, 1)))-(.0095-.001*clip((r-.06)/.15, 0, 1)), abs(y-f+.012)-.013, r-.225, r=.005)
    return U(sp, I(r-.060, abs(y-f+.016)-.018, r=.008), I(abs(r-.226)-.008, abs(y)-W_/2+.010), np.hypot(r-.233, abs(y)-W_/2+.012)-.008, r=.006)
W.add('rim', 'alu', rim, ((-.248, .248), (-W_/2-.01, W_/2+.01), (-.248, .248)), .0038, False, tris=20000)
W.add('cap', 'gun', lambda x, y, z: I(np.hypot(x, z)-.030, slab(y, W_/2-.07, W_/2-.030), r=.004), ((-.04, .04), (W_/2-.08, W_/2-.02), (-.04, .04)), .003, False)
W.add('nuts', 'gun', lambda x, y, z: I(np.hypot(((np.arctan2(z, x)) % (2*np.pi/5)-np.pi/5)*.050, np.hypot(x, z)-.050)-.007, slab(y, W_/2-.07, W_/2-.034)), ((-.07, .07), (W_/2-.08, W_/2-.02), (-.07, .07)), .003, False)
W.add('disc', 'steel', lambda x, y, z: I(slab(np.hypot(x, z), .06, .150), slab(y, .0, .024)), ((-.16, .16), (-.01, .03), (-.16, .16)), .005, False)
W.add('dish', 'black', lambda x, y, z: I(np.hypot(x, z)-.219, slab(y, -.03, -.015)), ((-.225, .225), (-.04, -.005), (-.225, .225)), .006, False)
W.add('caliper', 'dark', lambda x, y, z: I(slab(np.hypot(x, z), .095, .175), slab(y, -.025, .050), abs(np.arctan2(z, x)-.5)-.42, r=.012), ((0, .19), (-.035, .06), (-.02, .19)), .005, False)
wheels(M, W, ((0, 'f', TF, R), (-WB, 'r', TB_, R)))
if '--noao' not in sys.argv: M.ao()
M.save('models/bmw24')
