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
def arch(cx, g=0.): a = AR+g; return rpoly([(cx-a-.030, .36), (cx-a*.99, R+a*.38, .30), (cx-a*.60, R+a*.99, .24), (cx+a*.60, R+a*.99, .24), (cx+a*.99, R+a*.38, .30), (cx+a+.030, .36)], n=16)
def sst(a, b, v): t = clip((v-a)/(b-a), 0, 1); return t*t*(3-2*t)
A0, B0 = arch(0), arch(-WB)
def wells(x, z): return np.minimum(poly(x, z, A0), poly(x, z, B0))
zl = P(.925, .935); yl = P(.545, .600); rl = P(.093, .105)                                                                  # Scheinwerfer
def breite(x, z):   # Seitenwand: bauchig gewoelbt, nach vorn und hinten leicht eingezogen
    return W_+.012-.034*((z-.96)/.40)**2-.060*clip((x+.25)/(XF+.25), 0, 1.3)**2-.022*clip((XR+.75-x)/.75, 0, 1.2)**2
def front(y, z): return XF+.020-.050*(abs(y)/.80)**2.6-.10*clip(abs(z-.90)-.02, 0, 1)**1.5
def fuge2(x, z):   # Abstand zu den Tuerfugen (fuer die eingezogenen Blechkanten)
    return np.minimum.reduce([poly(x, z, rpoly(t)) if False else abs(poly(x, z, rpoly(t))) for t in TUEREN])
def base(x, y, z):
    a = abs(y)
    vorn = I(x-front(y, z), -.80-x, a-breite(x, z), Z0-z, z-(ZF+.012-.045*clip((a-W_+.26)/.26, 0, 1.2)**2-.030*clip((x-.10)/(XF-.10), 0, 1)**2), r=.050)
    tub = I(x-XS-.02, XR-.018*(1-(a/W_)**2)-x, a-breite(x, z), slab(z, Z0, ZW+.004), r=.042)
    lamp = I(np.hypot(a-yl, z-zl)-rl-.020, slab(x, XF-.12, XF+.026), r=.014)      # Lampen sitzen in runden Toepfen
    d = U(vorn, tub, r=.022); d = U(d, lamp, r=.026)
    return d
TUEREN = []
yb = .555 if ALT else .620; ym = P(.405, .455)
XA = XS-.045
if ALT: TUEREN = [[(XA, 1.6), (XA, Z0+.055, .05), (-1.625, Z0+.055, .06), (-1.625, 1.6)]]
else: TUEREN = [[(XA, 1.6), (XA, Z0+.055, .05), (-1.700, Z0+.055, .03), (-1.700, 1.6)], [(-1.706, 1.6), (-1.706, Z0+.055, .03), (-2.330, Z0+.055, .05), (-2.370, .72, .16), (-2.530, .92, .14), (-2.570, 1.02, .08), (-2.570, 1.6)]]
def haut(x, y, z):   # Grundform mit Sicken, eingezogenen Tuerfugen und angeformten Radlaeufen
    d = base(x, y, z); a = abs(y); seite = clip((a-W_+.09)/.03, 0, 1)
    d = d+seite*.0055*np.exp(-(fuge2(x, z)/.0065)**2)
    k = np.exp(-((z-1.055)/.0085)**2)*sst(XR+.03, XR+.10, x)*(1-sst(XS-.10, XS-.03, x)); d = d+seite*.0060*k
    if not ALT:
        w = wells(x, z); kante = FL-.010-7.5*clip(w-.006, 0, .2)**2-.25*clip(w-.050, 0, 1); f = I(abs(w-.028)-.046, a-kante, W_-.14-a, .47-z, r=.022); d = U(d, f, r=.030)
    return d
def body(x, y, z):
    d = S(haut(x, y, z), I(wells(x, z), .46-y), r=.006)
    d = S(d, I(rect(y, z, 0, zl, ym, .115, .02), XF-.06-x), r=.004)
    d = S(d, I(np.hypot(y-yl, z-zl)-rl, XF-.045-x), r=.003)
    d = S(d, I(slab(x, XR+.055, XS-.060), y-W_+.070, slab(z, Z0+.07, 1.6)))
    return S(d, I(slab(x, XS+.10, XF-.085), y-yb+.035, slab(z, .10, 1.4)))
