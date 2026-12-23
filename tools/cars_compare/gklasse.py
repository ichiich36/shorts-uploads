"""Mercedes G-Klasse, damals und heute. python gklasse.py alt | neu
alt: 230 G (W460, 1979), kurz, Dreituerer: 4145 (mit Ersatzrad) x 1700 x 1985 mm, Radstand 2400 mm, Spur 1425 mm, 205/80 R16 (Quelle: auto-data.net).
neu: AMG G 63 (W465): 4873 x 1984 x 1971 mm, Radstand 2890 mm, Spur 1650 mm, 275/50 R20 (Quelle: auto-data.net). Eine Bauanleitung fuer beide, weil die Form fast gleich geblieben ist."""
import sys, bpy
from teile import *
FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
ALT = 'alt' in sys.argv; M = Model(); clip = np.clip
def half(name, mat, f, bb, h=.006, tris=None, nfun=None): M.add(name, mat, f, bb, h, 'half', tris=tris, nfun=nfun)
def mix(a, b, t): return a+(b-a)*clip(t, 0, 1)
def P(a, n): return a if ALT else n
WB = P(2.400, 2.890); R = P(.367, .391); TR = P(.7125, .826); BR = P(.205, .275)
Z0 = P(.585, .575); ZF = P(1.085, 1.105); ZH = P(1.165, 1.185); ZW = P(1.235, 1.245); ZD = 1.880; ZT = P(1.955, 1.950)      # Schweller, Kotfluegel, Haube, Fensterlinie, Regenrinne, Dach
XF = P(.560, .655); XS = P(-.655, -.660); XR = P(-3.075, -3.560); W_ = P(.765, .862)                                         # Front, Scheibe, Heck, halbe Breite
AR = P(.435, .470); FL = P(.838, .980)                                                                                      # Radlauf, Aussenkante der Verbreiterung
def arch(cx, g=0.): a = AR+g; return rpoly([(cx-a-.045, .40), (cx-a*.98, R+a*.42, .10), (cx-a*.62, R+a*.98, .16), (cx+a*.62, R+a*.98, .16), (cx+a*.98, R+a*.42, .10), (cx+a+.045, .40)])
A0, B0 = arch(0), arch(-WB)
def wells(x, z): return np.minimum(poly(x, z, A0), poly(x, z, B0))
zl = P(.925, .935); yl = P(.545, .600); rl = P(.093, .105)                                                                  # Scheinwerfer
def base(x, y, z):
    vorn = I(slab(x, -.80, XF), abs(y)-(W_-.012), slab(z, Z0, ZF), r=.030)
    vorn = S(vorn, I(XF-.20-x, abs(y)-W_+.075*clip((x-XF+.20)/.20, 0, 1)**2, -9*np.ones_like(z)) if False else 9.)
    tub = I(slab(x, XR, XS+.02), abs(y)-W_, slab(z, Z0, ZW), r=.028)
    tub = S(tub, I(abs(z-1.045)-.006, slab(x, XR+.05, XS-.02), W_-.006-abs(y)), r=.003)
    lamp = I(np.hypot(abs(y)-yl, z-zl)-rl-.022, slab(x, XF-.10, XF+.022), r=.010)      # Lampen sitzen in runden Toepfen
    return U(vorn, tub, lamp, r=.010)
yb = .555 if ALT else .620; ym = P(.405, .455)
def body(x, y, z):
    d = S(base(x, y, z), I(wells(x, z), .46-y), r=.004)
    d = S(d, I(rect(y, z, 0, zl, ym, .115, .02), XF-.06-x), r=.004)
    d = S(d, I(np.hypot(y-yl, z-zl)-rl, XF-.045-x), r=.003)
    d = S(d, I(slab(x, XR+.045, XS-.055), y-W_+.045, slab(z, Z0+.07, 1.6)))
    return S(d, I(slab(x, XS+.10, XF-.075), y-yb+.035, slab(z, .10, 1.4)))
half('body', 'paint', body, ((XR-.02, XF+.04), (0, W_+.03), (Z0-.02, ZW+.02)), .0062, 150000)
def hood(x, y, z):
    top = z-(ZH-.030*clip((x+.55)/1.1, 0, 1)**2-.020*(y/.6)**2+.010*clip((.30-abs(y))/.02, 0, 1)*clip((XF-.10-x)/.05, 0, 1))
    return I(top, abs(y)-yb, slab(x, XS+.045, XF-.012), ZF+.004-z, r=.018)
