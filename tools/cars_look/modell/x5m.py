"""Hauptauto der Serie: SUV in den Massen eines X5 M von 2015 (4.880 x 1.985 x 1.717 m, Radstand 2.933), Gesicht, Lichter, Heck und Felgen eigener Entwurf (Ali, 24.12.2026: "aendere es leicht").
Der genaue Nachbau davor steht nur noch im Verlauf (Commit f059cc3) und wird nicht benutzt.
Masse: technische Daten des Herstellers, Massblatt der Baureihe (gleiche Front) und Ablesen an Vergleichsbildern; Form komplett selbst gebaut. Markenzeichen und Schriftzuege fehlen absichtlich.
Bauen: /opt/b/bin/python x5m.py [--schnell] [--noao]  (schreibt x5m.bin/.json)"""
from karosse import *
WB = 2.933; C = CubicSpline; R = .370
# ---------- Blechhaut ----------
ZL1 = kurve((-.40, .955), (-.70, .985), (-1.2, 1.018), (-2.0, 1.060), (-2.7, 1.092), (-3.2, 1.104), (-3.6, 1.105))      # Lichtkante auf Hoehe der Griffe
ZL2 = kurve((-.55, .455), (-.75, .470), (-1.8, .512), (-2.55, .560))
def falten(x, z):
    t = z-ZL1(x); k = st(x, -3.70, -3.2)*(1-st(x, -.85, -.35)); w = -k*.0085*np.where(t < 0, (1-np.exp(t/.014))*np.exp(t/.13), 0)-k*.006*np.where(t > 0, 1-np.exp(-t/.02), 0)
    t = z-ZL2(x); k = st(x, -2.62, -2.2)*(1-st(x, -.72, -.55)); return w-k*.0165*np.where(t > 0, (1-np.exp(-t/.018))*np.exp(-t/.13), 0)
T0 = kurve((1.05, .55), (.92, .84), (.88, .893), (.85, .920), (.80, .950), (.75, .973), (.65, 1.006), (.55, 1.033), (.45, 1.058), (.35, 1.082), (.25, 1.102), (.15, 1.120), (.05, 1.136), (-.05, 1.151), (-.15, 1.165), (-.25, 1.176), (-.35, 1.185), (-.45, 1.190), (-.60, 1.178), (-.90, 1.146), (-1.5, 1.160), (-2.2, 1.184), (-2.9, 1.212), (-3.2, 1.226), (-3.5, 1.238), (-3.75, 1.240), (-3.85, 1.234), (-3.92, 1.200), (-4.1, 1.10))
YK = kurve((.80, .280), (.55, .335), (.25, .420), (0, .530), (-.20, .620), (-.45, .710))
YH = kurve((.47, .770), (.40, .785), (.20, .806), (-.10, .822), (-.35, .832), (-.45, .824), (-.54, .785), (-.60, .74))
def oben(x, y):
    y = abs(y); v = st(x, -.72, -.45); t = y-YK(x); a = .72+.05*st(-x, -.3, .3); h = T0(x)-(.026*v+.026*(1-v))*(y/.80)**2.2-v*.150*st(y, a, a+.28)-(1-v)*(1-st(x, -3.60, -3.30))*.03*st(y, .55, .95)
    return h+v*(1-st(x, .30, .78))*(.0145*st(t, -.024, .008)-.0080*st(t, .008, .22))-v*.007*(1-st(y, .0, .16))*st(x, .35, .70)
N0 = kurve((.10, .52), (.18, .70), (.225, .815), (.26, .862), (.30, .858), (.38, .846), (.45, .852), (.50, .866), (.58, .878), (.66, .882), (.72, .874), (.80, .868), (.87, .866), (.91, .860), (.95, .832), (1.0, .765), (1.06, .63), (1.15, .45))
NY = kurve((0, 0), (.20, .008), (.35, .024), (.45, .044), (.50, .060), (.60, .105), (.70, .165), (.80, .238), (.88, .305), (.94, .390), (.98, .50), (1.02, .75), (1.15, 1.6))
YX = kurve((.28, .60), (.33, .598), (.40, .580), (.46, .545), (.60, .465), (.68, .455))      # Rand des vorstehenden Mittelteils der Schuerze
def bugz(y, z): return .020*(1-st(y-YX(z), -.014, .020))*st(z, .27, .32)*(1-st(z, .650, .745))
H0 = kurve((.10, 3.58), (.25, 3.70), (.30, 3.80), (.34, 3.875), (.42, 3.912), (.54, 3.936), (.62, 3.928), (.74, 3.908), (.86, 3.888), (1.0, 3.878), (1.06, 3.882), (1.10, 3.890), (1.18, 3.898), (1.22, 3.884), (1.26, 3.845), (1.32, 3.790), (1.40, 3.71))
HY = kurve((0, 0), (.20, .008), (.40, .028), (.50, .045), (.60, .066), (.70, .092), (.78, .132), (.84, .190), (.88, .262), (.92, .370), (.96, .54), (1.0, .80), (1.15, 1.6))
YE = kurve((.42, .72), (.46, .795), (.50, .826), (.56, .834), (.62, .832), (.66, .812), (.70, .72))      # Kante der hinteren Eckmulde, darin sitzt der Rueckstrahler
def heckz(y, z):
    m = 1-st(y, .58, .72); w = m*(.040*st(z, .435, .460)*(1-st(z, .580, .606))-.030*st(z, .588, .612)*(1-st(z, .64, .70)))      # Stossfaengerkante, darueber die Klappe zurueckgesetzt
    w = w-.024*(1-st(y-(.330+.9*np.maximum(1.055-z, 0)), -.05, .05))*st(z, .82, .90)*(1-st(z, 1.052, 1.066))      # Kennzeichenmulde unter der Griffleiste
    w = w+.006*(1-st(y, .60, .69))*(st(z, .835, .850)*(1-st(z, .850, .90)))
    return w-.017*st(y, .66, .76)*(1-st(y-YE(z), -.006, .010))*st(z, .445, .52)*(1-st(z, .645, .70))