half('body', 'paint', body, ((XR-.05, XF+.06), (0, FL+.01), (min(Z0-.02, P(9, .46)), ZW+.03)), .0050, 330000)
def haube_z(x, y):
    a = abs(y); return ZH+.014-.040*clip((x+.60)/(XF+.60), 0, 1.1)**2.2-.034*(a/.6)**2.2+.016*(1-sst(.27, .36, a))*(1-sst(XF-.22, XF-.03, x))-.004*np.exp(-((a-.315)/.018)**2)
def hood(x, y, z): return I((z-haube_z(x, y))*.97, abs(y)-yb+.010*clip((x-.1)/.5, 0, 1)**2, XS+.045-x, x-front(y, z)+.022, ZF+.004-z, r=.036)
half('hood', 'paint', lambda x, y, z: S(hood(x, y, z), I(abs(y)-yb+.040, slab(x, XS+.085, XF-.075), z-(ZH-.066))), ((XS, XF+.03), (0, yb+.02), (ZF-.01, ZH+.04)), .0045, 120000)
half('haubenfuge', 'black', lambda x, y, z: I(abs(I(abs(y)-yb+.006, slab(x, XS+.052, XF-.020), r=.016))-.008, slab(z, ZF-.012, ZF+.007)), ((XS+.03, XF), (0, yb+.02), (ZF-.02, ZF+.015)), .004, 12000)      # Gummidichtung zwischen Haube und Kotfluegel
half('windlauf', 'paint', lambda x, y, z: I(slab(x, XS-.03, XS+.042), abs(y)-W_+.045, slab(z, ZF-.05, ZW+.003), r=.020), ((XS-.05, XS+.06), (0, W_), (ZF-.06, ZW+.02)), .0045, 16000)
half('luftgitter', 'black', lambda x, y, z: I(slab(x, XS+.0, XS+.036), slab(abs(y), .10, .44), abs(z-ZW-.001)-.003, np.minimum(abs((y+5) % .024-.012)-.007, 9)), ((XS-.01, XS+.05), (.08, .46), (ZW-.01, ZW+.01)), .003, 9000)
half('wells', 'dark', lambda x, y, z: np.minimum(I(abs(wells(x, z)-.008)-.011, slab(y, .44, W_-.01), Z0-.10-z), I(wells(x, z), slab(y, .44, .455), Z0-.10-z)), ((-WB-AR-.1, AR+.1), (.42, W_), (Z0-.12, R+AR+.04)), .008)
# Radlaufverbreiterungen: Bogen steht aus der Seite heraus
if ALT: half('flare', 'black', lambda x, y, z: I(abs(wells(x, z)-.022)-.030, W_-.08-abs(y), abs(y)-FL+9*clip(wells(x, z)-.004, 0, .2)**2, .50-z, r=.018), ((-WB-AR-.14, AR+.14), (W_-.05, FL+.01), (.48, R+AR+.09)), .0042, 60000)
S_b = surface_y(haut if ALT else (lambda x, y, z: base(x, y, z)))
# ---------- Gesicht ----------
half('grille', 'black', lambda x, y, z: I(rect(y, z, 0, zl, ym+.004, .119, .02), slab(x, XF-.070, XF-.050)), ((XF-.08, XF-.04), (0, ym+.02), (zl-.13, zl+.13)), .004, 9000)
if ALT:
    half('slats', 'black', lambda x, y, z: I(rect(y, z, 0, zl, ym-.004, .110, .015), slab(x, XF-.052, XF-.006), abs((z-zl+.55) % .0366-.0183)-.0065), ((XF-.06, XF), (0, ym), (zl-.12, zl+.12)), .0035, 30000)
    half('grillrim', 'black', lambda x, y, z: I(abs(rect(y, z, 0, zl, ym, .115, .03))-.010, slab(x, XF-.03, XF+.020-.050*(abs(y)/.8)**2.6+.004), r=.005), ((XF-.04, XF+.035), (0, ym+.02), (zl-.13, zl+.13)), .0035, 12000)