half('hood', 'paint', lambda x, y, z: S(hood(x, y, z), I(abs(y)-yb+.022, slab(x, XS+.067, XF-.034), z-(ZH-.062))), ((XS, XF+.01), (0, yb+.02), (ZF-.01, ZH+.02)), .005, 60000)
half('haubenfuge', 'black', lambda x, y, z: I(abs(I(abs(y)-yb+.006, slab(x, XS+.052, XF-.020), r=.016))-.008, slab(z, ZF-.012, ZF+.007)), ((XS+.03, XF), (0, yb+.02), (ZF-.02, ZF+.015)), .004, 12000)      # Gummidichtung zwischen Haube und Kotfluegel
half('windlauf', 'paint', lambda x, y, z: I(slab(x, XS-.03, XS+.042), abs(y)-W_+.02, slab(z, ZF-.05, ZW+.002), r=.014), ((XS-.05, XS+.06), (0, W_), (ZF-.06, ZW+.02)), .005, 9000)
half('luftgitter', 'black', lambda x, y, z: I(slab(x, XS+.0, XS+.036), slab(abs(y), .10, .44), abs(z-ZW-.001)-.003, np.minimum(abs((y+5) % .024-.012)-.007, 9)), ((XS-.01, XS+.05), (.08, .46), (ZW-.01, ZW+.01)), .003, 9000)
half('wells', 'dark', lambda x, y, z: np.minimum(I(abs(wells(x, z)-.008)-.011, slab(y, .44, W_-.01), Z0-.10-z), I(wells(x, z), slab(y, .44, .455), Z0-.10-z)), ((-WB-AR-.1, AR+.1), (.42, W_), (Z0-.12, R+AR+.04)), .008)
# Radlaufverbreiterungen: Bogen steht aus der Seite heraus
half('flare', P('black', 'paint'), lambda x, y, z: I(abs(wells(x, z)-P(.022, .030))-P(.026, .034), slab(abs(y), W_-.03, FL-.10*clip(wells(x, z)-.01, 0, 1)*P(1.2, 1.6)), P(.52, .50)-z, r=.014), ((-WB-AR-.14, AR+.14), (W_-.05, FL+.01), (P(.50, .48), R+AR+.09)), .0045, 44000)
S_b = surface_y(lambda x, y, z: base(x, y, z))
# ---------- Gesicht ----------
half('grille', 'black', lambda x, y, z: I(rect(y, z, 0, zl, ym+.004, .119, .02), slab(x, XF-.070, XF-.050)), ((XF-.08, XF-.04), (0, ym+.02), (zl-.13, zl+.13)), .004, 9000)
if ALT:
    half('slats', 'black', lambda x, y, z: I(rect(y, z, 0, zl, ym-.004, .110, .015), slab(x, XF-.052, XF-.006), abs((z-zl+.55) % .0366-.0183)-.0065), ((XF-.06, XF), (0, ym), (zl-.12, zl+.12)), .0035, 30000)
    half('grillrim', 'black', lambda x, y, z: I(abs(rect(y, z, 0, zl, ym, .115, .02))-.008, slab(x, XF-.03, XF+.006), r=.003), ((XF-.04, XF+.012), (0, ym+.02), (zl-.13, zl+.13)), .0035, 12000)
else:
    half('slats', 'chrome', lambda x, y, z: I(rect(y, z, 0, zl, ym-.004, .110, .015), slab(x, XF-.052, XF+.004), abs((abs(y)+.0275) % .055-.0275)-.0075, np.hypot(y, z-zl)*-1+.080, r=.003), ((XF-.06, XF+.01), (0, ym), (zl-.12, zl+.12)), .0033, 40000)
    half('grillrim', 'chrome', lambda x, y, z: I(abs(rect(y, z, 0, zl, ym, .115, .02))-.007, slab(x, XF-.03, XF+.010), r=.003), ((XF-.04, XF+.016), (0, ym+.02), (zl-.13, zl+.13)), .0033, 12000)
def stern(u, v, r0):
    a = np.arctan2(u, v); r = np.hypot(u, v); q = (a+np.pi/3) % (2*np.pi/3)-np.pi/3; d = np.maximum(abs(r*np.sin(q))-(r0-r)*.16-.0012, -r*np.cos(q)); return U(I(d, r-r0), abs(r-r0)-r0*.075)
