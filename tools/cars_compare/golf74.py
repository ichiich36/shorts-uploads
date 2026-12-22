"""VW Golf I (1974), Dreitürer: 3723 x 1610 x 1410 mm, Radstand 2400 mm, Spur 1390/1350 mm (Quelle: auto-data.net)."""
import sys, bpy
from teile import *
FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
M = Model(); WB = 2.400; R = .289; TF, TB_ = .695, .675
def half(name, mat, f, bb, h=.006, tris=None, nfun=None): M.add(name, mat, f, bb, h, 'half', tris=tris, nfun=nfun)
clip = np.clip
def mix(a, b, t): return a+(b-a)*clip(t, 0, 1)
# ---------- Grundkoerper: kantig, glatte Flaechen ----------
LOW = [(.52, .21, .06), (.615, .30, .05), (.655, .50, .05), (.665, .60, .03), (.650, .775, .025), (.60, .800, .06), (-.10, .885, 1.4), (-.60, .935, .4), (-2.0, .945, 2), (-2.845, .945, .02), (-2.965, .800, .12), (-2.985, .70, .1), (-2.99, .52, .08), (-2.93, .33, .06), (-2.60, .235, .1), (-.4, .195, .1)]
PLAN = [(.672, 0, 0), (.660, .46, 1.2), (.625, .705, .06), (.25, .765, .9), (-.9, .802, 3), (-1.9, .800, 2), (-2.70, .760, .8), (-2.975, .695, .07), (-2.995, 0, 0), (-2.995, -.6, 0), (.672, -.6, 0)]
FRT = [(-.6, .18, 0), (.68, .18, .05), (.755, .28, .1), (.795, .52, .3), (.803, .70, .08), (.775, .90, .04), (.735, .935, .05), (.5, .950, .5), (-.6, .965, 0)]
AR = .335
def arch(cx, g=0.): return rpoly([(cx+(AR+g)*np.cos(a), R+.008+(AR+g)*np.sin(a)) for a in np.linspace(-.62, np.pi+.62, 28)])
A0, B0 = arch(0), arch(-WB)
def wells(x, z): return np.minimum(poly(x, z, A0), poly(x, z, B0))
def base(x, y, z):
    d = I(poly(x, z, LOW, .02), poly(x, abs(y), PLAN), poly(abs(y), z, FRT), r=.022)
    # Haube: zwei Praegungen, dazwischen leicht erhaben
    dip = I(slab(x, -.50, .56), abs(y)-.50, (mix(.800, .885, (.60-x)/.70)+mix(0, .050, (-.10-x)/.50)-.006)-z, r=.01); d = S(d, dip, r=.006)
    # umlaufende Sicke unter dem Fenster
    return S(d, I(abs(z-.735)-.0045, slab(x, -2.90, .45), .4-abs(y), (.803-abs(y))-.026+0*x), r=.004) if False else d
GP = [(-.44, 0, 0), (-.50, .50, .6), (-.66, .728, .16), (-1.2, .770, 1), (-2.2, .765, 1.5), (-2.72, .730, .6), (-2.945, .665, .09), (-2.975, 0, 0), (-2.975, -.5, 0), (-.44, -.5, 0)]
GRL = [(-.02, .560, 0), (.690, .560, .012), (.690, .765, .012), (-.02, .765, 0)]
LAMP = (.548, .662)
def body(x, y, z):
    d = S(base(x, y, z), I(wells(x, z), .46-y))
    d = S(d, I(poly(abs(y), z, GRL), .600-x), r=.004)
    d = S(d, I(poly(x, abs(y), GP)+.06, abs(y)-.67, slab(z, .32, 1.6)))
    d = S(d, I(slab(x, -.42, .56), y-.56, slab(z, .10, 1.2)))
    d = S(d, I(rect(y, z, 0, .475, .27, .070, .02), x+2.965), r=.006)
    return d
