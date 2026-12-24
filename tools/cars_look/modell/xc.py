"""Zweites Auto der Serie: grosses SUV, Form nach Alis Bildern vom 24.12.2026 (4.953 x 1.958 x 1.776 m, Radstand 2.984, 22-Zoll-Raeder), ohne Emblem, Namen und Schriftzug.
Grill, Scheinwerfer und Ruecklicht sind eigene Entwuerfe (Ali 24.12.: Ja), nicht zum Vorbild zurueckbauen.
Masse: technisches Datenblatt, Massblatt der Baureihe und Ablesen an den Bildern; Form komplett selbst gebaut.
Bauen: /opt/b/bin/python xc.py [--schnell] [--noao]  (schreibt xc.bin/.json)"""
from karosse import *
WB = 2.984; C = CubicSpline; R = .375; AR = .455
# ---------- Blechhaut ----------
ZL1 = kurve((.30, .990), (0, 1.030), (-.50, 1.060), (-1.7, 1.110), (-2.8, 1.150), (-3.7, 1.165))      # Schulterlinie von der Lampe bis zum Ruecklicht
ZL2 = kurve((-.50, .570), (-1.2, .588), (-2.50, .615))      # Kante unten an den Tueren, darunter eingezogen
kreis = lambda x, z: np.minimum(np.hypot(x, z-R), np.hypot(x+WB, z-R))
def falten(x, z):
    t = z-ZL1(x); k = st(x, -3.78, -3.4)*(1-st(x, -.35, .25)); w = -k*.0070*np.where(t < 0, (1-np.exp(t/.012))*np.exp(t/.10), 0)-k*.012*st(t, 0, .10)
    t = z-ZL2(x); k = st(x, -2.52, -2.36)*(1-st(x, -.62, -.50)); w = w-k*.0150*np.where(t < 0, (1-np.exp(t/.010))*np.exp(t/.22), 0)
    w = w-.045*st(-x, 3.35, 3.95)*st(z, .90, 1.16)
    return w+.0150*(1-st(kreis(x, z), .560, .578))*st(z, .30, .42)      # aufgesetzter Radlauf mit scharfer Kante
T0 = kurve((1.05, .60), (.93, .86), (.88, .915), (.82, .950), (.75, .983), (.65, 1.022), (.55, 1.053), (.45, 1.080), (.35, 1.104), (.20, 1.138), (0, 1.170), (-.20, 1.200), (-.32, 1.212), (-.42, 1.206), (-.60, 1.182), (-.90, 1.176), (-1.5, 1.200), (-2.2, 1.226), (-2.9, 1.254), (-3.3, 1.280), (-3.6, 1.272), (-3.8, 1.238), (-3.92, 1.215), (-4.0, 1.180), (-4.1, 1.10))
YK = kurve((.80, .500), (.55, .535), (.20, .570), (-.10, .605), (-.35, .680))
def oben(x, y):
    y = abs(y); v = st(x, -.72, -.45); t = y-YK(x); h = T0(x)-(.020*v+.022*(1-v))*(y/.80)**2.2-v*(.040*st(y, .62, .76)+.125*st(y, .74, .99))-(1-v)*(1-st(x, -3.70, -3.30))*.03*st(y, .55, .95)
    return h+v*(1-st(x, .55, .84))*(.0100*st(-t, -.010, .030)-.0050*st(-t, .05, .35))
N0 = kurve((.10, .50), (.22, .62), (.275, .72), (.300, .790), (.330, .848), (.370, .870), (.45, .880), (.52, .880), (.57, .874), (.62, .880), (.68, .888), (.80, .887), (.88, .883), (.92, .876), (.955, .858), (1.0, .82), (1.06, .74), (1.15, .60))
NY = kurve((0, 0), (.20, .005), (.40, .020), (.48, .038), (.55, .080), (.70, .180), (.80, .262), (.86, .335), (.90, .400), (.94, .51), (.98, .75), (1.02, 1.1), (1.15, 1.9))
def bugz(y, z): return .012*(1-st(z, .575, .600))*st(z, .50, .56)*(1-st(y, .74, .84))
H0 = kurve((.10, 3.60), (.25, 3.74), (.32, 3.88), (.355, 3.965), (.39, 3.998), (.44, 4.012), (.50, 4.046), (.58, 4.058), (.625, 4.060), (.65, 4.050), (.70, 4.024), (.74, 4.004), (.85, 3.990), (.95, 3.974), (1.05, 3.955), (1.15, 3.940), (1.22, 3.918), (1.30, 3.862), (1.40, 3.78))
HY = kurve((0, 0), (.20, .010), (.35, .030), (.50, .058), (.60, .080), (.68, .104), (.74, .140), (.79, .195), (.83, .265), (.87, .355), (.90, .44), (.93, .58), (.96, .76), (1.0, 1.05), (1.15, 1.9))
def heckz(y, z):
    m = 1-st(y, .615, .690); zk = .872+.045*st(y, .35, .66)
    w = m*(.046*st(z, 1.108, 1.116)*(1-st(z, 1.180, 1.225))-.022*st(z, .716, .728)*(1-st(z, .73, .90))+.009*st(z, zk-.05, zk)*(1-st(z, zk, zk+.10)))
    w = w+st(z, 1.13, 1.20)*(1-st(y, .74, .84))*np.maximum(0, dachheck(y, z)-(H0(z)-HY(y)+w))      # Heckecke folgt ueber der Klappkante dem Dachaufbau, sonst wird die Saeule roh abgeschnitten
    return w-.030*(1-st(y, .735, .775))*st(z, .372, .392)*(1-st(z, .455, .474))      # Klappe mit Abrisskante, Mulde unten im Stossfaenger
