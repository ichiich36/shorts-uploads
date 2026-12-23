"""Ford Mustang Fastback (1965): 4613 x 1732 x 1300 mm, Radstand 2743 mm, Spur 1422 mm (Quelle: over-drive-magazine.com, encycarpedia.com)."""
import sys, bpy
from teile import *
FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
M = Model(); WB = 2.743; R = .322; TR = .711
def half(name, mat, f, bb, h=.006, tris=None, nfun=None): M.add(name, mat, f, bb, h, 'half', tris=tris, nfun=nfun)
clip = np.clip
def mix(a, b, t): return a+(b-a)*clip(t, 0, 1)

# ---------- Grundkoerper ----------
LOW = [(.52, .27, .08), (.70, .40, .05), (.725, .56), (.80, .785, .022), (.74, .838, .05), (.25, .895, 1.5), (-.72, .950, .6), (-2.30, .935, 2), (-3.05, .952, 1), (-3.755, .925, .02), (-3.80, .895, .02), (-3.735, .56, .05), (-3.66, .36, .08), (-3.30, .25, .1), (-.4, .215, .1)]
PLAN = [(.81, 0, 0), (.80, .52, 1.5), (.775, .775, .07), (.35, .832, 1), (-1.0, .864, 3), (-2.75, .864, 2), (-3.60, .812, .8), (-3.795, .755, .07), (-3.81, 0, 0), (-3.81, -.6, 0), (.81, -.6, 0)]
FRT = [(-.6, .20, 0), (.735, .20, .05), (.800, .30, .1), (.852, .60, .25), (.864, .735, .06), (.838, .90, .045), (.80, .938, .06), (.55, .955, .5), (-.6, .985, 0)]
AR = .372
def arch(cx, g=0.): return rpoly([(cx-AR-.03-g, .10), (cx-AR-g, .42, .22), (cx-.23, R+AR-.005+g, .20), (cx+.23, R+AR-.005+g, .20), (cx+AR+g, .42, .22), (cx+AR+.03+g, .10)])
A0, B0 = arch(0), arch(-WB)
def base(x, y, z):
    d = I(poly(x, z, LOW, .02), poly(x, abs(y), PLAN), poly(abs(y), z, FRT), r=.028)
    # Haube zwischen erhabenen Kotfluegelkanten, mit Mittelfalz
    dip = I(slab(x, -.70, .70), abs(y)-.60, (mix(.838, .952, (.72-x)/1.42)-.012+.016*clip(1-abs(y)/.16, 0, 1))-z, r=.012); d = S(d, dip, r=.008)
    # Seitensicke mit C-foermigem Abschluss vor dem Hinterrad
    cove = I(poly(x, z, [(.36, .655, .01), (-1.93, .742, .05), (-2.05, .665, .03), (-2.00, .455, .05), (-1.86, .455, .04), (.30, .635, .01)]), (.850+0*x)-mix(0, .026, (.2-x)/1.6)-abs(y), r=.010); d = S(d, cove, r=.007)
    # Hinterer Kotfluegel: leichte Hueftlinie
    return d
def wells(x, z): return np.minimum(poly(x, z, A0), poly(x, z, B0))
GP = [(-.52, 0, 0), (-.60, .50, .6), (-.84, .745, .22), (-1.4, .792, 1), (-2.4, .79, 1.5), (-3.18, .66, .4), (-3.33, .38, .2), (-3.35, 0, 0), (-3.35, -.5, 0), (-.52, -.5, 0)]
MOUTH = [(-.44, .555, .03), (-.40, .735, .03), (.40, .735, .03), (.44, .555, .03)]
def body(x, y, z):
    d = S(base(x, y, z), I(wells(x, z), .50-y))
    d = S(d, I(poly(y, z, MOUTH), .56-x), r=.006)                              # Grillmaul
    d = S(d, I(np.hypot(y-.625, z-.652)-.104, .640-x), r=.010)                 # Lampentopf
    for k in range(3): d = S(d, I(rect(y+(z-.65)*.12, z, .462+.026*k, .65, .006, .062-.006*k, .006), .735-x))      # Kiemen
    d = S(d, I(poly(x, abs(y), GP)+.075, abs(y)-.72, x+.68, slab(z, .34, 1.6)))            # Innenraum
    d = S(d, I(slab(x, -.60, .56), y-.56, slab(z, .10, 1.2)))                   # Motorraum offen (Haube ist eigenes Teil)
    d = S(d, I(rect(y, z, 0, .725, .74, .135, .03), x+3.755), r=.01)            # Heckfeld vertieft
    return d
