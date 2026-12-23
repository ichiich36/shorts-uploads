"""Fiat Nuova 500 (1957): 2970 x 1320 x 1325 mm, Radstand 1840 mm, 12-Zoll-Raeder, Motor hinten (Quellen: autozine.org, stellantisheritage.com)."""
import sys, bpy
from teile import *
FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
M = Model(); WB = 1.840; R = .262; TF, TB_ = .548, .553
def half(name, mat, f, bb, h=.006, tris=None, nfun=None): M.add(name, mat, f, bb, h, 'half', tris=tris, nfun=nfun)
clip = np.clip
def mix(a, b, t): return a+(b-a)*clip(t, 0, 1)
# ---------- Grundkoerper: rundlich, kein Grill, Haube wie ein Deckel ----------
LOW = [(.30, .20, .06), (.40, .27, .08), (.455, .46, .16), (.430, .64, .16), (.33, .775, .20), (.02, .868, .5), (-.30, .918, .4), (-.48, .930, .3), (-1.5, .930, 2), (-1.82, .918, .20), (-2.13, .815, .40), (-2.340, .60, .30), (-2.400, .40, .12), (-2.30, .24, .08), (-1.9, .20, .1), (-.3, .19, .1)]
PLAN = [(.462, 0, 0), (.440, .33, .55), (.330, .555, .20), (.10, .632, .35), (-.45, .656, 1.6), (-1.5, .656, 2), (-2.02, .640, .7), (-2.31, .545, .20), (-2.405, .30, .5), (-2.412, 0, 0), (-2.412, -.6, 0), (.462, -.6, 0)]
FRT = [(-.6, .18, 0), (.55, .18, .06), (.630, .27, .10), (.656, .46, .3), (.658, .66, .2), (.640, .82, .12), (.590, .912, .07), (.35, .935, .5), (-.6, .950, 0)]
AR = .292
def arch(cx, g=0.): return rpoly([(cx+(AR+g)*np.cos(a), R+.012+(AR+g)*np.sin(a)) for a in np.linspace(-.55, np.pi+.55, 28)])
A0, B0 = arch(0), arch(-WB)
def wells(x, z): return np.minimum(poly(x, z, A0), poly(x, z, B0))
LAMP = (.462, .655)
def base(x, y, z):
    d = I(poly(x, z, LOW, .02), poly(x, abs(y), PLAN), poly(abs(y), z, FRT), r=.045)
    # Lampentoepfe stehen aus den Kotfluegeln heraus, Sicke laeuft rundum unter dem Fenster
    d = U(d, I(np.hypot(abs(y)-LAMP[0], z-LAMP[1])-.093, slab(x, .05, .425)), r=.045)
    return S(d, I(slab(z, .775, .783), slab(x, -2.16, -.05), .5-abs(y), -(d+.006)), r=.003)
GP = [(-.36, 0, 0), (-.42, .40, .5), (-.55, .585, .14), (-1.0, .618, 1), (-1.5, .612, 1.2), (-1.86, .565, .35), (-2.12, .44, .16), (-2.17, 0, 0), (-2.17, -.5, 0), (-.36, -.5, 0)]
LID = rpoly([(-.345, .375, .05), (.345, .375, .05), (.365, .60, .15), (.300, .795, .10), (-.300, .795, .10), (-.365, .60, .15)])      # Motorklappe hinten
def body(x, y, z):
    d = S(base(x, y, z), I(wells(x, z), .38-y))
    d = S(d, I(poly(x, abs(y), GP)+.06, abs(y)-.54, x+.42, -1.86-x, slab(z, .30, 1.6)))
    d = S(d, I(slab(x, -.34, .27), y-.36, slab(z, .30, 1.2), z-.70))                                     # kleiner Kofferraum vorn (Tank), von aussen zu
    d = S(d, I(poly(y, z, LID)+.022, x+1.93), r=.004)                                                    # Motorraum, nach hinten offen
    return S(d, I(slab(x, -2.36, -1.93), y-.42, slab(z, .10, .760), base(x, y, z)+.026))
