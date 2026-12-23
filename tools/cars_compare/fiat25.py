"""Fiat 500e (332, heute): 3632 x 1683 x 1527 mm, Radstand 2322 mm, 195/55 R16, Motor vorn, Akku im Boden (Quellen: evkx.net, auto-data.net)."""
import sys, bpy
from teile import *
FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
M = Model(); WB = 2.322; R = .310; TF, TB_ = .716, .714
def half(name, mat, f, bb, h=.006, tris=None, nfun=None): M.add(name, mat, f, bb, h, 'half', tris=tris, nfun=nfun)
clip = np.clip
def mix(a, b, t): return a+(b-a)*clip(t, 0, 1)
LOW = [(.44, .165, .06), (.64, .18, .06), (.705, .30, .08), (.725, .50, .16), (.700, .70, .18), (.585, .865, .22), (.25, .985, .5), (-.12, 1.045, .5), (-.45, 1.070, .4), (-1.7, 1.065, 2), (-2.45, 1.055, .5), (-2.70, 1.000, .16), (-2.850, .80, .22), (-2.895, .55, .15), (-2.86, .27, .08), (-2.66, .19, .1)]
PLAN = [(.728, 0, 0), (.695, .38, .6), (.575, .640, .26), (.33, .790, .3), (0, .832, .8), (-1.1, .838, 2), (-2.20, .838, .9), (-2.60, .785, .35), (-2.835, .60, .20), (-2.897, .30, .5), (-2.900, 0, 0), (-2.900, -.6, 0), (.728, -.6, 0)]
FRT = [(-.6, .16, 0), (.73, .16, .05), (.805, .25, .07), (.838, .50, .3), (.842, .74, .16), (.815, .92, .10), (.735, 1.030, .10), (.50, 1.065, .4), (-.6, 1.09, 0)]
AR = .345
def arch(cx, g=0.): return rpoly([(cx+(AR+g)*np.cos(a), R+(AR+g)*np.sin(a)) for a in np.linspace(-.62, np.pi+.62, 30)])
A0, B0 = arch(0), arch(-WB)
def wells(x, z): return np.minimum(poly(x, z, A0), poly(x, z, B0))
LAMP = (.545, .725)
RL = lambda y, z: np.hypot(abs(y)-LAMP[0], z-LAMP[1])
def base(x, y, z):
    d = I(poly(x, z, LOW, .02), poly(x, abs(y), PLAN), poly2(abs(y), z, FRT, 'frt'), r=.045)
    d = U(d, I(RL(y, z)-.112, slab(x, .20, .640-.30*(z-.725)), r=.02), r=.05)
    d = S(d, I(abs(z-.905-.012*x)-.004, slab(x, -2.55, -.05), .5-abs(y), -(d+.007)), r=.004)          # Sicke auf Schulterhoehe
    return S(d, I(poly(x, z, [(-.44, .56, .05), (-1.85, .60, .06), (-1.90, .36, .06), (-.46, .31, .05)]), .826-abs(y)), r=.02)
GP = [(-.36, 0, 0), (-.45, .46, .6), (-.63, .735, .18), (-1.2, .785, 1.2), (-2.0, .780, 1.2), (-2.42, .730, .4), (-2.67, .60, .16), (-2.770, .30, .5), (-2.78, 0, 0), (-2.78, -.5, 0), (-.36, -.5, 0)]
UNT = [(-.02, .285, 0), (.50, .285, .03), (.44, .385, .03), (-.02, .385, 0)]
TL = [(.560, .660, .05), (.560, .870, .05), (.735, .870, .05), (.735, .660, .05)]
def body(x, y, z):
    fb = base(x, y, z); d = S(fb, I(wells(x, z), .48-y))
    d = S(d, I(poly(abs(y), z, UNT), .30-x, -(fb+.034)), r=.004)
    d = S(d, I(poly(x, abs(y), GP)+.10, abs(y)-.70, slab(z, .34, 1.6))); d = S(d, I(slab(x, -.38, .44), y-.52, slab(z, .10, 1.25)))
    d = S(d, I(RL(y, z)-.093, .30-x, -(fb+.028)), r=.004)
    return S(d, I(poly(abs(y), z, TL), x+2.45, -(fb+.026)), r=.004)