RH = kurve((-.20, 1.045), (-.32, 1.120), (-.45, 1.207), (-.60, 1.302), (-.80, 1.428), (-1.0, 1.545), (-1.1, 1.597), (-1.2, 1.638), (-1.35, 1.681), (-1.5, 1.706), (-1.7, 1.728), (-2.0, 1.745), (-2.4, 1.752), (-2.8, 1.746), (-3.1, 1.732), (-3.3, 1.712), (-3.42, 1.682), (-3.52, 1.625), (-3.66, 1.522), (-3.78, 1.405), (-3.88, 1.285), (-3.95, 1.20), (-4.02, 1.10), art=C)
def dach(x, y): return RH(x+(.130*st(x, -2.0, -1.2)-.035*(1-st(x, -3.5, -2.8)))*(abs(y)/.68)**2)-.022*(abs(y)/.55)**2.4
_xr = np.linspace(-4.02, -3.2, 400); _zr = RH(_xr); dachheck = lambda y, z: -np.interp(np.minimum(z, 1.66)+.022*(y/.55)**2.4, _zr, _xr)-.035*(y/.68)**2+.002+.010*st(z, 1.275, 1.325)      # Laenge des Dachaufbaus hinten
Z = lambda L: [(p[0], p[1]-.015, *p[2:]) for p in L]      # an den Bildern abgelesen, Auto steht dort 15 mm hoeher
K = Karosse('xc', WB=WB, R=R, AR=AR, fluss=.030, TR=.815, L_v=.905, L_h=4.066, H=1.775, gurt=1.165, boden=.43, koffer=(-3.80, -3.10), kab=(-.45, -3.60), gx=(-3.965, -.30), rund=(.045, .040, .022, .055), radlauf=(.004, .004), schalez=.36, topf='dark', bugz=bugz, heckz=heckz,
    Wb=kurve((.95, .74), (.80, .835), (.65, .898), (.50, .932), (.35, .945), (.20, .950), (0, .950), (-.40, .948), (-.70, .948), (-1.6, .952), (-2.4, .950), (-3.0, .952), (-3.3, .944), (-3.5, .922), (-3.65, .893), (-3.80, .850), (-3.95, .79), (-4.1, .70), art=C),
    Ws=kurve((.05, -.18), (.20, -.080), (.28, -.030), (.36, -.012), (.45, -.006), (.60, 0), (.85, 0), (1.0, -.004), (1.08, -.012), (1.14, -.030), (1.18, -.052), (1.25, -.110), (1.40, -.24)),
    falten=falten, oben=oben, N0=N0, NY=NY, nk=lambda z: 1+.30*st(z, .80, .98), H0=H0, HY=HY, dach=dach,
    unten=kurve((.9, .300), (.80, .285), (.60, .290), (.44, .300), (-2.5, .312), (-3.4, .322), (-3.7, .352), (-3.9, .372), (-4.1, .385)),
    Gb=kurve((-.20, .815), (-.65, .862), (-1.1, .874), (-1.8, .878), (-2.6, .860), (-3.0, .842), (-3.4, .806), (-3.7, .762), (-4.0, .700), art=C), tumble=kurve((1.0, 0), (1.14, .002), (1.20, .010), (1.25, .024), (1.30, .044), (1.40, .082), (1.50, .122), (1.60, .168), (1.65, .195), (1.70, .228), (1.90, .38)),
    scheiben=[rpoly(Z([(-.790, 1.185, .012), (-1.655, 1.220, .010), (-1.752, 1.640, .02), (-1.55, 1.622, .3), (-1.35, 1.585, .3), (-1.15, 1.500, .3), (-.95, 1.365, .3), (-.800, 1.240, .03)])), rpoly(Z([(-1.860, 1.228, .010), (-2.50, 1.246, .3), (-3.00, 1.270, .3), (-3.29, 1.304, .06), (-3.385, 1.345, .04), (-3.350, 1.425, .10), (-3.205, 1.580, .12), (-3.10, 1.645, .12), (-2.95, 1.664, .3), (-2.4, 1.672, .5), (-1.955, 1.668, .02)]))],
    front=(1.240, 1.632, .738, .612, .050, (-1.40, -.28)), heck=(1.190, 1.595, .640, .562, .040, (-4.02, -3.40)))