RH = kurve((-.25, 1.035), (-.40, 1.140), (-.55, 1.238), (-.65, 1.303), (-.75, 1.368), (-.85, 1.430), (-.95, 1.491), (-1.05, 1.548), (-1.15, 1.598), (-1.25, 1.636), (-1.35, 1.660), (-1.45, 1.674), (-1.65, 1.692), (-1.85, 1.703), (-2.05, 1.709), (-2.25, 1.711), (-2.45, 1.709), (-2.65, 1.702), (-2.85, 1.692), (-3.05, 1.679), (-3.25, 1.657), (-3.38, 1.630), (-3.47, 1.592), (-3.54, 1.545), (-3.61, 1.482), (-3.697, 1.400), (-3.774, 1.322), (-3.845, 1.246), (-3.94, 1.13), art=C)
def dach(x, y): return RH(x+(.130*st(x, -2.0, -1.2)-.120*(1-st(x, -3.3, -2.6)))*(abs(y)/.68)**2)-.018*(abs(y)/.55)**2.4
K = Karosse('x5m', WB=WB, R=R, AR=.436, fluss=.20, TR=.835, L_v=.885, L_h=3.985, H=1.717, gurt=1.150, boden=.43, koffer=(-3.70, -3.10), kab=(-.45, -3.55), gx=(-3.90, -.35), rund=(.050, .045, .022, .060), radlauf=(.046, .056), schalez=.32, topf='dark', bugz=bugz, heckz=heckz,
    Wb=kurve((.95, .76), (.80, .845), (.65, .912), (.50, .948), (.35, .956), (.20, .962), (0, .965), (-.40, .956), (-.70, .950), (-1.6, .960), (-2.3, .954), (-2.6, .960), (-2.95, .972), (-3.25, .962), (-3.40, .940), (-3.55, .902), (-3.70, .853), (-3.85, .785), (-4.0, .70), art=C),
    Ws=kurve((.05, -.20), (.20, -.100), (.30, -.056), (.40, -.036), (.48, -.014), (.54, -.004), (.62, 0), (.80, 0), (.90, -.001), (1.0, -.009), (1.06, -.021), (1.10, -.042), (1.14, -.072), (1.18, -.104), (1.25, -.160), (1.40, -.29)),
    falten=falten, oben=oben, N0=N0, NY=NY, nk=lambda z: 1+.36*st(z, .66, .86), H0=H0, HY=HY, dach=dach,
    unten=kurve((.9, .285), (.82, .245), (.60, .230), (.44, .225), (-2.5, .240), (-3.4, .285), (-3.7, .318), (-3.85, .330), (-4.1, .345)),
    Gb=kurve((-.20, .800), (-.70, .838), (-1.1, .846), (-1.8, .855), (-2.3, .846), (-2.7, .833), (-3.1, .808), (-3.5, .770), (-3.75, .725), (-4.0, .66), art=C), tumble=kurve((1.0, 0), (1.10, .001), (1.16, .005), (1.20, .012), (1.25, .025), (1.30, .041), (1.35, .058), (1.40, .078), (1.45, .099), (1.50, .122), (1.55, .148), (1.60, .175), (1.65, .20), (1.90, .34)),
    scheiben=[rpoly([(-.900, 1.128, .012), (-1.700, 1.157, .010), (-1.838, 1.612, .03), (-1.60, 1.598, .3), (-1.40, 1.566, .3), (-1.22, 1.492, .3), (-1.02, 1.322, .3), (-.915, 1.215, .03)]), rpoly([(-1.912, 1.166, .010), (-2.50, 1.186, .3), (-3.03, 1.210, .10), (-3.13, 1.245, .10), (-3.205, 1.310, .07), (-3.215, 1.350, .07), (-3.16, 1.418, .15), (-3.05, 1.500, .15), (-2.88, 1.572, .3), (-2.64, 1.612, .5), (-2.3, 1.622, .5), (-1.952, 1.618, .02)])],
    front=(1.216, 1.578, .735, .600, .055, (-1.32, -.36)), heck=(1.262, 1.545, .632, .575, .070, (-3.92, -3.33)))
