"""Honda Civic Hatchback Hybrid (elfte Generation, 2025): 4547 x 1801 x 1415 mm, Radstand 2735 mm, Spur 1537/1565 mm, 235/40 R18 (Quellen: edmunds.com, hondanews.com)."""
import sys, bpy
from teile import *
FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
M = Model(); WB = 2.735; R = .322; TF, TB_ = .768, .776
def half(name, mat, f, bb, h=.006, tris=None, nfun=None): M.add(name, mat, f, bb, h, 'half', tris=tris, nfun=nfun)
clip = np.clip
bmp = lambda x, c, w: np.exp(-((x-c)/w)**2)
# ---------- Grundkoerper: lange flache Haube, Schraegheck ----------
LOW = [(.54, .160, .06), (.82, .170, .05), (.872, .25, .05), (.888, .42, .12), (.880, .59, .08), (.832, .708, .07), (.50, .812, .6), (-.05, .905, 1.0), (-.44, .965, .4), (-1.8, .968, 2), (-2.9, .985, 1.2), (-3.500, 1.000, .02), (-3.560, .925, .05), (-3.625, .79, .06), (-3.655, .66, .05), (-3.655, .47, .08), (-3.57, .24, .06), (-3.25, .180, .1)]
PLAN = [(.890, 0, 0), (.855, .38, .8), (.745, .705, .20), (.48, .858, .3), (0, .892, .9), (-.75, .878, 1.5), (-1.85, .884, 1.5), (-2.73, .898, .9), (-3.22, .860, .6), (-3.54, .725, .16), (-3.652, .40, .6), (-3.657, 0, 0), (-3.657, -.6, 0), (.890, -.6, 0)]
FRT = [(-.6, .16, 0), (.78, .16, .05), (.850, .25, .06), (.880, .46, .3), (.900, .68, .10), (.868, .85, .06), (.795, .930, .07), (.60, .965, .4), (-.6, 1.030, 0)]
AR = .366
def arch(cx, g=0.): return rpoly([(cx+(AR+g)*np.cos(a), R+(AR+g)*np.sin(a)) for a in np.linspace(-.62, np.pi+.62, 30)])
A0, B0 = arch(0), arch(-WB)
def wells(x, z): return np.minimum(poly(x, z, A0), poly(x, z, B0))
def base(x, y, z):
    lift = .022*bmp(x, .02, .42)+.026*bmp(x, -WB, .46)
    d = I(poly(x, z, LOW, .02), poly(x, abs(y), PLAN), poly2(abs(y), (z-lift*clip((abs(y)-.45)/.3, 0, 1)*clip((z-.6)/.3, 0, 1)), FRT, 'frt'), r=.030)
    hz = np.interp(x, [-.52, -.05, .50, .80], [.970, .905, .812, .716]); d = S(d, I(slab(x, -.55, .72), slab(abs(y), .40, .62), hz+.001-z), r=.012)      # Haubenkanten
    # Schulterlinie auf Hoehe der Tuergriffe, darunter eingezogene Tuer
    d = S(d, I(poly(x, z, [(-.42, .57, .05), (-2.16, .60, .06), (-2.26, .34, .06), (-.44, .30, .05)]), (.876-.026*bmp(x, -1.35, .8))-abs(y)), r=.02)
    crease = I(poly(x, z, [(.36, .772), (-3.35, .838), (-3.35, .831), (.36, .765)]), .5-abs(y)); return S(d, I(crease, .846-abs(y)), r=.008)
