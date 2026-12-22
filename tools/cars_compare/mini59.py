"""Mini Mk I (Morris Mini-Minor, 1959): 3054 x 1397 x 1346 mm, Radstand 2036 mm, 10-Zoll-Raeder (Quellen: Wikipedia Mark I Mini, bmwgroup-classic.com)."""
import sys, bpy
from teile import *
FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
M = Model(); WB = 2.036; R = .247; TF, TB_ = .600, .585
def half(name, mat, f, bb, h=.006, tris=None, nfun=None): M.add(name, mat, f, bb, h, 'half', tris=tris, nfun=nfun)
clip = np.clip
def mix(a, b, t): return a+(b-a)*clip(t, 0, 1)
# ---------- Grundkoerper: rund, kurze Ueberhaenge ----------
LOW = [(.34, .20, .06), (.42, .30, .06), (.450, .48, .12), (.440, .66, .12), (.375, .785, .10), (.12, .865, .5), (-.25, .915, .6), (-.45, .935, .3), (-1.6, .938, 2), (-2.34, .925, .06), (-2.46, .82, .12), (-2.510, .60, .2), (-2.49, .34, .08), (-2.34, .22, .08), (-.3, .19, .1)]
PLAN = [(.455, 0, 0), (.440, .40, .7), (.395, .610, .10), (.20, .682, .22), (-.5, .698, 2), (-1.6, .698, 2), (-2.15, .682, .7), (-2.45, .590, .15), (-2.510, .35, .5), (-2.515, 0, 0), (-2.515, -.6, 0), (.455, -.6, 0)]
FRT = [(-.6, .18, 0), (.60, .18, .06), (.672, .28, .1), (.698, .48, .3), (.700, .70, .2), (.685, .85, .09), (.640, .932, .06), (.4, .950, .5), (-.6, .965, 0)]
AR = .283
def arch(cx, g=0.): return rpoly([(cx+(AR+g)*np.cos(a), R+.012+(AR+g)*np.sin(a)) for a in np.linspace(-.55, np.pi+.55, 28)])
A0, B0 = arch(0), arch(-WB)
def wells(x, z): return np.minimum(poly(x, z, A0), poly(x, z, B0))
LAMP = (.520, .665)
def base(x, y, z):
    d = I(poly(x, z, LOW, .02), poly(x, abs(y), PLAN), poly(abs(y), z, FRT), r=.030)
    # Haube liegt zwischen den Kotfluegeln etwas hoeher, Lampentoepfe stehen vorn heraus
    sp = np.interp(x, [-.42, .0, .25, .40], [.928, .885, .832, .765]); d = S(d, I(slab(x, -.40, .40), slab(abs(y), .485, .500), sp-.004-z), r=.004)
    return U(d, I(np.hypot(y-LAMP[0], z-LAMP[1])-.101, slab(x, .10, .432)), r=.035)
GP = [(-.34, 0, 0), (-.40, .42, .5), (-.54, .622, .14), (-1.1, .660, 1), (-1.75, .652, 1.2), (-2.16, .605, .4), (-2.385, .51, .12), (-2.42, 0, 0), (-2.42, -.5, 0), (-.34, -.5, 0)]
GRL = rpoly([(-.40, .475, .05), (.40, .475, .05), (.425, .56, .06), (.385, .735, .07), (-.385, .735, .07), (-.425, .56, .06)])
def body(x, y, z):
    d = S(base(x, y, z), I(wells(x, z), .40-y))
    d = S(d, I(poly(y, z, GRL), .30-x, -(base(x, y, z)+.035)), r=.004)
    d = S(d, I(poly(x, abs(y), GP)+.06, abs(y)-.57, slab(z, .30, 1.6)))
    return S(d, I(slab(x, -.38, .33), y-.46, slab(z, .10, 1.2)))