else:
    half('slats', 'chrome', lambda x, y, z: I(rect(y, z, 0, zl, ym-.004, .110, .015), slab(x, XF-.052, XF+.004), abs((abs(y)+.0275) % .055-.0275)-.0075, np.hypot(y, z-zl)*-1+.080, r=.003), ((XF-.06, XF+.01), (0, ym), (zl-.12, zl+.12)), .0033, 40000)
    half('grillrim', 'chrome', lambda x, y, z: I(abs(rect(y, z, 0, zl, ym, .115, .03))-.009, slab(x, XF-.03, XF+.020-.050*(abs(y)/.8)**2.6+.008), r=.005), ((XF-.04, XF+.035), (0, ym+.02), (zl-.13, zl+.13)), .0033, 12000)
def stern(u, v, r0):
    a = np.arctan2(u, v); r = np.hypot(u, v); q = (a+np.pi/3) % (2*np.pi/3)-np.pi/3; d = np.maximum(abs(r*np.sin(q))-(r0-r)*.16-.0012, -r*np.cos(q)); return U(I(d, r-r0), abs(r-r0)-r0*.075)
M.add('stern', 'chrome', lambda x, y, z: I(stern(y, z-zl, P(.068, .076)), slab(x, XF-.012, XF+P(.024, .028)), r=.003), ((XF-.02, XF+.035), (-.09, .09), (zl-.09, zl+.09)), .0024, False, tris=24000)
half('lampbox', 'black', lambda x, y, z: I(np.hypot(y-yl, z-zl)-rl-.001, slab(x, XF-.055, XF-.035)), ((XF-.06, XF-.03), (yl-.13, yl+.13), (zl-.13, zl+.13)), .004, 6000)
half('lampring', P('black', 'chrome'), lambda x, y, z: np.hypot(np.hypot(y-yl, z-zl)-rl-.004, x-XF-.018)-.0085, ((XF, XF+.03), (yl-.13, yl+.13), (zl-.13, zl+.13)), .0028, 14000)
if ALT:
    rr = lambda y, z: np.hypot(y-yl, z-zl)
    half('reflektor', 'chrome', lambda x, y, z: I(rr(y, z)-rl+.003, abs(x-XF+.050-4.6*rr(y, z)**2)-.004), ((XF-.06, XF+.02), (yl-.11, yl+.11), (zl-.11, zl+.11)), .0028, 16000)
    half('birne', 'lens', lambda x, y, z: np.hypot(rr(y, z), x-XF+.030)-.017, ((XF-.05, XF-.01), (yl-.03, yl+.03), (zl-.03, zl+.03)), .0025, 2500)
    half('riffel', 'lens', lambda x, y, z: I(rr(y, z)-rl+.004, abs(np.hypot(rr(y, z), x-XF+.27)-.300)-.0022, abs((y-yl+1.0095) % .019-.0095)-.0016-.0028*(abs(z-zl) < .0016)), ((XF-.01, XF+.04), (yl-.11, yl+.11), (zl-.11, zl+.11)), .0017, 40000)
    half('lampglass', 'glas_klar', lambda x, y, z: I(rr(y, z)-rl+.003, abs(np.hypot(rr(y, z), x-XF+.27)-.303)-.002), ((XF-.01, XF+.04), (yl-.11, yl+.11), (zl-.11, zl+.11)), .0025, 9000)
else:
    half('lampglass', 'glas_klar', lambda x, y, z: I(np.hypot(y-yl, z-zl)-rl+.003, abs(np.hypot(np.hypot(y-yl, z-zl), x-XF+.29)-.303)-.002), ((XF-.03, XF+.03), (yl-.11, yl+.11), (zl-.11, zl+.11)), .0025, 9000)
    M.add('emblemteller', 'gloss', lambda x, y, z: I(np.hypot(y, z-zl)-.082, slab(x, XF-.030, XF-.012), r=.004), ((XF-.04, XF), (-.09, .09), (zl-.09, zl+.09)), .003, False, tris=4000)
    half('led', 'led', lambda x, y, z: I(abs(np.hypot(y-yl, z-zl)-.082)-.009, slab(x, XF-.036, XF-.012), r=.003), ((XF-.05, XF), (yl-.11, yl+.11), (zl-.11, zl+.11)), .0026, 14000)
    half('lens2', 'lens', lambda x, y, z: I(U(*[np.hypot(y-yl-a, z-zl-b)-.024 for a, b in ((-.030, .018), (.030, .018), (0, -.034))]), slab(x, XF-.036, XF-.014), r=.004), ((XF-.05, XF), (yl-.07, yl+.07), (zl-.07, zl+.06)), .0026, 9000)
