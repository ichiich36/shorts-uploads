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
def heckz(y, z):
    m = 1-st(y, .58, .72); w = m*(.040*st(z, .435, .460)*(1-st(z, .580, .606))-.030*st(z, .588, .612)*(1-st(z, .64, .70)))      # Stossfaengerkante, darueber die Klappe zurueckgesetzt
    w = w-.024*(1-st(y-(.330+.9*np.maximum(1.055-z, 0)), -.05, .05))*st(z, .82, .90)*(1-st(z, 1.052, 1.066))      # Kennzeichenmulde unter der Griffleiste
    w = w+.006*(1-st(y, .60, .69))*(st(z, .835, .850)*(1-st(z, .850, .90)))
    return w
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
_hv = P2([(.488, .872, .005), (.775, .951, .012), (1.05, .975, 0), (1.05, .788, 0), (.690, .797, .020), (.500, .806, .005)]); _hs = PX([(1.0, 1.02, 0), (.560, .972, .05), (.445, .948, .020), (.268, .899, .006), (.440, .822, .04), (.560, .792, .05), (1.0, .770, 0)])      # flach und kantig, laeuft aussen spitz aus
def fHL(x, y, z, g=0.): return np.maximum(I(_hv(y, z), _hs(x, z), r=.010), -(fGR(y, z)-.0045))-g
K.lampe = lambda x, y, z: np.minimum(fHL(x, y, z), fGR(y, z)-.008)
# ---------- Umrisse von hinten ----------
# Ruecklicht nach Alis Screenshot (seine Wahl): hoher Block aussen, schmaler Arm mit schraegem Ende in der Klappe
_tv = P2([(.388, 1.146, .026), (.685, 1.157, .3), (1.05, 1.162, 0), (1.05, .974, 0), (.692, .978, .014), (.655, 1.020, .045), (.432, 1.022, .028)]); _ts = PX(glatt((-4.3, 1.166, 0), (-3.78, 1.162), (-3.62, 1.158), (-3.540, 1.152), (-3.506, 1.130), (-3.508, 1.070), (-3.526, 1.005), (-3.562, .981), (-3.68, .975), (-4.3, .970, 0)))
def fTL(x, y, z, g=0.): return I(_tv(y, z), np.where(abs(y) > .70, _ts(x, z), -1.), r=.008)-g
fDIF = lambda y, z: rect(abs(y), z-.05*(abs(y)-.68), .685, .396, .134, .062, .034)      # Oeffnung fuer die Endrohre
_en = P2([(.6900, .408, .006), (.6900, .384, .006), (.710, .349, .012), (.783, .349, .016), (.803, .384, .014), (.797, .431, .016), (.712, .443, .012)]); fEND = lambda y, z: _en(.685+abs(abs(y)-.685), z-.05*(abs(y)-.685))      # zwei kantige Endrohre je Seite, gespiegelt
fVAL = P2([(-.02, .488, 0), (.56, .494, .15), (.745, .552, .05), (1.05, .560, 0), (1.05, .10, 0), (-.02, .10, 0)])      # schwarzer Einsatz unten
fREF = lambda y, z: rect(abs(y), z+.05*(abs(y)-.75), .752, .640, .062, .0125, .006)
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
# ---------- Scheinwerfer: dunkle Wanne, liegendes Y als Tagfahrlicht, darueber fuenf LED-Kammern, aussen der Blinker ----------
LB = ((.22, .87), (.43, .97), (.74, .985)); T_ = .130
innen = lambda x, y, z: fHL(x, y, z)+.0035
def strich(y, z, a, b, wa, wb, schr=0.):      # gerader Balken von a nach b, Breite laeuft von wa nach wb
    d = np.array(b)-a; L = np.hypot(*d); d = d/L; t = (y-a[0])*d[0]+(z-a[1])*d[1]; q = -(y-a[0])*d[1]+(z-a[1])*d[0]
    return np.maximum(abs(q)-(wa+(wb-wa)*clip(t/L, 0, 1)), np.maximum(-t+schr*q, t-L))
