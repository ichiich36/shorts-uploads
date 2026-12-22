"""VW Golf VIII Facelift (2024), Fuenftuerer: 4282 x 1789 x 1483 mm, Radstand 2620 mm, Spur 1534/1502 mm (Quelle: auto-data.net)."""
import sys, bpy
from teile import *
FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
M = Model(); WB = 2.620; R = .317; TF, TB_ = .767, .757
def half(name, mat, f, bb, h=.006, tris=None, nfun=None): M.add(name, mat, f, bb, h, 'half', tris=tris, nfun=nfun)
clip = np.clip
def mix(a, b, t): return a+(b-a)*clip(t, 0, 1)
bmp = lambda x, c, w: np.exp(-((x-c)/w)**2)
LOW = [(.52, .165, .06), (.80, .175, .05), (.855, .26, .05), (.867, .45, .12), (.862, .665, .08), (.815, .790, .08), (.52, .895, .5), (-.05, .982, 1.0), (-.48, 1.025, .4), (-1.8, 1.010, 2), (-2.80, 1.030, 1), (-3.285, 1.030, .02), (-3.355, .930, .06), (-3.395, .82, .05), (-3.415, .70, .04), (-3.415, .48, .08), (-3.34, .24, .06), (-3.05, .185, .1)]
PLAN = [(.868, 0, 0), (.835, .38, .8), (.730, .685, .20), (.48, .840, .3), (0, .880, .9), (-.75, .872, 1.5), (-1.75, .880, 1.5), (-2.62, .884, .9), (-3.05, .850, .6), (-3.32, .720, .16), (-3.417, .40, .6), (-3.420, 0, 0), (-3.420, -.6, 0), (.868, -.6, 0)]
FRT = [(-.6, .16, 0), (.78, .16, .05), (.845, .25, .06), (.872, .50, .3), (.893, .73, .10), (.862, .90, .06), (.790, .985, .07), (.60, 1.020, .4), (-.6, 1.065, 0)]
AR = .362
def arch(cx, g=0.): return rpoly([(cx+(AR+g)*np.cos(a), R+(AR+g)*np.sin(a)) for a in np.linspace(-.62, np.pi+.62, 30)])
A0, B0 = arch(0), arch(-WB)
def wells(x, z): return np.minimum(poly(x, z, A0), poly(x, z, B0))
def base(x, y, z):
    lift = .016*bmp(x, .02, .42)+.022*bmp(x, -WB, .46)
    d = I(poly(x, z, LOW, .02), poly(x, abs(y), PLAN), poly2(abs(y), (z-lift*clip((abs(y)-.45)/.3, 0, 1)*clip((z-.6)/.3, 0, 1)), FRT, 'frt'), r=.032)
    hz = np.interp(x, [-.52, -.05, .50, .795], [1.027, .982, .900, .800]); d = S(d, I(slab(x, -.55, .70), slab(abs(y), .34, .60), hz+.003-z), r=.010)      # Haubenkanten
    # Charakterlinie durch die Tuergriffe, darunter eingezogene Tuer
    d = S(d, I(poly(x, z, [(-.42, .60, .05), (-2.10, .64, .06), (-2.18, .36, .06), (-.44, .31, .05)]), (.872-.022*bmp(x, -1.3, .8))-abs(y)), r=.02)
    crease = I(poly(x, z, [(.42, .800), (-3.10, .872), (-3.10, .866), (.42, .794)]), .5-abs(y)); return S(d, I(crease, .845-abs(y)), r=.008)