base, gh, half, full, M = K.base, K.gh, K.half, K.full, K.M
# ---------- Umrisse von vorn ----------
fGR = P2([(-.02, .908, 0), (.350, .904, .03), (.446, .866, .016), (.436, .800, .03), (.372, .716, .03), (.300, .700, .03), (-.02, .698, 0)])      # ein durchgehender, flacher Sechseckgrill
fUP = P2([(-.02, .662, 0), (.350, .660, .05), (.408, .640, .03), (.442, .601, .008), (.36, .593, .05), (-.02, .588, 0)])
fLOW = P2([(-.02, .468, 0), (.36, .467, .10), (.545, .444, .015), (.572, .385, .02), (.560, .342, .03), (.44, .310, .06), (-.02, .304, 0)])
fEIN = P2([(.548, .543, .008), (.720, .588, .05), (.785, .597, .04), (.850, .562, .04), (.888, .510, .03), (.882, .366, .03), (.850, .350, .02), (.690, .352, .03), (.648, .368, .03), (.606, .470, .03)])
FLAP = P2([(.548, .543, .008), (.720, .588, .05), (.785, .597, .04), (.850, .562, .04), (.888, .510, .01), (.745, .500, .02), (.598, .474, .008)])
_hv = P2(glatt((.415, .873, 0), (.50, .897), (.60, .925), (.72, .950), (.82, .960), (1.05, .964, 0), (1.05, .772, 0), (.80, .776), (.65, .781), (.55, .779), (.415, .766, 0))); _hs = PX(glatt((1.0, .990, 0), (.55, .976), (.44, .957), (.36, .934), (.302, .899), (.345, .857), (.42, .815), (.50, .790), (.62, .762), (1.0, .755, 0)))
def fHL(x, y, z, g=0.): return np.maximum(I(_hv(y, z), _hs(x, z), r=.010), -(fGR(y, z)-.0045))-g
K.lampe = lambda x, y, z: np.minimum(fHL(x, y, z), fGR(y, z)-.008)
# ---------- Umrisse von hinten ----------
_tv = P2([(.322, 1.060, .004), (.42, 1.071, .1), (.55, 1.088, .1), (.681, 1.110, .004), (.686, 1.168, .008), (1.05, 1.174, 0), (1.05, .916, 0), (.70, .917, .1), (.480, .919, .06), (.405, .952, .05)]); _ts = PX(glatt((-4.3, 1.178, 0), (-3.78, 1.173), (-3.62, 1.164), (-3.525, 1.148), (-3.498, 1.118), (-3.525, 1.062), (-3.590, .998), (-3.68, .946), (-3.80, .914), (-4.3, .908, 0)))
def fTL(x, y, z, g=0.): return I(_tv(y, z), np.where(abs(y) > .70, _ts(x, z), -1.), r=.008)-g
fDIF = P2([(-.02, .452, 0), (.525, .450, .05), (.590, .425, .05), (.622, .375, .04), (.640, .10, 0), (-.02, .10, 0)])
fGIT = P2([(-.02, .436, 0), (.325, .434, .012), (.245, .360, .03), (-.02, .352, 0)])
RO = ((.384, .360), (.488, .360)); fEND = lambda y, z: mn([np.hypot(abs(y)-a, z-b) for a, b in RO])-.0475
fREF = lambda y, z: rect(abs(y), z, .812, .580, .0135, .074, .008)
BR = PX(rpoly([(-.520, .742, .012), (-.556, .752, .010), (-.612, .520, .012), (-.578, .512, .010)]))      # schlanker Luftauslass hinter dem Vorderrad
vorn = lambda f: lambda x, y, z: I(f(y, z), .25-x); hint = lambda f: lambda x, y, z: I(f(y, z), x+3.3)
K.mulden = [(vorn(fUP), .055, .006), (vorn(fLOW), .065, .006), (vorn(fEIN), .060, .006), (vorn(fGR), .070, .005), (fHL, .135, .0025), (lambda x, y, z: I(fTL(x, y, z), x+2.9), .046, .0025), (hint(fDIF), .110, .008), (hint(fREF), .010, .003), (lambda x, y, z: I(BR(x, z), .6-y), .024, .004)]
K.ruecklicht = fTL
K.rohbau(520000)
# ---------- Front ----------
NB = ((.22, .89), (0, .93), (.28, .68)); GB = ((.70, .90), (0, .46), (.68, .94)); loch = lambda y, z: mn([fUP(y, z), fLOW(y, z), fEIN(y, z)])
half('intakebox', 'black', lambda x, y, z: (lambda q, b: I(U(I(q-.002, slab(b, -.068, -.054)), I(abs(q)-.0035, slab(b, -.068, -.006))), .25-x))(loch(y, z), base(x, y, z)), NB, .0045, 60000)
half('mesh', 'gloss', lambda x, y, z: I(mn([fUP(y, z), fLOW(y, z), np.maximum(fEIN(y, z), -FLAP(y, z))])+.002, slab(base(x, y, z), -.044, -.028), netz(y, z*1.15, .042, .0032), .25-x), NB, .0028, 110000)
half('klappe', 'black', lambda x, y, z: I(FLAP(y, z)+.003, slab(base(x, y, z)-.010*(abs(rect(abs(y)-.35*(z-.53), z, .665, .531, .052, .017, .010))-.002 < 0), -.034, -.018), .25-x, r=.003), ((.3, .84), (.53, .90), (.46, .61)), .0028, 34000)      # dunkle Blende im Einlass aussen
half('schuerzenkante', 'paint', lambda x, y, z: I(slab(loch(y, z), -.0030, .0050), slab(base(x, y, z), -.030, .0022), .25-x, r=.0020), ((.30, .91), (0, .93), (.28, .69)), .0026, 110000, nfun=base)
steg = lambda y, z: abs((z+.030*abs(y)-.7105) % .0330-.0165)      # Querlamellen, aussen leicht fallend
half('grillebars', 'gloss', lambda x, y, z: I(fGR(y, z)+.010, slab(base(x, y, z)+.35*((z+.030*abs(y)-.7105) % .0330-.0165), -.046, -.010), steg(y, z)-.0062, .5-x, r=.003), GB, .0022, 110000)
half('grilleback', 'black', lambda x, y, z: I(fGR(y, z)+.004, slab(base(x, y, z), -.062, -.054), .5-x), GB, .0045, 10000)
half('grilleframe', 'gloss', lambda x, y, z: I(slab(fGR(y, z), -.0125, .0010), slab(base(x, y, z), -.034, .0060), .5-x, r=.0045), GB, .0022, 120000)
half('grillelinie', 'gun', lambda x, y, z: I(slab(fGR(y, z), -.0160, -.0125), slab(base(x, y, z), -.020, .0025), .5-x, r=.001), GB, .0020, 50000)
half('sensors', 'black', lambda x, y, z: I(np.hypot(abs(y)-.335, z-.525)-.0105, slab(base(x, y, z), -.004, .0018), .3-x), ((.6, .89), (.31, .36), (.50, .55)), .0024, 5000)
half('schlepp', 'seam', lambda x, y, z: I(abs(np.hypot(y-.430, z-.530)-.030)-.0010, abs(base(x, y, z))-.0020, .3-x), ((.6, .89), (.39, .47), (.49, .57)), .0020, 5000)
# ---------- Scheinwerfer: helle Wanne, zwei runde Lichtringe, Augenbraue, Seitenmarkierung ----------
LB = ((.22, .87), (.43, .97), (.74, .985)); T_ = .130
MOD = [(.574, .8420, .0530), (.716, .8435, .0610)]; MOD = [(c, zc, K.xs(c+r+.010, zc)-.020, r) for c, zc, r in MOD]      # y, z, Ebene des Rings, Radius des Rings
MB = ((min(m[2] for m in MOD)-.07, max(m[2] for m in MOD)+.02), (.50, .80), (.765, .925))
rr = lambda y, z, m: np.hypot(y-m[0], z-m[1]); innen = lambda x, y, z: fHL(x, y, z)+.0035
half('lampbox', 'black', lambda x, y, z: (lambda q, b: I(U(I(q-.002, slab(b, -T_-.004, -T_+.008)), I(abs(q)-.0030, slab(b, -T_, -.003)))))(fHL(x, y, z), base(x, y, z)), LB, .0036, 60000)
wanne = lambda x, y, z: np.maximum(innen(x, y, z), slab(base(x, y, z)+.055+.030*st(abs(y), .62, .52)+.020*st(z, .80, .86), -.004, .004))      # Boden der Wanne
half('lampwanne', 'bright', lambda x, y, z: S(I(wanne(x, y, z), y-.945), mn([rr(y, z, m)-m[3]-.008 for m in MOD])), LB, .0030, 60000)
half('lampstufen', 'gun', lambda x, y, z: I(innen(x, y, z)+.002, slab(base(x, y, z), -.075, -.030), abs((z+.10*abs(y)+5) % .017-.0085)-.0018, y-MOD[0][0]+.075), LB, .0026, 26000)      # Lamellen innen neben der Niere
half('lamptubus', 'bright', lambda x, y, z: I(U(*[I(slab(rr(y, z, m)-m[3], -.004-.30*clip(m[2]-x, 0, .05), .0065), slab(x, m[2]-.055, m[2]-.004)) for m in MOD]), innen(x, y, z)), MB, .0022, 60000)
half('lampringfuss', 'bright', lambda x, y, z: I(U(*[I(slab(rr(y, z, m)-m[3], -.0150, .0075), slab(x, m[2]-.012, m[2]-.002)) for m in MOD]), innen(x, y, z), r=.001), MB, .0020, 40000)
half('led', 'led', lambda x, y, z: I(U(I(abs(_hv(y, z)+.0265)-.0036, .862+.13*(y-.5)-z, y-.852), I(abs(y-.848-.35*(.93-z))-.0036, slab(z, .812, .936))), innen(x, y, z)+.004, slab(base(x, y, z), -.030, -.017)), LB, .0018, 90000)      # Tagfahrlicht: Linie oben, aussen als Haken nach unten
half('lampblende', 'black', lambda x, y, z: I(U(*[I(slab(rr(y, z, m), m[3]*.66, m[3]*.90), slab(x, m[2]-.028, m[2]-.018)) for m in MOD]), innen(x, y, z)), MB, .0022, 26000)
half('lampbowl', 'chrome', lambda x, y, z: I(U(*[I(slab(rr(y, z, m), m[3]*.60, m[3]*.70), slab(x, m[2]-.030, m[2]-.013)) for m in MOD]), innen(x, y, z), r=.0015), MB, .0020, 30000)
half('lamplens', 'lens', lambda x, y, z: I(U(*[I(np.sqrt((x-m[2]+.038)**2+(y-m[0])**2+(z-m[1])**2)-m[3]*.63, m[2]-.030-x) for m in MOD]), innen(x, y, z)), MB, .0022, 30000)
half('lampbraue', 'bright', lambda x, y, z: I(slab(_hv(y, z), -.0205, -.004), innen(x, y, z), .872+.22*(y-.5)-z, slab(base(x, y, z), -.024, -.015), r=.002), LB, .0024, 34000)      # helle Leiste an der Oberkante
half('lamprim', 'gloss', lambda x, y, z: I(abs(fHL(x, y, z))-.0035, slab(base(x, y, z), -.012, .0012), r=.0015), LB, .0024, 44000, nfun=base)
half('lampglass', 'lampglass', lambda x, y, z: I(fHL(x, y, z)+.0015, slab(base(x, y, z), -.0095, -.0005)), LB, .0035, 24000, nfun=base)
# ---------- Radlaeufe, Schweller ----------
w_ = lambda x, z, g: U(np.hypot(x, z-R)-K.AR-g, np.hypot(x+WB, z-R)-K.AR-g)
half('archlip', 'paint', lambda x, y, z: I(w_(x, z, .016), -K.wells(x, z)-.003, slab(base(x, y, z), -.016, .0030), np.where(x < -WB, .330, .262)-z, .5-y, r=.0025), ((-WB-.50, .50), (.62, 1.05), (.24, .87)), .0032, 100000)
half('schwellerfuge', 'seam', lambda x, y, z: I(abs(z-.362-.010*(-x-.6)/1.9)-.0022, abs(base(x, y, z))-.0025, slab(x, -2.50, -.44), .6-y), ((-2.52, -.42), (.7, 1.0), (.34, .39)), .0026, 14000)
half('skirt', 'black', lambda x, y, z: I(slab(x, -2.46, -.46), slab(z, .205, .240), base(x, y, np.maximum(z, .26))+.03, .6-y), ((-2.48, -.44), (.7, .97), (.19, .25)), .006, 9000)
half('bugunten', 'black', lambda x, y, z: I(slab(z, .205, .236), base(x, y, np.maximum(z, .36))+.050, .46-x), ((.44, .86), (0, .90), (.19, .25)), .006, 9000)
K.lippe('splitter', .455, .94, lambda x, y: .030-.012*st(abs(y), .55, .85), lambda x, y: .012*st(abs(y), .62, .90), bb=((.44, .95), (0, 1.02), (.19, .38)))
fl = lambda x, y, z, z0, st_: z-z0-st_*(.62-x)      # Flap: duenne Flosse um die Ecke, steigt nach hinten an
half('flaps', 'gloss', lambda x, y, z: I(U(I(abs(fl(x, y, z, .318, .22))-.0032, slab(base(x, y, z), -.010, .042*st(x, .75, .66)*st(x, .435, .56)+.002), slab(x, .455, .745)), I(abs(fl(x, y, z, .272, .20))-.0032, slab(base(x, y, z), -.010, .034*st(x, .74, .66)*st(x, .435, .54)+.002), slab(x, .455, .735))), .70-y, r=.0015), ((.44, .76), (.66, 1.02), (.24, .39)), .0022, 40000)
half('breathergrund', 'black', lambda x, y, z: I(BR(x, z)+.001, slab(base(x, y, z), -.024, -.015), .6-y), ((-.65, -.46), (.7, 1.02), (.49, .81)), .0030, 7000)
half('breather', 'gloss', lambda x, y, z: I(slab(BR(x, z), -.0080, .0008), slab(base(x, y, z), -.014, .0040), .6-y, r=.0018), ((-.65, -.46), (.7, 1.02), (.49, .81)), .0022, 20000)
# ---------- Fenster, Leisten, Fugen ----------
CHR = rpoly([(-.700, 1.092, .015), (-1.5, 1.127, 0), (-2.50, 1.163, .3), (-3.045, 1.186, .10), (-3.155, 1.222, .10), (-3.232, 1.298, .07), (-3.243, 1.352, .07), (-3.182, 1.436, .15), (-3.066, 1.522, .15), (-2.89, 1.597, .3), (-2.64, 1.637, .5), (-2.3, 1.648, .5), (-1.9, 1.643, .5), (-1.6, 1.624, .4), (-1.385, 1.592, .3), (-1.20, 1.514, .3), (-1.00, 1.342, .4), (-.86, 1.214, .3)])
half('chromline', 'gloss', lambda x, y, z: I(slab(poly(x, z, CHR), 0, .0095), slab(gh(x, y, z), -.004, .0065), .4-y, r=.001), ((-3.28, -.67), (.4, .92), (1.07, 1.67)), .0028, 80000, nfun=gh)
half('bpillar', 'gloss', lambda x, y, z: I(U(I(x+1.690+.300*(z-1.157), -x-1.922-.090*(z-1.166)), slab(x+.10*(z-1.2), -2.545, -2.500), slab(x+2.885-.62*(z-1.20), -.028, .028), I(x+.940+.10*(z-1.13), -.70-x)), poly(x, z, CHR)-.001, slab(z, 1.08, 1.655), slab(gh(x, y, z), -.010, .0015), .4-y), ((-2.95, -.68), (.4, .92), (1.07, 1.66)), .0036, 36000, nfun=gh)
K.fuge('d1', [(-.705, 1.095), (-.665, 1.030), (-.640, .960), (-.634, .80), (-.640, .62), (-.662, .364)]); K.fuge('d2', [(-1.742, 1.138), (-1.732, 1.02), (-1.726, .85), (-1.733, .62), (-1.752, .368)]); K.fuge('d4', [(-2.900, 1.182), (-2.915, 1.100), (-2.898, 1.02), (-2.868, .91), (-2.850, .845)])
K.fuge('stossv', [(.292, .893), (.240, .858), (.200, .822), (.186, .806)]); K.fuge('stossh', [(-3.592, .990), (-3.520, .930), (-3.400, .866), (-3.262, .800)])
K.linie('hs1', [(x, float(YH(x))) for x in np.linspace(-.590, .470, 50)]+[(.505, .761), (.530, .752)])
HK = rpoly([(-.3, .600, 0), (.600, .602, .07), (.672, .680, .10), (.684, .80, .5), (.685, 1.10, .5), (.668, 1.232, .02), (.660, 1.5, 0), (-.3, 1.5, 0)])
half('hatch', 'seam', lambda x, y, z: I(abs(poly(abs(y), z, HK))-.0024, abs(base(x, y, z))-.0040, x+3.50, z-1.245), ((-3.99, -3.48), (0, .70), (.58, 1.26)), .0025, 26000)
half('heckknick', 'seam', lambda x, y, z: I(abs(z-.848)-.0016, abs(base(x, y, z))-.0020, y-.684, x+3.5), ((-3.95, -3.6), (0, .69), (.835, .86)), .0022, 9000)
yr = lambda x: .588-.030*(x+1.25)/-2.0
half('reling', 'gloss', lambda x, y, z: (lambda d: I(slab(x, -3.24, -1.22), np.hypot((y-yr(x))/1.15, d-.018+.022*st(x, -1.50, -1.22)+.022*(1-st(x, -3.24, -2.95)))-.0165))(gh(x, y, z)), ((-3.26, -1.20), (.50, .63), (1.56, 1.77)), .0035, 40000)
PA = lambda x, y, g=0.: rect(x, abs(y), -1.945, 0, .525, .448, .060)-g
half('pano', 'gloss', lambda x, y, z: I(PA(x, y), slab(gh(x, y, z), -.006, .0042)), ((-2.50, -1.39), (0, .47), (1.62, 1.73)), .0040, 30000, nfun=gh)
half('panofuge', 'seam', lambda x, y, z: I(U(abs(PA(x, y))-.0022, I(abs(x+2.10)-.0020, PA(x, y))), slab(gh(x, y, z), -.004, .0048)), ((-2.50, -1.39), (0, .47), (1.62, 1.73)), .0028, 30000)
full('tankklappe', 'seam', lambda x, y, z: I(abs(rect(x, z, -3.070, 1.055, .102, .070, .020))-.0018, abs(base(x, y, z))-.0025, y+.5), ((-3.19, -2.95), (-1.04, -.8), (.97, 1.14)), .0024, 8000)
K.griffe([(-1.585, 1.034, -.045), (-2.700, 1.089, -.040)], 'paint', L=.108)
class um:      # Spiegelumriss von der Seite
    p = rpoly(glatt((-.806, 1.150), (-.822, 1.240), (-.875, 1.296), (-.940, 1.298), (-.980, 1.250), (-.985, 1.165), (-.955, 1.132), (-.885, 1.133))); zm = 1.164
    def __new__(c, x, z, g=0.): return poly(x.astype(F), z.astype(F), c.p)-g