KN = (.768, .8330)      # Knoten des Y
ypsilon = lambda y, z: U(strich(y, z, (.512, .8215), KN, .0050, .0072, -.5), strich(y, z, (KN[0]-.004, KN[1]-.004), (.850, .965), .0078, .0066), strich(y, z, (KN[0]-.004, KN[1]+.003), (.850, .775), .0076, .0066))
aussen = lambda y, z: np.maximum(.783+.60*(z-KN[1])-y, .783-1.35*(z-KN[1])-y)+.004      # Feld rechts der Gabel: Blinker
oben = lambda y, z: np.maximum(.8215+.045*(y-.512)-z+.0165, y-(.768+.62*(z-KN[1]))+.0150)      # Feld ueber dem Balken: Kammern
KA = [.548, .598, .648, .698, .748]; kammer = lambda y, z: I(oben(y, z), _hv(y, z)+.0150, mn([abs(y-c-.38*(z-.870))-.0205 for c in KA]), r=.004)
half('lampbox', 'black', lambda x, y, z: (lambda q, b: I(U(I(q-.002, slab(b, -T_-.004, -T_+.008)), I(abs(q)-.0030, slab(b, -T_, -.003)))))(fHL(x, y, z), base(x, y, z)), LB, .0036, 60000)
half('lampwanne', 'gloss', lambda x, y, z: S(I(innen(x, y, z), slab(base(x, y, z)+.046, -.004, .004)), I(kammer(y, z)-.002, innen(x, y, z)+.004)), LB, .0030, 60000)
half('lampkammer', 'gun', lambda x, y, z: I(slab(kammer(y, z), -.0022, .0012), innen(x, y, z)+.002, slab(base(x, y, z), -.072, -.026), r=.001), LB, .0018, 90000)      # Rahmen der fuenf Kammern
half('lampreflektor', 'chrome', lambda x, y, z: I(kammer(y, z)+.0022, innen(x, y, z)+.004, slab(base(x, y, z)-.55*(z-.875), -.076, -.070)), LB, .0024, 40000)
half('lamplens', 'lens', lambda x, y, z: I(mn([rect(y-.38*(z-.870), z, c, .8515+.140*(c-.548), .0135, .0078+.040*(c-.548), .004) for c in KA]), innen(x, y, z)+.004, slab(base(x, y, z), -.066, -.040-60*mn([(y-.38*(z-.870)-c)**2 for c in KA]))), LB, .0018, 60000)      # Linse in jeder Kammer
half('lampblende', 'bright', lambda x, y, z: I(mn([abs(y-c-.025-.38*(z-.870))-.0022 for c in KA[:4]]), oben(y, z)+.002, _hv(y, z)+.0170, innen(x, y, z), slab(base(x, y, z), -.050, -.018)), LB, .0018, 40000)      # helle Stege zwischen den Kammern
half('led', 'led', lambda x, y, z: I(ypsilon(y, z), innen(x, y, z)+.002, slab(base(x, y, z), -.030, -.014), r=.001), LB, .0017, 110000)
half('ledfuss', 'gun', lambda x, y, z: I(slab(ypsilon(y, z), .0004, .0032), innen(x, y, z), slab(base(x, y, z), -.036, -.012)), LB, .0020, 80000)
half('ledlinie', 'led', lambda x, y, z: I(abs(_hv(y, z)+.0095)-.0014, .845-z, innen(x, y, z), slab(base(x, y, z), -.024, -.017), y-.785, .505-y), LB, .0016, 30000)      # feine Linie an der Oberkante
half('lampblinker', 'blinker', lambda x, y, z: I(aussen(y, z), innen(x, y, z)+.0050, slab(base(x, y, z), -.036, -.0200-.0045*(abs((z+.35*y+5) % .011-.0055)/.0055))), LB, .0020, 50000)      # Blinker, leuchtet mit c.blink()
half('lampunten', 'gun', lambda x, y, z: I(innen(x, y, z)+.002, slab(base(x, y, z), -.042, -.028), z-.8215-.045*(y-.512)+.0105, abs((y+.8*z+5) % .0100-.0050)-.0014, y-.765), LB, .0018, 40000)      # Rippen unter dem Balken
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
K.linie('hs1', [(x, float(YH(x))) for x in np.linspace(-.590, .470, 50)]+[(.505, .761), (.530, .752), (.550, .746), (.564, .742)])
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
TB = ((-3.95, -3.47), (.36, .92), (.955, 1.18)); rot = lambda x, y, z: fTL(x, y, z)+.0035
fIN = P2([(.420, 1.110, .008), (.740, 1.115, .022), (.748, 1.040, .024), (.660, 1.043, .10), (.442, 1.050, .012)])      # graues Feld in der Mitte
def licht(x, y, z):      # Lichtrahmen um das graue Feld, aussen eine zweite Klammer
    a = abs(y); q = fTL(x, y, z); return np.minimum(I(slab(fIN(y, z), .0030, .0190), q+.006), I(slab(q, -.0340, -.0100), .790-a))
