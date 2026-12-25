"""Ford Mustang GT Fastback (S650), Fassung 2 mit Gesicht, Hueften und Heck nach Fotos: 4811 x 1915 x 1397 mm, Radstand 2718 mm, Spur 1585/1648 mm (Quelle: Ford Technical Specs)."""
import sys, bpy
from teile import *
FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
M = Model(); WB = 2.718; R = .345; TF, TB_ = .795, .805
def half(name, mat, f, bb, h=.006, tris=None, nfun=None): M.add(name, mat, f, bb, h, 'half', tris=tris, nfun=nfun)
clip = np.clip
def mix(a, b, t): return a+(b-a)*clip(t, 0, 1)
bmp = lambda x, c, w: np.exp(-((x-c)/w)**2)

# ---------- Grundkoerper ----------
LOW = [(.55, .155, .06), (.89, .165, .04), (.945, .235, .05), (.930, .45, .1), (.948, .60, .08), (.958, .772, .025), (.87, .835, .10), (.45, .925, .9), (-.62, 1.012, .5), (-1.6, 1.005, 2), (-2.75, 1.035, 1.2), (-3.35, 1.085, .8), (-3.80, 1.095, .02), (-3.845, 1.075, .02), (-3.775, .90, .05), (-3.80, .74, .04), (-3.855, .69, .04), (-3.845, .48, .06), (-3.76, .22, .06), (-3.35, .165, .1)]
PLAN = [(.958, 0, 0), (.925, .42, .9), (.80, .765, .22), (.55, .905, .35), (.05, .938, .9), (-.75, .918, 1.5), (-1.75, .918, 1.2), (-2.60, .955, .8), (-3.15, .938, .8), (-3.66, .850, .28), (-3.82, .60, .5), (-3.857, 0, 0), (-3.857, -.6, 0), (.958, -.6, 0)]
FRT = [(-.6, .15, 0), (.84, .15, .05), (.905, .235, .06), (.93, .50, .3), (.957, .76, .14), (.905, .90, .14), (.79, 1.005, .10), (.62, 1.045, .4), (-.6, 1.14, 0)]
AR = .392
def arch(cx, g=0.): return rpoly([(cx+(AR+g)*np.cos(a), R+(AR+g)*np.sin(a)) for a in np.linspace(-.62, np.pi+.62, 30)])
A0, B0 = arch(0), arch(-WB)
def wells(x, z): return np.minimum(poly(x, z, A0), poly(x, z, B0))
def base(x, y, z):
    # Radhaeuser heben die Schulter an: Muskeln ueber den Raedern
    lift = .045*bmp(x, .02, .42)+.062*bmp(x, -WB-.05, .52)
    d = I(poly(x, z, LOW, .02), poly(x, abs(y), PLAN), poly2(abs(y), (z-lift*clip((abs(y)-.45)/.3, 0, 1)*clip((z-.6)/.3, 0, 1)), FRT, 'frt'), r=.035)
    # Powerdome: breite Mulde links und rechts, erhabene Mitte
    d = d+.012*bmp(abs(y), .43-.05*clip((x+.5)/1.3, 0, 1), .085)*clip((.80-x)/.35, 0, 1)*clip((x+.62)/.3, 0, 1)*clip((z-.74)/.06, 0, 1)
    # weiche Tuerflaeche zwischen den Radhaeusern, Bogen ueber dem Schweller, ausgestellte Hueften
    sm = lambda t: (lambda c: c*c*(3-2*c))(clip(t, 0, 1)); g = clip((abs(y)-.62)/.12, 0, 1)
    d = d+.030*sm((-.30-x)/.55)*sm((x+2.36)/.50)*sm((.86-z)/.24)*sm((z-.24)/.26)*g
    d = d+.016*sm((-.55-x)/.4)*sm((x+2.30)/.45)*sm((z-.80)/.08)*sm((1.02-z)/.06)*g
    return d
