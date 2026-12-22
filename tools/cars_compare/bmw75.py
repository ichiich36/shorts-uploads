"""BMW 3er E21 (1975), 320i, Zweituerer: 4355 x 1610 x 1380 mm, Radstand 2563 mm, Spur 1364/1377 mm (Quelle: encycarpedia, auto-data.net)."""
import sys, bpy
from teile import *
FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
M = Model(); WB = 2.563; R = .295; TF, TB_ = .682, .689
def half(name, mat, f, bb, h=.006, tris=None, nfun=None): M.add(name, mat, f, bb, h, 'half', tris=tris, nfun=nfun)
clip = np.clip
def mix(a, b, t): return a+(b-a)*clip(t, 0, 1)
# ---------- Grundkoerper: kantig, glatte Flaechen ----------
LOW = [(.50, .215, .06), (.605, .30, .05), (.632, .50, .04), (.700, .742, .018), (.672, .790, .03), (.30, .838, 1.5), (-.10, .888, 1.4), (-.60, .930, .4), (-2.0, .940, 2), (-2.75, .948, 1), (-3.40, .928, .06), (-3.525, .905, .03), (-3.535, .86, .03), (-3.500, .60, .08), (-3.47, .40, .06), (-3.25, .255, .1), (-.4, .200, .1)]
PLAN = [(.712, 0, 0), (.700, .46, 1.2), (.660, .700, .06), (.25, .765, .9), (-.9, .803, 3), (-2.0, .803, 2), (-2.95, .770, .8), (-3.505, .712, .06), (-3.540, 0, 0), (-3.540, -.6, 0), (.712, -.6, 0)]
FRT = [(-.6, .18, 0), (.68, .18, .05), (.755, .28, .1), (.795, .52, .3), (.803, .745, .03), (.782, .80, .03), (.762, .905, .03), (.72, .938, .05), (.5, .950, .5), (-.6, .965, 0)]
AR = .335
def arch(cx, g=0.): return rpoly([(cx+(AR+g)*np.cos(a), R+.008+(AR+g)*np.sin(a)) for a in np.linspace(-.62, np.pi+.62, 28)])
A0, B0 = arch(0), arch(-WB)
def wells(x, z): return np.minimum(poly(x, z, A0), poly(x, z, B0))
def base(x, y, z):
    d = I(poly(x, z, LOW, .02), poly(x, abs(y), PLAN), poly(abs(y), z, FRT), r=.022)
    hz = np.interp(x, [-.55, -.10, .30, .69], [.922, .884, .834, .778]); d = S(d, I(slab(x, -.52, .64), slab(abs(y), .20, .56), hz+.012-z), r=.008)      # Haubenfeld
    return S(d, I(abs(z-.772)-.005, slab(x, -3.45, .60), .4-abs(y), .793-abs(y)), r=.004)      # Sicke entlang der Schulter
GP = [(-.42, 0, 0), (-.48, .50, .6), (-.64, .722, .16), (-1.2, .765, 1), (-2.1, .760, 1.5), (-2.50, .725, .6), (-2.70, .665, .10), (-2.76, .45, .4), (-2.78, 0, 0), (-2.78, -.5, 0), (-.42, -.5, 0)]
GRL = [(-.02, .552, 0), (.690, .552, .012), (.700, .742, .012), (-.02, .742, 0)]
LAMPS = ((.578, .648), (.402, .648)); fx = lambda z: .632+.068*(z-.50)/.242      # Haifischnase: oben weiter vorn als unten
NIERE = lambda y, z, g=0.: rect(abs(y), z, .054, .660, .047-g, .103-g, .018)
def body(x, y, z):
    d = S(base(x, y, z), I(wells(x, z), .46-y))
    d = S(d, I(poly(abs(y), z, GRL), fx(z)-.060-x), r=.004)
    d = S(d, I(poly(x, abs(y), GP)+.06, abs(y)-.665, slab(z, .32, 1.6)))
    d = S(d, I(slab(x, -.42, .56), y-.56, slab(z, .10, 1.2)))
    d = S(d, I(rect(y, z, 0, .700, .27, .070, .02), x+3.500), r=.006)
    return d
