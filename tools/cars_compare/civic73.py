"""Honda Civic, erste Generation (1973), Dreituerer: 3551 x 1505 x 1325 mm, Radstand 2200 mm, Spur 1300/1280 mm, 12-Zoll-Raeder (Quellen: timescolonist.com, ultimatespecs.com, autoevolution.com)."""
import sys, bpy
from teile import *
FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
M = Model(); WB = 2.200; R = .278; TF, TB_ = .650, .640
def half(name, mat, f, bb, h=.006, tris=None, nfun=None): M.add(name, mat, f, bb, h, 'half', tris=tris, nfun=nfun)
clip = np.clip
def mix(a, b, t): return a+(b-a)*clip(t, 0, 1)
# ---------- Grundkoerper: kantig, glatte Flaechen ----------
LOW = [(.44, .20, .06), (.535, .29, .05), (.575, .46, .06), (.580, .62, .06), (.555, .745, .035), (.49, .775, .06), (-.10, .872, 1.2), (-.48, .915, .4), (-1.9, .915, 2), (-2.60, .905, .03), (-2.735, .80, .10), (-2.770, .66, .10), (-2.775, .50, .08), (-2.72, .32, .06), (-2.45, .225, .1), (-.4, .19, .1)]
PLAN = [(.592, 0, 0), (.582, .42, 1.0), (.548, .640, .075), (.25, .715, .7), (-.75, .750, 2.5), (-1.6, .748, 2), (-2.35, .715, .8), (-2.735, .640, .10), (-2.782, .30, 1.2), (-2.785, 0, 0), (-2.785, -.6, 0), (.592, -.6, 0)]
FRT = [(-.6, .175, 0), (.63, .175, .05), (.705, .27, .1), (.742, .50, .25), (.751, .67, .09), (.728, .86, .05), (.685, .905, .06), (.45, .925, .5), (-.6, .940, 0)]
AR = .315
def arch(cx, g=0.): return rpoly([(cx+(AR+g)*np.cos(a), R+.008+(AR+g)*np.sin(a)) for a in np.linspace(-.62, np.pi+.62, 28)])
A0, B0 = arch(0), arch(-WB)
def wells(x, z): return np.minimum(poly(x, z, A0), poly(x, z, B0))
def base(x, y, z):
    d = I(poly(x, z, LOW, .02), poly(x, abs(y), PLAN), poly(abs(y), z, FRT), r=.026)
    # Kotfluegel laufen als weiche Wuelste zu den Lampen, die Haube liegt dazwischen etwas tiefer
    hz = np.interp(x, [-.45, -.10, .25, .48], [.905, .868, .815, .772]); d = S(d, I(slab(x, -.40, .60), abs(y)-.43, hz-.010-z), r=.018)
    # Lampentoepfe stehen vorn etwas heraus
    return U(d, I(np.hypot(abs(y)-LAMP[0], z-LAMP[1])-.098, slab(x, .10, .584)), r=.03)
LAMP = (.545, .640)
GP = [(-.38, 0, 0), (-.44, .46, .6), (-.60, .675, .15), (-1.1, .718, 1), (-1.95, .712, 1.3), (-2.42, .675, .5), (-2.655, .60, .10), (-2.69, 0, 0), (-2.69, -.5, 0), (-.38, -.5, 0)]
GRL = [(-.02, .570, 0), (.430, .570, .012), (.430, .712, .012), (-.02, .712, 0)]
def body(x, y, z):
    d = S(base(x, y, z), I(wells(x, z), .43-y))
    d = S(d, I(poly(abs(y), z, GRL), .30-x, -(base(x, y, z)+.040)), r=.004)
    d = S(d, I(poly(x, abs(y), GP)+.06, abs(y)-.62, slab(z, .31, 1.6)))
    d = S(d, I(slab(x, -.40, .46), y-.50, slab(z, .10, 1.2)))
    d = S(d, I(rect(y, z, 0, .600, .27, .068, .02), x+2.755), r=.006)
    return d