half('body', 'paint', body, ((-3.03, .69), (0, .83), (.17, .98)), .006, 90000)
half('hood', 'paint', lambda x, y, z: I(base(x, y, z), -(base(x, y, z)+.018), slab(x, -.46, .605), abs(y)-.60, .74-z), ((-.48, .63), (0, .62), (.73, .97)), .0055)
S_b = surface_y(lambda x, y, z: base(x, y, z))
half('wells', 'dark', lambda x, y, z: np.minimum(I(abs(poly(x, z, A0)-.007)-.010, slab(y, .44, .765), .20-z), np.minimum(I(abs(poly(x, z, B0)-.007)-.010, slab(y, .44, .765), .20-z), I(wells(x, z), slab(y, .44, .465), .18-z))), ((-WB-.40, .40), (.42, .78), (.18, .66)), .008)
half('archlip', 'black', lambda x, y, z: I(abs(wells(x, z)-.005)-.0045, abs(base(x, y, z)-.002)-.004, .22-z, .5-y), ((-WB-.40, .40), (.62, .83), (.2, .66)), .0035, 20000)
half('sidetrim', 'chrome', lambda x, y, z: I(abs(z-.575)-.008, abs(base(x, y, z)-.004)-.006, slab(x, -2.02, -.40), .5-y), ((-2.04, -.38), (.74, .83), (.56, .59)), .0035, 9000)
# ---------- Gesicht: schwarzer Grill, runde Scheinwerfer ----------
half('grille', 'black', lambda x, y, z: I(poly(abs(y), z, GRL)-.003, slab(x, .598, .612)), ((.59, .62), (0, .70), (.55, .78)), .005)
half('slats', 'gloss', lambda x, y, z: I(poly(abs(y), z, GRL)+.004, slab(x, .612, .640), np.minimum(abs((z-.5625+5*.0225) % .0225-.01125)-.0042, abs(abs(y)-.235)-.004), .100-np.hypot(y-LAMP[0], z-LAMP[1])), ((.605, .645), (0, .69), (.56, .765)), .0028, 40000)
half('grillrim', 'chrome', lambda x, y, z: I(abs(poly(abs(y), z, GRL)+.002)-.0048, slab(x, .625, .664)), ((.62, .67), (0, .70), (.55, .775)), .003, 12000)
half('lampglass', 'lens', lambda x, y, z: np.maximum(np.hypot(np.maximum(x-.632, 0)*2.4, np.hypot(y-LAMP[0], z-LAMP[1]))-.084, .612-x), ((.61, .672), (.45, .65), (.56, .76)), .0028)
half('lampring', 'chrome', lambda x, y, z: np.hypot(np.hypot(y-LAMP[0], z-LAMP[1])-.089, x-.640)-.0065, ((.63, .65), (.44, .66), (.56, .77)), .0026)
M.add('logo', 'chrome', lambda x, y, z: I(vw(y, z-.662, .058), slab(x, .632, .650), r=.002), ((.628, .654), (-.066, .066), (.598, .726)), .0018, False, tris=16000)
def bump(x, y, z, front):
    if front: p = poly(x, abs(y), [(.712, 0, 0), (.704, .50, .7), (.665, .735, .06), (.42, .806, .04), (.42, -.3, 0), (.712, -.3, 0)]); zc = .455; e = .44-x
    else: p = poly(x, abs(y), [(-3.022, 0, 0), (-3.018, .52, .7), (-2.985, .715, .06), (-2.72, .802, .04), (-2.72, -.3, 0), (-3.022, -.3, 0)]); zc = .455; e = x+2.74
    return p, zc, e
for nm, fr, bb in (('bumper_f', True, ((.43, .72), (0, .83), (.40, .51))), ('bumper_r', False, ((-3.035, -2.73), (0, .83), (.40, .51)))):
    def fb(x, y, z, fr=fr): p, zc, e = bump(x, y, z, fr); return I(np.hypot(np.maximum(abs(z-zc)-.030, 0), np.maximum(abs(p+.012)-.004, 0))-.010, e)
    def fr2(x, y, z, fr=fr): p, zc, e = bump(x, y, z, fr); return I(abs(z-zc)-.012, abs(p-.002)-.008, e, r=.003)
    half(nm, 'chrome', fb, bb, .0035, 20000); half(nm+'_gummi', 'black', fr2, bb, .0035, 12000)