half('body', 'paint', body, ((-2.45, .47), (0, .69), (.17, .97)), .0052, 140000)
lidf = lambda x, y, z: I(poly(y, z, LID), base(x, y, z)-.0015, -(base(x, y, z)+.018), x+1.98)
def louv(y, z): return U(*[I(abs(z-c)-.0055, abs(abs(y)-.155)-.075) for c in (.505, .530, .555, .580)], *[I(abs(z-c)-.0055, abs(abs(y)-.115)-.055) for c in (.640, .662)])
half('lid', 'paint', lambda x, y, z: S(lidf(x, y, z), I(louv(y, z), base(x, y, z)-.003)), ((-2.43, -1.98), (0, .39), (.36, .81)), .0038, 50000)
half('lid_nacht', 'black', lambda x, y, z: I(louv(y, z)-.004, slab(base(x, y, z), -.020, -.014), x+1.98), ((-2.43, -1.98), (0, .26), (.49, .68)), .004, 5000)
S_b = surface_y(lambda x, y, z: base(x, y, z))
half('wells', 'dark', lambda x, y, z: np.minimum(I(abs(poly(x, z, A0)-.007)-.010, slab(y, .36, .612), .20-z), np.minimum(I(abs(poly(x, z, B0)-.007)-.010, slab(y, .42, .615), .20-z), I(wells(x, z), slab(y, .42, .440), .18-z))), ((-WB-.36, .36), (.34, .64), (.18, .60)), .007)
half('archlip', 'paint', lambda x, y, z: I(abs(wells(x, z)-.006)-.007, abs(base(x, y, z)-.003)-.006, .24-z, .42-y, r=.003), ((-WB-.34, .34), (.45, .69), (.22, .60)), .0036, 20000)
half('schweller', 'chrome', lambda x, y, z: I(abs(z-.262)-.007, abs(base(x, y, z)-.004)-.006, slab(x, -1.54, -.30), .5-y), ((-1.56, -.28), (.56, .69), (.24, .28)), .0034, 8000)
# ---------- Gesicht ----------
LX = .428
half('lampglass', 'lens', lambda x, y, z: np.maximum(np.hypot(np.maximum(x-LX+.004, 0)*2.2, np.hypot(y-LAMP[0], z-LAMP[1]))-.080, LX-.02-x), ((.40, .475), (.36, .56), (.56, .75)), .0027)
half('lampring', 'chrome', lambda x, y, z: np.hypot(np.hypot(y-LAMP[0], z-LAMP[1])-.0875, x-LX-.002)-.0085, ((.41, .45), (.35, .57), (.55, .76)), .0026)
half('park', 'amber', lambda x, y, z: I(np.hypot(y-.455, z-.500)-.027, abs(base(x, y, z)-.006)-.010, .1-x, r=.004), ((.25, .47), (.41, .50), (.46, .54)), .0027)
def fluegel(y, z): a = abs(y); return I(abs(z-.655+.055*a+.10*np.maximum(a-.13, 0))-(.012-.024*a), a-.29, r=.004)      # verchromte Leiste "Schnurrbart"
half('schnurrbart', 'chrome', lambda x, y, z: I(fluegel(y, z), abs(base(x, y, z)-.004)-.008, .2-x, r=.003), ((.33, .485), (0, .30), (.60, .68)), .0028, 10000)
M.add('logo_g', 'red', lambda x, y, z: I(rect(y, z, 0, .655, .062, .032, .014), slab(base(x, y, z), 0, .016), .2-x, r=.003), ((.40, .49), (-.07, .07), (.615, .695)), .0024, False, tris=5000)
M.add('logo', 'chrome', lambda x, y, z: I(U(text(y, z, 'FIAT', .036, FONT, 0, .655, 1.25), abs(rect(y, z, 0, .655, .062, .032, .014))-.0028), slab(base(x, y, z), .010, .019), .2-x), ((.40, .49), (-.07, .07), (.615, .695)), .0017, False, tris=16000)
half('schlitz', 'black', lambda x, y, z: I(U(*[rect(y, z, 0, c, .20, .006, .005) for c in (.535, .558)]), abs(base(x, y, z))-.0025, .2-x), ((.3, .48), (0, .21), (.52, .57)), .003, 5000)
def bump(x, y, front):
    if front: return poly(x, abs(y), [(.505, 0, 0), (.480, .34, .5), (.375, .565, .12), (.20, .655, .05), (.20, -.3, 0), (.505, -.3, 0)]), .22-x
    return poly(x, abs(y), [(-2.465, 0, 0), (-2.448, .33, .5), (-2.350, .565, .12), (-2.18, .660, .05), (-2.18, -.3, 0), (-2.465, -.3, 0)]), x+2.20