base, gh, half, full, M = K.base, K.gh, K.half, K.full, K.M; haut = lambda x, y, z: np.minimum(base(x, y, z), gh(x, y, z))
# ---------- Umrisse von vorn ----------
fGR = P2([(-.02, .926, 0), (.497, .924, .010), (.540, .888, .008), (.498, .768, .020), (.452, .738, .030), (-.02, .728, 0)])      # flaches Sechseck
fLOW = P2([(-.02, .508, 0), (.500, .507, .05), (.752, .454, .010), (.728, .374, .020), (.520, .334, .025), (.445, .364, .03), (-.02, .369, 0)])      # breiter Einlass unten
fSEI = P2([(.738, .745, .010), (.835, .760, .02), (.866, .738, .016), (.866, .512, .015), (.846, .492, .012), (.818, .502, .010), (.738, .588, .012)])      # senkrechte Lufteinlaesse aussen
_hv = P2([(.499, .930, .004), (.62, .946, .05), (.850, .974, .010), (1.05, .980, 0), (1.05, .858, 0), (.800, .856, .03), (.660, .868, .05), (.540, .884, .006), (.499, .902, .004)]); _hs = PX([(1.0, 1.02, 0), (.55, .978, .04), (.425, .966, .012), (.374, .950, .006), (.490, .846, .015), (.62, .820, .04), (1.0, .79, 0)])
def fHL(x, y, z, g=0.): return np.maximum(I(_hv(y, z), _hs(x, z), r=.008), -(fGR(y, z)-.0015))-g
K.lampe = lambda x, y, z: np.minimum(fHL(x, y, z), fGR(y, z)-.010)
# ---------- Umrisse von hinten ----------
_tv = P2([(-.02, 1.096, 0), (.60, 1.098, .3), (1.05, 1.102, 0), (1.05, .946, 0), (.800, .944, .02), (.640, .956, .020), (.560, 1.040, .030), (-.02, 1.048, 0)])      # schmales Band ueber die ganze Breite, aussen hoeher
_ts = PX([(-4.3, 1.20, 0), (-3.640, 1.20, .02), (-3.700, .940, .008), (-4.3, .880, 0)])
def fTL(x, y, z, g=0.): return I(_tv(y, z), np.where(abs(y) > .70, _ts(x, z), -1.), x+3.38, r=.004)-g
fREF = P2([(.505, .636, .003), (.800, .636, .012), (.838, .606, .006), (.530, .602, .004)])
vorn = lambda f: lambda x, y, z: I(f(y, z), .20-x); hint = lambda f: lambda x, y, z: I(f(y, z), x+3.4)
K.mulden = [(vorn(fLOW), .070, .006), (vorn(fSEI), .045, .006), (vorn(fGR), .065, .004), (fHL, .085, .0025), (fTL, .046, .0025), (hint(fREF), .012, .002)]
K.ruecklicht = fTL
K.rohbau(560000)
# ---------- Front ----------
NB = ((.18, .92), (0, .95), (.30, .78)); GB = ((.62, .92), (-.56, .56), (.64, .95)); GH = ((.62, .92), (0, .56), (.64, .95)); loch = lambda y, z: mn([fLOW(y, z), fSEI(y, z)])
half('intakebox', 'black', lambda x, y, z: (lambda q, b: I(U(I(q-.002, slab(b, -.068, -.054)), I(abs(q)-.0035, slab(b, -.068, -.006))), .20-x))(loch(y, z), base(x, y, z)), NB, .0045, 60000)
half('schuerzenkante', 'gloss', lambda x, y, z: I(slab(loch(y, z), -.0060, .0010), slab(base(x, y, z), -.030, .0012), .20-x, r=.0015), NB, .0024, 110000, nfun=base)
half('untergitter', 'gloss', lambda x, y, z: I(fLOW(y, z)+.003, U(mn([abs(y-c)-.0028 for c in (.066, .198, .338)]), mn([abs(z-c)-.0022 for c in (.468, .430)])), y-.438, slab(base(x, y, z), -.050, -.034)), ((.5, .90), (0, .45), (.35, .52)), .0020, 40000)
half('untertasche', 'black', lambda x, y, z: I(fLOW(y, z)+.002, abs(y-.443)-.004, slab(base(x, y, z), -.056, -.010)), ((.5, .90), (.43, .46), (.35, .52)), .0024, 8000)
zu = lambda y: .392+.022*st(y, .42, .74)
half('unterleiste', 'chrome', lambda x, y, z: I(fLOW(y, z)+.004, abs(z-zu(y))-.0042, slab(base(x, y, z), -.030, -.010), r=.0015), ((.4, .90), (0, .76), (.37, .43)), .0020, 40000)
half('unterblende', 'gun', lambda x, y, z: I(fLOW(y, z)+.004, z-zu(y)+.006, .47-y, slab(base(x, y, z)-.3*(z-.36), -.030, -.018)), ((.4, .90), (.46, .76), (.32, .42)), .0024, 16000)
half('sensorv', 'black', lambda x, y, z: I(U(I(np.hypot(y-.384, z-.449)-.0105, slab(base(x, y, z), -.036, -.024)), I(rect(y, z, .386, .449, .050, .018, .002), slab(base(x, y, z), -.040, -.030))), .5-x), ((.7, .89), (.33, .44), (.42, .48)), .0024, 8000)
lam = lambda y, z: abs((z+.25*np.maximum(y-.800, 0)-.20*np.maximum(y-.812, 0)+5) % .0300-.0150)      # Lamellen in den Seiteneinlaessen
half('seitlamellen', 'black', lambda x, y, z: I(fSEI(y, z)+.004, slab(base(x, y, z)+.6*((z+5) % .0300-.0150), -.040, -.014), lam(y, z)-.0105, y-.836, r=.002), ((.18, .75), (.72, .85), (.48, .77)), .0022, 60000)
half('seitgrund', 'gloss', lambda x, y, z: I(fSEI(y, z)+.003, slab(base(x, y, z), -.044, -.030)), ((.18, .75), (.72, .89), (.48, .77)), .0032, 16000)
half('seitklinge', 'chrome', lambda x, y, z: I(P2([(.842, .742, .003), (.858, .738, .004), (.858, .512, .003), (.850, .512, .003), (.850, .668, .006), (.842, .682, .006)])(y, z), slab(base(x, y, z), -.026, -.004), r=.002), ((.18, .70), (.83, .87), (.50, .75)), .0018, 16000)
# Grill: kurze, versetzte Querstege wie Mauerwerk (eigener Entwurf)
ZR = .0310; reihe = lambda z: np.floor((z-.7315)/ZR); steg = lambda y, z, h, w: I(abs((z-.7315) % ZR-ZR/2)-h, abs((y+5.04+.042*(reihe(z) % 2)) % .084-.042)-w, r=.002)