GP = [(-.36, 0, 0), (-.46, .50, .7), (-.70, .790, .20), (-1.4, .840, 1.2), (-2.4, .840, 1.6), (-3.02, .795, .7), (-3.265, .690, .12), (-3.36, .38, .5), (-3.37, 0, 0), (-3.37, -.5, 0), (-.36, -.5, 0)]
LOWG = [(-.02, .235, 0), (.60, .235, .03), (.715, .300, .03), (.690, .440, .04), (.60, .500, .03), (-.02, .505, 0)]
HL = [(.335, .700, .012), (.39, .765, .03), (.60, .812, .04), (.865, .845, .02), (.885, .800, .02), (.72, .680, .03), (.55, .655, .03)]
BAND = [(-.02, .706, 0), (.345, .702, .004), (.365, .738, .004), (-.02, .744, 0)]
def body(x, y, z):
    d = S(base(x, y, z), I(wells(x, z), .50-y)); fb = base(x, y, z)
    d = S(d, I(poly(abs(y), z, LOWG), .55-x), r=.008); d = S(d, I(np.minimum(poly(abs(y), z, HL), poly(abs(y), z, BAND)), .30-x, -(fb+.032)), r=.004)
    d = S(d, I(poly(x, abs(y), GP)+.07, abs(y)-.73, slab(z, .34, 1.6))); d = S(d, I(slab(x, -.42, .60), y-.58, slab(z, .10, 1.2)))
    return S(d, I(poly(abs(y), z, TL), x+2.90, -(fb+.030)), r=.004)