GP = [(-.44, 0, 0), (-.53, .52, .7), (-.84, .800, .26), (-1.5, .855, 1.2), (-2.4, .845, 1.6), (-3.20, .700, .5), (-3.44, .40, .3), (-3.47, 0, 0), (-3.47, -.5, 0), (-.44, -.5, 0)]
# Gesicht: Sechseck-Grill unter der Haubenkante, schmaler Einlass, seitliche Dreieck-Einlaesse
UP = [(-.02, .465, 0), (.470, .478, .02), (.612, .600, .02), (.515, .745, .012), (-.02, .752, 0)]
LOWG = [(-.02, .262, 0), (.430, .270, .02), (.500, .365, .015), (.42, .385, .01), (-.02, .372, 0)]
SIDE = [(.560, .285, .015), (.615, .385, .015), (.700, .465, .02), (.840, .472, .02), (.868, .425, .015), (.835, .285, .02)]
SIDI = [(.605, .300, .015), (.645, .370, .015), (.715, .405, .015), (.825, .400, .015), (.812, .300, .015)]
HL = [(.560, .708, .010), (.70, .762, .05), (.885, .800, .012), (.915, .790, .01), (.880, .705, .015), (.655, .655, .012)]
TLP = [(.440, .865, .02), (.455, 1.030, .02), (.62, 1.045, .05), (.835, 1.040, .02), (.835, .890, .02), (.62, .865, .05)]
def ay(y): return abs(y)
def body(x, y, z):
    d = S(base(x, y, z), I(wells(x, z), .52-y))
    fb = base(x, y, z); d = S(d, I(poly(ay(y), z, UP)-.012, .60-x, -(fb+.110)), r=.006); d = S(d, I(poly(ay(y), z, LOWG)-.008, .60-x, -(fb+.09)), r=.006)
    d = S(d, I(poly(ay(y), z, HL), .40-x, -(base(x, y, z)+.035)), r=.004)
    d = S(d, I(poly(ay(y), z, SIDE), .42-x, -(fb+.032)), r=.006); d = S(d, I(poly(ay(y), z, SIDI)-.01, .42-x, -(fb+.09)))
    d = S(d, I(slab(x, -3.90, -3.30), .405-.10*clip((abs(y)-.62)/.2, 0, 1)-z, -9+0*y), r=.0) if False else d
    d = S(d, I(poly(x, abs(y), GP)+.075, abs(y)-.76, x+.60, slab(z, .34, 1.6)))
    d = S(d, I(slab(x, -.50, .66), y-.60, slab(z, .10, 1.2)))
    d = S(d, I(slab(abs(y), .41, .71), slab(z, .10, .315), x+3.6, -(fb+.10)))
    d = S(d, I(poly(ay(y), z, TLP), x+3.42, -(fb+.030)), r=.006)
    d = S(d, I(rect(y, z, 0, .605, .33, .085, .03), x+3.6, -(fb+.022)), r=.02)
    return d
half('body', 'paint', body, ((-3.90, .97), (0, .98), (.14, 1.16)), .0065, 100000)
half('hood', 'paint', lambda x, y, z: S(I(base(x, y, z), -(base(x, y, z)+.02), slab(x, -.54, .72), ay(y)-.63, .77-z), I(poly(x, ay(y), [(.02, -.1), (.02, .225, .03), (.235, .265, .03), (.27, -.1)]), .6-z)), ((-.56, .74), (0, .65), (.76, 1.06)), .006)
half('hoodvent', 'gloss', lambda x, y, z: I(poly(x, ay(y), [(.02, -.1), (.02, .225, .03), (.235, .265, .03), (.27, -.1)])-.004, U(slab(base(x, y, z), -.026, -.016), I(abs((x+.02+.6*(z-.93)) % .046-.023)-.008, slab(base(x, y, z), -.018, -.001))), .7-z), ((0, .29), (0, .28), (.84, 1.0)), .004)
S_b = surface_y(lambda x, y, z: base(x, y, z))
half('wells', 'dark', lambda x, y, z: np.minimum(I(abs(poly(x, z, A0)-.007)-.010, slab(y, .50, .90), .18-z), np.minimum(I(abs(poly(x, z, B0)-.007)-.010, slab(y, .50, .92), .18-z), I(wells(x, z), slab(y, .50, .525), .16-z))), ((-WB-.46, .46), (.48, .94), (.16, .76)), .008)
half('skirt', 'clad', lambda x, y, z: I(slab(x, -2.30, -.41), slab(z, .150, .225), abs(base(x, y, z)-.006)-.014, .6-y), ((-2.32, -.40), (.7, .98), (.14, .24)), .005, 12000)
# ---------- Gesicht ----------
def wabe(y, z, b=.050, w=.0042):    # liegende Sechseck-Waben
    u, v = y/1.55, z; q = np.stack(np.broadcast_arrays(((u+b*20) % b)-b/2, ((v+b*20*1.732) % (b*1.732))-b*.866)); q2 = np.stack(np.broadcast_arrays(((u+b*20.5) % b)-b/2, ((v+b*20*1.732+b*.866) % (b*1.732))-b*.866))
    h = lambda q: b/2-np.maximum(abs(q[0]), abs(q[0])*.5+abs(q[1])*.866); return np.maximum(h(q), h(q2))-w