full('grillebars', 'chrome', lambda x, y, z: I(fGR(y, z)+.008, slab(base(x, y, z), -.028, -.007), steg(y, z, .0050, .0330), .5-x, r=.0015), GB, .0021, 220000)
full('grillestege', 'gloss', lambda x, y, z: I(fGR(y, z)+.004, slab(base(x, y, z), -.046, -.014), steg(y, z, .0085, .0375), .5-x), GB, .0030, 90000)
half('grilleback', 'black', lambda x, y, z: I(fGR(y, z)+.003, slab(base(x, y, z), -.060, -.050), .5-x), GH, .0045, 12000)
half('grilleframe', 'gloss', lambda x, y, z: I(slab(fGR(y, z), -.0090, .0010), slab(base(x, y, z), -.040, .0020), .5-x, r=.002), GH, .0022, 90000)
half('grillerahmen', 'chrome', lambda x, y, z: I(slab(fGR(y, z), -.0010, .0085), slab(base(x, y, z), -.014, .0045), z-.800, .5-x, r=.0030), GH, .0022, 90000)
half('schlepp', 'seam', lambda x, y, z: I(abs(P2([(.638, .816, .006), (.676, .816, .006), (.704, .772, .008), (.646, .766, .008)])(y, z))-.0013, abs(base(x, y, z))-.0030, .3-x), ((.4, .89), (.62, .72), (.75, .83)), .0020, 6000)
# ---------- Scheinwerfer: zwei Lichtlinien uebereinander, dazwischen drei Linsen (eigener Entwurf) ----------
LB = ((.30, .90), (.49, .96), (.81, 1.0)); innen = lambda x, y, z: fHL(x, y, z)+.0035; tief = .075
_l1 = P2([(.524, .922, .002), (.62, .934, .05), (.862, .960, .003), (.862, .948, .003), (.62, .922, .05), (.524, .911, .002)]); _l2 = P2([(.640, .886, .002), (.800, .877, .05), (.862, .877, .003), (.862, .866, .003), (.800, .866, .05), (.640, .876, .002)])
tkante = lambda y, z: np.minimum(_l1(y, z), _l2(y, z)); LIN = [(.694, .9045), (.750, .9075), (.806, .9105)]
half('lampbox', 'black', lambda x, y, z: (lambda q, b: I(U(I(q-.002, slab(b, -tief-.004, -tief+.008)), I(abs(q)-.0030, slab(b, -tief, -.003)))))(fHL(x, y, z), base(x, y, z)), LB, .0036, 60000)
half('lampwanne', 'gloss', lambda x, y, z: I(innen(x, y, z), slab(base(x, y, z), -.050, -.042)), LB, .0030, 60000)
half('lamprillen', 'gun', lambda x, y, z: I(innen(x, y, z)+.002, slab(base(x, y, z), -.042, -.030), abs((z+5) % .0070-.0035)-.0010, U(y-.660, .838-y), .003-tkante(y, z)), LB, .0016, 60000)      # feine waagerechte Rippen innen und aussen
half('led', 'led', lambda x, y, z: I(tkante(y, z), innen(x, y, z)+.001, slab(base(x, y, z), -.026, -.010), r=.001), LB, .0017, 120000)
half('ledfuss', 'black', lambda x, y, z: I(slab(tkante(y, z), .0004, .0034), innen(x, y, z), slab(base(x, y, z), -.042, -.012)), LB, .0020, 60000)
half('lampmodul', 'chrome', lambda x, y, z: I(mn([slab(rect(y, z, a, b, .0205, .0140, .005), -.0022, 0) for a, b in LIN]), innen(x, y, z)+.001, slab(base(x, y, z), -.044, -.017)), LB, .0016, 30000)
half('lamplens', 'lens', lambda x, y, z: I(mn([rect(y, z, a, b, .0180, .0115, .004) for a, b in LIN]), slab(base(x, y, z), -.042, -.024), innen(x, y, z)+.003), LB, .0018, 40000)
half('lamprim', 'gloss', lambda x, y, z: I(abs(fHL(x, y, z))-.0035, slab(base(x, y, z), -.012, .0012), r=.0015), LB, .0024, 44000, nfun=base)
half('lampglass', 'lampglass', lambda x, y, z: I(fHL(x, y, z)+.0015, slab(base(x, y, z), -.0095, -.0005)), LB, .0035, 24000, nfun=base)
# ---------- Radlaeufe, Schweller ----------
w_ = lambda x, z, g: kreis(x, z)-AR-g
half('archlip', 'paint', lambda x, y, z: I(w_(x, z, .014), -K.wells(x, z)-.003, slab(base(x, y, z), -.016, .0026), np.where(x < -WB, .345, .310)-z, .5-y, r=.0025), ((-WB-.50, .50), (.62, 1.05), (.29, .87)), .0032, 100000)
half('radfuge', 'seam', lambda x, y, z: I(abs(kreis(x, z)-.518)-.0016, abs(base(x, y, z))-.0025, .425-z, .6-y), ((-WB-.54, .54), (.7, 1.05), (.41, .91)), .0024, 60000)
half('schwellerfuge', 'seam', lambda x, y, z: I(abs(z-.347-.013*(-x-.6)/1.9)-.0020, abs(base(x, y, z))-.0025, slab(x, -2.505, -.60), .6-y), ((-2.52, -.58), (.7, 1.0), (.33, .38)), .0026, 14000)
half('skirt', 'black', lambda x, y, z: I(slab(x, -2.49, -.47), slab(z, .285, .335), base(x, y, np.maximum(z, .42))+.10, .6-y), ((-2.50, -.46), (.7, .97), (.21, .34)), .006, 9000)
half('heckunten', 'black', lambda x, y, z: I(slab(z, .325, .405), base(x, y, np.maximum(z, .52))+.110, x+3.44), ((-4.03, -3.42), (0, .92), (.25, .41)), .006, 9000)
half('schwellerpaint', 'paint', lambda x, y, z: I(slab(x, -2.50, -.46), slab(z, .300, .322), slab(base(x, y, np.maximum(z, .345)), -.030, .010), .6-y, r=.004), ((-2.52, -.44), (.8, 1.0), (.29, .34)), .0034, 24000)      # Kante unter den Tueren
LE = PX([(-.640, .392, .010), (-.728, .452, .012), (-2.315, .497, .015), (-2.385, .470, .006), (-2.372, .458, .006), (-2.300, .455, .010), (-.760, .412, .010), (-.690, .388, .010)])
half('schwellerchrom', 'chrome', lambda x, y, z: I(slab(LE(x, z), -.0110, 0), slab(base(x, y, z), -.006, .0105), .6-y, r=.0025), ((-2.41, -.62), (.8, 1.0), (.37, .51)), .0024, 60000)
half('schwellerleiste', 'gun', lambda x, y, z: I(LE(x, z)+.0065, slab(base(x, y, z), -.006, .0065), .6-y, r=.002), ((-2.41, -.62), (.8, 1.0), (.37, .51)), .0030, 24000)
# ---------- Fenster, Leisten, Fugen ----------
CHR = rpoly(Z([(-.640, 1.166, .010), (-1.70, 1.206, .3), (-2.50, 1.232, .3), (-3.00, 1.255, .3), (-3.31, 1.288, .06), (-3.415, 1.335, .045), (-3.385, 1.440, .10), (-3.225, 1.608, .12), (-3.115, 1.672, .12), (-2.95, 1.690, .3), (-2.4, 1.699, .5), (-1.80, 1.692, .5), (-1.55, 1.672, .4), (-1.35, 1.632, .3), (-1.15, 1.548, .3), (-.95, 1.412, .4), (-.75, 1.262, .2)]))
half('chromline', 'chrome', lambda x, y, z: I(slab(poly(x, z, CHR), 0, .0115), slab(gh(x, y, z), -.004, .0070), .4-y, r=.0015), ((-3.45, -.60), (.4, .95), (1.13, 1.72)), .0026, 100000, nfun=gh)
half('bpillar', 'gloss', lambda x, y, z: I(U(I(x+1.648+.235*(z-1.205), -x-1.868-.125*(z-1.213)), slab(x+.14*(z-1.23), -2.500, -2.448), slab(x+2.755-.38*(z-1.25), -.060, .034), I(x+.830+.10*(z-1.17), -.64-x)), poly(x, z, CHR)-.001, slab(z, 1.14, 1.69), slab(gh(x, y, z), -.010, .0015), .4-y), ((-2.90, -.62), (.4, .95), (1.13, 1.70)), .0036, 40000, nfun=gh)
K.fuge('d1', Z([(-.628, 1.158), (-.576, 1.080), (-.562, .95), (-.560, .80), (-.566, .62), (-.585, .48), (-.606, .362)])); K.fuge('d2', Z([(-1.735, 1.208), (-1.702, 1.130), (-1.686, 1.0), (-1.672, .82), (-1.674, .62), (-1.688, .372)])); K.fuge('d4', Z([(-2.788, 1.242), (-2.816, 1.165), (-2.812, 1.02), (-2.800, .885)]))
K.fuge('d5', Z([(-2.478, .455), (-2.492, .378)]))
half('tuerfuge', 'seam', lambda x, y, z: I(abs(x+1.768-.20*(z-1.40))-.0016, slab(gh(x, y, z), -.002, .0024), poly(x, z, CHR), .4-y), ((-1.84, -1.70), (.5, .95), (1.18, 1.69)), .0024, 8000)
K.fuge('stossv', Z([(.385, .885), (.350, .862), (.318, .845)])); K.fuge('stossh', Z([(-3.700, .948), (-3.640, .885), (-3.560, .858), (-3.345, .803)])); K.fuge('stossu', Z([(-3.482, .556), (-3.62, .580), (-3.80, .612)]))
K.fuge('haubenfuge', Z([(-.490, 1.180), (-.440, 1.130), (-.360, 1.098), (-.20, 1.082), (0, 1.062), (.20, 1.030), (.32, 1.002), (.375, .985)]))
HK = rpoly([(-.3, .722, 0), (.552, .722, .012), (.632, .786, .02), (.668, .95, .10), (.668, 1.15, .05), (.655, 1.24, .1), (.618, 1.6, 0), (-.3, 1.6, 0)])
half('hatch', 'seam', lambda x, y, z: I(abs(poly(abs(y), z, HK))-.0030, abs(haut(x, y, z))-.0045, x+3.40, z-1.585, .004-fTL(x, y, z)), ((-4.07, -3.38), (0, .70), (.71, 1.60)), .0025, 50000)
half('hecklippe', 'seam', lambda x, y, z: I(abs(z-1.109)-.0030, abs(base(x, y, z))-.0045, y-.668), ((-4.05, -3.75), (0, .70), (1.10, 1.12)), .0024, 9000)
half('glasrand', 'paint', lambda x, y, z: I(slab(gh(x, y, z), -.006, .010), z-1.224+.036*st(y, .29, .38), 1.150-z, y-.632, r=.004), ((-4.02, -3.80), (0, .64), (1.14, 1.23)), .0030, 16000)      # Klappe greift in der Mitte hoeher in die Scheibe
yr = lambda x: .600-.055*(x+1.25)/-2.0
half('reling', 'chrome', lambda x, y, z: (lambda d: I(slab(x, -3.24, -1.27), np.hypot((y-yr(x))/1.05, (d-.028+.034*st(x, -1.55, -1.27)+.034*(1-st(x, -3.24, -2.98)))/1.0)-.0165))(gh(x, y, z)), ((-3.26, -1.25), (.50, .66), (1.56, 1.82)), .0032, 50000)
half('relingfuss', 'black', lambda x, y, z: I(slab(x, -3.10, -1.42), abs(y-yr(x))-.009, slab(gh(x, y, z), -.002, .020)), ((-3.12, -1.40), (.50, .66), (1.60, 1.80)), .0040, 14000)
PA = lambda x, y, g=0.: rect(x, abs(y), -2.000, 0, .600, .452, .045)-g
half('pano', 'gloss', lambda x, y, z: I(PA(x, y), slab(gh(x, y, z), -.006, .0042)), ((-2.62, -1.38), (0, .47), (1.62, 1.77)), .0040, 30000, nfun=gh)
half('panofuge', 'seam', lambda x, y, z: I(U(abs(PA(x, y))-.0022, I(abs(x+2.03)-.0045, PA(x, y))), slab(gh(x, y, z), -.004, .0048)), ((-2.62, -1.38), (0, .47), (1.62, 1.77)), .0028, 30000)
half('dachfuge', 'seam', lambda x, y, z: I(abs(x+3.300+.10*(y/.6)**2)-.0016, abs(gh(x, y, z))-.0020, 1.60-z), ((-3.45, -3.28), (0, .70), (1.59, 1.73)), .0026, 9000)
full('tankklappe', 'seam', lambda x, y, z: I(abs(rect(x, z, -3.135, 1.030, .092, .068, .022))-.0015, abs(base(x, y, z))-.0025, y+.5), ((-3.25, -3.02), (-1.06, -.8), (.94, 1.12)), .0024, 8000)
full('ladeklappe', 'seam', lambda x, y, z: I(abs(PX([(-.300, 1.022, .02), (-.480, 1.022, .02), (-.480, .876, .02), (-.350, .876, .05), (-.290, .945, .03)])(x, z))-.0013, abs(base(x, y, z))-.0025, .5-y), ((-.50, -.27), (.8, 1.06), (.86, 1.04)), .0024, 8000)
K.griffe([(-1.452, 1.043, -.030), (-2.578, 1.079, -.030)], 'paint', L=.120)
class um:      # Spiegelumriss von der Seite
    p = rpoly(glatt((-.692, 1.215), (-.706, 1.272), (-.768, 1.306), (-.832, 1.312), (-.864, 1.262), (-.862, 1.192), (-.818, 1.166), (-.722, 1.172))); zm = 1.190
    def __new__(c, x, z, g=0.): return poly(x.astype(F), z.astype(F), c.p)-g