GP = [(-.36, 0, 0), (-.47, .50, .7), (-.72, .785, .20), (-1.4, .836, 1.2), (-2.4, .836, 1.6), (-3.05, .775, .8), (-3.42, .640, .16), (-3.52, .35, .5), (-3.53, 0, 0), (-3.53, -.5, 0), (-.36, -.5, 0)]
LOWG = [(-.02, .225, 0), (.50, .225, .03), (.605, .285, .03), (.555, .470, .04), (.49, .525, .03), (-.02, .530, 0)]
SEIT = [(.700, .300, .02), (.800, .330, .02), (.795, .465, .02), (.735, .440, .02)]
HL = [(.440, .652, .010), (.480, .692, .02), (.66, .716, .05), (.868, .748, .02), (.888, .712, .02), (.74, .644, .03), (.56, .624, .03)]
BAND = [(-.02, .622, 0), (.450, .632, .004), (.475, .684, .004), (-.02, .690, 0)]
TL = [(.360, .800, .015), (.375, .908, .02), (.62, .925, .02), (.90, .915, .02), (.90, .800, .02), (.62, .785, .02)]
def body(x, y, z):
    fb = base(x, y, z); d = S(fb, I(wells(x, z), .50-y))
    d = S(d, I(poly(abs(y), z, LOWG), .55-x), r=.008); d = S(d, I(np.minimum.reduce([poly(abs(y), z, HL), poly(abs(y), z, BAND), poly(abs(y), z, SEIT)]), .30-x, -(fb+.032)), r=.004)
    d = S(d, I(poly(x, abs(y), GP)+.07, abs(y)-.73, slab(z, .34, 1.6))); d = S(d, I(slab(x, -.40, .60), y-.58, slab(z, .10, 1.2)))
    return S(d, I(poly(abs(y), z, TL), x+3.10, -(fb+.030)), r=.004)
half('body', 'paint', body, ((-3.68, .91), (0, .925), (.14, 1.05)), .006, 110000)
half('hood', 'paint', lambda x, y, z: I(base(x, y, z)-.0012, -(base(x, y, z)+.020), slab(x, -.445, .735), abs(y)-.63, .700-z, -(np.minimum(poly(abs(y), z, HL), poly(abs(y), z, BAND))-.010)), ((-.46, .76), (0, .65), (.69, 1.0)), .005, 60000)
S_b = surface_y(lambda x, y, z: base(x, y, z))
half('wells', 'dark', lambda x, y, z: np.minimum(I(abs(poly(x, z, A0)-.007)-.010, slab(y, .48, .855), .19-z), np.minimum(I(abs(poly(x, z, B0)-.007)-.010, slab(y, .48, .865), .19-z), I(wells(x, z), slab(y, .48, .505), .17-z))), ((-WB-.44, .44), (.46, .89), (.17, .73)), .008)
half('skirt', 'gloss', lambda x, y, z: I(slab(x, -2.35, -.39), slab(z, .160, .225), abs(base(x, y, z)-.004)-.012, .6-y), ((-2.37, -.37), (.7, .925), (.15, .235)), .005, 10000)
# ---------- Gesicht: schmale Leuchten, schmaler oberer Grill, grosser Lufteinlass ----------
half('grille', 'black', lambda x, y, z: I(np.minimum(poly(abs(y), z, LOWG), poly(abs(y), z, SEIT))-.004, np.where(abs(y) > .66, slab(base(x, y, z), -.034, -.022), slab(base(x, y, z), -.058, -.046)), .3-x), ((.35, .89), (0, .83), (.21, .54)), .0045, 16000)
half('mesh', 'gloss', lambda x, y, z: I(poly(abs(y), z, LOWG)+.003, slab(base(x, y, z), -.044, -.018), U(abs((z+.5) % .040-.020)-.0075, abs(abs(y)-.24)-.004, abs(abs(y)-.48)-.004), .5-x), ((.58, .89), (0, .62), (.22, .53)), .0035, 60000)
half('rim', 'gloss', lambda x, y, z: I(abs(np.minimum(poly(abs(y), z, LOWG), poly(abs(y), z, SEIT)))-.006, abs(base(x, y, z)-.001)-.006, .3-x), ((.35, .90), (0, .83), (.21, .54)), .0035, 20000)
half('band', 'gloss', lambda x, y, z: I(poly(abs(y), z, BAND)-.002, slab(base(x, y, z), -.032, -.014), .3-x), ((.40, .89), (0, .49), (.61, .70)), .004, 9000)
half('bandleiste', 'gun', lambda x, y, z: I(poly(abs(y), z, BAND)+.004, abs((z-.6565)*1.)-.0045, slab(base(x, y, z), -.016, -.002), .3-x), ((.40, .89), (0, .48), (.645, .67)), .003, 6000)
half('lampbox', 'black', lambda x, y, z: I(poly(abs(y), z, HL)-.004, slab(base(x, y, z), -.032, -.022), .20-x), ((.20, .88), (.42, .91), (.61, .76)), .004, 14000)
half('led', 'led', lambda x, y, z: I(poly(abs(y), z, HL)+.005, abs(z-(.684+.052*clip((abs(y)-.47)/.40, 0, 1)))-.0075, slab(base(x, y, z), -.018, -.003), .20-x), ((.20, .89), (.44, .90), (.66, .75)), .0028, 14000)
half('lens2', 'lens', lambda x, y, z: I(np.minimum.reduce([rect(abs(y), z, c, .655+.012*k, .030, .015, .006) for k, c in enumerate((.565, .645, .725))]), slab(base(x, y, z), -.026, -.008), .20-x), ((.3, .88), (.52, .77), (.62, .71)), .003, 9000)
def ha(u, v, s):      # H im abgerundeten Rahmen, Schenkel leicht nach oben geoeffnet
    a = abs(u); bein = I(abs(a-s*(.40+.13*v/s))-s*.115, abs(v)-s*.62); steg = I(abs(v)-s*.095, a-s*.42); b = s*(1.0-.10*(-v/s)); return U(bein, steg, abs(rect(u, v, 0, 0, b, s*.86, s*.30))-s*.07)