grilf = lambda P, off, g, x, y, z: I(poly(ay(y), z, P)-g, slab(base(x, y, z), -off-.012, -off), .45-x)
half('grille', 'black', lambda x, y, z: np.minimum.reduce([grilf(UP, .092, .010, x, y, z), grilf(LOWG, .075, .007, x, y, z), grilf(SIDI, .075, .008, x, y, z)]), ((.45, .96), (0, .86), (.24, .77)), .006, 16000)
half('mesh', 'gloss', lambda x, y, z: I(poly(ay(y), z, UP)-.004, slab(base(x, y, z), -.072, -.048), wabe(y, z)), ((.70, .95), (0, .62), (.45, .76)), .0032, 70000)
half('mesh2', 'gloss', lambda x, y, z: I(np.minimum(poly(ay(y), z, LOWG), poly(ay(y), z, SIDI)), slab(base(x, y, z), -.052, -.030), wabe(y, z, .042)), ((.45, .95), (0, .85), (.25, .42)), .0032, 50000)
half('rim', 'gloss', lambda x, y, z: I(abs(poly(ay(y), z, UP)+.004)-.012, slab(base(x, y, z), -.060, -.002), .5-x, r=.003), ((.62, .97), (0, .63), (.44, .77)), .0036, 24000)
half('rim2', 'black', lambda x, y, z: S(I(poly(ay(y), z, SIDE)-.002, slab(base(x, y, z), -.036, -.004), .42-x, r=.004), poly(ay(y), z, SIDI), r=.006), ((.42, .92), (.54, .89), (.27, .49)), .0036, 16000)
half('nuestern', 'gloss', lambda x, y, z: I(poly(ay(y), z, [(.395, .47), (.430, .47), (.470, .60), (.435, .75), (.395, .75), (.430, .60)]), poly(ay(y), z, UP), slab(base(x, y, z), -.070, -.012), .5-x, r=.004), ((.6, .97), (.38, .48), (.46, .76)), .0036, 9000)
M.add('horse', 'chrome', lambda x, y, z: I(pony(y, z, .088, 0, .650), slab(base(x, y, z), -.040, -.018), .8-x, r=.003), ((.85, .96), (-.12, .12), (.59, .71)), .002, False, tris=9000)
half('splitter', 'black', lambda x, y, z: I(slab(z, .138, .168), poly(x, abs(y), PLAN)-.018, .50-x, r=.006), ((.48, 1.0), (0, .96), (.13, .18)), .005, 9000)
half('lampbox', 'black', lambda x, y, z: I(poly(ay(y), z, HL)-.004, slab(base(x, y, z), -.036, -.026), .30-x), ((.30, .96), (.54, .95), (.64, .83)), .004, 14000)
LO = lambda a: np.interp(a, [.56, .70, .885, .92], [.708, .758, .800, .80])
def drl(x, y, z):    # Lichtleiste oben und drei L-Bogen darunter
    a = ay(y); o = LO(a)-z; bogen = np.minimum.reduce([U(I(slab(a, c, c+.062), slab(o, .064, .073)), I(slab(a, c+.054, c+.062), slab(o, .036, .073))) for c in (.640, .715, .790)])
    return I(U(I(slab(o, .010, .022), slab(a, .59, .885)), bogen), poly(a, z, HL)+.005, slab(base(x, y, z), -.018, -.003), .30-x)