half('body', 'paint', body, ((-3.57, .73), (0, .83), (.17, .98)), .006, 90000)
half('hood', 'paint', lambda x, y, z: I(base(x, y, z), -(base(x, y, z)+.018), slab(x, -.46, .655), abs(y)-.60, .74-z), ((-.48, .68), (0, .62), (.73, .97)), .0055)
S_b = surface_y(lambda x, y, z: base(x, y, z))
half('wells', 'dark', lambda x, y, z: np.minimum(I(abs(poly(x, z, A0)-.007)-.010, slab(y, .44, .765), .20-z), np.minimum(I(abs(poly(x, z, B0)-.007)-.010, slab(y, .44, .765), .20-z), I(wells(x, z), slab(y, .44, .465), .18-z))), ((-WB-.40, .40), (.42, .78), (.18, .66)), .008)
half('archlip', 'black', lambda x, y, z: I(abs(wells(x, z)-.005)-.0045, abs(base(x, y, z)-.002)-.004, .22-z, .5-y), ((-WB-.40, .40), (.62, .83), (.2, .66)), .0035, 20000)
half('sidetrim', 'black', lambda x, y, z: I(abs(z-.520)-.014, abs(base(x, y, z)-.005)-.007, slab(x, -2.17, -.38), .5-y), ((-2.19, -.36), (.74, .83), (.50, .54)), .004, 9000)
# ---------- Gesicht: Haifischnase, Doppelscheinwerfer, Nieren ----------
ND = lambda y, z: NIERE(y, z)
half('grille', 'black', lambda x, y, z: I(poly(abs(y), z, GRL)-.003, slab(x-fx(z), -.062, -.050)), ((.56, .66), (0, .71), (.54, .755)), .005)
half('slats', 'gloss', lambda x, y, z: I(poly(abs(y), z, GRL)+.004, slab(x-fx(z), -.050, -.016), abs((z-.552) % .0190-.0095)-.0034, *[.086-np.hypot(y-a, z-b) for a, b in LAMPS], -NIERE(y, z)), ((.585, .69), (0, .70), (.55, .745)), .0028, 40000)
half('grillrim', 'chrome', lambda x, y, z: I(abs(poly(abs(y), z, GRL)+.002)-.0045, slab(x-fx(z), -.020, .004)), ((.60, .71), (0, .71), (.545, .75)), .003, 14000)
half('lampglass', 'lens', lambda x, y, z: np.minimum.reduce([np.maximum(np.hypot(np.maximum(x-fx(b)+.024, 0)*2.4, np.hypot(y-a, z-b))-.072, fx(b)-.045-x) for a, b in LAMPS]), ((.60, .70), (.32, .66), (.565, .73)), .0028)
half('lampring', 'chrome', lambda x, y, z: np.minimum.reduce([np.hypot(np.hypot(y-a, z-b)-.0775, x-fx(b)+.018)-.0062 for a, b in LAMPS]), ((.62, .69), (.31, .67), (.555, .74)), .0026)
half('niere', 'chrome', lambda x, y, z: I(abs(NIERE(y, z))-.0060, slab(x-fx(z), -.050, .020), r=.003), ((.58, .74), (-.002, .11), (.545, .775)), .0024, 20000)
half('nieregitter', 'gloss', lambda x, y, z: I(NIERE(y, z), slab(x-fx(z), -.030, .006), abs((abs(y)+.0015) % .0105-.00525)-.0021), ((.60, .72), (-.002, .11), (.55, .77)), .0020, 20000)
bmw(M, 'zeichen_v', lambda x, y, z: (y, .600-x), base, ((.555, .645), (-.045, .045), (.76, .84)), .041, FONT)
def bump(x, y, z, front):
    if front: p = poly(x, abs(y), [(.765, 0, 0), (.752, .50, .7), (.705, .735, .06), (.42, .812, .04), (.42, -.3, 0), (.765, -.3, 0)]); zc = .455; e = .44-x
    else: p = poly(x, abs(y), [(-3.590, 0, 0), (-3.582, .52, .7), (-3.545, .725, .06), (-3.22, .808, .04), (-3.22, -.3, 0), (-3.590, -.3, 0)]); zc = .455; e = x+3.24
    return p, zc, e
for nm, fr, bb in (('bumper_f', True, ((.43, .78), (0, .84), (.39, .52))), ('bumper_r', False, ((-3.605, -3.22), (0, .84), (.39, .52)))):
    def fb(x, y, z, fr=fr): p, zc, e = bump(x, y, z, fr); return I(np.hypot(np.maximum(abs(z-zc)-.036, 0), np.maximum(abs(p+.012)-.004, 0))-.010, e)
    def fr2(x, y, z, fr=fr): p, zc, e = bump(x, y, z, fr); return I(abs(z-zc)-.012, abs(p-.002)-.008, e, r=.003)
    half(nm, 'chrome', fb, bb, .0035, 20000); half(nm+'_gummi', 'black', fr2, bb, .0035, 12000)