half('body', 'paint', body, ((-2.93, .76), (0, .87), (.15, 1.12)), .0058, 150000)
half('hood', 'paint', lambda x, y, z: I(base(x, y, z)-.0018, -(base(x, y, z)+.020), slab(x, -.41, .56), abs(y)-.575, .80-z, -(RL(y, z)-.108)), ((-.43, .58), (0, .60), (.79, 1.10)), .0045, 60000)
S_b = surface_y(lambda x, y, z: base(x, y, z))
half('wells', 'dark', lambda x, y, z: np.minimum(I(abs(poly(x, z, A0)-.007)-.010, slab(y, .46, .82), .19-z), np.minimum(I(abs(poly(x, z, B0)-.007)-.010, slab(y, .46, .82), .19-z), I(wells(x, z), slab(y, .46, .485), .17-z))), ((-WB-.44, .44), (.44, .85), (.17, .70)), .008)
half('skirt', 'clad', lambda x, y, z: I(slab(x, -1.95, -.38), slab(z, .165, .232), abs(base(x, y, z)-.004)-.012, .6-y), ((-2.05, -.37), (.7, .90), (.155, .245)), .005, 10000)
# ---------- Gesicht: geteilte runde Leuchten, glatte Nase mit "500" ----------
half('lampbox', 'black', lambda x, y, z: I(RL(y, z)-.091, slab(base(x, y, z), -.030, -.020), .20-x), ((.20, .75), (.44, .65), (.62, .83)), .0038, 12000)
half('lamprim', 'silver', lambda x, y, z: I(abs(RL(y, z)-.093)-.0055, abs(base(x, y, z)-.001)-.007, .20-x, r=.003), ((.20, .76), (.43, .66), (.61, .84)), .003, 14000)
half('led', 'led', lambda x, y, z: I(U(I(abs(RL(y, z)-.076)-.0075, z-.752), I(abs(z-.756)-.0055, RL(y, z)-.082)), slab(base(x, y, z), -.018, -.003), .20-x), ((.20, .75), (.44, .65), (.63, .82)), .0027, 16000)
half('lid_led', 'paint', lambda x, y, z: I(RL(y, z)-.090, .764-z, slab(base(x, y, z), -.020, .0), .20-x, r=.003), ((.20, .75), (.44, .65), (.75, .83)), .003, 9000)      # "Augenlid"
half('braue', 'led', lambda x, y, z: I(abs(RL(y, z)-.082)-.0055, .778-z, slab(base(x, y, z), -.004, .004), .20-x), ((.20, .75), (.45, .64), (.77, .82)), .0026, 8000)
half('lens2', 'lens', lambda x, y, z: I(np.hypot(abs(y)-LAMP[0], z-.700)-.036, slab(base(x, y, z), -.024, -.006), .20-x), ((.2, .76), (.50, .59), (.65, .745)), .003, 7000)
M.add('logo_g', 'black', lambda x, y, z: I(rect(y, z, 0, .700, .098, .040, .036), slab(base(x, y, z), -.001, .007), .3-x, r=.003), ((.60, .75), (-.11, .11), (.65, .75)), .0024, False, tris=6000)
M.add('logo', 'chrome', lambda x, y, z: I(text(y, z, '500', .058, FONT, 0, .700, 1.35), slab(base(x, y, z), .004, .013), .3-x), ((.60, .75), (-.11, .11), (.66, .74)), .0018, False, tris=16000)
half('leiste', 'chrome', lambda x, y, z: I(abs(z-.700+.10*np.maximum(abs(y)-.12, 0))-(.0065-.012*(abs(y)-.12)), slab(abs(y), .125, .36), abs(base(x, y, z)-.002)-.006, .2-x), ((.55, .75), (.10, .38), (.66, .72)), .0026, 6000)
half('unten', 'black', lambda x, y, z: I(poly(abs(y), z, UNT)-.003, slab(base(x, y, z), -.034, -.022), .4-x), ((.40, .75), (0, .53), (.27, .40)), .004, 6000)
half('lamellen', 'gun', lambda x, y, z: I(poly(abs(y), z, UNT)+.004, slab(base(x, y, z), -.024, -.006), abs((z-.285) % .028-.014)-.0045, .4-x), ((.40, .75), (0, .51), (.28, .39)), .0032, 14000)
half('nebel', 'led', lambda x, y, z: I(rect(y, z, .600, .420, .045, .009, .008), abs(base(x, y, z)-.002)-.005, .1-x), ((.2, .7), (.54, .66), (.40, .44)), .003, 4000)
half('lippe', 'clad', lambda x, y, z: I(slab(z, .175, .225), abs(base(x, y, z)-.004)-.010, .36-x), ((.35, .75), (0, .83), (.165, .235)), .0045, 9000)
# ---------- Dach ----------
GH = [(-.37, 1.02), (-.500, 1.078, .03), (-1.02, 1.445, .18), (-1.36, 1.525, 1.1), (-1.80, 1.518, 1.2), (-2.33, 1.425, .14), (-2.700, 1.06, .04), (-2.775, .92)]
def tumble(z): return .205*clip((z-1.06)/.46, 0, 1.2)**1.12
def gh(x, y, z): return I(poly(x, z, GH, .02), poly(x, (abs(y)+tumble(z)).astype(F), GP), r=.075)
DW = [(-.745, 1.085, .015), (-1.680, 1.092, .02), (-1.640, 1.405, .03), (-1.185, 1.398, .10)]
QW = [(-1.750, 1.092, .02), (-2.235, 1.125, .08), (-2.115, 1.350, .08), (-1.710, 1.405, .03)]
def dlo(x, z, g=0.): return np.minimum(poly(x, z, DW), poly(x, z, QW))-g
def wins(x, y, z, g=0.):
    side = I(dlo(x, z, g), .42-y); ws = I(rect(y, z, 0, 1.255, .635-.15*clip((z-1.09)/.33, 0, 1)+g, .155+g, .07), slab(x, -1.06, -.33)); rear = I(rect(y, z, 0, 1.240, .500-.08*clip((z-1.10)/.26, 0, 1)+g, .115+g, .07), x+2.36)
    return U(side, ws, rear)