M.add('stern', 'chrome', lambda x, y, z: I(stern(y, z-zl, P(.068, .076)), slab(x, XF-.012, XF+P(.012, .016)), r=.002), ((XF-.02, XF+.02), (-.09, .09), (zl-.09, zl+.09)), .0024, False, tris=24000)
half('lampbox', 'black', lambda x, y, z: I(np.hypot(y-yl, z-zl)-rl-.001, slab(x, XF-.055, XF-.035)), ((XF-.06, XF-.03), (yl-.13, yl+.13), (zl-.13, zl+.13)), .004, 6000)
half('lampring', P('black', 'chrome'), lambda x, y, z: np.hypot(np.hypot(y-yl, z-zl)-rl-.004, x-XF-.018)-.0085, ((XF, XF+.03), (yl-.13, yl+.13), (zl-.13, zl+.13)), .0028, 14000)
if ALT: half('lampglass', 'lens', lambda x, y, z: np.maximum(np.hypot(np.maximum(x-XF-.002, 0)*2.6, np.hypot(y-yl, z-zl))-rl+.002, XF-.03-x), ((XF-.04, XF+.05), (yl-.11, yl+.11), (zl-.11, zl+.11)), .0028)
else:
    half('led', 'led', lambda x, y, z: I(abs(np.hypot(y-yl, z-zl)-.082)-.009, slab(x, XF-.036, XF-.012), r=.003), ((XF-.05, XF), (yl-.11, yl+.11), (zl-.11, zl+.11)), .0026, 14000)
    half('lens2', 'lens', lambda x, y, z: I(U(*[np.hypot(y-yl-a, z-zl-b)-.024 for a, b in ((-.030, .018), (.030, .018), (0, -.034))]), slab(x, XF-.036, XF-.014), r=.004), ((XF-.05, XF), (yl-.07, yl+.07), (zl-.07, zl+.06)), .0026, 9000)
yi = W_-.105
half('blinker', 'amber', lambda x, y, z: I(rect(x, y, XF-.165, yi, .085, .042, .030), slab(z, ZF-.01, ZF+.052-.18*clip(x-XF+.165, 0, 1)), r=.012), ((XF-.27, XF-.06), (yi-.06, yi+.06), (ZF-.015, ZF+.065)), .003, 9000)
half('blinkrand', 'black', lambda x, y, z: I(rect(x, y, XF-.165, yi, .092, .049, .034), slab(z, ZF-.01, ZF+.010), r=.003), ((XF-.275, XF-.055), (yi-.065, yi+.065), (ZF-.015, ZF+.02)), .003, 5000)
XB = P(.735, .872)
if ALT:
    half('bumper', 'black', lambda x, y, z: S(I(slab(x, XB-.115, XB), abs(y)-.80-.0*x, abs(z-.655)-.066, r=.016), I(x-XB+.022, abs(y)-.775, abs(z-.655)-.046)), ((XB-.13, XB+.01), (0, .82), (.57, .74)), .0045, 14000)
    half('traeger', 'dark', lambda x, y, z: I(slab(x, XF-.10, XB-.03), slab(abs(y), .34, .42), abs(z-.65)-.04), ((XF-.12, XB), (.32, .44), (.6, .7)), .006, 2000)
    half('schuerze', 'paint', lambda x, y, z: I(slab(x, XF-.03, XF-.002), abs(y)-W_+.03, slab(z, Z0+.02, zl-.12), r=.006), ((XF-.04, XF+.01), (0, W_), (Z0, zl-.1)), .006, 5000)
    half('haken', 'dark', lambda x, y, z: np.hypot(np.hypot(x-XB-.018, z-.585)-.026, abs(y)-.38)-.010, ((XB-.03, XB+.06), (.35, .41), (.54, .63)), .003, 4000)
else:
    def stoss(x, y, z):
        d = I(slab(x, XF-.02, XB-.10*clip((abs(y)-.55)/.42, 0, 1)**2), abs(y)-.955, slab(z, .455, .800), r=.035); d = S(d, I(wells(x, z)-.02, .5-abs(y)))
        d = S(d, I(rect(y, z, 0, .625, .42, .075, .03), XB-.09-x), r=.008); d = S(d, I(poly(abs(y), z, [(.52, .53, .02), (.86, .53, .02), (.86, .725, .03), (.56, .725, .03)]), XB-.16-x), r=.008); return d
    half('bumper', 'paint', stoss, ((XF-.04, XB+.01), (0, .97), (.44, .82)), .0055, 60000)
    half('stoss_i', 'black', lambda x, y, z: I(slab(x, XB-.175, XB-.10), abs(y)-.87, slab(z, .50, .74)), ((XB-.18, XB-.09), (0, .88), (.49, .75)), .007, 4000)
    half('stoss_g', 'gloss', lambda x, y, z: I(U(I(rect(y, z, 0, .625, .42, .075, .03), U(abs((z+.5) % .034-.017)-.004, abs((y+5) % .050-.025)-.004), slab(x, XB-.10, XB-.075)), I(poly(abs(y), z, [(.52, .53, .02), (.86, .53, .02), (.86, .725, .03), (.56, .725, .03)]), U(abs(z-.60)-.008, abs(z-.665)-.008), slab(x, XB-.15, XB-.085)))), ((XB-.16, XB-.06), (0, .88), (.52, .74)), .0036, 40000)
    half('schutz', 'silver', lambda x, y, z: I(slab(x, XB-.10, XB+.004), abs(y)-.40, slab(z, .452, .515), r=.012), ((XB-.12, XB+.01), (0, .42), (.44, .53)), .0045, 6000)
    half('schuerze', 'paint', lambda x, y, z: I(slab(x, XF-.03, XF-.002), abs(y)-W_+.03, slab(z, Z0+.02, zl-.12), r=.006), ((XF-.04, XF+.01), (0, W_), (Z0, zl-.1)), .006, 5000)