yi = W_-.125
half('blinker', 'amber', lambda x, y, z: I(rect(x, y, XF-.185, yi, .085, .042, .036), z-ZF-.046+2.2*(x-XF+.200)**2+5*(y-yi)**2, ZF-.05-z, r=.016), ((XF-.29, XF-.08), (yi-.06, yi+.06), (ZF-.055, ZF+.065)), .0028, 14000)
half('blinkrand', 'black', lambda x, y, z: I(rect(x, y, XF-.185, yi, .092, .049, .042), slab(z, ZF-.05, ZF+.004), r=.005), ((XF-.295, XF-.075), (yi-.065, yi+.065), (ZF-.055, ZF+.02)), .003, 5000)
XB = P(.735, .872)
if ALT:
    half('bumper', 'black', lambda x, y, z: S(I(slab(x, XB-.115, XB-.030*(abs(y)/.8)**3), abs(y)-.80, abs(z-.655)-.066, r=.026), I(x-XB+.022+.030*(abs(y)/.8)**3, abs(y)-.775, abs(z-.655)-.046)), ((XB-.13, XB+.01), (0, .82), (.57, .74)), .0045, 14000)
    half('traeger', 'dark', lambda x, y, z: I(slab(x, XF-.10, XB-.03), slab(abs(y), .34, .42), abs(z-.65)-.04), ((XF-.12, XB), (.32, .44), (.6, .7)), .006, 2000)
    half('schuerze', 'paint', lambda x, y, z: I(slab(x, XF-.05, XF-.022), abs(y)-.58, slab(z, Z0+.02, zl-.12), r=.010), ((XF-.04, XF+.01), (0, W_), (Z0, zl-.1)), .006, 5000)
    half('haken', 'dark', lambda x, y, z: np.hypot(np.hypot(x-XB-.018, z-.585)-.026, abs(y)-.38)-.010, ((XB-.03, XB+.06), (.35, .41), (.54, .63)), .003, 4000)
else:
    def stoss(x, y, z):
        a = abs(y); d = I(XF-.03-x, x-XB+.018+.150*(a/.95)**3.4+.35*clip(abs(z-.64)-.03, 0, 1)**1.6, a-.965+.5*clip(z-.70, 0, 1)**1.0*.4, slab(z, .490, .785), r=.036); d = S(d, I(wells(x, z)-.02, .5-abs(y)))
        d = S(d, I(rect(y, z, 0, .625, .42, .075, .03), XB-.10-x), r=.012); d = S(d, I(poly(abs(y), z, [(.52, .53, .02), (.86, .53, .02), (.86, .725, .03), (.56, .725, .03)]), XB-.20-x), r=.012); return d
    half('lippe', 'clad', lambda x, y, z: S(I(XF-.03-x, x-XB+.034+.150*(abs(y)/.95)**3.4, abs(y)-.945, slab(z, .440, .500), r=.018), I(wells(x, z)-.02, .5-abs(y))), ((XF-.05, XB+.01), (0, .97), (.42, .52)), .005, 16000)
    half('bumper', 'paint', stoss, ((XF-.05, XB+.01), (0, .98), (.44, .82)), .0046, 130000)
    half('stoss_i', 'black', lambda x, y, z: I(slab(x, XB-.235, XB-.105-.12*clip((abs(y)-.5)/.35, 0, 1)), abs(y)-.87, slab(z, .50, .74)), ((XB-.24, XB-.09), (0, .88), (.49, .75)), .007, 4000)
    half('stoss_g', 'gloss', lambda x, y, z: I(U(I(rect(y, z, 0, .625, .42, .075, .03), U(abs((z+.5) % .034-.017)-.004, abs((y+5) % .050-.025)-.004), slab(x, XB-.10, XB-.075)), I(poly(abs(y), z, [(.52, .53, .02), (.86, .53, .02), (.86, .725, .03), (.56, .725, .03)]), U(abs(z-.60)-.008, abs(z-.665)-.008), slab(x, XB-.21, XB-.115-.09*clip((abs(y)-.55)/.35, 0, 1))))), ((XB-.22, XB-.06), (0, .88), (.52, .74)), .0036, 40000)
    half('schutz', 'silver', lambda x, y, z: I(slab(x, XB-.12, XB-.020-.02*(y/.4)**2), abs(y)-.40-.25*(z-.45), slab(z, .448, .515), r=.020), ((XB-.12, XB+.01), (0, .42), (.44, .53)), .0045, 6000)
    half('schuerze', 'paint', lambda x, y, z: I(slab(x, XF-.05, XF-.022), abs(y)-.58, slab(z, Z0+.02, zl-.12), r=.010), ((XF-.04, XF+.01), (0, W_), (Z0, zl-.1)), .006, 5000)