K.sbox = ((-1.00, -.77), (.86, 1.12), (1.10, 1.34)); K.spiegel(um, .900, 1.088, [(-.835, .835, 1.115), (-.855, .880, 1.126), (-.885, .945, 1.150)], -.958, lambda x, y, z: abs(z-1.186-.10*(y-1.0))-.0045)
topz = K.topz
half('wiper', 'black', lambda x, y, z: U(tube(x, y, z, [(-.520, .640, 1.196), (-.585, .32, 1.262), (-.595, .04, 1.270)], .0065), tube(x, y, z, [(-.560, .60, 1.222), (-.612, .02, 1.290)], .0070), I(np.hypot(x+.505, y-.64)-.017, slab(z, 1.150, 1.208))), ((-.66, -.46), (0, .69), (1.14, 1.32)), .0036, 9000)
half('cowl', 'clad', lambda x, y, z: I(slab(x+.15*(y/.75)**2, -.56, -.440), slab(base(x, y, z), -.022, .004-.004*(abs((y+5) % .022-.011) < .004)), 1.0-z, y-.76), ((-.74, -.42), (0, .78), (1.06, 1.22)), .004, 14000)
FI = rpoly([(-2.830, 1.680, 0), (-3.020, 1.66, 0), (-3.010, 1.748, .012), (-2.955, 1.744, .04)])
full('fin', 'paint', lambda x, y, z: I(poly(x, z, FI), abs(y)-.032+.24*clip(z-1.680, 0, .1), r=.007), ((-3.04, -2.81), (-.05, .05), (1.65, 1.76)), .0030, 9000)
# ---------- Heck ----------
SPO = rpoly([(-3.20, 1.668, 0), (-3.40, 1.640, .5), (-3.606, 1.596, .008), (-3.610, 1.570, .008), (-3.50, 1.553, .03), (-3.20, 1.57, 0)]); spo = lambda x, y, z: poly(x-.100*(abs(y)/.62)**2.4, z+.018*(abs(y)/.55)**2.4, SPO)
half('spoiler', 'paint', lambda x, y, z: I(spo(x, y, z), y-(K.Gb(np.maximum(x, -3.40))-K.tumble(z)-.004-.30*np.maximum(-3.40-x, 0)), -(gh(x, y, z)+.004), r=.004), ((-3.64, -3.18), (0, .68), (1.48, 1.70)), .0036, 40000)
half('spoilerflanke', 'gloss', lambda x, y, z: I(slab(y-.10*(1.56-z), .570, .634), slab(gh(x, y, z), -.004, .010), slab(z, 1.258, 1.575), x+3.33, r=.004), ((-3.90, -3.31), (.55, .69), (1.25, 1.59)), .0038, 14000)
half('bremse3', 'red', lambda x, y, z: I(rect(y, z, 0, 1.583, .16, .0055, .004), slab(spo(x, y, z), -.004, .002), x+3.54), ((-3.64, -3.52), (0, .17), (1.56, 1.61)), .0028, 5000)
half('heckwischer', 'black', lambda x, y, z: I(slab(gh(x, y, z), .004, .015), abs(z-1.292+.075*y)-.007, y-.30), ((-3.96, -3.6), (0, .32), (1.25, 1.31)), .0032, 6000)
TB = ((-3.95, -3.47), (.30, .90), (.895, 1.19)); rot = lambda x, y, z: fTL(x, y, z)+.0035
def zug(a, z, *p):      # Abstand zu einem Linienzug mit weichen Ecken
    q = [(np.hypot(a-x0-(x1-x0)*t, z-z0-(z1-z0)*t)) for (x0, z0), (x1, z1) in zip(p, p[1:]) for t in [clip(((a-x0)*(x1-x0)+(z-z0)*(z1-z0))/((x1-x0)**2+(z1-z0)**2), 0, 1)]]; return mn(q)