M.add('logo', 'chrome', lambda x, y, z: I(ha(y, z-.658, .040), slab(base(x, y, z), -.010, .005), .5-x), ((.80, .90), (-.05, .05), (.615, .70)), .0016, False, tris=14000)
# ---------- Dach laeuft flach nach hinten aus ----------
GH = [(-.38, .92), (-.50, .975, .03), (-1.305, 1.362, .28), (-1.75, 1.415, 1.4), (-2.30, 1.392, 1.8), (-3.30, 1.105, .25), (-3.470, .985, .05), (-3.47, .90)]
def tumble(z): return .225*clip((z-.95)/.46, 0, 1.2)**1.12
def gh(x, y, z): return I(poly(x, z, GH, .02), poly(x, (abs(y)+tumble(z)).astype(F), GP), r=.055)
DW = [(-.76, .990, .01), (-1.655, 1.000, .02), (-1.655, 1.326, .02), (-1.385, 1.306, .12)]
QW = [(-1.720, 1.000, .02), (-2.440, 1.012, .03), (-2.615, 1.050, .03), (-2.425, 1.278, .06), (-1.720, 1.326, .02)]
DR = [(-2.690, 1.062, .012), (-3.060, 1.092, .02), (-2.800, 1.190, .05), (-2.515, 1.262, .015)]
def dlo(x, z, g=0.): return np.minimum.reduce([poly(x, z, DW), poly(x, z, QW), poly(x, z, DR)])-g
def wins(x, y, z, g=0.):
    side = I(dlo(x, z, g), .45-y); ws = I(rect(y, z, 0, 1.158, .690-.15*clip((z-1.0)/.34, 0, 1)+g, .155+g, .06), slab(x, -1.30, -.36)); rear = I(poly(x, abs(y), [(-2.44, -1, 0), (-2.44, .545+g, .04), (-3.27, .600+g, .05), (-3.27, -1, 0)])-g, 1.02-z)
    return U(side, ws, rear)