TL = [(.420, .850, .015), (.43, .925, .02), (.62, .965, .02), (.90, .960, .02), (.90, .860, .02), (.62, .842, .02)]
half('body', 'paint', body, ((-3.45, .89), (0, .92), (.15, 1.07)), .006, 100000)
half('hood', 'paint', lambda x, y, z: I(base(x, y, z), -(base(x, y, z)+.020), slab(x, -.45, .70), abs(y)-.62-.03*clip((.2-x)/.6, 0, 1), .77-z), ((-.47, .72), (0, .67), (.76, 1.05)), .006)
S_b = surface_y(lambda x, y, z: base(x, y, z))
half('wells', 'dark', lambda x, y, z: np.minimum(I(abs(poly(x, z, A0)-.007)-.010, slab(y, .48, .85), .19-z), np.minimum(I(abs(poly(x, z, B0)-.007)-.010, slab(y, .48, .855), .19-z), I(wells(x, z), slab(y, .48, .505), .17-z))), ((-WB-.44, .44), (.46, .88), (.17, .72)), .008)
half('skirt', 'clad', lambda x, y, z: I(slab(x, -2.23, -.39), slab(z, .165, .235), abs(base(x, y, z)-.004)-.012, .6-y), ((-2.25, -.37), (.7, .92), (.155, .245)), .005, 10000)
half('archlip', 'clad', lambda x, y, z: I(abs(wells(x, z)-.006)-.006, abs(base(x, y, z)-.001)-.004, .22-z, .5-y), ((-WB-.42, .42), (.68, .91), (.2, .70)), .0038, 16000) if False else None
# ---------- Gesicht: schmale Leuchten, Lichtband, grosser Lufteinlass ----------
half('grille', 'black', lambda x, y, z: I(poly(abs(y), z, LOWG)-.004, slab(base(x, y, z), -.058, -.046), .5-x), ((.55, .87), (0, .74), (.22, .52)), .005, 12000)
half('mesh', 'gloss', lambda x, y, z: I(poly(abs(y), z, LOWG)+.003, slab(base(x, y, z), -.044, -.020), np.minimum(abs((z+.5) % .036-.018)-.0050, abs((abs(y)+.35*z+5) % .075-.0375)-.0035), .5-x), ((.58, .87), (0, .72), (.23, .51)), .0035, 50000)
half('rim', 'gloss', lambda x, y, z: I(abs(poly(abs(y), z, LOWG))-.007, abs(base(x, y, z)-.001)-.006, .5-x), ((.56, .88), (0, .73), (.22, .52)), .0035, 16000)
half('blade', 'silver', lambda x, y, z: I(abs(z-.262)-.009, poly(abs(y), z, LOWG)-.002, slab(base(x, y, z), -.022, .006), .5-x), ((.55, .88), (0, .72), (.245, .28)), .0035, 8000)
half('lampbox', 'black', lambda x, y, z: I(np.minimum(poly(abs(y), z, HL), poly(abs(y), z, BAND))-.004, slab(base(x, y, z), -.032, -.022), .30-x), ((.30, .87), (0, .91), (.64, .86)), .004, 14000)
half('led', 'led', lambda x, y, z: I(U(I(poly(abs(y), z, HL)+.006, slab(abs(y), .40, .86), abs(z-(.786+.050*clip((abs(y)-.40)/.46, 0, 1)-.024))-.0065), I(abs(z-.724)-.0045, abs(y)-.352, .075-abs(y))), slab(base(x, y, z), -.018, -.003), .30-x), ((.30, .88), (0, .89), (.69, .84)), .0028, 14000)
half('lens2', 'lens', lambda x, y, z: I(np.minimum.reduce([rect(abs(y), z, c, .722+.010*k, .034, .020, .008) for k, c in enumerate((.500, .590, .680))]), slab(base(x, y, z), -.026, -.008), .30-x), ((.4, .87), (.45, .73), (.68, .78)), .003, 9000)
0 and half('lampcover', 'glass', lambda x, y, z: I(poly(abs(y), z, HL)+.001, slab(base(x, y, z), -.004, -.001), .30-x), ((.30, .87), (.32, .90), (.62, .81)), .004, 9000)
M.add('logoback', 'gloss', lambda x, y, z: I(np.hypot(y, z-.725)-.066, slab(base(x, y, z), -.010, .002), .5-x), ((.78, .88), (-.07, .07), (.65, .80)), .003, False)
M.add('logo', 'led', lambda x, y, z: I(vw(y, z-.725, .062, .11), slab(base(x, y, z), -.002, .006), .5-x), ((.78, .89), (-.07, .07), (.65, .80)), .0019, False, tris=16000)
# ---------- Dach ----------
GH = [(-.38, .98), (-.50, 1.032, .03), (-1.255, 1.432, .24), (-1.70, 1.483, 1.6), (-2.25, 1.470, 1.8), (-2.98, 1.392, .05), (-3.05, 1.330, .06), (-3.320, .985), (-3.32, .92)]
def tumble(z): return .215*clip((z-1.0)/.46, 0, 1.2)**1.12
def gh(x, y, z): return I(poly(x, z, GH, .02), poly(x, (abs(y)+tumble(z)).astype(F), GP), r=.055)
DW = [(-.72, 1.045, .01), (-1.60, 1.052, .02), (-1.60, 1.392, .02), (-1.32, 1.372, .12)]
QW = [(-1.665, 1.052, .02), (-2.42, 1.062, .03), (-2.62, 1.110, .04), (-2.44, 1.345, .10), (-1.665, 1.392, .02)]
def dlo(x, z, g=0.): return np.minimum(poly(x, z, DW), poly(x, z, QW))-g
def wins(x, y, z, g=0.):
    side = I(dlo(x, z, g), .45-y); ws = I(rect(y, z, 0, 1.220, .690-.15*clip((z-1.05)/.36, 0, 1)+g, .165+g, .06), slab(x, -1.32, -.36)); rear = I(rect(y, z, 0, 1.200, .570-.09*clip((z-1.06)/.28, 0, 1)+g, .112+g, .05), x+2.95)
    return U(side, ws, rear)