# ---------- Aufbau: steile Scheibe, senkrechte Seiten, Regenrinne ----------
sl = .235
WS = lambda x, z: (x-XS+(z-ZW)*sl)*.973
def tw(z): return W_-.012-.085*clip((z-ZW)/.64, 0, 1)
def shell(x, y, z): return I(WS(x, z), XR+.012-x, (abs(y)-tw(z)).astype(F), r=.040)
zu, zo = ZW+P(.070, .062), P(1.775, 1.780)
VL = XS-.075
if ALT: FEN = [[(VL-.02, zu, .02), (-1.555, zu, .03), (-1.555, zo, .04), (VL-.02-(zo-zu)*sl, zo, .03)], [(-1.690, zu, .04), (-2.955, zu, .04), (-2.955, zo, .04), (-1.690, zo, .04)]]; TH = [-1.625]
else: FEN = [[(VL-.02, zu, .02), (-1.640, zu, .03), (-1.640, zo, .04), (VL-.02-(zo-zu)*sl, zo, .03)], [(-1.770, zu, .03), (-2.500, zu, .03), (-2.500, zo, .04), (-1.770, zo, .04)], [(-2.640, zu, .04), (-3.440, zu, .04), (-3.440, zo, .04), (-2.640, zo, .04)]]; TH = [-1.705, -2.570]
def dlo(x, z, g=0.): return np.minimum.reduce([poly(x, z, f) for f in FEN])-g
def wins(x, y, z, g=0.):
    zm = (zu+zo)/2; h = (zo-zu)/2
    return U(I(dlo(x, z, g), .45-y), I(rect(y, z, 0, zm+.005, tw(zm)-.085+g, h+.010+g, .045), slab(x, XS-.30, XS+.05)), I(rect(y, z, 0, zm, tw(zm)-.13+g, h-.01+g, .05), x-XR-.10))
def cab(x, y, z): d = shell(x, y, z); return S(I(S(d, d+.036), slab(z, ZW-.012, ZD)), wins(x, y, z))
half('cab', 'paint', cab, ((XR, XS+.02), (0, W_), (ZW-.02, ZD+.01)), .0058, 90000)
half('gasket', 'black', lambda x, y, z: I(abs(shell(x, y, z)-.001)-.0065, abs(wins(x, y, z)-.006)-.012, slab(z, ZW, ZD)), ((XR-.01, XS+.03), (0, W_+.01), (ZW, ZD)), .0045, 60000)
half('glass', 'glass', lambda x, y, z: I(shell(x, y, z)+.009, -(shell(x, y, z)+.032), wins(x, y, z)-.004), ((XR, XS+.02), (0, W_), (ZW, ZD)), .006, 24000, nfun=shell)
def dach(x, y, z):
    xs = XS-(ZD-ZW)*sl; pl = I(slab(x, XR+.01, xs+.045), abs(y)-tw(ZD)-.010, r=.05); rip = .0045*clip((.52-abs(y))/.01, 0, 1)*(np.cos(abs(y)*2*np.pi/.13) > .2)
    return I(pl+.55*np.maximum(z-ZT+.035, 0), z-(ZT-.030*(y/.7)**2)-rip, ZD-.004-z, r=.022)