half('body', 'paint', body, ((-3.84, .83), (0, .89), (.19, .99)), .0065, 90000)
half('hood', 'paint', lambda x, y, z: I(base(x, y, z), -(base(x, y, z)+.02), slab(x, -.66, .62), abs(y)-.585, .75-z), ((-.68, .64), (0, .6), (.74, .98)), .006)
S_b = surface_y(lambda x, y, z: base(x, y, z))
half('wells', 'dark', lambda x, y, z: np.minimum(I(abs(poly(x, z, A0)-.007)-.010, slab(y, .47, .82), .22-z), np.minimum(I(abs(poly(x, z, B0)-.007)-.010, slab(y, .47, .82), .22-z), I(wells(x, z), slab(y, .47, .495), .2-z))), ((-WB-.44, .44), (.45, .84), (.2, .72)), .008)
half('archlip', 'chrome', lambda x, y, z: I(abs(wells(x, z)-.006)-.0055, abs(base(x, y, z)-.002)-.005, .24-z, .6-y), ((-WB-.44, .44), (.7, .89), (.2, .72)), .0035, 26000)
half('rocker', 'chrome', lambda x, y, z: I(slab(x, -2.28, -.43), slab(z, .238, .272), abs(base(x, y, z)-.003)-.006, .6-y), ((-2.3, -.42), (.7, .88), (.23, .28)), .004, 9000)
# ---------- Gesicht ----------
half('grille', 'black', lambda x, y, z: I(poly(y, z, MOUTH)-.004, slab(x, .565, .60)), ((.55, .61), (0, .46), (.54, .75)), .005)
half('mesh', 'gun', lambda x, y, z: I(poly(y, z, MOUTH)+.004, slab(x, .600, .622), U(abs((y+z+5) % .026-.013)-.0022, abs((y-z+5) % .026-.013)-.0022)), ((.595, .63), (0, .45), (.55, .74)), .0028, 60000)
half('mouthrim', 'chrome', lambda x, y, z: I(abs(poly(y, z, MOUTH)-.002)-.0055, slab(x, .70, .757+.09*(z-.63)), r=.002), ((.69, .79), (0, .46), (.54, .75)), .003, 16000)
half('corral', 'chrome', lambda x, y, z: U(I(np.maximum(rect(y, z, 0, .645, .125, .062, .012), -rect(y, z, 0, .645, .113, .050, .008)), slab(x, .655, .682), r=.003), I(abs(z-.645)-.0065, slab(y, .125, .415), slab(x, .640, .660), r=.002), I(abs(y)-.0065, slab(abs(z-.645), .06, .095), slab(x, .64, .66))), ((.63, .69), (0, .42), (.54, .75)), .003, 16000)
M.add('horse', 'chrome', lambda x, y, z: I(pony(y, z, .078, 0, .645), slab(x, .655, .678), r=.003), ((.65, .685), (-.115, .115), (.59, .70)), .002, False, tris=9000)
def lamp(x, y, z): return np.hypot(np.maximum(x-.690, 0)*2.4, np.hypot(y-.625, z-.652))-.086
half('lampglass', 'lens', lambda x, y, z: np.maximum(lamp(x, y, z), .675-x), ((.67, .74), (.52, .73), (.55, .75)), .003)
half('lampring', 'chrome', lambda x, y, z: np.hypot(np.hypot(y-.625, z-.652)-.093, x-.700)-.008, ((.68, .72), (.51, .74), (.54, .76)), .0028)
half('lampbowl', 'dark', lambda x, y, z: I(np.hypot(y-.625, z-.652)-.106, slab(x, .635, .665)), ((.63, .67), (.51, .74), (.54, .76)), .005)
def bump(x, y, z, front):   # schmale Chromstossstange, um die Ecke gezogen
    if front: p = poly(x, abs(y), [(.835, 0, 0), (.825, .60, .6), (.775, .815, .08), (.48, .868, .05), (.48, -.3, 0), (.835, -.3, 0)]); zc = .470; e = I(.50-x)
    else: p = poly(x, abs(y), [(-3.815, 0, 0), (-3.81, .60, .6), (-3.76, .80, .08), (-3.42, .870, .05), (-3.42, -.3, 0), (-3.815, -.3, 0)]); zc = .505; e = x+3.44
    return I(np.hypot(np.maximum(abs(z-zc)-.030, 0)*.9, p+.020)-.020, e, abs(p+.012)-.016) if False else I(np.hypot(np.maximum(abs(z-zc)-.026, 0), np.maximum(abs(p+.012)-.004, 0))-.018, e)