half('body', 'paint', body, ((-2.81, .61), (0, .78), (.16, .96)), .0055, 110000)
half('hood', 'paint', lambda x, y, z: I(base(x, y, z)-.0015, -(base(x, y, z)+.018), slab(x, -.42, .515), abs(y)-.52, .735-z), ((-.44, .54), (0, .54), (.72, .95)), .0045, 50000)
S_b = surface_y(lambda x, y, z: base(x, y, z))
half('wells', 'dark', lambda x, y, z: np.minimum(I(abs(poly(x, z, A0)-.007)-.010, slab(y, .41, .715), .20-z), np.minimum(I(abs(poly(x, z, B0)-.007)-.010, slab(y, .41, .712), .20-z), I(wells(x, z), slab(y, .41, .435), .18-z))), ((-WB-.38, .38), (.39, .74), (.18, .64)), .0075)
half('archlip', 'chrome', lambda x, y, z: I(abs(wells(x, z)-.005)-.0045, abs(base(x, y, z)-.002)-.004, .24-z, .5-y), ((-WB-.38, .38), (.58, .78), (.22, .62)), .0035, 20000)
half('sidetrim', 'chrome', lambda x, y, z: I(abs(z-.445)-.007, abs(base(x, y, z)-.004)-.006, slab(x, -1.84, -.36), .5-y), ((-1.86, -.34), (.68, .78), (.43, .46)), .0035, 9000)
# ---------- Gesicht: schmaler schwarzer Grill zwischen runden Lampen ----------
half('grille', 'black', lambda x, y, z: I(poly(abs(y), z, GRL)-.003, slab(base(x, y, z), -.041, -.028), .30-x), ((.40, .60), (0, .45), (.55, .73)), .0045)
half('slats', 'gloss', lambda x, y, z: I(poly(abs(y), z, GRL)+.004, slab(base(x, y, z), -.028, -.008), abs((z-.5700) % .0178-.0089)-.0034, .30-x), ((.40, .60), (0, .44), (.565, .715)), .0028, 40000)
half('grillrim', 'chrome', lambda x, y, z: I(abs(poly(abs(y), z, GRL)+.002)-.0060, abs(base(x, y, z)-.001)-.007, .30-x), ((.40, .61), (0, .45), (.555, .725)), .003, 14000)
LX = .580
half('lampglass', 'lens', lambda x, y, z: np.maximum(np.hypot(np.maximum(x-LX+.006, 0)*2.4, np.hypot(y-LAMP[0], z-LAMP[1]))-.084, LX-.02-x), ((.55, .62), (.44, .65), (.54, .74)), .0028)
half('lampring', 'chrome', lambda x, y, z: np.hypot(np.hypot(y-LAMP[0], z-LAMP[1])-.0905, x-LX-.002)-.0080, ((.565, .598), (.43, .66), (.53, .75)), .0026)
M.add('logo', 'chrome', lambda x, y, z: I(text(y, z, 'HONDA', .024, FONT, 0, .641, 1.5), slab(base(x, y, z), -.008, .004), .4-x), ((.50, .61), (-.10, .10), (.62, .66)), .0019, False, tris=14000)
def bump(x, y, z, front):
    if front: p = poly(x, abs(y), [(.650, 0, 0), (.640, .46, .7), (.595, .690, .06), (.36, .750, .04), (.36, -.3, 0), (.650, -.3, 0)]); zc = .455; e = .38-x
    else: p = poly(x, abs(y), [(-2.840, 0, 0), (-2.835, .48, .7), (-2.795, .668, .06), (-2.54, .748, .04), (-2.54, -.3, 0), (-2.840, -.3, 0)]); zc = .455; e = x+2.56
    return p, zc, e
for nm, fr, bb in (('bumper_f', True, ((.37, .66), (0, .77), (.40, .51))), ('bumper_r', False, ((-2.853, -2.55), (0, .77), (.40, .51)))):
    def fb(x, y, z, fr=fr): p, zc, e = bump(x, y, z, fr); return I(np.hypot(np.maximum(abs(z-zc)-.026, 0), np.maximum(abs(p+.012)-.004, 0))-.010, e)
    half(nm, 'chrome', fb, bb, .0035, 20000); sx = .650 if fr else -2.840
    half(nm+'_gummi', 'black', lambda x, y, z, sx=sx: box(x, y, z, (sx, .33, .460), (.016, .017, .055), .012), ((sx-.03, sx+.03), (.30, .36), (.39, .53)), .003, 6000)