for nm, fr, bb in (('bumper_f', True, ((.21, .52), (0, .68), (.31, .42)))  , ('bumper_r', False, ((-2.48, -2.19), (0, .68), (.31, .42)))):
    def fb(x, y, z, fr=fr): p, e = bump(x, y, fr); return I(np.hypot(np.maximum(abs(z-.362)-.024, 0), np.maximum(abs(p+.010)-.004, 0))-.009, e)
    half(nm, 'chrome', fb, bb, .0034, 20000); sx = .492 if fr else -2.456
    half(nm+'_horn', 'chrome', lambda x, y, z, sx=sx: box(x, y, z, (sx, .27, .375), (.016, .014, .052), .013), ((sx-.03, sx+.03), (.24, .30), (.31, .44)), .003, 5000)
# ---------- Dach mit Faltverdeck ----------
GH = [(-.33, .88), (-.440, .930, .02), (-.800, 1.255, .13), (-1.08, 1.322, .9), (-1.42, 1.318, 1.0), (-1.80, 1.235, .28), (-2.07, .955, .05), (-2.17, .80)]
def tumble(z): return .155*clip((z-.92)/.40, 0, 1.2)**1.15
def gh(x, y, z): return I(poly(x, z, GH, .02), poly(x, (abs(y)+tumble(z)).astype(F), GP), r=.075)
DW = [(-.645, .955, .015), (-1.265, .955, .02), (-1.265, 1.215, .04), (-.905, 1.215, .06)]
QW = [(-1.330, .955, .02), (-1.785, .955, .06), (-1.700, 1.150, .09), (-1.560, 1.212, .08), (-1.330, 1.215, .03)]
def dlo(x, z, g=0.): return np.minimum(poly(x, z, DW), poly(x, z, QW))-g
def wins(x, y, z, g=0.):
    side = I(dlo(x, z, g), .34-y); ws = I(rect(y, z, 0, 1.085, .475-.10*clip((z-.96)/.28, 0, 1)+g, .120+g, .06), slab(x, -.86, -.3)); rear = I(rect(y, z, 0, 1.075, .355-.05*clip((z-.98)/.2, 0, 1)+g, .085+g, .06), x+1.80)
    return U(side, ws, rear)