half('park', 'amber', lambda x, y, z: I(rect(y, z, .545, .385, .075, .019, .012), abs(base(x, y, z)-.004)-.008, .3-x), ((.45, .68), (.45, .64), (.36, .41)), .0035)
half('apron', 'black', lambda x, y, z: I(rect(y, z, 0, .385, .34, .020, .008), abs(base(x, y, z)-.001)-.004, .3-x), ((.45, .68), (0, .36), (.36, .41)), .0035, 4000)
# ---------- Dach: steile Klappe, breite C-Saeule ----------
GH = [(-.40, .90), (-.53, .938, .02), (-1.085, 1.352, .13), (-1.45, 1.405, 1.6), (-2.05, 1.402, 1.6), (-2.50, 1.362, .10), (-2.880, .903), (-2.88, .86)]
def tumble(z): return .175*clip((z-.93)/.46, 0, 1.2)**1.10
def gh(x, y, z): return I(poly(x, z, GH, .02), poly(x, (abs(y)+tumble(z)).astype(F), GP), r=.045)
DW = [(-.80, .965, .015), (-1.655, .965, .02), (-1.655, 1.315, .03), (-1.165, 1.310, .05)]
QW = [(-1.715, .965, .02), (-2.235, .965, .03), (-2.155, 1.300, .05), (-1.715, 1.315, .03)]
def dlo(x, z, g=0.): return np.minimum(poly(x, z, DW), poly(x, z, QW))-g
def wins(x, y, z, g=0.):
    side = I(dlo(x, z, g), .42-y); ws = I(rect(y, z, 0, 1.140, .605-.13*clip((z-.96)/.36, 0, 1)+g, .165+g, .05), slab(x, -1.14, -.4)); rear = I(rect(y, z, 0, 1.145, .560-.12*clip((z-.98)/.33, 0, 1)+g, .150+g, .05), x+2.45)
    return U(side, ws, rear)