half('park', 'amber', lambda x, y, z: I(rect(y, z, .575, .372, .070, .022, .012), abs(base(x, y, z)-.004)-.008, .3-x), ((.45, .70), (.48, .66), (.34, .40)), .0035)
half('apron', 'black', lambda x, y, z: I(rect(y, z, 0, .385, .34, .020, .008), abs(base(x, y, z)-.001)-.004, .3-x), ((.45, .70), (0, .36), (.36, .41)), .0035, 4000)
# ---------- Dach: steile Klappe, breite C-Saeule ----------
GH = [(-.38, .90), (-.51, .932, .02), (-1.075, 1.322, .13), (-1.42, 1.378, 1.6), (-1.95, 1.374, 1.6), (-2.24, 1.330, .16), (-2.70, .935, .05), (-2.70, .86)]
def tumble(z): return .175*clip((z-.93)/.46, 0, 1.2)**1.10
def gh(x, y, z): return I(poly(x, z, GH, .02), poly(x, (abs(y)+tumble(z)).astype(F), GP), r=.045)
DW = [(-.76, .958, .015), (-1.660, .958, .02), (-1.660, 1.292, .03), (-1.150, 1.284, .05)]
QW = [(-1.715, .958, .02), (-2.170, .958, .012), (-2.285, 1.055, .030), (-2.110, 1.282, .05), (-1.715, 1.292, .03)]      # Hofmeister-Knick: unten laeuft die Kante wieder nach vorn
def dlo(x, z, g=0.): return np.minimum(poly(x, z, DW), poly(x, z, QW))-g
def wins(x, y, z, g=0.):
    side = I(dlo(x, z, g), .42-y); ws = I(rect(y, z, 0, 1.122, .605-.13*clip((z-.96)/.36, 0, 1)+g, .155+g, .05), slab(x, -1.13, -.4)); rear = I(rect(y, z, 0, 1.128, .560-.10*clip((z-.98)/.30, 0, 1)+g, .148+g, .05), x+2.22)
    return U(side, ws, rear)