half('led', 'led', drl, ((.30, .96), (.57, .92), (.65, .81)), .0028, 20000)
half('lens2', 'lens', lambda x, y, z: I(np.minimum.reduce([rect(ay(y), z, c, .722+.018*k, .018, .012, .005) for k, c in enumerate((.665, .740, .815))]), slab(base(x, y, z), -.028, -.010), .30-x), ((.4, .95), (.63, .85), (.69, .79)), .003, 6000)
# ---------- Dach ----------
GH = [(-.46, .98), (-.58, 1.022, .03), (-1.315, 1.352, .22), (-1.72, 1.400, 1.4), (-2.20, 1.376, 1.2), (-2.90, 1.215, 1.8), (-3.40, 1.075, .2), (-3.46, .99)]
def tumble(z): return .235*clip((z-1.0)/.39, 0, 1.2)**1.12
def gh(x, y, z): return I(poly(x, z, GH, .02), poly(x, (abs(y)+tumble(z)).astype(F), GP), r=.06)
DW = [(-.86, 1.040, .01), (-2.10, 1.055, .04), (-2.17, 1.285, .06), (-1.62, 1.318, .3), (-1.33, 1.283, .06)]
QW = [(-2.20, 1.085, .02), (-2.55, 1.115, .02), (-2.30, 1.262, .03), (-2.235, 1.275, .02)]
def dlo(x, z, g=0.): return np.minimum(poly(x, z, DW), poly(x, z, QW))-g
def wins(x, y, z, g=0.):
    side = I(dlo(x, z, g), .45-y); ws = I(rect(y, z, 0, 1.175, .735-.19*clip((z-1.03)/.33, 0, 1)+g, .150+g, .06), slab(x, -1.36, -.4)); rear = I(rect(x, y, -2.86, 0, .410+g, .58+g, .10), 1.05-z)
    return U(side, ws, rear)