half('dach', 'roof', dach, ((XR-.01, XS-.05), (0, W_), (ZD-.01, ZT+.02)), .0055, 60000)
half('rinne', P('paint', 'black'), lambda x, y, z: np.hypot(abs(I(slab(x, XR+.005, XS-(ZD-ZW)*sl+.052), abs(y)-tw(ZD)-.014, r=.05))-.002, z-ZD)-.009, ((XR-.02, XS-.06), (0, W_+.02), (ZD-.015, ZD+.015)), .004, 24000)
half('fluegel' if not ALT else 'stege', 'black', (lambda x, y, z: I(slab(x, -.960, -.940), abs(shell(x, y, z)+.004)-.008, slab(z, zu, zo), .4-y)) if ALT else (lambda x, y, z: I(slab(x, -1.000, -.980), abs(shell(x, y, z)+.004)-.008, slab(z, zu, zo), .4-y)), ((-1.02, -.92), (.4, W_), (zu-.01, zo+.01)), .004, 3000)
# ---------- Tueren, Scharniere aussen, Schutzleiste, Griffe ----------
seams = [XS-.045]+TH; S_c = surface_y(lambda x, y, z: shell(x, y, z), 1.0, .4)
def tuer(k, xa, xe, bogen):
    if bogen: rb = B0; pts = [(xe, ZW-.002), (xe, 1.02), (xe+.04, .92), (xe+.20, .72), (xe+.24, Z0+.055), (xa, Z0+.055), (xa, ZW-.002)]
    else: pts = [(xe, ZW-.002), (xe, Z0+.055), (xa, Z0+.055), (xa, ZW-.002)]
    seam(M, f'tuer{k}', S_b, pts, .0034); seam(M, f'tuero{k}', S_c, [(xe, ZW+.004), (xe, zo+.035), (xa-(zo+.035-ZW)*sl*(k == 0), zo+.035)], .0032)
hatN = []; e = [(seams[0], seams[1])]+([] if ALT else [(seams[1], seams[2])])
for k, (xa, xe) in enumerate(e): tuer(k, xa, xe, k == len(e)-1 and abs(xe+WB) < AR+.35 and not ALT)
scx = [xa for xa, _ in e]
half('scharnier', P('paint', 'paint'), lambda x, y, z: U(*[U(I(np.hypot(x-c-.004, abs(y)-W_-.008)-.013, abs(z-q)-.042, r=.003), I(slab(x, c-.075, c+.055), abs(abs(y)-W_-.003)-.0065, abs(z-q)-.026, r=.003)) for c in scx for q in (.80, 1.135)]), ((min(scx)-.09, max(scx)+.07), (W_-.01, W_+.03), (.74, 1.19)), .0038, 16000)
half('leiste', 'black', lambda x, y, z: I(abs(z-.985)-P(.022, .030), slab(abs(y), W_-.006, W_+.014), U(slab(x, XR+.02, -.46-.5*AR+.25 if False else -.50), slab(x, .47 if ALT else .52, XF-.02)), r=.006), ((XR, XF), (W_-.02, W_+.02), (.94, 1.03)), .0045, 20000)
if not ALT: half('leiste_e', 'silver', lambda x, y, z: I(abs(z-.985)-.010, slab(abs(y), W_+.008, W_+.0165), slab(x, XR+.02, -.50), r=.002), ((XR, -.48), (W_, W_+.02), (.97, 1.0)), .0035, 9000)
gx = [xe+.13 for _, xe in e]
half('griff', P('black', 'paint'), lambda x, y, z: U(*[U(capsule(x, abs(y), z, (c-.07, W_+.036, 1.135), (c+.055, W_+.036, 1.135), .012), capsule(x, abs(y), z, (c+.052, W_-.004, 1.135), (c+.052, W_+.036, 1.135), .011), np.hypot(np.hypot(x-c+.075, z-1.135), np.maximum(abs(abs(y)-W_-.018)-.024, 0))-.017) for c in gx]), ((min(gx)-.11, max(gx)+.08), (W_-.01, W_+.06), (1.11, 1.16)), .0032, 12000)
half('knopf', 'chrome', lambda x, y, z: U(*[I(np.hypot(x-c+.075, z-1.135)-.0105, slab(abs(y), W_+.03, W_+.064), r=.002) for c in gx]), ((min(gx)-.1, max(gx)-.05), (W_+.02, W_+.07), (1.12, 1.15)), .0025, 3000)
if ALT: half('mirror', 'black', lambda x, y, z: U(I(rect(y, z, .905, 1.345, .062, .092, .02), slab(x, -.775, -.735), r=.014), capsule(x, y, z, (-.755, .85, 1.26), (-.74, W_-.01, 1.215), .010)), ((-.80, -.70), (.73, .98), (1.19, 1.45)), .004)
else: half('mirror', 'paint', lambda x, y, z: U(I(rect(y, z, 1.020, 1.365, .098, .080, .035), slab(x, -.83, -.70), r=.035), box(x, y, z, (-.755, .90, 1.285), (.03, .07, .014), .01)), ((-.86, -.67), (.82, 1.13), (1.25, 1.47)), .0045)
half('mirrorglass', 'steel', (lambda x, y, z: I(rect(y, z, .905, 1.345, .052, .082, .015), slab(x, -.782, -.772))) if ALT else (lambda x, y, z: I(rect(y, z, 1.020, 1.365, .084, .066, .025), slab(x, -.838, -.828))), ((-.85, -.76), (.8, 1.12), (1.24, 1.45)), .0035)
half('wiper', 'black', lambda x, y, z: tube(x, y, z, [(XS+.012, .52, ZW+.012), (XS-.020, .10, ZW+.075)], .0065), ((XS-.05, XS+.03), (.05, .56), (ZW-.01, ZW+.10)), .004)
if not ALT:
    half('auspuff', 'chrome', lambda x, y, z: U(*[S(np.hypot(np.hypot(x-c, z-.445), np.maximum(slab(abs(y), .60, .915), 0))-.036, I(np.hypot(x-c, z-.445)-.030, .8-abs(y))) for c in (-2.08, -2.17)]), ((-2.25, -2.05), (.55, .96), (.40, .49)), .0032, 12000)
    half('trittbrett', 'clad', lambda x, y, z: I(slab(x, -2.32, -.60), slab(abs(y), .70, .925), slab(z, .505, .555), r=.012), ((-2.34, -.58), (.69, .94), (.49, .57)), .005, 12000)
    M.add('v8badge', 'chrome', lambda x, y, z: I(text(-x, z, 'V8 BITURBO', .024, FONT, .49 if False else -(.565), 1.055, .9), slab(y, W_-.014, W_-.004)), ((.47, .64), (W_-.02, W_), (1.03, 1.08)), .0018, False, tris=9000)