def cabin(x, y, z): d = gh(x, y, z); return np.maximum(S(np.maximum(d, -(d+.04)), wins(x, y, z)), .930-z)
half('cabin', 'paint', cabin, ((-2.81, -.36), (0, .82), (.92, 1.55)), .006, 90000)
DG = lambda x, y: rect(x, y, -1.60, 0, .46, .47, .10)
half('glasdach', 'gloss', lambda x, y, z: I(DG(x, y), slab(gh(x, y, z), -.004, .0045), 1.35-z, r=.003), ((-2.08, -1.12), (0, .49), (1.40, 1.54)), .0045, 24000)
half('gasket', 'gloss', lambda x, y, z: np.maximum(np.maximum(abs(gh(x, y, z)-.001)-.006, abs(wins(x, y, z)-.006)-.010), 1.055-z), ((-2.78, -.36), (0, .82), (1.05, 1.47)), .0045, 60000)
half('guertel', 'chrome', lambda x, y, z: I(abs(z-1.076)-.0060, abs(gh(x, y, z)-.004)-.007, slab(x, -2.30, -.72), .4-y), ((-2.32, -.70), (.4, .82), (1.06, 1.09)), .0035, 12000)
half('bpillar', 'gloss', lambda x, y, z: I(slab(x, -1.745+.13*(z-1.09), -1.690+.13*(z-1.09)), slab(z, 1.085, 1.410), abs(gh(x, y, z))-.004, .4-y), ((-1.76, -1.62), (.4, .82), (1.07, 1.42)), .0045, 5000)
half('glass', 'glass', lambda x, y, z: np.maximum(np.maximum(gh(x, y, z)+.008, -(gh(x, y, z)+.030)), wins(x, y, z)-.004), ((-2.78, -.36), (0, .82), (1.05, 1.47)), .006, 24000, nfun=gh)
half('dachspoiler', 'paint', lambda x, y, z: I(poly(x, (z+.035*(y/.5)**2).astype(F), [(-2.22, 1.475, .01), (-2.420, 1.452, .010), (-2.432, 1.426, .008), (-2.36, 1.400, .01), (-2.26, 1.425, .01)]), y-.49, r=.006), ((-2.51, -2.20), (0, .51), (1.36, 1.49)), .0045)
W_ = .0030; seam(M, 'd1', S_b, [(-.545, 1.03), (-.545, .62), (-.560, .25)], W_); seam(M, 'd2', S_b, [(-1.705, 1.03), (-1.705, .62), (-1.690, .25)], W_); seam(M, 'd3', S_b, [(-.560, .25), (-1.690, .25)], W_)
topz = lambda x, y: float(np.arange(1.15, .6, -.001)[np.argmax(base(np.full((1, 1, 1), x, F), np.full((1, 1, 1), y, F), np.arange(1.15, .6, -.001, dtype=F)[None, None])[0, 0] < 0)])
for nm, pts in (('hs1', [(x, .588) for x in np.linspace(-.41, .40, 36)]+[(.45, .575), (.48, .545)]), ('hs2', [(.585-.105*(y/.545)**2, y) for y in np.linspace(0, .545, 24)])): ribbon(M, nm, [(x, y, topz(x, y)+.001) for x, y in pts], .0030, 'seam')
half('handle', 'gloss', lambda x, y, z: I(rect(x, z, -1.575, .965, .070, .020, .018), abs(base(x, y, z)-.002)-.004, .7-y, r=.003), ((-1.66, -1.49), (.74, .87), (.93, 1.0)), .0035)
half('mirror', 'gloss', lambda x, y, z: U(I(rect(y, z, .885, 1.150, .090, .062, .045), slab(x, -.80, -.65), r=.045), box(x, y, z, (-.73, .79, 1.095), (.03, .06, .012), .01)), ((-.84, -.61), (.72, .99), (1.06, 1.23)), .005)
half('mirrorglass', 'steel', lambda x, y, z: I(rect(y, z, .885, 1.150, .075, .046, .035), slab(x, -.808, -.798)), ((-.82, -.79), (.79, .98), (1.09, 1.21)), .0035)
# ---------- Heck ----------
half('tlbox', 'gloss', lambda x, y, z: I(poly(abs(y), z, TL)-.003, slab(base(x, y, z), -.026, -.012), x+2.45), ((-2.91, -2.42), (.54, .76), (.64, .89)), .004, 12000)
half('tl', 'red', lambda x, y, z: I(poly(abs(y), z, TL)+.006, -(poly(abs(y), z, TL)+.034), slab(base(x, y, z), -.014, .001), x+2.45), ((-2.91, -2.42), (.54, .76), (.64, .89)), .003, 20000)
half('tl_mitte', 'paint', lambda x, y, z: I(poly(abs(y), z, TL)+.040, slab(base(x, y, z), -.014, .000), x+2.45, r=.003), ((-2.91, -2.42), (.57, .73), (.68, .85)), .0035, 6000)
half('tlrim', 'silver', lambda x, y, z: I(abs(poly(abs(y), z, TL))-.0050, abs(base(x, y, z)-.001)-.006, x+2.45), ((-2.92, -2.42), (.54, .76), (.64, .89)), .0032, 12000)
M.add('schrift', 'chrome', lambda x, y, z: I(text(-y, z, 'FIAT', .052, FONT, 0, .820, 1.8), slab(base(x, y, z), -.002, .008), x+2.6), ((-2.92, -2.7), (-.20, .20), (.78, .86)), .0024, False, tris=12000)
half('plate', 'white', lambda x, y, z: I(rect(y, z, 0, .420, .26, .055, .006), slab(base(x, y, z), .002, .009), x+2.7), ((-2.92, -2.75), (0, .27), (.35, .49)), .004)
half('hatch', 'seam', lambda x, y, z: I(abs(rect(y, z, 0, .79, .520, .265, .06))-.0025, abs(base(x, y, z))-.003, x+2.60), ((-2.92, -2.58), (0, .53), (.51, .99)), .003, 9000)
half('diffusor', 'clad', lambda x, y, z: I(slab(z, .19, .30), abs(base(x, y, z)-.003)-.010, x+2.60, y-.76), ((-2.92, -2.58), (0, .78), (.18, .31)), .005, 10000)
half('reflektor', 'red', lambda x, y, z: I(rect(abs(y), z, .56, .385, .055, .010, .006), abs(base(x, y, z)-.001)-.004, x+2.6), ((-2.91, -2.6), (.49, .63), (.36, .41)), .003, 4000)
# ---------- Innenraum ----------
def seat(cx, w, cy, h): return lambda x, y, z: U(box(x, y, z, (cx, cy, .60), (.24, w, .08), .06), box(x, y, z, (cx-.28-.30*(z-.85), cy, .92), (.060, w-.01, h), .06), box(x, y, z, (cx-.44, cy, 1.24), (.045, .11, .065), .04))
half('seat1', 'interior', seat(-1.32, .235, .36, .29), ((-1.92, -1.02), (.1, .63), (.48, 1.33)), .008); half('seat2', 'interior', seat(-1.95, .26, .30, .22), ((-2.50, -1.66), (.02, .60), (.48, 1.33)), .009)
half('dash', 'black', lambda x, y, z: U(box(x, y, z, (-.79, 0, 1.00), (.17, .67, .07), .05), I(rect(y, z, 0, 1.105, .16, .050, .02), slab(x, -.960, -.945))), ((-1.0, -.60), (0, .69), (.90, 1.17)), .008)
half('floor', 'dark', lambda x, y, z: box(x, y, z, (-1.55, 0, .33), (1.05, .70, .03)), ((-2.62, -.48), (0, .73), (.28, .38)), .014)
half('backwall', 'interior', lambda x, y, z: I(slab(x, -2.66, -2.36), y-.58, slab(z, 1.0, 1.05)), ((-2.68, -2.34), (0, .60), (.99, 1.06)), .012)
M.add('steer', 'black', lambda x, y, z: U(np.hypot(np.sqrt(((x+1.10)*.40+(z-1.05)*.917)**2+(y-.36)**2)-.172, (x+1.10)*.917-(z-1.05)*.40)-.015, capsule(x, y, z, (-1.10, .36, 1.05), (-.85, .36, .95), .045)), ((-1.22, -.80), (.17, .55), (.85, 1.25)), .006, False)
# ---------- Unterseite: flacher Akku zwischen den Achsen ----------
half('frame', 'dark', lambda x, y, z: U(I(slab(x, -2.70, .50), rect(y, z, .47, .26, .06, .05, .01)), I(slab(x, .40, .54), slab(z, .21, .31), y-.55)), ((-2.72, .56), (0, .57), (.19, .33)), .009)
half('akku', 'gun', lambda x, y, z: box(x, y, z, (-1.20, 0, .235), (.70, .56, .055), .02), ((-1.93, -.47), (0, .59), (.17, .30)), .008, 12000)
half('axle_r', 'cast', lambda x, y, z: U(I(np.hypot(x+WB-.14, z-R)-.034, y-.64), capsule(x, y, z, (-WB+.36, .54, .32), (-WB, .66, R), .030)), ((-WB-.05, -WB+.41), (0, .70), (.25, .37)), .008)
half('axle_f', 'cast', lambda x, y, z: U(capsule(x, y, z, (0, .32, .23), (0, .67, .23), .026), capsule(x, y, z, (0, .14, R), (0, .68, R), .018)), ((-.05, .05), (.10, .72), (.19, .35)), .007)
# ---------- Raeder 16 Zoll: zehn Speichen ----------
W_ = .195; W = Model(); tyre(W, R, W_, .203, 40)
def rim(x, y, z):
    r = np.hypot(x, z); a = np.arctan2(z, x); p = 2*np.pi/10; u = ((a+p/2) % p-p/2); f = W_/2-.020-.022*clip((.19-r)/.14, 0, 1)
    return U(I(abs(u)*r-(.0125+.010*clip((r-.10)/.09, 0, 1)), abs(y-f+.012)-.013, r-.198, r=.005), I(r-.060, abs(y-f+.016)-.018, r=.008), I(abs(r-.198)-.008, abs(y)-W_/2+.010), np.hypot(r-.205, abs(y)-W_/2+.012)-.008, r=.006)