def licht(x, y, z):      # umlaufendes Lichtband und drei schraege Klingen in der Mitte
    a = abs(y); k = (a+.55*(z-.99)-.500) % .105-.0525; return np.minimum(abs(fTL(x, y, z)+.0185)-.0060, I(abs(k)-.0085, slab(z, .957, 1.052), slab(a+.55*(z-.99), .500, .815), fTL(x, y, z)+.034))
    a = abs(y); return np.minimum(zug(a, z, (.350, 1.034), (.680, 1.050), (.712, 1.058), (.726, 1.080), (.730, 1.140))-.0095, zug(a, z, (.385, .996), (.70, 1.006), (.775, 1.012), (.800, 1.030), (.806, 1.060), (.800, 1.136))-.0085)
half('tlbox', 'rotwanne', lambda x, y, z: (lambda q, b: I(U(I(q-.002, slab(b, -.047, -.036)), I(abs(q)-.0035, slab(b, -.047, -.003)))))(fTL(x, y, z), base(x, y, z)), TB, .0036, 60000)      # Wanne selbst rot, damit nirgends eine graue Luecke bleibt
half('tlrillen', 'rotwanne', lambda x, y, z: I(rot(x, y, z), slab(base(x, y, z), -.038, -.0300-.0040*(abs((z+5) % .010-.005)/.005))), TB, .0024, 60000)
half('tl', 'tailglow', lambda x, y, z: I(licht(x, y, z), rot(x, y, z)+.003, slab(base(x, y, z), -.026, -.012), r=.0015), TB, .0022, 70000)
half('tlrahmen', 'red', lambda x, y, z: I(slab(licht(x, y, z), .0005, .0050), rot(x, y, z), slab(base(x, y, z), -.030, -.010), r=.001), TB, .0022, 60000)
half('tlglass', 'tailglass', lambda x, y, z: I(fTL(x, y, z)+.0008, slab(base(x, y, z), -.0095, -.0002)), TB, .0032, 34000, nfun=base)
half('tlrim', 'gloss', lambda x, y, z: I(slab(fTL(x, y, z), -.0010, .0022), slab(base(x, y, z), -.012, .0004)), TB, .0024, 36000, nfun=base)
half('griffleiste', 'gloss', lambda x, y, z: I(slab(z, 1.052, 1.066), y-.330, slab(base(x, y, z), -.010, .0030), x+3.5, r=.003), ((-3.95, -3.8), (0, .34), (1.04, 1.08)), .0028, 9000)
half('reflektor', 'red', lambda x, y, z: I(fREF(y, z)+.0015, slab(base(x, y, z), -.008, .0005), x+3.3, r=.001), ((-3.90, -3.4), (.78, .85), (.49, .67)), .0024, 12000)
half('diffgrund', 'black', lambda x, y, z: I(np.minimum(I(fDIF(y, z)+.0005, slab(base(x, y, z), -.112, -.098)), I(abs(fDIF(y, z)+.0015)-.0035, slab(base(x, y, z), -.112, -.010))), x+3.5, .27-z), ((-3.98, -3.6), (0, .66), (.26, .47)), .0040, 30000)
DP = P2([(-.02, .440, 0), (.318, .438, .012), (.300, .345, .02), (-.02, .335, 0)])
half('diffusor', 'gloss', lambda x, y, z: I(DP(y, z), slab(base(x, y, z)+.55*np.maximum(z-.335, 0), -.020, .012), x+3.5, r=.003), ((-4.02, -3.65), (0, .34), (.32, .45)), .0030, 30000)      # schraege Platte zwischen den Rohren
half('diffrippen', 'gloss', lambda x, y, z: I(mn([abs(abs(y)-c-.10*(z-.38))-.0050 for c in (.075, .215)]), slab(z, .322, .425), slab(base(x, y, z)+.55*np.maximum(z-.335, 0), -.010, .034-.25*np.maximum(z-.36, 0)), x+3.5, r=.002), ((-4.04, -3.65), (0, .25), (.31, .44)), .0028, 24000)
half('sensorsh', 'black', lambda x, y, z: I(np.hypot(abs(y)-.305, z-.523)-.0105, slab(base(x, y, z), -.004, .0018), x+3.3), ((-3.99, -3.7), (.28, .33), (.50, .55)), .0024, 5000)
XA = 3.910      # Lage der Rohrenden
half('auspuff', 'chrome', lambda x, y, z: I(slab(fEND(y, z)+.0475-.0015*st(-x, XA-.06, XA), .0415, .0475), slab(-x, 3.74, XA-.10*(.36-z)), r=.0028), ((-3.985, -3.72), (.32, .55), (.30, .42)), .0024, 50000)
half('auspuffrohr', 'gun', lambda x, y, z: I(slab(fEND(y, z)+.0475, .0395, .0418), slab(-x, 3.76, XA-.012)), ((-3.96, -3.74), (.32, .55), (.30, .42)), .0024, 20000)
half('auspuffloch', 'black', lambda x, y, z: I(fEND(y, z)+.0055, slab(-x, 3.80, 3.812)), ((-3.83, -3.78), (.32, .55), (.30, .42)), .0035, 5000)
K.innenleben(-.045, .155, .11)
K.fertig()