feld = lambda x, y, z: fIN(y, z)
half('tlbox', 'rotwanne', lambda x, y, z: (lambda q, b: I(U(I(q-.002, slab(b, -.047, -.036)), I(abs(q)-.0035, slab(b, -.047, -.003)))))(fTL(x, y, z), base(x, y, z)), TB, .0036, 60000)      # Wanne selbst rot, damit nirgends eine graue Luecke bleibt
half('tlrillen', 'rotwanne', lambda x, y, z: I(rot(x, y, z), -feld(x, y, z), slab(base(x, y, z), -.038, -.0290-.0030*(abs((abs(y)+5) % .008-.004)/.004))), TB, .0022, 80000)
half('tl', 'tailglow', lambda x, y, z: I(licht(x, y, z), rot(x, y, z)+.003, slab(base(x, y, z), -.026, -.012), r=.0015), TB, .0020, 90000)
half('tlrahmen', 'red', lambda x, y, z: I(slab(licht(x, y, z), .0005, .0030), rot(x, y, z), slab(base(x, y, z), -.030, -.010), r=.001), TB, .0020, 70000)
half('tlfeld', 'rauch', lambda x, y, z: I(fIN(y, z)+.0105, slab(base(x, y, z)-.35*(z-1.078), -.030, -.0215-.0018*(abs((z+5) % .0075-.00375)/.00375))), TB, .0020, 40000)
half('tlfeldrand', 'gloss', lambda x, y, z: I(slab(fIN(y, z), -.0115, .0022), slab(base(x, y, z)+.5*np.maximum(-fIN(y, z), 0), -.034, -.0120), r=.0015), TB, .0020, 50000)
half('tlklar', 'lampglass', lambda x, y, z: I(fIN(y, z)+.0015, slab(base(x, y, z), -.0095, -.0002)), TB, .0030, 16000, nfun=base)
half('tlglass', 'tailglass', lambda x, y, z: I(fTL(x, y, z)+.0008, -feld(x, y, z)-.0015, slab(base(x, y, z), -.0095, -.0002)), TB, .0030, 40000, nfun=base)
half('tlrim', 'gloss', lambda x, y, z: I(slab(fTL(x, y, z), -.0012, .0045), slab(base(x, y, z), -.012, .0006)), TB, .0024, 50000, nfun=base)
half('griffleiste', 'gloss', lambda x, y, z: I(slab(z, 1.052, 1.066), y-.372, slab(base(x, y, z), -.010, .0030), x+3.5, r=.003), ((-3.95, -3.8), (0, .38), (1.04, 1.08)), .0028, 9000)
half('reflektor', 'red', lambda x, y, z: I(fREF(y, z)+.0015, slab(base(x, y, z), -.008, .0005), x+3.3, r=.001), ((-3.95, -3.5), (.67, .83), (.61, .67)), .0024, 12000)
HB = ((-4.04, -3.36), (0, 1.04), (.25, .57)); HR = ((-3.96, -3.55), (.53, .84), (.31, .48))
half('einsatz', 'gloss', lambda x, y, z: I(fVAL(y, z), slab(base(x, y, z), -.012, .0045), -(fDIF(y, z)-.001), K.AR+.035-np.hypot(x+WB, z-R), x+3.36, r=.0025), HB, .0032, 90000, nfun=base)
half('rohrkasten', 'black', lambda x, y, z: (lambda q, b: I(np.minimum(I(q+.0005, slab(b, -.112, -.098)), I(abs(q+.0015)-.0035, slab(b, -.112, -.002))), x+3.5))(fDIF(y, z), base(x, y, z)), HR, .0036, 24000)
half('rohrkragen', 'gloss', lambda x, y, z: I(slab(fDIF(y, z), -.0035, .0085), slab(base(x, y, z), -.030, .0110), x+3.5, r=.0035), HR, .0024, 50000)
half('diffusor', 'carbon', lambda x, y, z: I(P2([(-.02, .438, 0), (.455, .436, .025), (.548, .330, .020), (.40, .318, .02), (.20, .318, .02), (.17, .304, .02), (-.02, .304, 0)])(y, z), slab(base(x, y, np.maximum(z, .355))+.25*np.maximum(z-.355, 0), -.020, .024), x+3.5, r=.004), HB, .0032, 50000)      # Platte in der Mitte
half('diffrippen', 'gloss', lambda x, y, z: I(mn([rect(abs(y)-.10*(z-.37), z, c, .368, .0110-.06*np.maximum(.37-z, 0), .050, .008) for c in (.205, .390)]), slab(base(x, y, np.maximum(z, .355))+.25*np.maximum(z-.355, 0), -.004, .060-.34*np.maximum(z-.345, 0)), x+3.5, r=.003), ((-4.06, -3.7), (.17, .43), (.31, .43)), .0024, 30000)
K.lippe('heckflap', -4.05, -3.42, lambda x, y: -.12+.152*st(abs(y), .47, .56), lambda x, y: .010+.016*st(abs(y), .70, .92), bb=((-4.06, -3.40), (.45, 1.04), (.24, .42)))
half('sensorsh', 'black', lambda x, y, z: I(np.hypot(abs(y)-.305, z-.523)-.0105, slab(base(x, y, z), -.004, .0018), x+3.3), ((-3.99, -3.7), (.28, .33), (.50, .55)), .0024, 5000)
half('auspuff', 'gun', lambda x, y, z: I(slab(fEND(y, z), -.0075, 0), slab(base(x, y, z), -.085, .0100), x+3.5, r=.0025), HR, .0022, 60000)
half('auspuffrohr', 'gun', lambda x, y, z: I(slab(mn([np.hypot(abs(y)-c, z-.396-.05*(c-.68)) for c in (.625, .745)]), .0290, .0325), slab(base(x, y, z), -.098, -.055), x+3.5), HR, .0024, 20000)
half('auspuffloch', 'black', lambda x, y, z: I(fEND(y, z)+.004, slab(base(x, y, z), -.092, -.084), x+3.5), HR, .0035, 8000)
# ---------- Elektro-Ausfuehrung: x5m({ ev: true }) zeigt diese Teile und blendet Grilllamellen, Auspuff, Tank und Motor aus ----------
rille = lambda z: np.minimum(abs(z-.765), abs(z-.835))
half('evgrill', 'paint', lambda x, y, z: I(fGR(y, z)+.0135, slab(base(x, y, z)+.0045*(1-st(rille(z), .0015, .0060)), -.030, -.0045), .5-x, r=.002), GB, .0026, 60000)      # geschlossene Blende mit zwei feinen Sicken
half('evheck', 'gloss', lambda x, y, z: I(fDIF(y, z)-.004, slab(base(x, y, z)+.004*(1-st(abs(fDIF(y, z)+.016), .0010, .0040)), -.020, .0052), x+3.5, r=.002), HR, .0024, 40000)      # Blende statt der Endrohre
half('_evakku', 'silver', lambda x, y, z: box(x, y, z, (-1.47, 0, .300), (.86, .66, .060-.006*(1-st(abs((x+10.02) % .172-.086), .002, .008))), .02), ((-2.36, -.58), (0, .69), (.22, .38)), .0070, 24000)
for n, cx in (('v', 0.), ('h', -WB)): half('_evmotor'+n, 'engine', lambda x, y, z: U(I(np.hypot(x-cx, z-R)-.125+.006*(abs((y+5) % .030-.015) < .004), y-.22, r=.012), I(np.hypot(x-cx, z-R)-.075, y-.34, r=.01), box(x, y, z, (cx, 0, R+.17), (.14, .16, .045), .02)), ((cx-.16, cx+.16), (0, .36), (R-.14, R+.23)), .0060, 16000)
half('_evkabel', 'glow', lambda x, y, z: U(tube(x, y, z, [(.02, .10, R+.17), (-.30, .10, .40), (-.62, .10, .32)], .014), tube(x, y, z, [(-WB-.02, .10, R+.17), (-2.60, .10, .42), (-2.32, .10, .32)], .014)), ((-WB-.05, .05), (.07, .13), (.28, .60)), .0050, 6000)
K.innenleben(-.045, .155, .11)
K.fertig()