half('park', 'amber', lambda x, y, z: I(rect(y, z, .500, .375, .070, .024, .012), abs(base(x, y, z)-.005)-.010, .2-x, r=.003), ((.36, .60), (.41, .59), (.34, .41)), .0032)
half('apron', 'black', lambda x, y, z: I(rect(y, z, 0, .365, .32, .024, .008), abs(base(x, y, z)-.001)-.004, .2-x), ((.36, .60), (0, .34), (.33, .40)), .0035, 4000)
# ---------- Dach: steile Klappe, breite C-Saeule ----------
GH = [(-.36, .86), (-.47, .905, .02), (-.95, 1.268, .13), (-1.32, 1.322, 1.6), (-1.82, 1.318, 1.6), (-2.17, 1.278, .13), (-2.625, .885), (-2.625, .85)]
def tumble(z): return .165*clip((z-.90)/.42, 0, 1.2)**1.10
def gh(x, y, z): return I(poly(x, z, GH, .02), poly(x, (abs(y)+tumble(z)).astype(F), GP), r=.045)
DW = [(-.71, .930, .015), (-1.530, .930, .02), (-1.530, 1.236, .03), (-1.045, 1.230, .05)]
QW = [(-1.590, .930, .02), (-2.120, .930, .035), (-1.955, 1.222, .05), (-1.590, 1.236, .03)]
def dlo(x, z, g=0.): return np.minimum(poly(x, z, DW), poly(x, z, QW))-g
def wins(x, y, z, g=0.):
    side = I(dlo(x, z, g), .40-y); ws = I(rect(y, z, 0, 1.080, .575-.13*clip((z-.93)/.32, 0, 1)+g, .143+g, .05), slab(x, -1.0, -.36)); rear = I(rect(y, z, 0, 1.080, .520-.11*clip((z-.95)/.28, 0, 1)+g, .130+g, .05), x+2.17)
    return U(side, ws, rear)