half('body', 'paint', body, ((-2.54, .47), (0, .72), (.17, .98)), .0055, 130000)
half('hood', 'paint', lambda x, y, z: I(base(x, y, z)-.0018, -(base(x, y, z)+.018), slab(x, -.40, .385), abs(y)-.489, .755-z), ((-.42, .40), (0, .51), (.745, .97)), .0045, 40000)
S_b = surface_y(lambda x, y, z: base(x, y, z))
half('wells', 'dark', lambda x, y, z: np.minimum(I(abs(poly(x, z, A0)-.007)-.010, slab(y, .38, .665), .20-z), np.minimum(I(abs(poly(x, z, B0)-.007)-.010, slab(y, .38, .665), .20-z), I(wells(x, z), slab(y, .38, .405), .18-z))), ((-WB-.36, .36), (.36, .69), (.18, .60)), .007)
half('archlip', 'chrome', lambda x, y, z: I(abs(wells(x, z)-.004)-.0045, abs(base(x, y, z)-.003)-.005, .24-z, .42-y), ((-WB-.34, .34), (.54, .73), (.22, .60)), .0034, 20000)
half('schweller', 'chrome', lambda x, y, z: I(abs(z-.255)-.008, abs(base(x, y, z)-.004)-.006, slab(x, -1.74, -.30), .5-y), ((-1.76, -.28), (.60, .73), (.24, .27)), .0034, 8000)
# ---------- Gesicht: "Schnurrbart"-Grill und runde Lampen ----------
half('grille', 'black', lambda x, y, z: I(poly(y, z, GRL)-.003, slab(base(x, y, z), -.036, -.024), .30-x), ((.30, .45), (0, .45), (.46, .75)), .004)
half('slats', 'chrome', lambda x, y, z: I(poly(y, z, GRL)+.006, slab(base(x, y, z), -.024, -.006), abs((z-.4875+.004*np.sin(abs(y)*42)) % .0260-.0130)-.0040, .30-x), ((.33, .455), (0, .44), (.47, .74)), .0028, 40000)
half('grillrim', 'chrome', lambda x, y, z: I(abs(poly(y, z, GRL))-.0100, abs(base(x, y, z)-.003)-.008, .30-x, r=.004), ((.32, .475), (0, .45), (.455, .755)), .003, 20000)
half('schnurrbart', 'chrome', lambda x, y, z: I(abs(z-.750+.10*clip(abs(y)-.34, 0, 1)**1.0)-.011, abs(base(x, y, z)-.004)-.007, abs(y)-.405, .28-x, r=.004), ((.28, .45), (0, .42), (.725, .77)), .003, 9000)
LX = .432
half('lampglass', 'lens', lambda x, y, z: np.maximum(np.hypot(np.maximum(x-LX+.004, 0)*2.4, np.hypot(y-LAMP[0], z-LAMP[1]))-.086, LX-.02-x), ((.40, .475), (.42, .62), (.56, .77)), .0028)
half('lampring', 'chrome', lambda x, y, z: np.hypot(np.hypot(y-LAMP[0], z-LAMP[1])-.0935, x-LX-.002)-.0085, ((.415, .45), (.41, .63), (.55, .78)), .0026)
half('park', 'amber', lambda x, y, z: I(np.hypot(y-.535, z-.505)-.030, abs(base(x, y, z)-.006)-.010, .2-x, r=.004), ((.30, .47), (.49, .58), (.46, .55)), .0028)
M.add('logo', 'chrome', lambda x, y, z: I(U(np.hypot(y, (z-.795)*1.0)-.030, I(abs(z-.795)-.0075+.05*abs(abs(y)-.05), abs(y)-.085)), abs(base(x, y, z)-.003)-.006, .2-x, r=.002), ((.25, .43), (-.09, .09), (.755, .835)), .0022, False, tris=9000)
def bump(x, y, front):
    if front: return poly(x, abs(y), [(.500, 0, 0), (.488, .42, .6), (.435, .625, .08), (.28, .700, .05), (.28, -.3, 0), (.500, -.3, 0)]), .30-x
    return poly(x, abs(y), [(-2.562, 0, 0), (-2.552, .40, .6), (-2.490, .600, .08), (-2.30, .690, .05), (-2.30, -.3, 0), (-2.562, -.3, 0)]), x+2.32
for nm, fr, bb in (('bumper_f', True, ((.29, .515), (0, .72), (.33, .43))), ('bumper_r', False, ((-2.575, -2.31), (0, .71), (.33, .43)))):
    def fb(x, y, z, fr=fr): p, e = bump(x, y, fr); return I(np.hypot(np.maximum(abs(z-.378)-.022, 0), np.maximum(abs(p+.010)-.004, 0))-.009, e)
    half(nm, 'chrome', fb, bb, .0034, 20000)
    sx = .500 if fr else -2.562
    half(nm+'_horn', 'chrome', lambda x, y, z, sx=sx: box(x, y, z, (sx, .34, .385), (.018, .016, .052), .014), ((sx-.03, sx+.03), (.31, .37), (.32, .45)), .003, 5000)