half('bumper_f', 'chrome', lambda x, y, z: bump(x, y, z, True), ((.49, .86), (0, .90), (.41, .53)), .004, 22000)
half('bumper_r', 'chrome', lambda x, y, z: bump(x, y, z, False), ((-3.85, -3.43), (0, .90), (.44, .57)), .004, 22000)
half('guards', 'chrome', lambda x, y, z: U(box(x, y, z, (.840, .30, .47), (.018, .022, .072), .016), box(x, y, z, (-3.825, .33, .505), (.018, .022, .072), .016)), ((-3.86, .87), (.26, .37), (.38, .60)), .006) if False else None
for nm, cx, cy, cz in (('gf', .842, .30, .47), ('gr', -3.822, .33, .505)): half(nm, 'chrome', lambda x, y, z: box(x, y, z, (cx, cy, cz), (.018, .020, .066), .015), ((cx-.03, cx+.03), (cy-.03, cy+.03), (cz-.08, cz+.08)), .004)
half('park', 'amber', lambda x, y, z: I(rect(y, z, .50, .365, .062, .022, .018), abs(base(x, y, z)-.003)-.008, .3-x), ((.4, .80), (.42, .58), (.33, .40)), .004)
def nx(y): return .752-.02*(y/.5)**2
M.add('letters', 'chrome', lambda x, y, z: I(np.minimum.reduce([text(y, -x, c, .040, FONT, u, -.715, 1.15) for c, u in zip('FORD', (-.30, -.10, .10, .30))]), slab(base(x, y, z), -.004, .006), .8-z), ((.67, .76), (-.35, .35), (.80, .87)), .0025, False, tris=9000)
# ---------- Dach (Fastback) ----------
GH = [(-.62, .90), (-.70, .952, .02), (-1.225, 1.262, .16), (-1.62, 1.302, 1.4), (-2.10, 1.282, 1.2), (-2.75, 1.135, 1.8), (-3.27, .955, .15), (-3.34, .90)]
def tumble(z): return .200*clip((z-.93)/.36, 0, 1.2)**1.12
def gh(x, y, z): return I(poly(x, z, GH, .02), poly(x, (abs(y)+tumble(z)).astype(F), GP), r=.055)
DW = [(-.955, .975, .015), (-2.02, .968, .03), (-1.965, 1.215, .05), (-1.42, 1.232, .10), (-1.26, 1.205, .04)]
def dlo(x, z, g=0.): return poly(x, z, DW)-g
def wins(x, y, z, g=0.):
    side = I(dlo(x, z, g), .45-y)
    ws = I(rect(y, z, 0, 1.095, .665-.16*clip((z-.96)/.30, 0, 1)+g, .132+g, .05), slab(x, -1.27, -.5))
    rear = I(rect(x, y, -2.72, 0, .400+g, .555-.06*clip((-2.4-x)/.6, 0, 1)*0+g, .08), 1.0-z)
    return U(side, ws, rear)