def cabin(x, y, z): d = gh(x, y, z); return np.maximum(S(np.maximum(d, -(d+.033)), wins(x, y, z)), .875-z)
half('cabin', 'paint', cabin, ((-2.72, -.34), (0, .74), (.86, 1.345)), .0055, 60000)
half('gasket', 'black', lambda x, y, z: np.maximum(np.maximum(abs(gh(x, y, z)-.001)-.006, abs(wins(x, y, z)-.006)-.010), .905-z), ((-2.70, -.34), (0, .74), (.90, 1.34)), .0045, 60000)
half('gutter', 'chrome', lambda x, y, z: I(abs(wins(x, y, z)-.0055)-.0028, abs(gh(x, y, z)-.006)-.004, .905-z), ((-2.70, -.34), (0, .75), (.90, 1.34)), .0035, 30000)
half('bpillar', 'black', lambda x, y, z: I(slab(x, -1.580, -1.540), slab(z, .930, 1.236), abs(gh(x, y, z))-.004, .4-y), ((-1.60, -1.52), (.4, .74), (.92, 1.25)), .004, 4000)
half('glass', 'glass', lambda x, y, z: np.maximum(np.maximum(gh(x, y, z)+.008, -(gh(x, y, z)+.027)), wins(x, y, z)-.004), ((-2.70, -.34), (0, .74), (.90, 1.34)), .006, 24000, nfun=gh)
W_ = .0028; seam(M, 'd1', S_b, [(-.480, .890), (-.480, .50), (-.490, .26)], W_); seam(M, 'd2', S_b, [(-1.560, .900), (-1.560, .60), (-1.545, .26)], W_); seam(M, 'd3', S_b, [(-.490, .26), (-1.545, .26)], W_)
seam(M, 'crease', S_b, [(.36, .700), (-2.66, .735)], .0024)
topz = lambda x, y: float(np.arange(1.0, .7, -.001)[np.argmax(base(np.full((1, 1, 1), x, F), np.full((1, 1, 1), y, F), np.arange(1.0, .7, -.001, dtype=F)[None, None])[0, 0] < 0)])
for nm, pts in (('hs1', [(x, .5235) for x in np.linspace(-.42, .49, 40)]), ('hs2', [(-.4225, y) for y in np.linspace(0, .5235, 20)])): ribbon(M, nm, [(x, y, topz(x, y)+.001) for x, y in pts], .0028, 'seam')
M.add('luftschlitz', 'black', lambda x, y, z: I(rect(x, y, -.250, .235, .030, .110, .008), abs(base(x, y, z)-.001)-.0035, .7-z), ((-.29, -.21), (.11, .36), (.84, .93)), .003, False, tris=5000)
M.add('luftschlitz_l', 'chrome', lambda x, y, z: I(rect(x, y, -.250, .235, .030, .110, .008), abs(base(x, y, z)-.0045)-.0025, np.minimum(abs((x+.250+.5) % .0150-.0075)-.0020, abs(rect(x, y, -.250, .235, .030, .110, .008))-.003), .7-z), ((-.29, -.21), (.11, .36), (.84, .93)), .0024, False, tris=12000)
half('handle', 'chrome', lambda x, y, z: U(box(x, y, z, (-1.415, .762, .815), (.066, .008, .012), .007), capsule(x, y, z, (-1.36, .735, .815), (-1.36, .762, .815), .010), capsule(x, y, z, (-1.47, .735, .815), (-1.47, .762, .815), .010)), ((-1.50, -1.33), (.72, .78), (.79, .84)), .003)
half('mirror', 'chrome', lambda x, y, z: U(I(rect(y, z, .815, .985, .060, .043, .02), slab(x, -.735, -.692), r=.02), capsule(x, y, z, (-.705, .815, .95), (-.675, .725, .895), .009)), ((-.76, -.65), (.70, .89), (.87, 1.04)), .0032)
half('wiper', 'black', lambda x, y, z: tube(x, y, z, [(-.445, .38, .915), (-.490, .02, .945)], .006), ((-.52, -.42), (0, .41), (.90, .97)), .004)
# ---------- Heck: grosse Klappe, schmale hohe Leuchten ----------
half('tl', 'red', lambda x, y, z: I(rect(y, z, .580, .610, .040, .052, .008), slab(base(x, y, z), -.006, .012), x+2.55, r=.003), ((-2.81, -2.54), (.53, .63), (.55, .67)), .003, 9000)
half('tlb', 'amber', lambda x, y, z: I(rect(y, z, .580, .703, .040, .034, .008), slab(base(x, y, z), -.006, .012), x+2.55, r=.003), ((-2.81, -2.54), (.53, .63), (.66, .745)), .003, 6000)
half('tlr', 'chrome', lambda x, y, z: I(abs(rect(y, z, .580, .648, .046, .096, .012))-.005, abs(base(x, y, z)-.005)-.007, x+2.55), ((-2.81, -2.54), (.52, .64), (.54, .755)), .003, 8000)
half('plate', 'white', lambda x, y, z: I(rect(y, z, 0, .600, .245, .052, .006), slab(base(x, y, z), .003, .009), x+2.6), ((-2.80, -2.70), (0, .26), (.54, .66)), .004)
M.add('schrift', 'chrome', lambda x, y, z: I(U(text(-y, z, 'HONDA', .030, FONT, -.36, .755, 1.25), text(-y, z, 'CIVIC', .030, FONT, .36, .755, 1.25)), abs(base(x, y, z)-.002)-.004, x+2.55), ((-2.80, -2.64), (-.48, .48), (.73, .78)), .0022, False, tris=16000)
half('hatch', 'seam', lambda x, y, z: I(abs(rect(y, z, 0, .72, .500, .205, .03))-.0026, abs(base(x, y, z))-.003, x+2.62, z-.900), ((-2.80, -2.60), (0, .52), (.50, .91)), .003, 9000)
M.add('exh_tips', 'steel', lambda x, y, z: I(slab(np.hypot(y-.38, z-.260), .015, .021), slab(x, -2.83, -2.60)), ((-2.84, -2.58), (.34, .42), (.23, .29)), .003, False)
# ---------- Innenraum ----------
def seat(cx, w, cy): return lambda x, y, z: U(box(x, y, z, (cx, cy, .46), (.23, w, .08), .05), box(x, y, z, (cx-.25-.25*(z-.71), cy, .73), (.055, w-.01, .26), .05), box(x, y, z, (cx-.35, cy, 1.03), (.035, .10, .05), .03))
half('seat1', 'interior', seat(-1.26, .215, .32), ((-1.74, -.98), (.08, .56), (.37, 1.10)), .008); half('seat2', 'interior', lambda x, y, z: U(box(x, y, z, (-1.93, 0, .47), (.22, .54, .08), .05), box(x, y, z, (-2.15-.25*(z-.72), 0, .72), (.05, .53, .21), .05)), ((-2.35, -1.68), (0, .58), (.38, .95)), .009)
half('dash', 'black', lambda x, y, z: box(x, y, z, (-.71, 0, .825), (.12, .58, .070), .03), ((-.85, -.57), (0, .60), (.74, .91)), .008)
half('floor', 'dark', lambda x, y, z: box(x, y, z, (-1.55, 0, .29), (1.05, .61, .03)), ((-2.65, -.45), (0, .63), (.25, .33)), .014)
half('backwall', 'interior', lambda x, y, z: I(slab(x, -2.61, -2.24), y-.54, slab(z, .85, .885)), ((-2.63, -2.22), (0, .56), (.84, .90)), .012)
M.add('steer', 'black', lambda x, y, z: U(np.hypot(np.sqrt(((x+.95)*.42+(z-.915)*.907)**2+(y-.32)**2)-.185, (x+.95)*.907-(z-.915)*.42)-.011, capsule(x, y, z, (-.95, .32, .915), (-.71, .32, .815), .022), *[capsule(x, y, z, (-.95, .32, .915), (-.95-.17*.42*np.cos(a), .32+.18*np.sin(a), .915-.17*.907*np.cos(a)), .012) for a in (1.75, -1.75)]), ((-1.07, -.67), (.11, .53), (.72, 1.11)), .005, False)
# ---------- Unterseite: Federbeine vorn und hinten ----------
half('frame', 'dark', lambda x, y, z: U(I(slab(x, -2.6, .44), rect(y, z, .43, .25, .05, .04, .01)), I(slab(x, .36, .46), slab(z, .20, .30), y-.48)), ((-2.62, .48), (0, .49), (.19, .31)), .009)
half('axle_r', 'cast', lambda x, y, z: U(capsule(x, y, z, (-WB, .10, .24), (-WB, .59, .24), .022), capsule(x, y, z, (-WB+.40, .48, .27), (-WB, .56, R), .022)), ((-WB-.05, -WB+.45), (0, .62), (.21, .32)), .008)
half('axle_f', 'cast', lambda x, y, z: U(capsule(x, y, z, (0, .26, .22), (0, .58, .21), .020), capsule(x, y, z, (0, .12, R), (0, .58, R), .016)), ((-.06, .06), (.08, .62), (.17, .33)), .007)
M.add('exh', 'steel', lambda x, y, z: U(tube(x, y, z, [(-.2, .10, .24), (-1.1, .12, .22), (-1.9, .18, .22), (-2.25, .36, .31), (-2.62, .38, .265)], .020), I(np.hypot((x+2.46)*.6, z-.29)-.065, slab(y, .12, .42), r=.02)), ((-2.64, -.18), (.08, .44), (.18, .38)), .009, False)
# ---------- Raeder: 12-Zoll-Stahlfelge mit Loechern und Chromkappe ----------
W = Model(); tyre(W, R, .152, .160, 38)
def rim(x, y, z):
    r = np.hypot(x, z); a = np.arctan2(z, x); p = 2*np.pi/10; u = ((a+p/2) % p-p/2); f = .040+.016*clip((.12-r)/.06, 0, 1)-.018*clip((r-.12)/.03, 0, 1)
    d = I(r-.148, abs(y-f+.006)-.008, r=.004); d = S(d, I(rect(u*r, r, 0, .118, .010, .012, .008), .0-y))
    return U(d, I(abs(r-.150)-.007, abs(y)-.069), np.hypot(r-.158, abs(y)-.068)-.0075, r=.005)
W.add('rim', 'silver', rim, ((-.17, .17), (-.083, .083), (-.17, .17)), .0032, False, tris=18000)
W.add('dish', 'black', lambda x, y, z: I(np.hypot(x, z)-.145, slab(y, -.01, .008)), ((-.15, .15), (-.02, .02), (-.15, .15)), .005, False)
W.add('cap', 'chrome', lambda x, y, z: np.maximum(np.hypot(np.hypot(x, z), np.maximum(y-.050, 0)*2.2)-.062, .046-y), ((-.068, .068), (.04, .085), (-.068, .068)), .0028, False)
wheels(M, W, ((0, 'f', TF, R), (-WB, 'r', TB_, R)))
if '--noao' not in sys.argv: M.ao()
M.save('models/civic73')