def cabin(x, y, z): d = gh(x, y, z); return np.maximum(S(np.maximum(d, -(d+.04)), wins(x, y, z)), .985-z)
half('cabin', 'paint', cabin, ((-3.49, -.4), (0, .88), (.97, 1.42)), .006, 60000)
half('gasket', 'gloss', lambda x, y, z: np.maximum(np.maximum(abs(gh(x, y, z)-.001)-.006, abs(wins(x, y, z)-.006)-.011), 1.00-z), ((-3.3, -.4), (0, .88), (1.0, 1.41)), .0045, 60000)
half('bpillar', 'gloss', lambda x, y, z: I(poly(x, z, [(-2.08, 1.045), (-2.22, 1.07), (-2.25, 1.29), (-2.14, 1.30)]), abs(gh(x, y, z)-.0)-.005, .5-y), ((-2.27, -2.06), (.5, .88), (1.03, 1.31)), .004, 5000)
half('glass', 'glass', lambda x, y, z: np.maximum(np.maximum(gh(x, y, z)+.008, -(gh(x, y, z)+.030)), wins(x, y, z)-.004), ((-3.3, -.4), (0, .88), (1.0, 1.41)), .006, 24000, nfun=gh)
W_ = .0030; seam(M, 'd1', S_b, [(-.60, .985), (-.62, .55), (-.68, .24)], W_); seam(M, 'd2', S_b, [(-2.13, .995), (-2.10, .62), (-1.98, .26)], W_); seam(M, 'd3', S_b, [(-.68, .24), (-1.98, .26)], W_)
seam(M, 'frontcap', S_b, [(.45, .80), (.37, .64)], .0024)
topz = lambda x, y: float(np.arange(1.16, .7, -.001)[np.argmax(base(np.full((1, 1, 1), x, F), np.full((1, 1, 1), y, F), np.arange(1.16, .7, -.001, dtype=F)[None, None])[0, 0] < 0)])
# Gummidichtung am Rand des Motorraums: deckt die Schnittkante sauber ab, bei geschlossener Haube unsichtbar
for nm, pts in (('bd1', [(x, 0.6) for x in np.linspace(-0.5, 0.66, 40)]), ('bd2', [(-0.5, y) for y in np.linspace(0, 0.6, 20)]), ('bd3', [(0.66, y) for y in np.linspace(0, 0.6, 20)])): ribbon(M, nm, [(x, y, topz(x, y)-.012) for x, y in pts], .0115, 'black')
for nm, pts in (('hs1', [(x, .66-.05*clip((x-.3)/.4, 0, 1)) for x in np.linspace(-.50, .70, 40)]), ('hs2', [(.80-.10*(y/.61)**2, y) for y in np.linspace(0, .61, 24)]), ('t1', [(x, .66) for x in np.linspace(-3.45, -3.70, 14)]), ('t2', [(-3.475+.05*(y/.66)**2, y) for y in np.linspace(0, .66, 20)])): ribbon(M, nm, [(x, y, topz(x, y)+.001) for x, y in pts], .0030, 'seam')
half('handle', 'paint', lambda x, y, z: I(rect(x, z, -1.93, .875, .10, .018, .015), abs(base(x, y, z)-.004)-.010, .7-y, r=.004), ((-2.05, -1.82), (.85, .96), (.84, .91)), .0035)
half('mirror', 'paint', lambda x, y, z: U(I(rect(y, z, .985, 1.085, .105, .060, .040), slab(x, -.86, -.70), r=.045), box(x, y, z, (-.80, .87, 1.035), (.03, .06, .012), .01)), ((-.90, -.66), (.80, 1.11), (1.0, 1.17)), .005)
half('mirrorglass', 'steel', lambda x, y, z: I(rect(y, z, .985, 1.085, .088, .044, .03), slab(x, -.868, -.858)), ((-.88, -.85), (.88, 1.09), (1.03, 1.14)), .0035)
for sg in (1, -1): M.add(f'badge{sg}', 'black', lambda x, y, z: I(text(-sg*x, z, '5.0', .042, FONT, sg*.50, .655, 1.2), abs(base(x, y, z)-.001)-.004, .7-sg*y), ((-.60, -.40), tuple(sorted((sg*.85, sg*.97))), (.62, .69)), .0022, False, tris=3000)
half('spoiler', 'paint', lambda x, y, z: I(poly(x, (z+.045*(y/.6)**2).astype(F), [(-3.55, 1.070, .01), (-3.78, 1.110, .02), (-3.862, 1.130, .008), (-3.852, 1.100, .01), (-3.75, 1.04, .008)]), poly(x, abs(y), PLAN)-.002, y-.74, r=.008), ((-3.88, -3.53), (0, .76), (.98, 1.15)), .0045)
# ---------- Heck ----------
half('tlbox', 'gloss', lambda x, y, z: I(poly(ay(y), z, TLP)-.003, slab(base(x, y, z), -.034, -.022), x+3.40), ((-3.88, -3.38), (.42, .92), (.84, 1.06)), .005, 12000)
for k in range(3):
    c = .470+.112*k
    q = [(c, .885), (c+.066, .885), (c+.096, .952), (c+.080, 1.020), (c+.012, 1.020), (c+.028, .952)]
    half(f'tl{k}', 'red', lambda x, y, z: I(poly(ay(y), z, q, .006), poly(ay(y), z, TLP)+.008, slab(base(x, y, z), -.024, -.002), x+3.40, r=.004), ((-3.88, -3.38), (c-.02, c+.12), (.87, 1.04)), .0032, 9000)