# ---------- Aufbau: steile Scheibe, senkrechte Seiten, Regenrinne ----------
sl = .235
WS = lambda x, z: (x-XS+(z-ZW)*sl)*.973
def tw(z): t = clip((z-ZW)/.64, -.1, 1.15); return W_-.014-.034*t-.052*t*t
def shell(x, y, z): a = abs(y); return I(WS(x, z)-.012+.062*(a/.72)**2.4, XR+.012-.022*(1-(a/.8)**2)-x, (a-tw(z)+.018*clip((XR+.7-x)/.7, 0, 1)**2).astype(F), r=.075)
zu, zo = ZW+P(.070, .062), P(1.775, 1.780)
VL = XS-.075
if ALT: FEN = [[(VL-.02, zu, .02), (-1.555, zu, .03), (-1.555, zo, .04), (VL-.02-(zo-zu)*sl, zo, .03)], [(-1.690, zu, .04), (-2.955, zu, .04), (-2.955, zo, .04), (-1.690, zo, .04)]]; TH = [-1.625]
else: FEN = [[(VL-.02, zu, .02), (-1.640, zu, .03), (-1.640, zo, .04), (VL-.02-(zo-zu)*sl, zo, .03)], [(-1.770, zu, .03), (-2.500, zu, .03), (-2.500, zo, .04), (-1.770, zo, .04)], [(-2.640, zu, .04), (-3.440, zu, .04), (-3.440, zo, .04), (-2.640, zo, .04)]]; TH = [-1.705, -2.570]
def dlo(x, z, g=0.): return np.minimum.reduce([poly(x, z, f) for f in FEN])-g
def wins(x, y, z, g=0.):
    zm = (zu+zo)/2; h = (zo-zu)/2
    return U(I(dlo(x, z, g), .45-y), I(rect(y, z, 0, zm+.005, tw(zm)-.085+g, h+.010+g, .070), slab(x, XS-.34, XS+.05)), I(rect(y, z, 0, zm, tw(zm)-.13+g, h-.01+g, .075), x-XR-.10))
def cab(x, y, z): d = shell(x, y, z); return S(I(S(d, d+.036), slab(z, ZW-.012, ZD)), wins(x, y, z))
half('cab', 'paint', cab, ((XR, XS+.02), (0, W_), (ZW-.02, ZD+.01)), .0050, 170000)
half('gasket', 'black', lambda x, y, z: I(abs(shell(x, y, z)-.002)-.0085, abs(wins(x, y, z)-.006)-.012, slab(z, ZW, ZD)), ((XR-.01, XS+.03), (0, W_+.01), (ZW, ZD)), .0036, 110000)
half('glass', 'glass', lambda x, y, z: I(shell(x, y, z)+.009, -(shell(x, y, z)+.032), wins(x, y, z)-.004), ((XR, XS+.02), (0, W_), (ZW, ZD)), .006, 24000, nfun=shell)
xd = XS-(ZD-ZW)*sl; plan = lambda x, y, g=0.: I(slab(x, XR-.006+.016*(abs(y)/.8)**2, xd+.050-.062*(abs(y)/.72)**2.4), abs(y)-tw(ZD)-.012+.018*clip((XR+.7-x)/.7, 0, 1)**2, r=.085)-g
def dach(x, y, z):
    a = abs(y); rip = .0050*(.5+.5*np.cos(a*2*np.pi/.135))**2*(1-sst(.50, .56, a))*sst(XR+.10, XR+.22, x)*(1-sst(xd-.22, xd-.10, x)); zt = ZT+.006-.022*(a/.7)**2.6-.016*(abs(x-(xd+XR)/2)/((xd-XR)/2))**4
    return I(I(plan(x, y), (z-zt-rip)*.96, r=.052), ZD-.012-z)