K.sbox = ((-.89, -.66), (.86, 1.12), (1.12, 1.35)); K.spiegel(um, .890, 1.082, [(-.720, .860, 1.110), (-.740, .895, 1.125), (-.775, .945, 1.176)], -.842, lambda x, y, z: abs(z-1.262-.10*(y-.99))-.0035)
half('wiper', 'black', lambda x, y, z: U(tube(x, y, z, [(-.520, .660, 1.222), (-.575, .34, 1.288), (-.590, .04, 1.302)], .0070), tube(x, y, z, [(-.565, .62, 1.255), (-.610, .02, 1.318)], .0075), I(np.hypot(x+.505, y-.66)-.017, slab(z, 1.175, 1.235))), ((-.66, -.46), (0, .71), (1.16, 1.35)), .0036, 9000)
half('cowl', 'clad', lambda x, y, z: I(slab(x+.15*(y/.75)**2, -.56, -.440), slab(base(x, y, z), -.022, .004-.004*(abs((y+5) % .022-.011) < .004)), 1.0-z, y-.76), ((-.74, -.42), (0, .78), (1.08, 1.25)), .004, 14000)
FI = rpoly([(-2.950, 1.720, 0), (-3.170, 1.69, 0), (-3.160, 1.785, .012), (-3.095, 1.778, .04)])
full('fin', 'paint', lambda x, y, z: I(poly(x, z, FI), abs(y)-.032+.26*clip(z-1.725, 0, .1), r=.007), ((-3.18, -2.93), (-.05, .05), (1.68, 1.80)), .0030, 9000)
# ---------- Heck ----------
SPO = rpoly([(-3.24, 1.722, 0), (-3.45, 1.694, .5), (-3.660, 1.660, .008), (-3.664, 1.640, .008), (-3.52, 1.596, .03), (-3.24, 1.62, 0)]); spo = lambda x, y, z: poly(x-.075*(abs(y)/.60)**2.6, z+.022*(abs(y)/.55)**2.4, SPO)
half('spoiler', 'paint', lambda x, y, z: I(spo(x, y, z), y-(K.Gb(np.maximum(x, -3.45))-K.tumble(z)-.002-.22*np.maximum(-3.45-x, 0)), -(gh(x, y, z)+.004), r=.004), ((-3.69, -3.22), (0, .70), (1.54, 1.75)), .0036, 40000)
half('bremse3', 'red', lambda x, y, z: I(rect(y, z, 0, 1.612, .30, .0055, .003), slab(gh(x, y, z), -.002, .010), x+3.40), ((-3.66, -3.42), (0, .32), (1.59, 1.63)), .0028, 8000)
half('spoilerunten', 'gloss', lambda x, y, z: I(slab(gh(x, y, z), -.004, .006), slab(z, 1.592, 1.640), y-.560, x+3.42), ((-3.66, -3.42), (0, .57), (1.58, 1.65)), .0036, 10000)
full('heckwischer', 'black', lambda x, y, z: (lambda y: U(I(slab(gh(x, y, z), .003, .018), abs(z-1.268+.075*abs(y+.02))-.010+.010*st(y, .1, .5), slab(y, -.03, .47)), I(rect(y, z, .01, 1.262, .040, .026, .014), slab(gh(x, y, z), -.002, .030))))(-y), ((-3.99, -3.7), (-.49, .06), (1.21, 1.30)), .0030, 9000)
full('kamera', 'black', lambda x, y, z: I(rect(y, z, -.10, 1.020, .013, .011, .003), slab(base(x, y, z), -.008, .012)), ((-4.05, -3.85), (-.12, -.08), (1.00, 1.04)), .0024, 2000)
TB = ((-4.04, -3.50), (0, .93), (.92, 1.12)); rot = lambda x, y, z: fTL(x, y, z)+.0035
BAND = lambda y, z: np.minimum(abs(z-1.072)-.0085, I(abs(z-.9800-.010*st(-y, -.72, -.62))-.0075, .655-y))      # Lichtlinie ueber die ganze Breite, zweite darunter nur aussen (wie vorn)
half('tlbox', 'rotdunkel', lambda x, y, z: (lambda q, b: I(U(I(q-.002, slab(b, -.047, -.036)), I(abs(q)-.0035, slab(b, -.047, -.003)))))(fTL(x, y, z), haut(x, y, z)), TB, .0036, 90000)
half('tlraster', 'rotwanne', lambda x, y, z: I(rot(x, y, z)+.004, abs((abs(y)+5) % .0220-.0110)-.0085, abs((z-.9945) % .0170-.0085)-.0055, slab(z, .9945, 1.0625), .600-y, slab(haut(x, y, z), -.036, -.026)), TB, .0020, 60000)      # Felder zwischen den Linien
half('tl', 'tailglow', lambda x, y, z: I(BAND(y, z), rot(x, y, z)+.002, slab(haut(x, y, z), -.024, -.0125+.0012*(abs((y+5) % .0080-.0040)/.0040))), TB, .0019, 160000)
half('tlrahmen', 'red', lambda x, y, z: I(slab(BAND(y, z), .0005, .0050), rot(x, y, z), slab(haut(x, y, z), -.030, -.016), r=.001), TB, .0022, 80000)
half('tlglass', 'tailglass', lambda x, y, z: I(fTL(x, y, z)+.0008, slab(haut(x, y, z), -.0095, -.0002)), TB, .0030, 60000, nfun=haut)
half('tlrim', 'gloss', lambda x, y, z: I(slab(fTL(x, y, z), -.0012, .0040), slab(haut(x, y, z), -.012, .0006)), TB, .0024, 70000, nfun=haut)
half('heckleiste', 'chrome', lambda x, y, z: I(P2([(-.02, .634, 0), (.478, .634, .003), (.522, .5935, .004), (-.02, .5935, 0)])(y, z), slab(base(x, y, z), -.006, .0035), x+3.6, r=.0015), ((-4.08, -3.9), (0, .54), (.58, .65)), .0024, 24000)
half('heckleiste2', 'chrome', lambda x, y, z: I(abs(z-.5960)-.0032, slab(y, .515, .835), slab(base(x, y, z), -.006, .0040), x+3.5), ((-4.05, -3.6), (.50, .85), (.585, .605)), .0020, 12000)
half('reflektor', 'red', lambda x, y, z: I(fREF(y, z)+.0010, slab(base(x, y, z), -.010, .0005+.0008*(abs((y+5) % .008-.004)/.004)), x+3.4, r=.001), ((-4.05, -3.55), (.49, .85), (.59, .65)), .0022, 24000)
half('sensorsh', 'black', lambda x, y, z: I(abs(np.hypot(y-.770, z-.572)-.0085)-.0016, slab(base(x, y, z), -.004, .0014), x+3.4), ((-4.0, -3.6), (.75, .79), (.55, .59)), .0020, 4000)
half('dunkelglass', 'dunkelglass', lambda x, y, z: I(slab(gh(x, y, z), -.038, -.021), K.wins(x, y, z)-.010, x+1.80), ((-3.99, -1.78), (0, .92), (1.14, 1.70)), .0050, 40000, nfun=gh)      # hintere Scheiben ab Werk dunkel
half('platte_v', 'gun', lambda x, y, z: I(rect(y, z, 0, .588, .267, .061, .006), slab(x, .60, K.xs(0, .588)+.012), .010-(x-K.xs(0, .588)+.004)-.012*(y/.267)**2), ((.80, .92), (0, .28), (.51, .66)), .0030, 6000)
half('platte_h', 'gun', lambda x, y, z: I(rect(y, z, 0, .935, .267, .058, .006), slab(base(x, y, z), -.004, .0045)), ((-4.05, -3.9), (0, .28), (.86, 1.01)), .0030, 6000)
K.innenleben(-.045, .195, .13)
K.fertig()