def cabin(x, y, z): d = gh(x, y, z); return np.maximum(S(np.maximum(d, -(d+.035)), wins(x, y, z)), .900-z)
half('cabin', 'paint', cabin, ((-2.8, -.36), (0, .79), (.89, 1.41)), .0055, 60000)
half('gasket', 'black', lambda x, y, z: np.maximum(np.maximum(abs(gh(x, y, z)-.001)-.006, abs(wins(x, y, z)-.006)-.010), .935-z), ((-2.80, -.36), (0, .79), (.93, 1.40)), .0045, 60000)
half('gutter', 'chrome', lambda x, y, z: I(abs(wins(x, y, z)-.0055)-.0028, abs(gh(x, y, z)-.006)-.004, .935-z), ((-2.80, -.36), (0, .80), (.93, 1.40)), .0035, 30000)
half('bpillar', 'black', lambda x, y, z: I(slab(x, -1.710, -1.665), slab(z, .958, 1.292), abs(gh(x, y, z))-.004, .4-y), ((-1.72, -1.65), (.4, .77), (.95, 1.33)), .004, 4000)
half('glass', 'glass', lambda x, y, z: np.maximum(np.maximum(gh(x, y, z)+.008, -(gh(x, y, z)+.028)), wins(x, y, z)-.004), ((-2.80, -.36), (0, .79), (.93, 1.40)), .006, 24000, nfun=gh)
W_ = .0028; seam(M, 'd1', S_b, [(-.545, .925), (-.545, .50), (-.56, .27)], W_); seam(M, 'd2', S_b, [(-1.690, .930), (-1.690, .62), (-1.66, .27)], W_); seam(M, 'd3', S_b, [(-.56, .27), (-1.66, .27)], W_)
seam(M, 'crease', S_b, [(.45, .772), (-3.42, .772)], .0022)
topz = lambda x, y: float(np.arange(1.0, .7, -.001)[np.argmax(base(np.full((1, 1, 1), x, F), np.full((1, 1, 1), y, F), np.arange(1.0, .7, -.001, dtype=F)[None, None])[0, 0] < 0)])
for nm, pts in (('hs1', [(x, .61) for x in np.linspace(-.46, .645, 36)]), ('hs2', [(-.468, y) for y in np.linspace(0, .61, 20)]), ('ks1', [(x, .62) for x in np.linspace(-2.80, -3.48, 24)]), ('ks2', [(-2.80, y) for y in np.linspace(0, .62, 20)])): ribbon(M, nm, [(x, y, topz(x, y)+.001) for x, y in pts], .0028, 'seam')
half('handle', 'chrome', lambda x, y, z: U(box(x, y, z, (-1.545, .815, .842), (.070, .008, .013), .008), capsule(x, y, z, (-1.49, .79, .842), (-1.49, .815, .842), .011), capsule(x, y, z, (-1.60, .79, .842), (-1.60, .815, .842), .011)), ((-1.63, -1.46), (.77, .83), (.82, .87)), .003)
half('mirror', 'chrome', lambda x, y, z: U(I(rect(y, z, .865, 1.025, .065, .046, .02), slab(x, -.82, -.775), r=.02), capsule(x, y, z, (-.79, .865, .985), (-.76, .775, .925), .009)), ((-.84, -.74), (.76, .94), (.90, 1.08)), .0032)
half('wiper', 'black', lambda x, y, z: tube(x, y, z, [(-.50, .40, .950), (-.55, .02, .975)], .006), ((-.58, -.47), (0, .43), (.93, 1.0)), .004)
# ---------- Heck ----------
TLR = lambda y, z, g=0.: rect(y, z, .530, .705, .158+g, .066+g, .012)
half('tl', 'red', lambda x, y, z: I(TLR(y, z), slab(base(x, y, z), -.006, .010), x+3.3, y-.635, U(.425-y, I(.460-y, 0*x-1)) if False else .455-y), ((-3.56, -3.3), (.44, .65), (.62, .79)), .003, 12000)
half('tlb', 'amber', lambda x, y, z: I(TLR(y, z), slab(base(x, y, z), -.006, .010), x+3.3, .640-y), ((-3.56, -3.3), (.63, .70), (.62, .79)), .003, 6000)
half('tlw', 'lens', lambda x, y, z: I(TLR(y, z), slab(base(x, y, z), -.006, .009), x+3.3, y-.450), ((-3.56, -3.3), (.36, .46), (.62, .79)), .003, 6000)
half('tlr', 'black', lambda x, y, z: I(abs(TLR(y, z, .006))-.005, abs(base(x, y, z)-.005)-.007, x+3.3), ((-3.56, -3.3), (.35, .71), (.62, .79)), .003, 9000)
half('tlrillen', 'red', lambda x, y, z: I(TLR(y, z, -.004), abs((z-.6) % .022-.011)-.003, slab(base(x, y, z), .008, .0125), x+3.3, y-.632, .458-y), ((-3.56, -3.3), (.45, .64), (.62, .79)), .0024, 9000)
half('plate', 'white', lambda x, y, z: I(rect(y, z, 0, .700, .26, .055, .006), slab(base(x, y, z), .003, .009) if False else slab(x, -3.512, -3.504), x+3.2), ((-3.54, -3.48), (0, .27), (.63, .77)), .004)
M.add('schrift', 'chrome', lambda x, y, z: I(text(-y, z, '320i', .040, FONT, .53, .832, 1.1), abs(base(x, y, z)-.002)-.004, x+3.3), ((-3.56, -3.45), (-.62, -.44), (.80, .87)), .0020, False, tris=14000)
bmw(M, 'zeichen_h', lambda x, y, z: (-y, z-.835), base, ((-3.56, -3.47), (-.045, .045), (.785, .885)), .036, FONT)
half('klappe', 'seam', lambda x, y, z: I(abs(z-.785)-.0025 if False else abs(rect(y, z, 0, .90, .62, .118, .01))-.0025, abs(base(x, y, z))-.003, x+3.40, .88-z), ((-3.56, -3.38), (0, .64), (.77, .90)), .003, 9000)
M.add('exh_tips', 'steel', lambda x, y, z: I(slab(np.hypot(y-.42, z-.275), .018, .024), slab(x, -3.58, -3.30)), ((-3.60, -3.28), (.38, .46), (.24, .31)), .003, False)
# ---------- Innenraum ----------
def seat(cx, w, cy): return lambda x, y, z: U(box(x, y, z, (cx, cy, .50), (.23, w, .08), .05), box(x, y, z, (cx-.25-.25*(z-.75), cy, .78), (.055, w-.01, .27), .05), box(x, y, z, (cx-.36, cy, 1.10), (.035, .11, .055), .03))
half('seat1', 'interior', seat(-1.36, .225, .33), ((-1.85, -1.08), (.08, .58), (.41, 1.18)), .008); half('seat2', 'interior', lambda x, y, z: U(box(x, y, z, (-2.06, 0, .50), (.23, .58, .08), .05), box(x, y, z, (-2.29-.25*(z-.75), 0, .76), (.05, .57, .22), .05)), ((-2.55, -1.85), (0, .62), (.41, 1.0)), .009)
half('dash', 'black', lambda x, y, z: box(x, y, z, (-.80, 0, .86), (.12, .62, .075), .03), ((-.94, -.66), (0, .64), (.77, .95)), .008)
half('floor', 'dark', lambda x, y, z: box(x, y, z, (-1.7, 0, .31), (1.15, .66, .03)), ((-2.9, -.5), (0, .68), (.27, .35)), .014)
half('backwall', 'interior', lambda x, y, z: I(slab(x, -2.64, -2.36), y-.58, slab(z, .88, .92)), ((-2.66, -2.34), (0, .60), (.87, .93)), .012)
M.add('steer', 'black', lambda x, y, z: U(np.hypot(np.sqrt(((x+1.04)*.42+(z-.95)*.907)**2+(y-.33)**2)-.185, (x+1.04)*.907-(z-.95)*.42)-.011, capsule(x, y, z, (-1.04, .33, .95), (-.80, .33, .85), .022), *[capsule(x, y, z, (-1.04, .33, .95), (-1.04-.17*.42*np.cos(a), .33+.18*np.sin(a), .95-.17*.907*np.cos(a)), .011) for a in (.9, -.9)]), ((-1.16, -.76), (.12, .54), (.76, 1.14)), .005, False)
# ---------- Unterseite ----------
half('frame', 'dark', lambda x, y, z: U(I(slab(x, -3.3, .50), rect(y, z, .46, .27, .05, .04, .01)), I(slab(x, .40, .52), slab(z, .22, .32), y-.52)), ((-3.32, .54), (0, .53), (.21, .33)), .009)
half('axle_r', 'cast', lambda x, y, z: U(I(np.hypot(x+WB-.12, z-R-.02)-.030, y-.60), capsule(x, y, z, (-WB+.40, .52, .31), (-WB, .60, R), .028)), ((-WB-.05, -WB+.45), (0, .64), (.23, .37)), .008)
half('axle_f', 'cast', lambda x, y, z: U(capsule(x, y, z, (0, .28, .23), (0, .62, .22), .020), capsule(x, y, z, (0, .12, R), (0, .62, R), .016)), ((-.06, .06), (.08, .66), (.18, .34)), .007)
M.add('exh', 'steel', lambda x, y, z: U(tube(x, y, z, [(-.2, .10, .24), (-1.2, .12, .23), (-2.1, .20, .23), (-2.60, .40, .33), (-3.34, .42, .28)], .022), I(np.hypot((x+3.10)*.6, z-.30)-.07, slab(y, .12, .46), r=.02)), ((-3.36, -.18), (.08, .48), (.19, .39)), .009, False)
# ---------- Raeder: 13 Zoll, Stahlfelge mit vielen kleinen Fenstern und Chromkappe ----------
W = Model(); tyre(W, R, .170, .170, 38)
def rim(x, y, z):
    r = np.hypot(x, z); a = np.arctan2(z, x); p = 2*np.pi/14; u = ((a+p/2) % p-p/2); f = .046+.014*clip((.11-r)/.05, 0, 1)-.014*clip((r-.135)/.02, 0, 1)
    d = I(r-.158, abs(y-f+.006)-.008, r=.004); d = S(d, I(rect(r, u*r, .132, 0, .012, .0155, .006), -.0-y), r=.002)
    return U(d, I(abs(r-.160)-.007, abs(y)-.078), np.hypot(r-.168, abs(y)-.077)-.0075, r=.005)
W.add('rim', 'silver', rim, ((-.18, .18), (-.090, .090), (-.18, .18)), .0032, False, tris=22000)
W.add('dish', 'black', lambda x, y, z: I(np.hypot(x, z)-.155, slab(y, -.01, .008)), ((-.16, .16), (-.02, .02), (-.16, .16)), .005, False)
W.add('cap', 'chrome', lambda x, y, z: np.maximum(np.hypot(np.hypot(x, z), np.maximum(y-.056, 0)*2.6)-.082, .050-y), ((-.088, .088), (.045, .092), (-.088, .088)), .0028, False)
wheels(M, W, ((0, 'f', TF, R), (-WB, 'r', TB_, R)))
if '--noao' not in sys.argv: M.ao()
M.save('models/bmw75')