half('dach', 'roof', dach, ((XR-.03, XS-.05), (0, W_), (ZD-.02, ZT+.04)), .0046, 130000)
half('rinne', P('paint', 'black'), lambda x, y, z: np.hypot(plan(x, y, .003), z-ZD)-.0095, ((XR-.04, XS-.05), (0, W_+.02), (ZD-.015, ZD+.015)), .0036, 40000)
half('fluegel' if not ALT else 'stege', 'black', (lambda x, y, z: I(slab(x, -.960, -.940), abs(shell(x, y, z)+.004)-.008, slab(z, zu, zo), .4-y)) if ALT else (lambda x, y, z: I(slab(x, -1.000, -.980), abs(shell(x, y, z)+.004)-.008, slab(z, zu, zo), .4-y)), ((-1.02, -.92), (.4, W_), (zu-.01, zo+.01)), .004, 3000)
# ---------- Tueren, Scharniere aussen, Schutzleiste, Griffe ----------
seams = [XS-.045]+TH; S_c = surface_y(lambda x, y, z: shell(x, y, z), 1.0, .4)
S_h0 = surface_y(base, 1.1, .3); S_h = lambda x, z: S_h0(x, z)-.0016
def tuer(k, xa, xe, bogen):
    q = rpoly(TUEREN[k]); q = q[np.argsort(-np.arange(len(q)))]; q = q[(q[:, 1] < 1.5)]; e0, e1 = q[0], q[-1]; pts = [(e0[0], ZW-.004)]+[tuple(p) for p in q]+[(e1[0], ZW-.004)]
    seam(M, f'tuer{k}', S_h, pts, .0036); seam(M, f'tuero{k}', S_c, [(xe, ZW+.004), (xe, zo+.035), (xa-(zo+.035-ZW)*sl*(k == 0), zo+.035)], .0036)