def cabin(x, y, z): d = gh(x, y, z); return np.maximum(S(np.maximum(d, -(d+.04)), wins(x, y, z)), .925-z)
half('cabin', 'paint', cabin, ((-3.36, -.5), (0, .83), (.915, 1.33)), .006, 60000)
def gask(x, y, z): s = gh(x, y, z); q = wins(x, y, z); return np.maximum(abs(s-.001)-.006, abs(q-.004)-.0075)
half('gasket', 'chrome', lambda x, y, z: np.maximum(gask(x, y, z), .945-z), ((-3.2, -.5), (0, .83), (.94, 1.31)), .0045, 60000)
half('glass', 'glass', lambda x, y, z: np.maximum(np.maximum(gh(x, y, z)+.008, -(gh(x, y, z)+.030)), wins(x, y, z)-.004), ((-3.25, -.5), (0, .83), (.94, 1.31)), .006, 24000, nfun=gh)
S_g = surface_y(gh); W_ = .0028
half('vent', 'chrome', lambda x, y, z: I(abs(x+1.335-.03*(z-1.1))-.007, abs(gh(x, y, z))-.007, dlo(x, z)-.004, .5-y), ((-1.37, -1.29), (.5, .82), (.95, 1.25)), .0035, 5000)
# fuenf Lueftungsschlitze in der C-Saeule
half('louvers', 'seam', lambda x, y, z: I(abs((x+2.115+.05*(z-1.1)) % .058-.029)-.010, slab(x+.10*(z-1.1), -2.40, -2.115), slab(z, 1.005, 1.165-.0*x), abs(gh(x, y, z)-.0)-.0035, .4-y), ((-2.45, -2.08), (.5, .82), (.99, 1.18)), .003, 14000)
seam(M, 'd1', S_b, [(-.735, .925), (-.735, .50), (-.76, .30)], W_); seam(M, 'd2', S_b, [(-2.03, .92), (-1.985, .62), (-1.90, .34), (-1.86, .30)], W_); seam(M, 'd3', S_b, [(-.76, .30), (-1.86, .30)], W_)
seam(M, 'frontcap', S_b, [(.55, .82), (.50, .60), (.50, .50)], .0022)
topz = lambda x, y: float(np.arange(1.0, .7, -.001)[np.argmax(base(np.full((1, 1, 1), x, F), np.full((1, 1, 1), y, F), np.arange(1.0, .7, -.001, dtype=F)[None, None])[0, 0] < 0)])
# Gummidichtung am Rand des Motorraums: deckt die Schnittkante sauber ab, bei geschlossener Haube unsichtbar
for nm, pts in (('bd1', [(x, 0.56) for x in np.linspace(-0.6, 0.56, 40)]), ('bd2', [(-0.6, y) for y in np.linspace(0, 0.56, 20)]), ('bd3', [(0.56, y) for y in np.linspace(0, 0.56, 20)])): ribbon(M, nm, [(x, y, topz(x, y)-.012) for x, y in pts], .0115, 'black')
for nm, pts in (('hs1', [(x, .592) for x in np.linspace(-.66, .64, 40)]), ('hs2', [(.665-.03*(y/.59)**2+.0, y) for y in np.linspace(0, .592, 24)]), ('hs3', [(-.665+.0*y, y) for y in np.linspace(0, .592, 24)]), ('t1', [(x, .60) for x in np.linspace(-3.33, -3.72, 14)]), ('t2', [(-3.335, y) for y in np.linspace(0, .60, 20)])): ribbon(M, nm, [(x, y, topz(x, y)+.001) for x, y in pts], .0030, 'seam')
half('handle', 'chrome', lambda x, y, z: U(box(x, y, z, (-1.82, .872, .835), (.085, .008, .012), .008), capsule(x, y, z, (-1.75, .85, .835), (-1.75, .872, .835), .012), capsule(x, y, z, (-1.89, .85, .835), (-1.89, .872, .835), .012)), ((-1.93, -1.72), (.83, .89), (.81, .86)), .003)
half('mirror', 'chrome', lambda x, y, z: U(I(np.hypot(y-.90, z-1.02)-.058, slab(x, -.955, -.93), r=.01), capsule(x, y, z, (-.94, .90, .97), (-.93, .845, .925), .010), np.hypot(np.hypot(y-.90, z-1.02), np.maximum(x+.93, 0)*2)-.055), ((-.97, -.89), (.82, .97), (.91, 1.09)), .003)
for sg in (1, -1): M.add(f'script{sg}', 'chrome', lambda x, y, z: I(text(-sg*x, z, 'MUSTANG', .030, FONT, sg*.54, .700, 1.5), abs(sg*y-.848)-.009), ((-.73, -.34), tuple(sorted((sg*.83, sg*.87))), (.67, .73)), .0022, False, tris=9000)
half('trim_c', 'chrome', lambda x, y, z: U(*[I(rect(x+.1*(z-.58), z, -1.90, c, .055, .006, .004), slab(y, .82, .858)) for c in (.545, .585, .625)], I(abs(poly(x, z, [(-1.80, .742, .02), (-2.045, .72, .05), (-2.0, .455, .05), (-1.84, .455, .02)]))-.004, slab(y, .846, .866), x+1.90)), ((-2.07, -1.8), (.81, .88), (.44, .76)), .003, 14000)
half('wiper', 'chrome', lambda x, y, z: tube(x, y, z, [(-.66, .42, .965), (-.72, .02, .985)], .006), ((-.75, -.63), (0, .45), (.94, 1.01)), .004)
# ---------- Heck: drei senkrechte Leuchten je Seite, Tankdeckel ----------
def ts(z): return -3.768-.035*(z-.725)/.17+.0
half('tailpanel', 'paint', lambda x, y, z: I(rect(y, z, 0, .725, .745, .138, .03), slab(x-ts(z), .012, .03)), ((-3.80, -3.70), (0, .76), (.57, .88)), .006)
for k in range(3):
    c = .490+.082*k
    half(f'tl{k}', 'red', lambda x, y, z: I(rect(y, z, c, .735, .026, .076, .014), slab(x-ts(z), -.020, .012), r=.006), ((-3.83, -3.72), (c-.04, c+.04), (.64, .83)), .003)
    half(f'tr{k}', 'chrome', lambda x, y, z: I(np.maximum(rect(y, z, c, .735, .0365, .0865, .018), -rect(y, z, c, .735, .026, .076, .014)), slab(x-ts(z), -.026, .012), r=.003), ((-3.83, -3.72), (c-.05, c+.05), (.63, .84)), .003, 7000)