def cabin(x, y, z): d = gh(x, y, z); return np.maximum(S(np.maximum(d, -(d+.04)), wins(x, y, z)), .890-z)
half('cabin', 'paint', cabin, ((-3.54, -.36), (0, .86), (.88, 1.43)), .006, 70000)
half('gasket', 'gloss', lambda x, y, z: np.maximum(np.maximum(abs(gh(x, y, z)-.001)-.006, abs(wins(x, y, z)-.006)-.010), .955-z), ((-3.42, -.36), (0, .86), (.95, 1.43)), .0045, 70000)
half('bpillar', 'gloss', lambda x, y, z: I(slab(x, -1.712, -1.665), slab(z, 1.000, 1.326), abs(gh(x, y, z))-.004, .4-y), ((-1.73, -1.65), (.4, .84), (.99, 1.34)), .004, 4000)
half('glass', 'glass', lambda x, y, z: np.maximum(np.maximum(gh(x, y, z)+.008, -(gh(x, y, z)+.030)), wins(x, y, z)-.004), ((-3.42, -.36), (0, .86), (.95, 1.43)), .006, 26000, nfun=gh)
half('dachspoiler', 'gloss', lambda x, y, z: I(poly(x, (z+.030*(y/.5)**2).astype(F), [(-3.330, 1.060, .01), (-3.560, 1.034, .008), (-3.572, 1.018, .006), (-3.50, .990, .01), (-3.40, .985, .01)]), y-.640, r=.006), ((-3.59, -3.31), (0, .66), (.94, 1.08)), .0045)
W_ = .0030; seam(M, 'd1', S_b, [(-.56, .940), (-.56, .60), (-.60, .245)], W_); seam(M, 'd2', S_b, [(-1.688, .950), (-1.688, .30), (-1.688, .245)], W_); seam(M, 'd3', S_b, [(-.60, .245), (-2.18, .245)], W_); seam(M, 'd4', S_b, [(-2.560, .955), (-2.520, .82), (-2.380, .66), (-2.265, .42), (-2.18, .245)], W_)
topz = lambda x, y: float(np.arange(1.12, .6, -.001)[np.argmax(base(np.full((1, 1, 1), x, F), np.full((1, 1, 1), y, F), np.arange(1.12, .6, -.001, dtype=F)[None, None])[0, 0] < 0)])
for nm, pts in (('hs1', [(x, .632) for x in np.linspace(-.44, .55, 40)]), ('hs2', [(.742-.150*(y/.632)**2, y) for y in np.linspace(0, .632, 24)])): ribbon(M, nm, [(x, y, topz(x, y)+.001) for x, y in pts], .0030, 'seam')
for k, cx in enumerate((-1.50, -2.38)): half(f'handle{k}', 'paint', lambda x, y, z: I(rect(x, z, cx, .870, .095, .015, .013), abs(base(x, y, z)-.010)-.010, .7-y, r=.004), ((cx-.11, cx+.11), (.78, .93), (.84, .90)), .0035)
half('mirror', 'paint', lambda x, y, z: U(I(rect(y, z, .955, 1.050, .095, .060, .035), slab(x, -.86, -.70), r=.045), box(x, y, z, (-.79, .85, .990), (.03, .06, .012), .01)), ((-.90, -.66), (.78, 1.07), (.96, 1.13)), .005)
half('mirrorglass', 'steel', lambda x, y, z: I(rect(y, z, .955, 1.050, .080, .044, .03), slab(x, -.868, -.858)), ((-.88, -.85), (.86, 1.05), (1.0, 1.10)), .0035)
# ---------- Heck: C-foermige Leuchten ----------
half('tlbox', 'gloss', lambda x, y, z: I(poly(abs(y), z, TL)-.003, slab(base(x, y, z), -.030, -.012), x+3.10), ((-3.67, -3.08), (.34, .92), (.77, .94)), .004, 12000)
half('tl', 'red', lambda x, y, z: I(poly(abs(y), z, TL)+.006, U(abs(z-.893+.0*y)-.010, abs(z-.818)-.010, I(abs(abs(y)-.425-.25*(z-.85))-.011, abs(z-.855)-.04)), slab(base(x, y, z), -.014, -.001), x+3.10), ((-3.67, -3.08), (.35, .91), (.78, .93)), .003, 20000)
M.add('logo_h', 'chrome', lambda x, y, z: I(ha(-y, z-.850, .045), abs(base(x, y, z)-.002)-.005, x+3.3), ((-3.66, -3.50), (-.06, .06), (.80, .90)), .0018, False, tris=14000)
M.add('schrift', 'chrome', lambda x, y, z: I(U(text(-y, z, 'CIVIC', .030, FONT, -.50, .735, 1.35), text(-y, z, 'HYBRID', .022, FONT, .50, .735, 1.2)), abs(base(x, y, z)-.001)-.004, x+3.3), ((-3.68, -3.40), (-.62, .62), (.71, .76)), .0022, False, tris=16000)
half('plate', 'white', lambda x, y, z: I(rect(y, z, 0, .640, .26, .055, .006), slab(base(x, y, z), .002, .009), x+3.4), ((-3.68, -3.54), (0, .27), (.57, .71)), .004)
half('hatch', 'seam', lambda x, y, z: I(abs(rect(y, z, 0, .80, .620, .270, .05))-.0025, abs(base(x, y, z))-.003, x+3.35, .53-z), ((-3.68, -3.33), (0, .64), (.52, 1.0)), .003, 9000)
half('diffusor', 'clad', lambda x, y, z: I(slab(z, .185, .40-.06*clip((abs(y)-.5)/.2, 0, 1)), abs(base(x, y, z)-.003)-.010, x+3.24, y-.80), ((-3.69, -3.22), (0, .82), (.17, .42)), .005, 14000)
half('reflektor', 'red', lambda x, y, z: I(rect(abs(y), z, .64, .440, .085, .010, .006), abs(base(x, y, z)-.001)-.004, x+3.3), ((-3.68, -3.3), (.54, .74), (.42, .46)), .003, 4000)
# ---------- Innenraum ----------
def seat(cx, w, cy, h): return lambda x, y, z: U(box(x, y, z, (cx, cy, .48), (.25, w, .09), .06), box(x, y, z, (cx-.30-.34*(z-.74), cy, .81), (.065, w-.01, h), .06), box(x, y, z, (cx-.47, cy, 1.14), (.045, .11, .06), .04))
half('seat1', 'interior', seat(-1.42, .245, .37, .30), ((-2.04, -1.12), (.1, .65), (.37, 1.22)), .008); half('seat2', 'interior', seat(-2.24, .27, .32, .24), ((-2.84, -1.94), (.02, .62), (.37, 1.20)), .009)
half('dash', 'black', lambda x, y, z: U(box(x, y, z, (-.90, 0, .890), (.18, .70, .07), .05), I(rect(y, z, .0, .995, .13, .050, .01), slab(x, -1.045, -1.030))), ((-1.11, -.70), (0, .72), (.80, 1.06)), .008)
half('floor', 'dark', lambda x, y, z: U(box(x, y, z, (-1.95, 0, .29), (1.35, .74, .03)), box(x, y, z, (-1.60, 0, .40), (.85, .12, .13), .06)), ((-3.35, -.5), (0, .76), (.24, .56)), .014)
half('backwall', 'interior', lambda x, y, z: I(slab(x, -3.38, -2.76), y-.62, slab(z, .90, .945)), ((-3.40, -2.74), (0, .64), (.89, .955)), .012)
M.add('steer', 'black', lambda x, y, z: U(np.hypot(np.sqrt(((x+1.21)*.40+(z-.94)*.917)**2+(y-.37)**2)-.175, (x+1.21)*.917-(z-.94)*.40)-.015, capsule(x, y, z, (-1.21, .37, .94), (-.95, .37, .84), .045)), ((-1.33, -.91), (.17, .57), (.74, 1.14)), .006, False)
# ---------- Unterseite ----------
half('frame', 'dark', lambda x, y, z: U(I(slab(x, -3.4, .64), rect(y, z, .48, .26, .06, .05, .01)), I(slab(x, .48, .64), slab(z, .21, .31), y-.58)), ((-3.42, .68), (0, .60), (.19, .33)), .009)
half('axle_r', 'cast', lambda x, y, z: U(I(np.hypot(x+WB-.14, z-R)-.034, y-.66), capsule(x, y, z, (-WB+.42, .56, .32), (-WB, .68, R), .030)), ((-WB-.05, -WB+.47), (0, .72), (.25, .37)), .008)
half('axle_f', 'cast', lambda x, y, z: U(capsule(x, y, z, (0, .32, .23), (0, .69, .23), .026), capsule(x, y, z, (0, .14, R), (0, .70, R), .018)), ((-.05, .05), (.10, .74), (.19, .35)), .007)
half('exh', 'steel', lambda x, y, z: U(tube(x, y, z, [(-.2, .10, .24), (-1.2, .12, .23), (-2.2, .18, .23), (-2.60, .40, .36), (-3.36, .50, .27)], .030), I(np.hypot((x+3.24)*.6, z-.30)-.07, slab(y, .20, .62), r=.02)), ((-3.42, -.16), (.06, .66), (.18, .42)), .010)
# ---------- Raeder 18 Zoll: zehn Speichen ----------
W_ = .235; W = Model(); tyre(W, R, W_, .230, 40)
def rim(x, y, z):
    r = np.hypot(x, z); a = np.arctan2(z, x); p = 2*np.pi/5; u = ((a+p/2) % p-p/2); f = W_/2-.020-.026*clip((.20-r)/.15, 0, 1)
    sp = I(abs(abs(u)*r-(.013+.058*clip((r-.05)/.17, 0, 1)))-(.0150-.004*clip((r-.06)/.15, 0, 1)), abs(y-f+.012)-.013, r-.223, r=.005)
    return U(sp, I(r-.060, abs(y-f+.016)-.018, r=.008), I(abs(r-.224)-.008, abs(y)-W_/2+.010), np.hypot(r-.231, abs(y)-W_/2+.012)-.008, r=.006)