hatN = []; e = [(seams[0], seams[1])]+([] if ALT else [(-1.706, -2.570)])
for k, (xa, xe) in enumerate(e): tuer(k, xa, xe, k == len(e)-1 and abs(xe+WB) < AR+.35 and not ALT)
scx = [xa for xa, _ in e]
half('scharnier', P('paint', 'paint'), lambda x, y, z: U(*[U(I(np.hypot(x-c-.004, (abs(y)-breite(x, z))-.006)-.0125, abs(z-q)-.040, r=.004), I(slab(x, c-.070, c+.050), abs((abs(y)-breite(x, z))-.001)-.0065, abs(z-q)-.023+.10*abs(x-c), r=.004), r=.004) for c in scx for q in (.80, 1.135)]), ((min(scx)-.09, max(scx)+.07), (W_-.05, W_+.04), (.74, 1.19)), .0034, 26000)
half('leiste', 'black', lambda x, y, z: I(abs(z-.985)-P(.022, .029), slab((abs(y)-breite(x, z)), -.006, .013-6*(z-.985)**2), U(slab(x, XR+.02, -.46-.5*AR+.25 if False else -.50), slab(x, .47 if ALT else .52, XF-.045)), r=.007), ((XR, XF), (W_-.09, W_+.035), (.94, 1.03)), .0042, 30000)
if not ALT: half('leiste_e', 'silver', lambda x, y, z: I(abs(z-.985)-.010, slab((abs(y)-breite(x, z)), .006, .0155), slab(x, XR+.02, -.50), r=.002), ((XR, -.48), (W_-.04, W_+.035), (.97, 1.0)), .0035, 9000)
gx = [xe+.13 for _, xe in e]
half('griff', P('black', 'paint'), lambda x, y, z: U(*[U(capsule(x, abs(y), z, (c-.07, W_+.036, 1.135), (c+.055, W_+.036, 1.135), .012), capsule(x, abs(y), z, (c+.052, W_-.004, 1.135), (c+.052, W_+.036, 1.135), .011), np.hypot(np.hypot(x-c+.075, z-1.135), np.maximum(abs(abs(y)-W_-.018)-.024, 0))-.017) for c in gx]), ((min(gx)-.11, max(gx)+.08), (W_-.01, W_+.06), (1.11, 1.16)), .0032, 12000)
half('knopf', 'chrome', lambda x, y, z: U(*[I(np.hypot(x-c+.075, z-1.135)-.0105, slab(abs(y), W_+.03, W_+.064), r=.002) for c in gx]), ((min(gx)-.1, max(gx)-.05), (W_+.02, W_+.07), (1.12, 1.15)), .0025, 3000)
if ALT: half('mirror', 'black', lambda x, y, z: U(I(rect(y, z, .905, 1.345, .062, .092, .02), slab(x, -.780, -.732), r=.020), capsule(x, y, z, (-.755, .85, 1.26), (-.74, W_-.01, 1.215), .010)), ((-.80, -.70), (.73, .98), (1.19, 1.45)), .004)
else: half('mirror', 'paint', lambda x, y, z: U(I(rect(y, z, 1.020, 1.365, .100, .082, .055), -.832-x, x+.695+3.4*(y-1.0)**2+4.5*(z-1.365)**2, r=.040), box(x, y, z, (-.755, .90, 1.285), (.03, .07, .014), .01)), ((-.86, -.67), (.82, 1.13), (1.25, 1.47)), .0045)
half('mirrorglass', 'steel', (lambda x, y, z: I(rect(y, z, .905, 1.345, .052, .082, .015), slab(x, -.782, -.772))) if ALT else (lambda x, y, z: I(rect(y, z, 1.020, 1.365, .084, .066, .025), slab(x, -.838, -.828))), ((-.85, -.76), (.8, 1.12), (1.24, 1.45)), .0035)
half('wiper', 'black', lambda x, y, z: tube(x, y, z, [(XS+.012, .52, ZW+.012), (XS-.020, .10, ZW+.075)], .0065), ((XS-.05, XS+.03), (.05, .56), (ZW-.01, ZW+.10)), .004)
if not ALT:
    half('auspuff', 'chrome', lambda x, y, z: U(*[S(np.hypot(np.hypot(x-c, z-.445), np.maximum(slab(abs(y), .60, .915), 0))-.036, I(np.hypot(x-c, z-.445)-.030, .8-abs(y))) for c in (-2.08, -2.17)]), ((-2.25, -2.05), (.55, .96), (.40, .49)), .0032, 12000)
    half('trittbrett', 'clad', lambda x, y, z: I(slab(x, -2.32, -.60), slab(abs(y), .70, .925), slab(z, .505, .555), r=.012), ((-2.34, -.58), (.69, .94), (.49, .57)), .005, 12000)
    M.add('v8badge', 'chrome', lambda x, y, z: I(text(-x, z, 'V8 BITURBO', .024, FONT, .49 if False else -(.555), 1.036, .9), slab(y-breite(x, z), -.003, .004)), ((.47, .66), (W_-.09, W_), (1.01, 1.06)), .0018, False, tris=9000)