def cabin(x, y, z): d = gh(x, y, z); return np.maximum(S(np.maximum(d, -(d+.04)), wins(x, y, z)), .940-z)
half('cabin', 'paint', cabin, ((-3.39, -.36), (0, .87), (.93, 1.50)), .006, 60000)
half('gasket', 'gloss', lambda x, y, z: np.maximum(np.maximum(abs(gh(x, y, z)-.001)-.006, abs(wins(x, y, z)-.006)-.010), 1.01-z), ((-3.33, -.36), (0, .87), (1.0, 1.49)), .0045, 60000)
half('bpillar', 'gloss', lambda x, y, z: I(slab(x, -1.655, -1.61), slab(z, 1.052, 1.392), abs(gh(x, y, z))-.004, .4-y), ((-1.67, -1.60), (.4, .84), (1.04, 1.40)), .004, 4000)
half('glass', 'glass', lambda x, y, z: np.maximum(np.maximum(gh(x, y, z)+.008, -(gh(x, y, z)+.030)), wins(x, y, z)-.004), ((-3.33, -.36), (0, .87), (1.0, 1.49)), .006, 24000, nfun=gh)
half('dachspoiler', 'paint', lambda x, y, z: I(poly(x, (z+.030*(y/.5)**2).astype(F), [(-2.85, 1.405, .01), (-3.115, 1.372, .008), (-3.125, 1.352, .006), (-3.02, 1.345, .01), (-2.90, 1.36, .01)]), y-.555, r=.006), ((-3.14, -2.83), (0, .57), (1.29, 1.42)), .0045)
W_ = .0030; seam(M, 'd1', S_b, [(-.56, .985), (-.56, .60), (-.60, .25)], W_); seam(M, 'd2', S_b, [(-1.63, .99), (-1.63, .30), (-1.63, .25)], W_); seam(M, 'd3', S_b, [(-.60, .25), (-2.08, .25)], W_); seam(M, 'd4', S_b, [(-2.47, .985), (-2.42, .82), (-2.27, .66), (-2.16, .42), (-2.08, .25)], W_)
topz = lambda x, y: float(np.arange(1.12, .6, -.001)[np.argmax(base(np.full((1, 1, 1), x, F), np.full((1, 1, 1), y, F), np.arange(1.12, .6, -.001, dtype=F)[None, None])[0, 0] < 0)])
for nm, pts in (('hs1', [(x, .65-.04*clip((x-.2)/.5, 0, 1)) for x in np.linspace(-.42, .60, 40)]), ('hs2', [(.735-.135*(y/.61)**2, y) for y in np.linspace(0, .61, 24)])): ribbon(M, nm, [(x, y, topz(x, y)+.001) for x, y in pts], .0030, 'seam')
for k, cx in enumerate((-1.44, -2.30)): half(f'handle{k}', 'paint', lambda x, y, z: I(rect(x, z, cx, .905, .095, .015, .013), abs(base(x, y, z)-.010)-.010, .7-y, r=.004), ((cx-.11, cx+.11), (.78, .93), (.88, .93)), .0035)
half('mirror', 'paint', lambda x, y, z: U(I(rect(y, z, .935, 1.105, .095, .062, .035), slab(x, -.80, -.64), r=.045), box(x, y, z, (-.73, .83, 1.045), (.03, .06, .012), .01)), ((-.84, -.60), (.76, 1.05), (1.02, 1.19)), .005)
half('mirrorglass', 'steel', lambda x, y, z: I(rect(y, z, .935, 1.105, .080, .046, .03), slab(x, -.808, -.798)), ((-.82, -.79), (.84, 1.03), (1.05, 1.16)), .0035)
# ---------- Heck ----------
half('tlbox', 'gloss', lambda x, y, z: I(poly(abs(y), z, TL)-.003, slab(base(x, y, z), -.030, -.012), x+2.90), ((-3.44, -2.88), (.40, .92), (.83, .98)), .004, 12000)
half('tl', 'red', lambda x, y, z: I(poly(abs(y), z, TL)+.006, U(abs(z-.940-.008*clip((abs(y)-.5)/.3, 0, 1))-.009, abs(z-.872)-.009, *[abs(abs(y)-c-.35*(z-.9))-.010 for c in (.47, .63, .79)]), slab(base(x, y, z), -.014, -.001), x+2.90), ((-3.44, -2.88), (.41, .91), (.84, .97)), .003, 20000)
0 and half('tlglass', 'glass', lambda x, y, z: I(poly(abs(y), z, TL)+.001, slab(base(x, y, z), -.001, .002), x+2.90), ((-3.44, -2.88), (.40, .92), (.83, .98)), .004, 9000)
M.add('logo_h', 'chrome', lambda x, y, z: I(vw(-y, z-.905, .058, .12), abs(base(x, y, z)-.002)-.005, x+3.2), ((-3.44, -3.25), (-.065, .065), (.84, .97)), .002, False, tris=14000)
M.add('schrift', 'chrome', lambda x, y, z: I(text(-y, z, 'GOLF', .032, FONT, 0, .775, 1.9), abs(base(x, y, z)-.001)-.004, x+3.2), ((-3.44, -3.3), (-.16, .16), (.75, .80)), .0022, False, tris=9000)
half('plate', 'white', lambda x, y, z: I(rect(y, z, 0, .625, .26, .055, .006), slab(base(x, y, z), .002, .009), x+3.2), ((-3.44, -3.3), (0, .27), (.56, .69)), .004)
half('hatch', 'seam', lambda x, y, z: I(abs(rect(y, z, 0, .80, .610, .270, .05))-.0025, abs(base(x, y, z))-.003, x+3.15, .52-z), ((-3.44, -3.13), (0, .63), (.51, 1.0)), .003, 9000)
half('diffusor', 'clad', lambda x, y, z: I(slab(z, .19, .40-.06*clip((abs(y)-.5)/.2, 0, 1)), abs(base(x, y, z)-.003)-.010, x+3.05, y-.80), ((-3.45, -3.03), (0, .82), (.18, .42)), .005, 14000)
half('zierleiste', 'silver', lambda x, y, z: I(abs(z-.275)-.010, abs(base(x, y, z)-.012)-.005, x+3.2, y-.62), ((-3.45, -3.18), (0, .64), (.26, .29)), .0035, 6000)
half('reflektor', 'red', lambda x, y, z: I(rect(abs(y), z, .60, .43, .085, .010, .006), abs(base(x, y, z)-.001)-.004, x+3.1), ((-3.44, -3.1), (.50, .70), (.41, .45)), .003, 4000)
# ---------- Innenraum ----------
def seat(cx, w, cy, h): return lambda x, y, z: U(box(x, y, z, (cx, cy, .55), (.25, w, .09), .06), box(x, y, z, (cx-.29-.30*(z-.80), cy, .88), (.065, w-.01, h), .06), box(x, y, z, (cx-.45, cy, 1.21), (.045, .11, .07), .04))
half('seat1', 'interior', seat(-1.38, .245, .37, .30), ((-1.98, -1.08), (.1, .65), (.44, 1.30)), .008); half('seat2', 'interior', seat(-2.20, .27, .32, .26), ((-2.78, -1.9), (.02, .62), (.44, 1.30)), .009)
half('dash', 'black', lambda x, y, z: U(box(x, y, z, (-.84, 0, .95), (.18, .70, .08), .05), I(rect(y, z, .24, 1.055, .33, .055, .01), slab(x, -.985, -.970))), ((-1.05, -.64), (0, .72), (.85, 1.12)), .008)
half('floor', 'dark', lambda x, y, z: U(box(x, y, z, (-1.9, 0, .31), (1.30, .74, .03)), box(x, y, z, (-1.55, 0, .44), (.85, .12, .14), .06)), ((-3.25, -.5), (0, .76), (.26, .60)), .014)
half('backwall', 'interior', lambda x, y, z: I(slab(x, -3.2, -2.72), y-.62, slab(z, .95, 1.0)), ((-3.22, -2.7), (0, .64), (.94, 1.01)), .012)
M.add('steer', 'black', lambda x, y, z: U(np.hypot(np.sqrt(((x+1.16)*.40+(z-1.0)*.917)**2+(y-.37)**2)-.175, (x+1.16)*.917-(z-1.0)*.40)-.015, capsule(x, y, z, (-1.16, .37, 1.0), (-.90, .37, .90), .045)), ((-1.28, -.86), (.17, .57), (.80, 1.20)), .006, False)
# ---------- Unterseite ----------
half('frame', 'dark', lambda x, y, z: U(I(slab(x, -3.2, .62), rect(y, z, .48, .26, .06, .05, .01)), I(slab(x, .48, .64), slab(z, .21, .31), y-.58)), ((-3.22, .66), (0, .60), (.19, .33)), .009)
half('axle_r', 'cast', lambda x, y, z: U(I(np.hypot(x+WB-.14, z-R)-.034, y-.66), capsule(x, y, z, (-WB+.42, .56, .32), (-WB, .68, R), .030)), ((-WB-.05, -WB+.47), (0, .72), (.25, .37)), .008)
half('axle_f', 'cast', lambda x, y, z: U(capsule(x, y, z, (0, .32, .23), (0, .69, .23), .026), capsule(x, y, z, (0, .14, R), (0, .70, R), .018)), ((-.05, .05), (.10, .74), (.19, .35)), .007)
half('exh', 'steel', lambda x, y, z: U(tube(x, y, z, [(-.2, .10, .24), (-1.2, .12, .23), (-2.2, .18, .23), (-2.60, .40, .36), (-3.10, .50, .28)], .030), I(np.hypot((x+3.06)*.6, z-.30)-.07, slab(y, .20, .62), r=.02)), ((-3.22, -.16), (.06, .66), (.18, .42)), .010)
# ---------- Raeder 17 Zoll: fuenf Doppelspeichen ----------
W_ = .225; W = Model(); tyre(W, R, W_, .218, 40)
def rim(x, y, z):
    r = np.hypot(x, z); a = np.arctan2(z, x); p = 2*np.pi/5; u = ((a+p/2) % p-p/2); f = W_/2-.020-.026*clip((.20-r)/.15, 0, 1)
    sp = I(abs(abs(u)*r-(.014+.050*clip((r-.05)/.16, 0, 1)))-(.0150-.004*clip((r-.06)/.15, 0, 1)), abs(y-f+.012)-.013, r-.211, r=.005)
    return U(sp, I(r-.060, abs(y-f+.016)-.018, r=.008), I(abs(r-.212)-.008, abs(y)-W_/2+.010), np.hypot(r-.219, abs(y)-W_/2+.012)-.008, r=.006)