half('gtbadge', 'chrome', lambda x, y, z: I(U(abs(np.hypot(y, z-.945)-.056)-.005, np.maximum(text(-y, z, 'GT', .044, FONT, 0, .945, 1.2), -9)), slab(base(x, y, z), -.026, -.010), x+3.6), ((-3.86, -3.7), (-.002, .07), (.88, 1.01)), .0025) if False else M.add('gtbadge', 'chrome', lambda x, y, z: I(U(abs(np.hypot(y, z-.945)-.058)-.005, text(-y, z, 'GT', .046, FONT, 0, .945, 1.2)), abs(base(x, y, z)-.003)-.007, x+3.6), ((-3.89, -3.7), (-.07, .07), (.87, 1.02)), .0022, False, tris=9000)
half('diffusor', 'black', lambda x, y, z: S(I(z-.425+.09*clip((abs(y)-.60)/.16, 0, 1)-.03*clip((.35-abs(y))/.1, 0, 1), .165-z, abs(base(x, y, z)-.002)-.012, x+3.35, r=.006), I(slab(abs(y), .42, .70), slab(z, .205, .312))), ((-3.90, -3.33), (0, .95), (.16, .47)), .005, 26000)
half('fins', 'black', lambda x, y, z: I(np.minimum.reduce([abs(ay(y)-c)-.006 for c in (.09, .27)]), slab(z, .17, .33), slab(x, -3.850, -3.62)), ((-3.89, -3.6), (.07, .29), (.16, .34)), .004)
half('reflektor', 'red', lambda x, y, z: I(rect(ay(y), z, .60, .335, .09, .010, .005), abs(base(x, y, z)-.013)-.004, x+3.4), ((-3.89, -3.4), (.49, .71), (.32, .35)), .003, 3000)
half('plate', 'white', lambda x, y, z: I(rect(y, z, 0, .600, .26, .055, .006), slab(base(x, y, z), .002, .012), x+3.6), ((-3.88, -3.8), (0, .27), (.53, .67)), .004)
half('exh_tips', 'chrome', lambda x, y, z: np.minimum.reduce([I(slab(np.hypot(y-c, z-.265), .040, .050), slab(x, -3.848, -3.60), r=.003) for c in (.52, .64)]), ((-3.87, -3.58), (.46, .70), (.20, .33)), .0035)
half('exh_in', 'black', lambda x, y, z: I(U(np.minimum.reduce([np.hypot(y-c, z-.265)-.042 for c in (.52, .64)]), rect(abs(y), z, .56, .255, .16, .055, .01)), slab(x, -3.80, -3.70)), ((-3.82, -3.68), (.38, .74), (.19, .33)), .005, 3000)
# ---------- Innenraum ----------
def seat(cx, w, cy, h): return lambda x, y, z: U(box(x, y, z, (cx, cy, .52), (.26, w, .09), .06), box(x, y, z, (cx-.30-.32*(z-.75), cy, .83), (.065, w-.01, h), .06), box(x, y, z, (cx-.47, cy, 1.15), (.045, .11, .07), .04))
half('seat1', 'interior', seat(-1.62, .25, .39, .29), ((-2.25, -1.32), (.1, .68), (.41, 1.24)), .008); half('seat2', 'interior', seat(-2.42, .25, .32, .22), ((-2.98, -2.1), (.03, .60), (.41, 1.24)), .009)
half('dash', 'black', lambda x, y, z: U(box(x, y, z, (-.95, 0, .93), (.20, .74, .08), .05), I(rect(y, z, .27, 1.035, .37, .055, .01), slab(x, -1.09, -1.075))), ((-1.18, -.72), (0, .76), (.83, 1.10)), .008)
half('floor', 'dark', lambda x, y, z: U(box(x, y, z, (-2.0, 0, .30), (1.45, .78, .03)), box(x, y, z, (-1.80, 0, .44), (1.05, .13, .14), .06)), ((-3.5, -.5), (0, .80), (.25, .60)), .014)
half('backwall', 'interior', lambda x, y, z: I(slab(x, -3.4, -2.86), y-.64, slab(z, .93, 1.0)), ((-3.42, -2.84), (0, .66), (.92, 1.01)), .012)
M.add('steer', 'black', lambda x, y, z: U(np.hypot(np.sqrt(((x+1.33)*.40+(z-.98)*.917)**2+(y-.39)**2)-.178, (x+1.33)*.917-(z-.98)*.40)-.015, capsule(x, y, z, (-1.33, .39, .98), (-1.05, .39, .88), .045)), ((-1.45, -1.0), (.19, .59), (.78, 1.18)), .006, False)
# ---------- Unterseite ----------
half('frame', 'dark', lambda x, y, z: U(I(slab(x, -3.6, .70), rect(y, z, .50, .25, .06, .05, .01)), I(slab(x, .50, .72), slab(z, .20, .30), y-.60)), ((-3.62, .74), (0, .62), (.18, .32)), .009)
half('axle_r', 'cast', lambda x, y, z: U(capsule(x, y, z, (-WB, .10, R), (-WB, .74, R), .026), box(x, y, z, (-WB, 0, R), (.14, .13, .11), .06), capsule(x, y, z, (-WB+.05, .35, .24), (-WB, .74, .24), .024)), ((-WB-.17, -WB+.17), (0, .76), (.19, .48)), .008)
half('axle_f', 'cast', lambda x, y, z: capsule(x, y, z, (0, .35, .23), (0, .72, .23), .026), ((-.04, .04), (.30, .76), (.19, .27)), .007)
half('exh', 'steel', lambda x, y, z: U(tube(x, y, z, [(-.3, .24, .24), (-1.2, .18, .22), (-2.2, .22, .22), (-2.75, .45, .42), (-3.45, .58, .27), (-3.68, .58, .265)], .034), I(np.hypot((x+3.52)*.6, z-.29)-.085, slab(y, .30, .72), r=.02)), ((-3.70, -.28), (.12, .74), (.17, .48)), .010)
# ---------- Raeder 19 Zoll: zehn schlanke Speichen, breite Reifen ----------
def rad(W_, tag):
    W = Model(); tyre(W, R, W_, .247, 40)
    def rim(x, y, z):
        r = np.hypot(x, z); a = np.arctan2(z, x); p = 2*np.pi/10; u = ((a+p/2) % p-p/2); f = W_/2-.022-.030*clip((.23-r)/.18, 0, 1)
        sp = I(abs(abs(u)*r-.040*clip((r-.130)/.105, 0, 1))-(.0100-.002*clip((r-.06)/.18, 0, 1)), abs(y-f+.012)-.014, r-.240, r=.005)
        return U(sp, I(r-.066, abs(y-f+.016)-.020, r=.008), I(abs(r-.240)-.008, abs(y)-W_/2+.010), np.hypot(r-.247, abs(y)-W_/2+.012)-.008, r=.006)
    W.add('rim', 'gun', rim, ((-.265, .265), (-W_/2-.01, W_/2+.01), (-.265, .265)), .004, False, tris=20000)
    W.add('cap', 'silver', lambda x, y, z: I(np.hypot(x, z)-.032, slab(y, W_/2-.08, W_/2-.036), r=.004), ((-.04, .04), (W_/2-.09, W_/2-.03), (-.04, .04)), .003, False)
    W.add('nuts', 'chrome', lambda x, y, z: I(np.hypot(((np.arctan2(z, x)) % (2*np.pi/5)-np.pi/5)*.054, np.hypot(x, z)-.054)-.008, slab(y, W_/2-.08, W_/2-.040)), ((-.07, .07), (W_/2-.09, W_/2-.03), (-.07, .07)), .003, False)
    W.add('disc', 'steel', lambda x, y, z: I(slab(np.hypot(x, z), .08, .195), slab(y, .0, .028)), ((-.2, .2), (-.01, .04), (-.2, .2)), .005, False)
    W.add('caliper', 'red', lambda x, y, z: I(slab(np.hypot(x, z), .120, .215), slab(y, -.03, .058), abs(np.arctan2(z, x)-.5)-.42, r=.012), ((0, .23), (-.04, .07), (-.02, .23)), .005, False); return W
wheels(M, rad(.255, 'f'), ((0, 'f', TF, R),)); wheels(M, rad(.275, 'r'), ((-WB, 'r', TB_, R),))
if '--noao' not in sys.argv: M.ao()
M.save('models/mustang_gt')