# ---------- Heck: grosse Tuer rechts angeschlagen, Ersatzrad, Leuchten unten ----------
half('heckfuge', 'seam', lambda x, y, z: I(abs(rect(y, z, 0, (Z0+.10+ZD-.03)/2, W_-.135, (ZD-.13-Z0)/2, .04))-.0032, abs(x-XR+.018*(1-(abs(y)/W_)**2)-.010*(z > ZW)+.004*(z > ZW))-.006), ((XR-.03, XR+.03), (0, W_-.1), (Z0+.05, ZD)), .0035, 12000)
half('tl', 'red', lambda x, y, z: I(rect(y, z, W_-.075, .735, .050, .085, .012), XR-.030-.0018*np.cos(z*2*np.pi/.017)-x, x-XR-.03, r=.012), ((XR-.04, XR+.02), (W_-.14, W_-.01), (.64, .83)), .0026, 16000)
half('tlrand', 'black', lambda x, y, z: I(rect(y, z, W_-.075, .765, .057, .122, .018), slab(x, XR-.016, XR+.03), r=.006), ((XR-.03, XR+.03), (W_-.15, W_), (.63, .90)), .0035, 5000)
yh = -(W_-.135); M.add('heckscharnier', 'paint', lambda x, y, z: U(*[U(I(np.hypot(x-XR+.008, y-yh)-.013, abs(z-q)-.045, r=.004), I(slab(x, XR-.012, XR+.02), abs(y-yh)-.060, abs(z-q)-.026+.12*abs(y-yh), r=.004), r=.004) for q in (.86, 1.14)]), ((XR-.03, XR+.02), (yh-.08, yh+.08), (.80, 1.20)), .0034, False, tris=12000)
M.add('heckgriff', 'black', lambda x, y, z: U(I(rect(y, z, W_-.205, 1.02, .050, .016, .014), slab(x, XR-.034, XR-.014), r=.007), I(rect(y, z, W_-.205, 1.02, .058, .026, .020), slab(x, XR-.012, XR+.02), r=.004)), ((XR-.04, XR+.02), (W_-.28, W_-.13), (.98, 1.06)), .003, False, tris=6000)
half('tlb', 'amber', lambda x, y, z: I(rect(y, z, W_-.075, .845, .050, .024, .010), slab(x, XR-.034, XR+.03), r=.010), ((XR-.04, XR+.02), (W_-.14, W_-.01), (.81, .88)), .0032, 6000)
half('stoss_h', P('black', 'paint'), lambda x, y, z: I(XR-P(.10, .125)+.05*(abs(y)/.9)**3-x, x-XR-.03, slab(abs(y), P(.42, -.2), P(.80, .93)), slab(z, P(.555, .50), P(.665, .67)), r=.034), ((XR-.14, XR+.04), (0, .95), (.48, .68)), .005, 14000)
half('plate', 'white', lambda x, y, z: I(rect(abs(y), z, P(.52, 0), P(.76, .575), P(.0, .26), P(.0, .055), .006), slab(x, XR-P(.01, .128), XR-P(0, .118))), ((XR-.14, XR), (0, .3), (.5, .65)), .004) if not ALT else None
M.add('schrift', 'chrome', lambda x, y, z: I(text(-y, z, P('230 G', 'G 63'), P(.055, .060), FONT, P(-.565, -.585), P(1.10, 1.12), P(1.0, 1.1)), slab(x, XR-.016, XR+.004)), ((XR-.02, XR+.01), (.38, .78), (1.05, 1.17)), .0025, False, tris=9000)
# ---------- Innenraum ----------
yd = P(.36, .40)
def seat(cx, w, cy): return lambda x, y, z: U(box(x, y, z, (cx, cy, 1.00), (.24, w, .08), .05), box(x, y, z, (cx-.27-.20*(z-1.25), cy, 1.28), (.060, w-.01, .24), .05), box(x, y, z, (cx-.36, cy, 1.57), (.04, .11, .06), .03))
half('seat1', 'interior', seat(-1.33, .23, yd), ((-1.80, -1.05), (.08, .68), (.88, 1.66)), .008); half('seat2', 'interior', seat(P(-2.35, -2.25), .30, .33), ((-2.85, -1.95), (0, .66), (.88, 1.66)), .009)
half('dash', 'black', lambda x, y, z: U(box(x, y, z, (-.80, 0, 1.19), (.10, W_-.125, .070), .03), box(x, y, z, (-.80, yd, 1.29), (.08, .17, .045), .02)), ((-.93, -.68), (0, W_-.05), (1.08, 1.36)), .008)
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
    M.add('spare_deckel', 'paint', lambda x, y, z: I(np.hypot(y-YE, z-ZE)-.335, XR-.182+.16*np.hypot(y-YE, z-ZE)**2-x, x-XR+.10, r=.026), ((XR-.19, XR-.09), (YE-.35, YE+.35), (ZE-.35, ZE+.35)), .005, False, tris=16000)
    M.add('spare_ring', 'chrome', lambda x, y, z: np.hypot(np.hypot(y-YE, z-ZE)-.342, x-XR+.155)-.010, ((XR-.17, XR-.14), (YE-.36, YE+.36), (ZE-.36, ZE+.36)), .004, False, tris=14000)
    M.add('spare_stern', 'chrome', lambda x, y, z: I(stern(-(y-YE), z-ZE, .075), slab(x, XR-.189, XR-.172)), ((XR-.195, XR-.165), (YE-.09, YE+.09), (ZE-.09, ZE+.09)), .0026, False, tris=16000)
if '--noao' not in sys.argv: M.ao()
M.save('models/g79' if ALT else 'models/g25')