W.add('rim', 'alu', rim, ((-.235, .235), (-W_/2-.01, W_/2+.01), (-.235, .235)), .0038, False, tris=20000)
W.add('cap', 'gun', lambda x, y, z: I(np.hypot(x, z)-.030, slab(y, W_/2-.07, W_/2-.030), r=.004), ((-.04, .04), (W_/2-.08, W_/2-.02), (-.04, .04)), .003, False)
W.add('nuts', 'gun', lambda x, y, z: I(np.hypot(((np.arctan2(z, x)) % (2*np.pi/5)-np.pi/5)*.050, np.hypot(x, z)-.050)-.007, slab(y, W_/2-.07, W_/2-.034)), ((-.07, .07), (W_/2-.08, W_/2-.02), (-.07, .07)), .003, False)
W.add('disc', 'steel', lambda x, y, z: I(slab(np.hypot(x, z), .06, .150), slab(y, .0, .024)), ((-.16, .16), (-.01, .03), (-.16, .16)), .005, False)
W.add('dish', 'black', lambda x, y, z: I(np.hypot(x, z)-.205, slab(y, -.03, -.015)), ((-.21, .21), (-.04, -.005), (-.21, .21)), .006, False)
W.add('caliper', 'dark', lambda x, y, z: I(slab(np.hypot(x, z), .095, .175), slab(y, -.025, .050), abs(np.arctan2(z, x)-.5)-.42, r=.012), ((0, .19), (-.035, .06), (-.02, .19)), .005, False)
wheels(M, W, ((0, 'f', TF, R), (-WB, 'r', TB_, R)))
if '--noao' not in sys.argv: M.ao()
M.save('models/golf24')