W.add('rim', 'alu', rim, ((-.245, .245), (-W_/2-.01, W_/2+.01), (-.245, .245)), .0038, False, tris=20000)
W.add('cap', 'gun', lambda x, y, z: I(np.hypot(x, z)-.030, slab(y, W_/2-.07, W_/2-.030), r=.004), ((-.04, .04), (W_/2-.08, W_/2-.02), (-.04, .04)), .003, False)
W.add('nuts', 'gun', lambda x, y, z: I(np.hypot(((np.arctan2(z, x)) % (2*np.pi/5)-np.pi/5)*.050, np.hypot(x, z)-.050)-.007, slab(y, W_/2-.07, W_/2-.034)), ((-.07, .07), (W_/2-.08, W_/2-.02), (-.07, .07)), .003, False)
W.add('disc', 'steel', lambda x, y, z: I(slab(np.hypot(x, z), .06, .150), slab(y, .0, .024)), ((-.16, .16), (-.01, .03), (-.16, .16)), .005, False)
W.add('dish', 'black', lambda x, y, z: I(np.hypot(x, z)-.217, slab(y, -.03, -.015)), ((-.222, .222), (-.04, -.005), (-.222, .222)), .006, False)
W.add('caliper', 'dark', lambda x, y, z: I(slab(np.hypot(x, z), .095, .175), slab(y, -.025, .050), abs(np.arctan2(z, x)-.5)-.42, r=.012), ((0, .19), (-.035, .06), (-.02, .19)), .005, False)
wheels(M, W, ((0, 'f', TF, R), (-WB, 'r', TB_, R)))
if '--noao' not in sys.argv: M.ao()
M.save('models/civic25')