# ---------- Heck: grosse Tuer rechts angeschlagen, Ersatzrad, Leuchten unten ----------
half('heckfuge', 'seam', lambda x, y, z: I(abs(rect(y, z, 0, (Z0+.10+ZD-.03)/2, W_-.135, (ZD-.13-Z0)/2, .04))-.0032, abs(x-XR-.002-.010*(z > ZW))-.006), ((XR-.01, XR+.03), (0, W_-.1), (Z0+.05, ZD)), .0035, 12000)
half('tl', 'red', lambda x, y, z: I(rect(y, z, W_-.075, .735, .050, .085, .012), slab(x, XR-.030, XR+.01), r=.008), ((XR-.04, XR+.02), (W_-.14, W_-.01), (.64, .83)), .0032, 9000)
half('tlb', 'amber', lambda x, y, z: I(rect(y, z, W_-.075, .845, .050, .024, .010), slab(x, XR-.030, XR+.01), r=.006), ((XR-.04, XR+.02), (W_-.14, W_-.01), (.81, .88)), .0032, 6000)
half('stoss_h', P('black', 'paint'), lambda x, y, z: I(slab(x, XR-P(.10, .12), XR+.02), slab(abs(y), P(.42, 0), P(.80, .93)), slab(z, P(.555, .50), P(.665, .66)), r=.018), ((XR-.14, XR+.04), (0, .95), (.48, .68)), .005, 14000)
half('plate', 'white', lambda x, y, z: I(rect(abs(y), z, P(.52, 0), P(.76, .575), P(.0, .26), P(.0, .055), .006), slab(x, XR-P(.01, .128), XR-P(0, .118))), ((XR-.14, XR), (0, .3), (.5, .65)), .004) if not ALT else None
M.add('schrift', 'chrome', lambda x, y, z: I(text(-y, z, P('230 G', 'G 63'), P(.055, .060), FONT, P(-.565, -.585), P(1.10, 1.12), P(1.0, 1.1)), slab(x, XR-.006, XR+.004)), ((XR-.01, XR+.01), (.38, .78), (1.05, 1.17)), .0025, False, tris=9000)
# ---------- Innenraum ----------
yd = P(.36, .40)
def seat(cx, w, cy): return lambda x, y, z: U(box(x, y, z, (cx, cy, 1.00), (.24, w, .08), .05), box(x, y, z, (cx-.27-.20*(z-1.25), cy, 1.28), (.060, w-.01, .24), .05), box(x, y, z, (cx-.36, cy, 1.57), (.04, .11, .06), .03))
half('seat1', 'interior', seat(-1.33, .23, yd), ((-1.80, -1.05), (.08, .68), (.88, 1.66)), .008); half('seat2', 'interior', seat(P(-2.35, -2.25), .30, .33), ((-2.85, -1.95), (0, .66), (.88, 1.66)), .009)
half('dash', 'black', lambda x, y, z: U(box(x, y, z, (-.80, 0, 1.19), (.10, W_-.08, .085), .03), box(x, y, z, (-.80, yd, 1.29), (.08, .17, .045), .02)), ((-.93, -.68), (0, W_-.05), (1.08, 1.36)), .008)
half('floor', 'dark', lambda x, y, z: box(x, y, z, ((XR+XS)/2, 0, .70), ((XS-XR)/2-.06, W_-.06, .04), .01), ((XR, XS), (0, W_), (.64, .76)), .014)
M.add('steer', 'black', lambda x, y, z: U(np.hypot(np.sqrt(((x+1.08)*.45+(z-1.33)*.893)**2+(y-yd)**2)-.190, (x+1.08)*.893-(z-1.33)*.45)-.012, capsule(x, y, z, (-1.08, yd, 1.33), (-.80, yd, 1.20), .030), *[capsule(x, y, z, (-1.08, yd, 1.33), (-1.08-.18*.45*np.cos(a), yd+.18*np.sin(a), 1.33-.18*.893*np.cos(a)), .012) for a in (0, 1.9, -1.9)]), ((-1.30, -.76), (yd-.22, yd+.22), (1.08, 1.56)), .006, False)
# ---------- Leiterrahmen, Achsen, Federn: das Gerippe der G-Klasse ----------
half('frame', 'dark', lambda x, y, z: U(I(slab(x, XR+.02, XB-.06), rect(y, z, P(.40, .45), .56, .038, .055, .010)), *[I(np.hypot(x-c, z-.56)-.035, abs(y)-.42) for c in (.45, -.75, -1.45, -WB+.50, XR+.10)]), ((XR, XB-.04), (0, .52), (.49, .63)), .008)
def achse(cx, q): return lambda x, y, z: U(I(np.hypot(x-cx, z-R)-.040, abs(y)-TR+.08), np.hypot(np.hypot(x-cx, (y-q)*.95), z-R)-.135, r=.03)
half('axle_r', 'cast', achse(-WB, 0), ((-WB-.17, -WB+.17), (0, TR), (.20, .54)), .008)
if ALT: half('axle_f', 'cast', achse(0, 0), ((-.17, .17), (0, TR), (.20, .54)), .008)
else: half('axle_f', 'cast', lambda x, y, z: U(box(x, y, z, (0, 0, R), (.12, .12, .10), .04), capsule(x, y, z, (0, .1, R), (0, TR-.05, R), .022), capsule(x, y, z, (.16, .42, .36), (0, TR-.08, .29), .022), capsule(x, y, z, (-.16, .42, .36), (0, TR-.08, .29), .022)), ((-.20, .20), (0, TR), (.25, .52)), .007)
coil(M, 'coil_f', (0, .50, 0), .062, R+.05, .82, 6, .0080); coil(M, 'coil_r', (-WB, .50, 0), .066, R+.05, .82, 6, .0085)
half('lenker', 'steel', lambda x, y, z: U(capsule(x, y, z, (-WB+.03, .46, R), (-WB+.75, .40, .50), .024), *([capsule(x, y, z, (-.03, .46, R), (-.70, .40, .50), .024)] if ALT else [])), ((-WB-.02, .02), (.35, .50), (.32, .55)), .008)
half('shaft', 'steel', lambda x, y, z: U(capsule(x, y, z, (-.14, 0, R+.02), (-1.15, .0, .52), .025), capsule(x, y, z, (-1.40, 0, .52), (-WB+.14, 0, R+.02), .030)), ((-WB, 0), (0, .05), (.33, .58)), .006)
# ---------- Raeder ----------
W = Model(); tyre(W, R, BR, P(.205, .256), P(38, 46))
if ALT:
    def rim(x, y, z):
        r = np.hypot(x, z); a = np.arctan2(z, x); p = 2*np.pi/8; u = (a+p/2) % p-p/2; f = .062-.030*clip((r-.10)/.05, 0, 1)+.020*clip((r-.165)/.03, 0, 1)
        d = I(r-.206, abs(y-f+.006)-.008, r=.004); d = S(d, I(rect(u*r, r, 0, .158, .024, .013, .010), .0-y)); return U(d, I(abs(r-.203)-.007, abs(y)-.086), np.hypot(r-.209, abs(y)-.084)-.008, r=.006)
    W.add('rim', 'silver', rim, ((-.225, .225), (-.10, .10), (-.225, .225)), .0036, False, tris=20000)
    W.add('cap', 'black', lambda x, y, z: I(np.hypot(x, z)-.055, slab(y, .03, .105), r=.012), ((-.06, .06), (.02, .11), (-.06, .06)), .003, False)
    W.add('nuts', 'chrome', lambda x, y, z: I(np.hypot(((np.arctan2(z, x)) % (2*np.pi/5)-np.pi/5)*.082, np.hypot(x, z)-.082)-.011, slab(y, .04, .078)), ((-.10, .10), (.03, .09), (-.10, .10)), .003, False)
    W.add('drum', 'dark', lambda x, y, z: I(np.hypot(x, z)-.17, slab(y, -.09, .02)), ((-.18, .18), (-.1, .03), (-.18, .18)), .006, False)