# ---------- Dach: steile Scheibe, weisses Dach, Regenrinne ----------
GH = [(-.30, .88), (-.415, .935, .02), (-.865, 1.285, .12), (-1.15, 1.343, 1.2), (-1.72, 1.338, 1.4), (-2.12, 1.285, .11), (-2.385, .92), (-2.385, .86)]
def tumble(z): return .140*clip((z-.93)/.41, 0, 1.2)**1.15
def gh(x, y, z): return I(poly(x, z, GH, .02), poly(x, (abs(y)+tumble(z)).astype(F), GP), r=.055)
DW = [(-.640, .955, .015), (-1.325, .955, .02), (-1.325, 1.247, .03), (-.925, 1.243, .05)]
QW = [(-1.390, .955, .02), (-2.010, .955, .05), (-1.930, 1.225, .06), (-1.390, 1.247, .03)]
def dlo(x, z, g=0.): return np.minimum(poly(x, z, DW), poly(x, z, QW))-g
def wins(x, y, z, g=0.):
    side = I(dlo(x, z, g), .38-y); ws = I(rect(y, z, 0, 1.100, .505-.10*clip((z-.96)/.30, 0, 1)+g, .132+g, .05), slab(x, -.90, -.3)); rear = I(rect(y, z, 0, 1.100, .430-.07*clip((z-.98)/.25, 0, 1)+g, .112+g, .06), x+2.10)
    return U(side, ws, rear)