half('gascap', 'chrome', lambda x, y, z: U(I(np.hypot(y, z-.735)-.066, slab(x-ts(z), -.030, .012), r=.008), I(abs(np.hypot(y, z-.735)-.056)-.005, slab(x-ts(z), -.036, 0))), ((-3.84, -3.72), (0, .075), (.66, .81)), .003)
M.add('caphorse', 'dark', lambda x, y, z: I(pony(-y, z, .040, 0, .735), slab(x-ts(z), -.034, -.02)), ((-3.83, -3.76), (-.06, .06), (.70, .77)), .0018, False, tris=5000)
half('plate', 'white', lambda x, y, z: I(rect(y, z, 0, .40, .152, .076, .008), slab(x, -3.712, -3.695)), ((-3.73, -3.68), (0, .165), (.31, .49)), .004)
half('exh_tips', 'chrome', lambda x, y, z: S(capsule(x, y, z, (-3.60, .46, .300), (-3.76, .46, .285), .030), capsule(x, y, z, (-3.72, .46, .289), (-3.90, .46, .27), .024)), ((-3.80, -3.54), (.41, .51), (.24, .35)), .004)
# ---------- Innenraum ----------
def seat(cx, w, cy): return lambda x, y, z: U(box(x, y, z, (cx, cy, .53), (.25, w, .08), .05), box(x, y, z, (cx-.27-.25*(z-.75), cy, .78), (.055, w-.01, .25), .05))
half('seat1', 'interior', seat(-1.62, .235, .36), ((-2.1, -1.33), (.1, .62), (.43, 1.06)), .008); half('seat2', 'interior', seat(-2.35, .24, .30), ((-2.8, -2.06), (.03, .56), (.43, 1.06)), .009)
half('dash', 'black', lambda x, y, z: box(x, y, z, (-.98, 0, .87), (.14, .68, .075), .04), ((-1.15, -.82), (0, .7), (.78, .96)), .008)
half('floor', 'dark', lambda x, y, z: U(box(x, y, z, (-2.0, 0, .34), (1.35, .73, .03)), box(x, y, z, (-1.75, 0, .40), (1.05, .13, .10), .06)), ((-3.4, -.6), (0, .75), (.29, .52)), .014)
half('backwall', 'interior', lambda x, y, z: I(slab(x, -3.2, -2.72), y-.62, slab(z, .84, .90)), ((-3.22, -2.7), (0, .64), (.83, .91)), .012)
M.add('steer', 'black', lambda x, y, z: U(np.hypot(np.sqrt(((x+1.27)*.42+(z-.94)*.907)**2+(y-.36)**2)-.195, (x+1.27)*.907-(z-.94)*.42)-.011, capsule(x, y, z, (-1.27, .36, .94), (-1.0, .36, .83), .022), *[capsule(x, y, z, (-1.27, .36, .94), (-1.27-.17*.42*np.cos(a), .36+.19*np.sin(a), .94-.17*.907*np.cos(a)), .010) for a in (0, 2.1, -2.1)]), ((-1.4, -.95), (.14, .58), (.74, 1.14)), .005, False)
# ---------- Unterseite ----------
half('frame', 'dark', lambda x, y, z: U(I(slab(x, -3.6, .50), rect(y, z, .50, .30, .05, .05, .01)), I(slab(x, .40, .52), slab(z, .25, .36), y-.55)), ((-3.62, .54), (0, .56), (.23, .37)), .009)
half('axle_r', 'cast', lambda x, y, z: U(I(np.hypot(x+WB, z-R)-.038, y-.64), np.hypot(np.hypot(x+WB, y*.9), z-R)-.125, r=.03), ((-WB-.15, -WB+.15), (0, .66), (.18, .46)), .008)
half('axle_f', 'cast', lambda x, y, z: U(capsule(x, y, z, (0, .30, .25), (0, .64, .24), .022), capsule(x, y, z, (0, .42, .42), (0, .62, .43), .018)), ((-.06, .06), (.25, .68), (.2, .47)), .007)
half('exh', 'steel', lambda x, y, z: U(tube(x, y, z, [(-.3, .22, .28), (-1.2, .20, .25), (-2.3, .30, .25), (-2.75, .46, .45), (-3.60, .46, .30)], .026), I(np.hypot((y-.32)*.7, z-.25)-.055, slab(x, -2.35, -1.9))), ((-3.62, -.28), (.12, .52), (.17, .49)), .010)
# ---------- Raeder: verchromte Fuenf-Speichen-Stahlfelgen, schmale Reifen mit Weissstreifen ----------
W = Model(); tyre(W, R, .185, .190, 40)
W.add('stripe', 'white', lambda x, y, z: I(abs(np.hypot(x, z)-.243)-.0065, slab(y, .080, .0955)), ((-.26, .26), (.075, .1), (-.26, .26)), .003, False, tris=7000)
def rim(x, y, z):
    r = np.hypot(x, z); a = np.arctan2(z, x); p = 2*np.pi/5; u = ((a+p/2) % p-p/2); f = .058+.018*clip((.15-r)/.09, 0, 1)
    sp = I(abs(u)*r-(.030-.006*clip((r-.05)/.1, 0, 1)), abs(y-f+.012)-.013, r-.176, r=.008)
    return U(sp, I(r-.060, abs(y-f+.012)-.018, r=.008), I(abs(r-.182)-.008, abs(y)-.086), np.hypot(r-.189, abs(y)-.084)-.008, r=.006)
W.add('rim', 'chrome', rim, ((-.21, .21), (-.1, .1), (-.21, .21)), .0035, False, tris=18000)
W.add('dish', 'black', lambda x, y, z: I(np.hypot(x, z)-.176, slab(y, .018, .034)), ((-.18, .18), (.01, .04), (-.18, .18)), .005, False)
W.add('cap', 'chrome', lambda x, y, z: np.hypot(np.hypot(x, z), np.maximum(y-.066, 0)*2)-np.where(y > .05, .034, 0), ((-.04, .04), (.05, .095), (-.04, .04)), .0028, False)
W.add('nuts', 'chrome', lambda x, y, z: I(np.hypot(((np.arctan2(z, x)) % (2*np.pi/5)-np.pi/5)*.050, np.hypot(x, z)-.050)-.007, slab(y, .06, .092)), ((-.07, .07), (.055, .1), (-.07, .07)), .0025, False)
wheels(M, W, ((0, 'f', TR, R), (-WB, 'r', TR, R)))
if '--noao' not in sys.argv: M.ao()
M.save('models/mustang65')