def cabin(x, y, z): d = gh(x, y, z); return np.maximum(S(np.maximum(d, -(d+.030)), wins(x, y, z)), .800-z)
half('cabin', 'paint', cabin, ((-2.20, -.33), (0, .65), (.79, 1.34)), .0053, 80000)
ver = lambda x, y: rect(x, y, -1.245, 0, .335, .395, .06)
half('verdeck', 'roof', lambda x, y, z: I(ver(x, y), slab(gh(x, y, z)-.0028*np.cos((x+1.245)*2*np.pi/.168), -.004, .012), 1.1-z, r=.005), ((-1.60, -.89), (0, .41), (1.18, 1.35)), .0042, 40000)
half('verdeck_r', 'chrome', lambda x, y, z: I(abs(ver(x, y)-.004)-.0045, slab(gh(x, y, z), -.002, .010), 1.1-z), ((-1.62, -.87), (0, .42), (1.17, 1.35)), .0034, 16000)
half('gasket', 'black', lambda x, y, z: np.maximum(np.maximum(abs(gh(x, y, z)-.001)-.006, abs(wins(x, y, z)-.006)-.010), .930-z), ((-2.16, -.33), (0, .65), (.925, 1.30)), .0043, 60000)
half('bpillar', 'paint', lambda x, y, z: I(slab(x, -1.318, -1.277), slab(z, .940, 1.225), abs(gh(x, y, z))-.004, .3-y), ((-1.33, -1.265), (.3, .65), (.93, 1.24)), .004, 4000)
half('dreieck', 'chrome', lambda x, y, z: I(abs(x+.86-.10*(z-.955))-.006, slab(z, .955, 1.205), abs(gh(x, y, z))-.004, .3-y), ((-.90, -.80), (.3, .65), (.94, 1.22)), .0035, 3000)
half('glass', 'glass', lambda x, y, z: np.maximum(np.maximum(gh(x, y, z)+.008, -(gh(x, y, z)+.026)), wins(x, y, z)-.004), ((-2.16, -.33), (0, .65), (.925, 1.30)), .0055, 24000, nfun=gh)
W_ = .0028; seam(M, 'd1', S_b, [(-.480, .912), (-.480, .60), (-.480, .290)], W_); seam(M, 'd2', S_b, [(-1.298, .915), (-1.298, .62), (-1.298, .290)], W_); seam(M, 'd3', S_b, [(-.480, .290), (-1.298, .290)], W_)
topz = lambda x, y: float(np.arange(1.0, .6, -.001)[np.argmax(base(np.full((1, 1, 1), x, F), np.full((1, 1, 1), y, F), np.arange(1.0, .6, -.001, dtype=F)[None, None])[0, 0] < 0)])
HK = [(-.400, 0.), (-.400, .30), (-.375, .385), (-.30, .425), (.0, .395), (.18, .345), (.300, .26), (.335, .14), (.345, 0.)]; hk = np.array(HK); q = np.linspace(0, len(hk)-1, 80)
ribbon(M, 'hs1', [(x, y, topz(x, y)+.001) for x, y in zip(np.interp(q, range(len(hk)), hk[:, 0]), np.interp(q, range(len(hk)), hk[:, 1]))], .0030, 'seam')
half('lidfuge', 'seam', lambda x, y, z: I(abs(poly(y, z, LID)-.002)-.0028, abs(base(x, y, z))-.0028, x+1.98), ((-2.43, -1.98), (0, .39), (.36, .81)), .003, 12000)
half('scharnier', 'chrome', lambda x, y, z: U(*[I(np.hypot(x+1.312, base(x, y, z)-.006)-.010, abs(z-c)-.028, r=.003) for c in (.50, .80)]), ((-1.33, -1.29), (.56, .69), (.46, .84)), .003, 5000)      # Tueren hinten angeschlagen
half('handle', 'chrome', lambda x, y, z: U(capsule(x, y, z, (-.560, .630, .835), (-.560, .690, .835), .011), capsule(x, y, z, (-.560, .690, .835), (-.650, .692, .835), .010)), ((-.67, -.54), (.61, .71), (.81, .86)), .003)
half('mirror', 'chrome', lambda x, y, z: U(I(np.hypot(y-.700, z-.990)-.050, slab(x, -.635, -.600), r=.016), capsule(x, y, z, (-.61, .70, .96), (-.58, .615, .905), .007)), ((-.65, -.56), (.59, .76), (.89, 1.05)), .003)
half('wiper', 'black', lambda x, y, z: tube(x, y, z, [(-.435, .30, .942), (-.480, .02, .985)], .0055), ((-.50, -.41), (0, .33), (.93, 1.0)), .004)
# ---------- Heck ----------
half('tl', 'red', lambda x, y, z: I(rect(y, z, .468, .590, .026, .040, .025), slab(base(x, y, z), -.004, .018), x+2.1, r=.005), ((-2.43, -2.08), (.43, .51), (.54, .64)), .0027, 8000)
half('tlb', 'amber', lambda x, y, z: I(rect(y, z, .468, .660, .026, .026, .025), slab(base(x, y, z), -.004, .018), x+2.1, r=.005), ((-2.43, -2.08), (.43, .51), (.62, .70)), .0027, 6000)
half('tlr', 'chrome', lambda x, y, z: I(abs(rect(y, z, .468, .617, .031, .074, .029))-.005, abs(base(x, y, z)-.004)-.009, x+2.1), ((-2.43, -2.08), (.42, .52), (.53, .71)), .003, 8000)
half('lid_plate', 'white', lambda x, y, z: I(rect(y, z, 0, .435, .155, .042, .006), slab(base(x, y, z), .003, .010), x+2.2), ((-2.43, -2.3), (0, .17), (.38, .49)), .004)
half('lid_lampe', 'chrome', lambda x, y, z: I(rect(y, z, 0, .725, .058, .018, .014), slab(base(x, y, z), -.002, .034), x+2.0, r=.006), ((-2.42, -2.1), (0, .07), (.69, .76)), .003, 6000)
M.add('lid_schrift', 'chrome', lambda x, y, z: I(text(-(y-.22), z, 'Nuova 500', .030, FONT, 0, .700, 1.0), abs(base(x, y, z)-.002)-.004, x+2.1), ((-2.42, -2.1), (.10, .34), (.67, .73)), .002, False, tris=9000)
M.add('exh_tips', 'steel', lambda x, y, z: I(slab(np.hypot(y+.16, z-.225), .013, .018), slab(x, -2.44, -2.22)), ((-2.45, -2.21), (-.19, -.13), (.20, .25)), .003, False)
# ---------- Innenraum ----------
def seat(cx, w, cy): return lambda x, y, z: U(box(x, y, z, (cx, cy, .42), (.21, w, .06), .05), box(x, y, z, (cx-.23-.25*(z-.66), cy, .66), (.045, w-.01, .22), .045))
half('seat1', 'interior', seat(-1.05, .200, .285), ((-1.50, -.82), (.07, .50), (.34, .90)), .008); half('seat2', 'interior', lambda x, y, z: U(box(x, y, z, (-1.60, 0, .47), (.16, .46, .06), .04), box(x, y, z, (-1.80-.2*(z-.7), 0, .70), (.04, .45, .18), .04)), ((-1.90, -1.42), (0, .48), (.39, .90)), .009)
half('dash', 'black', lambda x, y, z: U(box(x, y, z, (-.55, 0, .81), (.09, .48, .018), .014), I(np.hypot(y-.285, z-.875)-.058, slab(x, -.62, -.50), r=.01)), ((-.66, -.44), (0, .50), (.78, .95)), .006)
half('floor', 'dark', lambda x, y, z: box(x, y, z, (-1.16, 0, .27), (.74, .53, .03)), ((-1.92, -.4), (0, .55), (.23, .31)), .012)
half('backwall', 'interior', lambda x, y, z: I(slab(x, -2.02, -1.80), y-.46, slab(z, .865, .895)), ((-2.04, -1.78), (0, .48), (.855, .905)), .010)
M.add('steer', 'black', lambda x, y, z: U(np.hypot(np.sqrt(((x+.80)*.60+(z-.890)*.80)**2+(y-.285)**2)-.180, (x+.80)*.80-(z-.890)*.60)-.010, capsule(x, y, z, (-.80, .285, .890), (-.56, .285, .70), .017), *[capsule(x, y, z, (-.80, .285, .890), (-.80-.17*.60*np.cos(a), .285+.17*np.sin(a), .890-.17*.80*np.cos(a)), .010) for a in (1.57, -1.57)]), ((-.95, -.52), (.09, .48), (.66, 1.05)), .005, False)
# ---------- Unterseite ----------
half('frame', 'dark', lambda x, y, z: U(I(slab(x, -1.95, .34), rect(y, z, .38, .235, .05, .032, .01)), I(slab(x, .24, .34), slab(z, .19, .28), y-.42)), ((-1.97, .36), (0, .44), (.18, .29)), .009)
half('axle_r', 'cast', lambda x, y, z: U(capsule(x, y, z, (-WB, .14, R), (-WB, .50, R), .018), capsule(x, y, z, (-WB+.32, .36, .26), (-WB, .48, R), .026)), ((-WB-.05, -WB+.36), (.10, .53), (.20, .32)), .007)
half('axle_f', 'cast', lambda x, y, z: U(box(x, y, z, (0, 0, .195), (.035, .50, .010), .008), capsule(x, y, z, (0, .36, .36), (0, .50, R), .016)), ((-.05, .05), (0, .53), (.16, .40)), .007)
# ---------- Raeder: 12-Zoll-Stahlfelge ----------
W = Model(); tyre(W, R, .128, .156, 36)
def rim(x, y, z):
    r = np.hypot(x, z); a = np.arctan2(z, x); p = 2*np.pi/14; u = ((a+p/2) % p-p/2); f = .034+.014*clip((.120-r)/.05, 0, 1)-.016*clip((r-.120)/.028, 0, 1)
    d = I(r-.146, abs(y-f+.006)-.008, r=.004); d = S(d, I(rect(u*r, r, 0, .124, .012, .007, .006), .0-y))
    return U(d, I(abs(r-.148)-.006, abs(y)-.056), np.hypot(r-.155, abs(y)-.056)-.0070, r=.005)
W.add('rim', 'white', rim, ((-.165, .165), (-.068, .068), (-.165, .165)), .003, False, tris=18000)
W.add('dish', 'black', lambda x, y, z: I(np.hypot(x, z)-.144, slab(y, -.01, .008)), ((-.15, .15), (-.02, .02), (-.15, .15)), .005, False)
W.add('cap', 'chrome', lambda x, y, z: np.maximum(np.hypot(np.hypot(x, z), np.maximum(y-.042, 0)*2.4)-.076, .038-y), ((-.082, .082), (.032, .08), (-.082, .082)), .0028, False)
wheels(M, W, ((0, 'f', TF, R), (-WB, 'r', TB_, R)))
if '--noao' not in sys.argv: M.ao()
M.save('models/fiat57')