else:
    def rim(x, y, z):
        r = np.hypot(x, z); a = np.arctan2(z, x); p = 2*np.pi/10; u = ((a+p/2) % p-p/2); f = .118-.030*clip((.25-r)/.18, 0, 1)
        return U(I(abs(u)*r-(.0135+.006*clip((r-.12)/.12, 0, 1)), abs(y-f+.014)-.015, r-.250, r=.005), I(r-.075, abs(y-f+.02)-.022, r=.008), I(abs(r-.251)-.009, abs(y)-.128), np.hypot(r-.259, abs(y)-.126)-.009, r=.007)
    W.add('rim', 'gun', rim, ((-.275, .275), (-.145, .145), (-.275, .275)), .0042, False, tris=26000)
    W.add('cap', 'chrome', lambda x, y, z: I(np.hypot(x, z)-.034, slab(y, .06, .098), r=.005), ((-.04, .04), (.05, .11), (-.04, .04)), .003, False)
    W.add('disc', 'steel', lambda x, y, z: I(slab(np.hypot(x, z), .08, .200), slab(y, .0, .030)), ((-.21, .21), (-.01, .04), (-.21, .21)), .005, False)
    W.add('caliper', 'red', lambda x, y, z: I(slab(np.hypot(x, z), .125, .232), slab(y, -.030, .062), abs(np.arctan2(z, x)-.5)-.45, r=.012), ((0, .24), (-.04, .07), (-.03, .24)), .005, False)
    W.add('dish', 'black', lambda x, y, z: I(np.hypot(x, z)-.255, slab(y, -.04, -.025)), ((-.26, .26), (-.05, -.015), (-.26, .26)), .006, False)