ZD = 1.272
def cabin(x, y, z): d = gh(x, y, z); return np.maximum(S(np.maximum(d, -(d+.030)), wins(x, y, z)), .900-z)
half('cabin', 'paint', lambda x, y, z: I(cabin(x, y, z), z-ZD), ((-2.44, -.30), (0, .69), (.89, 1.30)), .0055, 60000)
half('dach', 'roof', lambda x, y, z: I(cabin(x, y, z), ZD-z), ((-2.3, -.70), (0, .60), (1.25, 1.36)), .005, 40000)
half('rinne', 'chrome', lambda x, y, z: np.hypot(gh(x, y, z)-.004, z-ZD)-.0065, ((-2.3, -.70), (0, .62), (1.25, 1.30)), .0032, 24000)
half('gasket', 'black', lambda x, y, z: np.maximum(np.maximum(abs(gh(x, y, z)-.001)-.006, abs(wins(x, y, z)-.006)-.010), .935-z), ((-2.44, -.30), (0, .69), (.93, 1.30)), .0045, 60000)
half('gutter', 'chrome', lambda x, y, z: I(abs(wins(x, y, z)-.0055)-.0028, abs(gh(x, y, z)-.006)-.004, .935-z), ((-2.44, -.30), (0, .70), (.93, 1.30)), .0034, 30000)
half('bpillar', 'paint', lambda x, y, z: I(slab(x, -1.380, -1.335), slab(z, .945, 1.255), abs(gh(x, y, z))-.004, .3-y), ((-1.39, -1.32), (.3, .69), (.93, 1.27)), .004, 4000)
half('schiebe', 'black', lambda x, y, z: I(slab(x, -1.005, -.985), slab(z, .955, 1.243), abs(gh(x, y, z))-.004, .3-y), ((-1.015, -.975), (.3, .69), (.94, 1.26)), .0035, 3000)
half('glass', 'glass', lambda x, y, z: np.maximum(np.maximum(gh(x, y, z)+.008, -(gh(x, y, z)+.026)), wins(x, y, z)-.004), ((-2.44, -.30), (0, .69), (.93, 1.30)), .006, 24000, nfun=gh)
W_ = .0028; seam(M, 'd1', S_b, [(-.450, .908), (-.450, .50), (-.450, .285)], W_); seam(M, 'd2', S_b, [(-1.355, .912), (-1.355, .62), (-1.355, .285)], W_); seam(M, 'd3', S_b, [(-.450, .285), (-1.355, .285)], W_)
for nm, pts in (('naht_v', [(-.355, .895), (-.335, .70), (-.300, .50), (-.300, .27)]), ('naht_h', [(-2.090, .905), (-2.130, .78), (-2.250, .60), (-2.330, .45), (-2.350, .32)])): seam(M, nm, S_b, pts, .0085, mat='paint')
half('scharnier', 'chrome', lambda x, y, z: U(*[I(np.hypot(x+.438, base(x, y, z)-.008)-.011, abs(z-c)-.032, r=.003) for c in (.50, .81)], *[I(slab(x, -.53, -.44), abs(z-c)-.012, abs(base(x, y, z)-.003)-.004) for c in (.50, .81)]), ((-.54, -.41), (.60, .74), (.45, .86)), .003, 8000)
topz = lambda x, y: float(np.arange(1.0, .7, -.001)[np.argmax(base(np.full((1, 1, 1), x, F), np.full((1, 1, 1), y, F), np.arange(1.0, .7, -.001, dtype=F)[None, None])[0, 0] < 0)])
ribbon(M, 'hs2', [(-.402, y, topz(-.402, y)+.001) for y in np.linspace(0, .485, 20)], .0028, 'seam'); ribbon(M, 'hs1', [(x, .4925, topz(x, .4925)+.002) for x in np.linspace(-.402, .375, 40)], .0032, 'seam')
half('handle', 'chrome', lambda x, y, z: U(capsule(x, y, z, (-1.275, .675, .815), (-1.275, .735, .815), .011), capsule(x, y, z, (-1.275, .735, .815), (-1.190, .738, .815), .010)), ((-1.30, -1.17), (.66, .76), (.79, .84)), .003)
half('mirror', 'chrome', lambda x, y, z: U(I(np.hypot(y-.735, z-1.000)-.055, slab(x, -.615, -.575), r=.018), capsule(x, y, z, (-.59, .735, .97), (-.56, .650, .915), .007)), ((-.63, -.54), (.63, .80), (.90, 1.07)), .003)
half('wiper', 'black', lambda x, y, z: tube(x, y, z, [(-.415, .33, .945), (-.455, .02, .985)], .0055), ((-.48, -.39), (0, .36), (.93, 1.0)), .004)
# ---------- Heck ----------
half('tl', 'red', lambda x, y, z: I(rect(y, z, .520, .640, .030, .062, .028), slab(base(x, y, z), -.004, .016), x+2.25, r=.004), ((-2.54, -2.24), (.48, .56), (.56, .72)), .0028, 9000)
half('tlb', 'amber', lambda x, y, z: I(rect(y, z, .520, .742, .030, .034, .028), slab(base(x, y, z), -.004, .016), x+2.25, r=.004), ((-2.54, -2.24), (.48, .56), (.70, .785)), .0028, 6000)
half('tlr', 'chrome', lambda x, y, z: I(abs(rect(y, z, .520, .676, .034, .104, .032))-.005, abs(base(x, y, z)-.004)-.008, x+2.25), ((-2.54, -2.24), (.47, .57), (.56, .79)), .003, 9000)
half('plate', 'white', lambda x, y, z: I(rect(y, z, 0, .620, .245, .052, .006), slab(base(x, y, z), .003, .010), x+2.3), ((-2.54, -2.4), (0, .26), (.56, .68)), .004)
half('griff_h', 'chrome', lambda x, y, z: I(rect(y, z, 0, .705, .060, .012, .008), slab(base(x, y, z), -.002, .020), x+2.3, r=.004), ((-2.55, -2.4), (0, .08), (.68, .73)), .003, 5000)
M.add('schrift', 'chrome', lambda x, y, z: I(text(-y, z, 'MINI', .040, FONT, 0, .790, 1.25), abs(base(x, y, z)-.002)-.004, x+2.3), ((-2.52, -2.36), (-.10, .10), (.755, .825)), .0022, False, tris=9000)
half('klappe', 'seam', lambda x, y, z: I(abs(rect(y, z, 0, .675, .405, .185, .05))-.0028, abs(base(x, y, z))-.003, x+2.30), ((-2.54, -2.28), (0, .42), (.48, .87)), .003, 9000)
half('scharnier_h', 'chrome', lambda x, y, z: I(rect(abs(y), z, .27, .490, .016, .026, .008), slab(base(x, y, z), -.002, .012), x+2.3), ((-2.54, -2.4), (.24, .30), (.45, .53)), .003, 3000)
M.add('exh_tips', 'steel', lambda x, y, z: I(slab(np.hypot(y, z-.235), .014, .020), slab(x, -2.58, -2.36)), ((-2.59, -2.35), (-.03, .03), (.20, .27)), .003, False)
# ---------- Innenraum ----------
def seat(cx, w, cy): return lambda x, y, z: U(box(x, y, z, (cx, cy, .43), (.22, w, .07), .05), box(x, y, z, (cx-.24-.25*(z-.68), cy, .68), (.05, w-.01, .24), .05))
half('seat1', 'interior', seat(-1.11, .205, .30), ((-1.58, -.86), (.07, .53), (.35, .94)), .008); half('seat2', 'interior', lambda x, y, z: U(box(x, y, z, (-1.80, 0, .45), (.21, .50, .08), .05), box(x, y, z, (-2.02-.25*(z-.75), 0, .70), (.05, .49, .22), .05)), ((-2.2, -1.56), (0, .53), (.36, .94)), .009)
half('dash', 'black', lambda x, y, z: U(box(x, y, z, (-.58, 0, .80), (.10, .52, .020), .015), I(np.hypot(y, z-.875)-.075, slab(x, -.66, -.54), r=.01)), ((-.70, -.46), (0, .54), (.77, .96)), .007)
half('floor', 'dark', lambda x, y, z: box(x, y, z, (-1.4, 0, .27), (.98, .56, .03)), ((-2.4, -.4), (0, .58), (.23, .31)), .012)
half('backwall', 'interior', lambda x, y, z: I(slab(x, -2.36, -2.06), y-.50, slab(z, .87, .90)), ((-2.38, -2.04), (0, .52), (.86, .91)), .012)
M.add('steer', 'black', lambda x, y, z: U(np.hypot(np.sqrt(((x+.83)*.70+(z-.905)*.714)**2+(y-.30)**2)-.185, (x+.83)*.714-(z-.905)*.70)-.010, capsule(x, y, z, (-.83, .30, .905), (-.60, .30, .68), .018), *[capsule(x, y, z, (-.83, .30, .905), (-.83-.17*.70*np.cos(a), .30+.18*np.sin(a), .905-.17*.714*np.cos(a)), .010) for a in (1.57, -1.57)]), ((-1.0, -.56), (.09, .51), (.64, 1.07)), .005, False)
# ---------- Unterseite ----------
half('frame', 'dark', lambda x, y, z: U(I(slab(x, -2.3, .36), rect(y, z, .40, .235, .05, .035, .01)), I(slab(x, .28, .38), slab(z, .19, .28), y-.45)), ((-2.32, .40), (0, .46), (.18, .29)), .009)
half('axle_r', 'cast', lambda x, y, z: U(I(np.hypot(x+WB-.12, z-R-.01)-.026, y-.50), capsule(x, y, z, (-WB+.30, .44, .26), (-WB, .52, R), .024)), ((-WB-.05, -WB+.36), (0, .55), (.20, .32)), .008)
half('axle_f', 'cast', lambda x, y, z: U(capsule(x, y, z, (0, .24, .20), (0, .54, .19), .018), capsule(x, y, z, (0, .12, R), (0, .54, R), .015)), ((-.05, .05), (.08, .57), (.16, .30)), .007)
M.add('exh', 'steel', lambda x, y, z: U(tube(x, y, z, [(-.2, .05, .22), (-1.6, .05, .215), (-1.9, 0, .235), (-2.38, 0, .235)], .017), I(np.hypot((x+1.9)*.5, z-.235)-.05, y-.08, .0-y-.08, r=.015)), ((-2.40, -.18), (-.10, .10), (.17, .30)), .008, False)
# ---------- Raeder: 10-Zoll-Stahlfelge ----------
W = Model(); tyre(W, R, .135, .138, 34)
def rim(x, y, z):
    r = np.hypot(x, z); a = np.arctan2(z, x); p = 2*np.pi/12; u = ((a+p/2) % p-p/2); f = .036+.014*clip((.105-r)/.05, 0, 1)-.016*clip((r-.105)/.025, 0, 1)
    d = I(r-.128, abs(y-f+.006)-.008, r=.004); d = S(d, I(rect(u*r, r, 0, .106, .013, .007, .006), .0-y))
    return U(d, I(abs(r-.130)-.006, abs(y)-.060), np.hypot(r-.137, abs(y)-.060)-.0070, r=.005)
W.add('rim', 'white', rim, ((-.15, .15), (-.072, .072), (-.15, .15)), .003, False, tris=18000)
W.add('dish', 'black', lambda x, y, z: I(np.hypot(x, z)-.126, slab(y, -.01, .008)), ((-.13, .13), (-.02, .02), (-.13, .13)), .005, False)
W.add('cap', 'chrome', lambda x, y, z: np.maximum(np.hypot(np.hypot(x, z), np.maximum(y-.044, 0)*2.4)-.072, .040-y), ((-.078, .078), (.034, .08), (-.078, .078)), .0028, False)
wheels(M, W, ((0, 'f', TF, R), (-WB, 'r', TB_, R)))
if '--noao' not in sys.argv: M.ao()
M.save('models/mini59')