W.add('rim', 'alu', rim, ((-.235, .235), (-W_/2-.01, W_/2+.01), (-.235, .235)), .0038, False, tris=20000)
W.add('cap', 'gun', lambda x, y, z: I(np.hypot(x, z)-.034, slab(y, W_/2-.07, W_/2-.030), r=.004), ((-.04, .04), (W_/2-.08, W_/2-.02), (-.04, .04)), .003, False)
W.add('disc', 'steel', lambda x, y, z: I(slab(np.hypot(x, z), .06, .145), slab(y, .0, .024)), ((-.16, .16), (-.01, .03), (-.16, .16)), .005, False)
W.add('dish', 'black', lambda x, y, z: I(np.hypot(x, z)-.203, slab(y, -.03, -.015)), ((-.21, .21), (-.04, -.005), (-.21, .21)), .006, False)
W.add('caliper', 'dark', lambda x, y, z: I(slab(np.hypot(x, z), .095, .170), slab(y, -.025, .050), abs(np.arctan2(z, x)-.5)-.42, r=.012), ((0, .19), (-.035, .06), (-.02, .19)), .005, False)
wheels(M, W, ((0, 'f', TF, R), (-WB, 'r', TB_, R)))
if '--noao' not in sys.argv: M.ao()
M.save('models/fiat25')