def cabin(x, y, z): d = gh(x, y, z); return np.maximum(S(np.maximum(d, -(d+.035)), wins(x, y, z)), .900-z)
half('cabin', 'paint', cabin, ((-3.0, -.38), (0, .79), (.89, 1.43)), .0055, 60000)
half('gasket', 'black', lambda x, y, z: np.maximum(np.maximum(abs(gh(x, y, z)-.001)-.006, abs(wins(x, y, z)-.006)-.010), .935-z), ((-2.95, -.38), (0, .79), (.93, 1.42)), .0045, 60000)
half('gutter', 'chrome', lambda x, y, z: I(abs(wins(x, y, z)-.0055)-.0028, abs(gh(x, y, z)-.006)-.004, .935-z), ((-2.95, -.38), (0, .80), (.93, 1.42)), .0035, 30000)
half('bpillar', 'black', lambda x, y, z: I(slab(x, -1.705, -1.665), slab(z, .965, 1.315), abs(gh(x, y, z))-.004, .4-y), ((-1.72, -1.65), (.4, .77), (.95, 1.33)), .004, 4000)
half('glass', 'glass', lambda x, y, z: np.maximum(np.maximum(gh(x, y, z)+.008, -(gh(x, y, z)+.028)), wins(x, y, z)-.004), ((-2.95, -.38), (0, .79), (.93, 1.42)), .006, 24000, nfun=gh)
W_ = .0028; seam(M, 'd1', S_b, [(-.545, .925), (-.545, .50), (-.56, .27)], W_); seam(M, 'd2', S_b, [(-1.685, .935), (-1.685, .62), (-1.66, .27)], W_); seam(M, 'd3', S_b, [(-.56, .27), (-1.66, .27)], W_)
seam(M, 'crease', S_b, [(.40, .742), (-2.90, .742)], .0022)
topz = lambda x, y: float(np.arange(1.0, .7, -.001)[np.argmax(base(np.full((1, 1, 1), x, F), np.full((1, 1, 1), y, F), np.arange(1.0, .7, -.001, dtype=F)[None, None])[0, 0] < 0)])
for nm, pts in (('hs1', [(x, .61) for x in np.linspace(-.46, .57, 34)]), ('hs2', [(-.468, y) for y in np.linspace(0, .61, 20)])): ribbon(M, nm, [(x, y, topz(x, y)+.001) for x, y in pts], .0028, 'seam')
half('handle', 'chrome', lambda x, y, z: U(box(x, y, z, (-1.545, .815, .845), (.070, .008, .013), .008), capsule(x, y, z, (-1.49, .79, .845), (-1.49, .815, .845), .011), capsule(x, y, z, (-1.60, .79, .845), (-1.60, .815, .845), .011)), ((-1.63, -1.46), (.77, .83), (.82, .87)), .003)
half('mirror', 'chrome', lambda x, y, z: U(I(rect(y, z, .865, 1.025, .065, .046, .02), slab(x, -.82, -.775), r=.02), capsule(x, y, z, (-.79, .865, .985), (-.76, .775, .925), .009)), ((-.84, -.74), (.76, .94), (.90, 1.08)), .0032)
half('wiper', 'black', lambda x, y, z: tube(x, y, z, [(-.50, .40, .950), (-.55, .02, .975)], .006), ((-.58, -.47), (0, .43), (.93, 1.0)), .004)
# ---------- Heck ----------
half('tl', 'red', lambda x, y, z: I(rect(y, z, .580, .700, .098, .060, .012), slab(base(x, y, z), -.006, .010), x+2.80), ((-3.02, -2.78), (.47, .69), (.63, .77)), .003, 12000)
half('tlb', 'amber', lambda x, y, z: I(rect(y, z, .650, .700, .026, .056, .008), slab(base(x, y, z), .006, .0125), x+2.80), ((-3.02, -2.78), (.61, .69), (.63, .77)), .003, 6000)
half('tlr', 'black', lambda x, y, z: I(abs(rect(y, z, .580, .700, .104, .066, .014))-.005, abs(base(x, y, z)-.005)-.007, x+2.80), ((-3.02, -2.78), (.46, .70), (.62, .78)), .003, 8000)
half('plate', 'white', lambda x, y, z: I(rect(y, z, 0, .640, .26, .055, .006), slab(base(x, y, z), .003, .009), x+2.8), ((-3.01, -2.9), (0, .27), (.57, .71)), .004)
M.add('schrift', 'chrome', lambda x, y, z: I(U(text(-y, z, 'GOLF', .034, FONT, .43, .772, 1.15), vw(-y, z-.772, .034)), abs(base(x, y, z)-.002)-.004, x+2.8), ((-3.01, -2.9), (-.56, .06), (.72, .82)), .0022, False, tris=16000)
half('hatch', 'seam', lambda x, y, z: I(abs(rect(y, z, 0, .74, .665, .175, .03))-.0025, abs(base(x, y, z))-.003, x+2.83, z-.80), ((-3.01, -2.82), (0, .69), (.55, .93)), .003, 9000)
M.add('exh_tips', 'steel', lambda x, y, z: I(slab(np.hypot(y-.42, z-.275), .018, .024), slab(x, -3.03, -2.80)), ((-3.04, -2.78), (.38, .46), (.24, .31)), .003, False)
# ---------- Innenraum ----------
def seat(cx, w, cy): return lambda x, y, z: U(box(x, y, z, (cx, cy, .50), (.23, w, .08), .05), box(x, y, z, (cx-.25-.25*(z-.75), cy, .78), (.055, w-.01, .27), .05), box(x, y, z, (cx-.36, cy, 1.10), (.035, .11, .055), .03))
half('seat1', 'interior', seat(-1.36, .225, .33), ((-1.85, -1.08), (.08, .58), (.41, 1.18)), .008); half('seat2', 'interior', lambda x, y, z: U(box(x, y, z, (-2.10, 0, .50), (.23, .58, .08), .05), box(x, y, z, (-2.33-.25*(z-.75), 0, .76), (.05, .57, .22), .05)), ((-2.55, -1.85), (0, .62), (.41, 1.0)), .009)
half('dash', 'black', lambda x, y, z: box(x, y, z, (-.80, 0, .86), (.12, .62, .075), .03), ((-.94, -.66), (0, .64), (.77, .95)), .008)
half('floor', 'dark', lambda x, y, z: box(x, y, z, (-1.7, 0, .31), (1.15, .66, .03)), ((-2.9, -.5), (0, .68), (.27, .35)), .014)
half('backwall', 'interior', lambda x, y, z: I(slab(x, -2.84, -2.42), y-.58, slab(z, .88, .92)), ((-2.86, -2.4), (0, .60), (.87, .93)), .012)
M.add('steer', 'black', lambda x, y, z: U(np.hypot(np.sqrt(((x+1.04)*.42+(z-.95)*.907)**2+(y-.33)**2)-.185, (x+1.04)*.907-(z-.95)*.42)-.011, capsule(x, y, z, (-1.04, .33, .95), (-.80, .33, .85), .022), *[capsule(x, y, z, (-1.04, .33, .95), (-1.04-.17*.42*np.cos(a), .33+.18*np.sin(a), .95-.17*.907*np.cos(a)), .011) for a in (.9, -.9)]), ((-1.16, -.76), (.12, .54), (.76, 1.14)), .005, False)
# ---------- Unterseite ----------
half('frame', 'dark', lambda x, y, z: U(I(slab(x, -2.8, .50), rect(y, z, .46, .27, .05, .04, .01)), I(slab(x, .40, .52), slab(z, .22, .32), y-.52)), ((-2.82, .54), (0, .53), (.21, .33)), .009)
half('axle_r', 'cast', lambda x, y, z: U(I(np.hypot(x+WB-.12, z-R-.02)-.030, y-.60), capsule(x, y, z, (-WB+.40, .52, .31), (-WB, .60, R), .028)), ((-WB-.05, -WB+.45), (0, .64), (.23, .37)), .008)
half('axle_f', 'cast', lambda x, y, z: U(capsule(x, y, z, (0, .28, .23), (0, .62, .22), .020), capsule(x, y, z, (0, .12, R), (0, .62, R), .016)), ((-.06, .06), (.08, .66), (.18, .34)), .007)
M.add('exh', 'steel', lambda x, y, z: U(tube(x, y, z, [(-.2, .10, .24), (-1.2, .12, .23), (-2.1, .20, .23), (-2.45, .40, .33), (-2.82, .42, .28)], .022), I(np.hypot((x+2.66)*.6, z-.30)-.07, slab(y, .12, .46), r=.02)), ((-2.84, -.18), (.08, .48), (.19, .39)), .009, False)
# ---------- Raeder: 13-Zoll-Stahlfelge mit Loechern und kleiner Chromkappe ----------
W = Model(); tyre(W, R, .158, .170, 38)
def rim(x, y, z):
    r = np.hypot(x, z); a = np.arctan2(z, x); p = 2*np.pi/8; u = ((a+p/2) % p-p/2); f = .040+.016*clip((.13-r)/.06, 0, 1)-.018*clip((r-.13)/.03, 0, 1)
    d = I(r-.158, abs(y-f+.006)-.008, r=.004); d = S(d, I(np.hypot(u*r, r-.122)-.0155, .0-y))
    return U(d, I(abs(r-.160)-.007, abs(y)-.072), np.hypot(r-.168, abs(y)-.071)-.0075, r=.005)
W.add('rim', 'silver', rim, ((-.18, .18), (-.085, .085), (-.18, .18)), .0032, False, tris=18000)
W.add('dish', 'black', lambda x, y, z: I(np.hypot(x, z)-.155, slab(y, -.01, .008)), ((-.16, .16), (-.02, .02), (-.16, .16)), .005, False)
W.add('cap', 'chrome', lambda x, y, z: np.maximum(np.hypot(np.hypot(x, z), np.maximum(y-.052, 0)*2.2)-.060, .046-y), ((-.066, .066), (.04, .085), (-.066, .066)), .0028, False)
wheels(M, W, ((0, 'f', TF, R), (-WB, 'r', TB_, R)))
if '--noao' not in sys.argv: M.ao()
M.save('models/golf74')