wheels(M, W, ((0, 'f', TR, R), (-WB, 'r', TR, R)))
# Ersatzrad an der Hecktuer
ZE, YE, k = P(1.13, 1.18), P(-.03, -.04), P(.95, .92)
if ALT:
    for p in W.parts:
        if p['name'] in ('drum', 'nuts'): continue
        v, n = p['v']*k, p['n']; M.parts.append(dict(name='spare_'+p['name'], mat=p['mat'], v=np.column_stack([-v[:, 1]+XR-.110, v[:, 0]+YE, v[:, 2]+ZE]).astype(F), n=np.column_stack([-n[:, 1], n[:, 0], n[:, 2]]).astype(F), f=p['f']))
else:
    M.add('spare_reifen', 'rubber', lambda x, y, z: I(slab(np.hypot(y-YE, z-ZE), .22, .375), slab(x, XR-.155, XR-.004), r=.03), ((XR-.17, XR+.01), (YE-.39, YE+.39), (ZE-.39, ZE+.39)), .006, False, tris=20000)
    M.add('spare_deckel', 'paint', lambda x, y, z: I(np.hypot(y-YE, z-ZE)-.335, slab(x, XR-.172, XR-.10), r=.022), ((XR-.18, XR-.09), (YE-.35, YE+.35), (ZE-.35, ZE+.35)), .005, False, tris=16000)
    M.add('spare_ring', 'chrome', lambda x, y, z: np.hypot(np.hypot(y-YE, z-ZE)-.342, x-XR+.155)-.010, ((XR-.17, XR-.14), (YE-.36, YE+.36), (ZE-.36, ZE+.36)), .004, False, tris=14000)
    M.add('spare_stern', 'chrome', lambda x, y, z: I(stern(-(y-YE), z-ZE, .075), slab(x, XR-.180, XR-.168)), ((XR-.185, XR-.16), (YE-.09, YE+.09), (ZE-.09, ZE+.09)), .0026, False, tris=16000)
if '--noao' not in sys.argv: M.ao()
M.save('models/g79' if ALT else 'models/g25')
