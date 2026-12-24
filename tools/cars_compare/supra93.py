"""Toyota Supra RZ / Turbo (A80, 1993): 4515 x 1811 x 1265 mm, Radstand 2550 mm, 235/45 R17 und 255/40 R17.
Seiten-, Front-, Heck- und Draufsicht an einer Masszeichnung gemessen, Querschnitte an einem unabhaengigen Modell geprueft (vorlagen/)."""
import sys, bpy
from scipy.interpolate import PchipInterpolator
from teile import *
FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'; KURSIV = '/usr/share/fonts/truetype/liberation/LiberationSans-BoldItalic.ttf'
M = Model(); WB = 2.550; R = .320; TR = .762; clip = np.clip
def half(name, mat, f, bb, h=.006, tris=None, nfun=None): M.add(name, mat, f, bb, h, 'half', tris=tris, nfun=nfun)
def T(*p): p = np.array(sorted(p), float); g = np.linspace(p[0, 0], p[-1, 0], 1500); v = PchipInterpolator(p[:, 0], p[:, 1])(g); return lambda x: np.interp(x, g, v).astype(F)
def sst(a, b, v): t = clip((v-a)/(b-a), 0, 1); return t*t*(3-2*t)
def S_(d, k): return np.maximum(d, -k)
# ---------- gemessene Kurven (x: Vorderachse = 0, nach vorn positiv) ----------
C = T((1.0, .46), (.95, .505), (.90, .543), (.80, .612), (.70, .664), (.60, .704), (.50, .737), (.40, .765), (.20, .804), (0, .831), (-.20, .850), (-.40, .868), (-.60, .885), (-1.2, .905), (-2.5, .930), (-2.9, .962), (-3.1, .982), (-3.2, .977), (-3.30, .970), (-3.38, .984), (-3.6, .986))
S = T((1.0, .33), (.80, .47), (.70, .535), (.60, .600), (.50, .655), (.40, .697), (.30, .730), (.20, .757), (0, .793), (-.20, .812), (-.40, .828), (-.80, .860), (-1.4, .885), (-2.2, .895), (-2.6, .906), (-2.8, .902), (-3.0, .888), (-3.2, .850), (-3.35, .815), (-3.6, .76))
W = T((1.0, .880), (.60, .885), (.30, .903), (0, .906), (-.40, .898), (-1.0, .887), (-1.8, .888), (-2.2, .900), (-2.5, .907), (-2.9, .905), (-3.6, .895))
Q = T((.15, -.012), (.24, -.004), (.33, -.015), (.40, -.010), (.47, -.001), (.57, 0), (.63, -.002), (.69, -.012), (.76, -.036), (.83, -.075), (.92, -.14), (1.05, -.24))
BY = T((0, .956), (.15, .952), (.30, .938), (.45, .905), (.55, .858), (.65, .775), (.75, .655), (.82, .515), (.87, .32), (.905, 0), (1, -.9))
BU = T((.15, -.02), (.215, -.018), (.26, -.034), (.34, -.024), (.42, 0), (.46, 0), (.50, -.022), (.56, -.075), (.62, -.145), (.70, -.26), (.80, -.44), (1.0, -.80))
HY = T((0, -3.557), (.15, -3.556), (.30, -3.546), (.45, -3.523), (.55, -3.496), (.65, -3.436), (.75, -3.295), (.81, -3.15), (.86, -2.97), (.905, -2.60), (1, -1.9))
HK = T((.15, .20), (.25, .130), (.30, .055), (.35, .015), (.42, .004), (.50, 0), (.545, .004), (.575, .026), (.68, .030), (.725, .022), (.750, .040), (.775, .070), (.86, .112), (.93, .142), (.98, .165), (1.1, .20))
def hw(x, z): return (W(x)+Q(z)).astype(F)
def top(x, y): c, s = C(x), S(x); return (c-(c-s)*clip(abs(y)/.75, 0, 1.3)**2.3).astype(F)
Z0 = T((1.0, .215), (.45, .205), (.36, .200), (-2.2, .195), (-2.92, .235), (-3.3, .285), (-3.6, .33))
def bugx(y, z): return (BY(abs(y))+BU(z)).astype(F)
def heckx(y, z): return (HY(abs(y))+HK(z)).astype(F)
def rund(x, z, c): return np.hypot(x-c, np.where(z > .335, z-.335, (z-.335)*.5))-.366
wells = lambda x, z: np.minimum(rund(x, z, 0), rund(x, z, -WB))
def huelle(x, y, z):
    d = I((z-top(x, y))*.93, (abs(y)-hw(x, z))*.97, r=.125); d = I(d, (x-bugx(y, z))*.68, (heckx(y, z)-x)*.80, r=.030); return I(d, Z0(x)-z, r=.03)
TUER = [(-.710, .862), (-.645, .71), (-.657, .56), (-.735, .285), (-1.84, .285), (-1.945, .40), (-1.995, .57), (-2.020, .79), (-1.985, .872)]
def einlass(x, z): return poly(x, z, rpoly([(-1.52, .432, .01), (-1.98, .385, .03), (-2.055, .420, .03), (-2.055, .468, .03), (-1.99, .486, .03)]))       # Luftoeffnung vor dem Hinterrad
def base(x, y, z):
    d = huelle(x, y, z); a = abs(y); t = clip((-1.55-x)/.50, 0, 1)
    d = d+.030*t*sst(.004, -.022, einlass(x, z))*sst(.7, .8, a)
    d = d+.0045*np.exp(-((z-.305-.02*(x+1.3)**2)/.012)**2)*sst(.7, .8, a)*sst(-.50, -.7, x)*sst(-2.2, -2.0, x)
    w = wells(x, z); return U(d, I(slab(w, -.01, .020), a-hw(x, z)-.006, .75-a, Z0(x)+.03-z, r=.010), r=.022)
maul = lambda y, z: rect(y, z, 0, .345, .395, .060, .045)
nebel = lambda y, z: poly(abs(y), z, rpoly([(.545, .470, .02), (.700, .478, .03), (.690, .345, .04), (.600, .315, .03), (.560, .335, .03)]))
LAMPE = rpoly([(.318, .568, .03), (.52, .540, .1), (.705, .528, .035), (.728, .600, .05), (.655, .682, .05), (.38, .692, .06), (.318, .650, .04)])
lampe = lambda y, z: poly(abs(y), z, LAMPE)
heckl = lambda y, z: poly(abs(y), z, rpoly([(.175, .752, .012), (.655, .752, .030), (.672, .800, .03), (.610, .850, .04), (.300, .856, .05), (.215, .846, .03)]))
nummer = lambda y, z: rect(y, z, 0, .618, .400, .088, .020)
GP = [(-.64, 0, 0), (-.70, .45, .5), (-.95, .68, .22), (-1.4, .700, 1), (-2.2, .70, 1.5), (-2.75, .60, .4), (-3.05, .45, .2), (-3.05, -.5, 0), (-.64, -.5, 0)]
HYb = T((.90, .30), (.70, .305), (.655, .335), (.62, .42), (.55, .53), (.46, .635), (.38, .690), (.25, .735), (-.05, .765), (-.6, .785))
HX = (-.515, .782)
def haubenplan(x, y): a = abs(y); return I(slab(x, HX[0]+.055*(a/.75)**2-.02, HX[1]-.05*a**2), (a-HYb(x))*.75, r=.02)
def body(x, y, z):
    h = huelle(x, y, z); d = S_(base(x, y, z), I(wells(x, z), .47-y))
    d = S_(d, I(lampe(y, z), -.085-h, .25-x, r=.004)); d = S_(d, I(maul(y, z), bugx(y, z)-.085-x, .30-x, r=.014)); d = S_(d, I(nebel(y, z), bugx(y, z)-.050-x, .20-x, r=.012))
    d = S_(d, I(heckl(y, z), x-heckx(y, z)-.040, x+2.9, r=.006)); d = S_(d, I(nummer(y, z), x-heckx(y, z)-.022, x+2.9, r=.012))
    d = S_(d, I(poly(x, abs(y), GP)+.050, x+.80, slab(z, .30, 1.6)))
    d = S_(d, I(slab(x, -.46, .56), y-.53, slab(z, .10, 1.3)))
    return S_(d, I(haubenplan(x, y), top(x, y)-.024-z))
half('body', 'paint', body, ((-3.58, .98), (0, .93), (.18, 1.0)), .0042, 420000)
half('hood', 'paint', lambda x, y, z: I(haubenplan(x, y)+.0025, I((z-top(x, y))*.93, (abs(y)-hw(x, z))*.97, r=.125), (top(x, y)-.018-z)*.93, r=.003), ((-.56, .80), (0, .80), (.54, .90)), .0038, 200000)
S_b = surface_y(lambda x, y, z: base(x, y, z)); wl = .0030
half('wells', 'dark', lambda x, y, z: np.minimum(I(abs(wells(x, z)-.006)-.009, slab(y, .46, .885), huelle(x, y, z)+.012, .24-z), I(wells(x, z), slab(y, .45, .465), .24-z)), ((-WB-.40, .40), (.44, .89), (.22, .72)), .007)
seam(M, 't', S_b, TUER, wl); seam(M, 'kot', S_b, [(.415, .545), (.375, .525)], wl)
half('lippe', 'black', lambda x, y, z: I(x-bugx(y, z)-.004, bugx(y, z)-.10-x, slab(z, .195, .228), .36-x, r=.006), ((.35, .97), (0, .90), (.19, .235)), .004, 16000)
half('schweller', 'black', lambda x, y, z: I(slab(x, -2.17, -.38), slab(z, .180, .222), abs(y)-W(x)+.006, .74-abs(y), r=.008), ((-2.19, -.36), (.73, .91), (.17, .23)), .0045, 7000)
# ---------- Front ----------
H0 = lambda x, y, z, a, b: slab(huelle(x, y, z), a, b)
half('lampgrund', 'gun', lambda x, y, z: I(lampe(y, z)-.003, H0(x, y, z, -.088, -.074), .2-x), ((.28, .92), (.29, .74), (.50, .71)), .0040, 14000)
half('lampblende', 'gloss', lambda x, y, z: I(abs(lampe(y, z)+.002)-.0045, H0(x, y, z, -.085, -.006), .2-x), ((.28, .92), (.29, .74), (.50, .71)), .0032, 30000)
for c, q, r in ((.632, .604, .056), (.512, .612, .056)):
    X = float(np.interp(0, *(lambda g: (huelle(g, np.full_like(g, c), np.full_like(g, q)), g))(np.linspace(.2, 1.0, 400).astype(F)))); n = int(c*1000)
    half(f'refl{n}', 'chrome', lambda x, y, z: I(abs(np.hypot(np.hypot(abs(y)-c, z-q), x-X-.028)-.086)-.0035, np.hypot(abs(y)-c, z-q)-r, x-X+.026), ((X-.10, X), (c-.07, c+.07), (q-.07, q+.07)), .0030, 9000)
    half(f'linse{n}', 'lens', lambda x, y, z: I(np.hypot(np.hypot(abs(y)-c, z-q), (x-X+.055)*1.3)-.026), ((X-.09, X), (c-.04, c+.04), (q-.04, q+.04)), .0026, 5000)
    half(f'lring{n}', 'chrome', lambda x, y, z: np.hypot(np.hypot(abs(y)-c, z-q)-r, x-X+.028)-.0045, ((X-.05, X), (c-.07, c+.07), (q-.07, q+.07)), .0026, 8000)
half('blinker', 'amber', lambda x, y, z: I(rect(abs(y), z, .382, .620, .040, .046, .02), H0(x, y, z, -.060, -.030), .2-x), ((.55, .92), (.33, .43), (.56, .68)), .0030, 6000)
half('lampglas', 'glas_klar', lambda x, y, z: I(lampe(y, z)+.0015, H0(x, y, z, -.0045, -.0005), .2-x), ((.28, .92), (.29, .74), (.50, .71)), .0030, 14000)
half('maulgrund', 'black', lambda x, y, z: I(maul(y, z)-.004, abs(x-bugx(y, z)+.086)-.006), ((.75, .90), (0, .41), (.27, .42)), .004, 8000)
half('maulsteg', 'black', lambda x, y, z: I(maul(y, z)+.004, abs(x-bugx(y, z)+.050)-.012, U(abs(z-.345)-.006, abs((abs(y)+5) % .05-.025)-.0018, abs((z+5) % .02-.01)-.0016)), ((.78, .95), (0, .41), (.27, .42)), .0028, 30000)
half('nebelgrund', 'black', lambda x, y, z: I(nebel(y, z)-.004, abs(x-bugx(y, z)+.050)-.006), ((.55, .92), (.53, .72), (.30, .50)), .004, 6000)
half('nebellampe', 'lens', lambda x, y, z: I(rect(abs(y), z, .632, .425, .046, .030, .02), abs(x-bugx(y, z)+.030)-.010, r=.006), ((.60, .90), (.57, .70), (.38, .47)), .0028, 6000)
half('kennz_f', 'white', lambda x, y, z: I(rect(y, z, 0, .425, .160, .052, .008), slab(x-bugx(0*y, .43+0*z), .002, .010)), ((.94, .98), (0, .17), (.36, .49)), .0032, 2500)
def ovale(y, z, cz, k=1.): e = lambda u, v, a, b: (np.hypot(u/a, v/b)-1)*min(a, b); v = z-cz; return np.minimum.reduce([abs(e(y, v, .046*k, .031*k))-.0030*k, abs(e(y, v, .0165*k, .030*k))-.0026*k, abs(e(y, v-.011*k, .030*k, .0125*k))-.0026*k])
M.add('emblem_f', 'chrome', lambda x, y, z: I(ovale(y, z, .598, .92), H0(x, y, z, -.004, .005), .5-x), ((.72, .92), (-.05, .05), (.56, .64)), .0019, False, tris=9000)
half('markerf', 'amber', lambda x, y, z: I(rect(x, z, .485, .500, .036, .013, .010), H0(x, y, z, -.004, .004), .6-abs(y)), ((.43, .54), (.70, .92), (.48, .52)), .0024, 5000)
half('markers', 'amber', lambda x, y, z: I(rect(x, z, -.535, .728, .021, .015, .008), H0(x, y, z, -.003, .005), .6-abs(y)), ((-.57, -.50), (.80, .92), (.70, .75)), .0022, 3000)
# ---------- Dach ----------
GH = [(-.50, .84), (-.575, .872, .02), (-.80, .986, 2.0), (-1.10, 1.130, 2.5), (-1.30, 1.216, .45), (-1.50, 1.250, .8), (-1.72, 1.264, 1.6), (-2.05, 1.240, 1.8), (-2.40, 1.170, 2.5), (-2.80, 1.070, 2.5), (-3.20, .972, .3), (-3.24, .84)]
TU = T((.80, .800), (.86, .762), (.92, .722), (1.0, .670), (1.08, .616), (1.16, .562), (1.24, .505), (1.30, .455))
def einzug(x): return .125*clip((-2.30-x)/.95, 0, 1)**1.6+.02*clip((x+1.0)/.4, 0, 1)
def gh(x, y, z): return I(poly(x, (z+.050*clip(abs(y)/.55, 0, 1.4)**2.4).astype(F), GH, .02)*.95, (abs(y)-TU(z)+einzug(x))*.86, r=.050)
DW = [(-.865, .925, .02), (-1.140, 1.070, 1.2), (-1.330, 1.150, .8), (-1.600, 1.190, .9), (-1.850, 1.182, .8), (-2.070, 1.140, .4), (-2.225, 1.065, .15), (-2.270, 1.005, .06), (-2.235, .950, .06), (-2.070, .922, .3)]
SAEULE = lambda x, z: abs(x+1.955)-.012
def dlo(x, z, g=0.): return poly(x, z, DW)-g
hf = lambda y, z, g=0.: poly(abs(y), z, rpoly([(-1, .900), (.700, .900, .05), (.520, 1.176, .07), (-1, 1.198)]))-g
hhx = lambda x, y, g=0.: I(slab(x, -3.10, -2.18), abs(y)-.520-.02*clip((x+2.6)*2, -1, 1), r=.12)-g
def wins(x, y, z): return U(I(dlo(x, z), -SAEULE(x, z), .42-abs(y)), I(hf(y, z), slab(x, -1.34, -.56)), I(hhx(x, y), .93-z))
def cab(x, y, z): d = gh(x, y, z); return I(S_(np.maximum(d, -(d+.032)), wins(x, y, z)), .855-z)
half('cab', 'paint', cab, ((-3.24, -.50), (0, .80), (.85, 1.275)), .0050, 200000)
half('gasket', 'black', lambda x, y, z: I(abs(gh(x, y, z)-.0010)-.0048, abs(wins(x, y, z)-.005)-.0100, .895-z), ((-3.16, -.56), (0, .78), (.89, 1.26)), .0036, 90000)
half('saeule', 'gloss', lambda x, y, z: I(dlo(x, z)-.004, SAEULE(x, z)-.002, abs(gh(x, y, z)-.001)-.0045, .42-abs(y)), ((-1.98, -1.93), (.45, .78), (.90, 1.20)), .0034, 5000)
half('glass', 'glass', lambda x, y, z: I(gh(x, y, z)+.009, -(gh(x, y, z)+.029), wins(x, y, z)-.004), ((-3.16, -.54), (0, .78), (.89, 1.26)), .006, 32000, nfun=gh)
half('dachfuge', 'seam', lambda x, y, z: I(U(I(abs(abs(y)-.462)-.0030, slab(x, -2.05, -1.33)), I(abs(x+2.05)-.0030, abs(y)-.462)), abs(gh(x, y, z))-.0028, 1.05-z), ((-2.07, -1.31), (0, .48), (1.1, 1.28)), .0026, 9000)
half('windlauf', 'black', lambda x, y, z: I(slab(x, -.72, -.530+.055*(abs(y)/.75)**2), abs(y)-.700, slab(z, .80, top(x, y)-.004), r=.004), ((-.73, -.46), (0, .75), (.79, .90)), .0046, 9000)
half('wiper', 'black', lambda x, y, z: tube(x, y, z, [(-.545, .08, .895), (-.62, .16, .925), (-.665, .62, .912)], .0060), ((-.69, -.52), (.06, .64), (.87, .945)), .0032)
half('mirror', 'paint', lambda x, y, z: U(I(rect(y, z, .985, .955, .098, .052, .030), -.985-x, x+.870+1.8*(y-.95)**2+5*(z-.955)**2, r=.018), capsule(x, y, z, (-.905, .905, .915), (-.875, .800, .872), .020), r=.014), ((-1.0, -.84), (.77, 1.10), (.84, 1.02)), .0034, 22000)
half('mirrorglass', 'steel', lambda x, y, z: I(rect(y, z, .985, .955, .086, .040, .022), slab(x, -.990, -.981)), ((-1.0, -.97), (.88, 1.09), (.90, 1.01)), .0030, 4000)
half('griff', 'paint', lambda x, y, z: I(rect(x, z, -1.835, .762, .108, .0175, .017), slab(huelle(x, y, z), -.01, .012), .6-abs(y), r=.006), ((-1.96, -1.71), (.74, .92), (.73, .80)), .0030, 12000)
half('griffmulde', 'black', lambda x, y, z: I(rect(x, z, -1.835, .762, .125, .0290, .026), slab(huelle(x, y, z), -.004, .0004), .6-abs(y)), ((-1.98, -1.69), (.74, .92), (.72, .81)), .0030, 9000)
M.add('tank', 'seam', lambda x, y, z: I(abs(rect(x, z, -2.63, .742, .078, .066, .02))-.0024, abs(huelle(x, y, z))-.0025, .5-y), ((-2.73, -2.53), (.70, .95), (.66, .83)), .0026, False, tris=8000)
half('einl', 'black', lambda x, y, z: I(einlass(x, z)+.010, slab(x, -2.05, -1.93), slab(huelle(x, y, z)+.030*clip((-1.55-x)/.5, 0, 1), -.006, .0035), .6-abs(y)), ((-2.07, -1.91), (.80, .92), (.37, .50)), .0028, 6000)
# ---------- Heck: vier runde Leuchten je Seite, grosser Fluegel ----------
half('leuchtgrund', 'gloss', lambda x, y, z: I(heckl(y, z)-.003, abs(x-heckx(y, z)-.034)-.006), ((-3.55, -3.20), (.15, .70), (.73, .88)), .0036, 14000)
for i, (c, m) in enumerate(((.590, 'amber'), (.488, 'red'), (.386, 'red'), (.284, 'lens'))):
    r_ = .042; q = .802
    half(f'rl{i}', m, lambda x, y, z: I(np.hypot(abs(y)-c, z-q)-r_, abs(x-heckx(y, z)-.022)-.008, r=.005), ((-3.54, -3.20), (c-.05, c+.05), (.75, .86)), .0028, 8000)
    half(f'rr{i}', 'chrome', lambda x, y, z: np.hypot(np.hypot(abs(y)-c, z-q)-r_-.002, x-heckx(y, z)-.014)-.0030, ((-3.54, -3.20), (c-.05, c+.05), (.75, .86)), .0024, 9000)
half('leuchtglas', 'glas_klar', lambda x, y, z: I(heckl(y, z)+.002, abs(x-heckx(y, z)-.0015)-.0018), ((-3.55, -3.20), (.15, .70), (.73, .88)), .0028, 12000)
def fluegel(x, y, z):
    a = abs(y); zb = 1.232-.070*clip(a/.60, 0, 1.2)**3; blatt = I(slab(x, -3.455+.05*(a/.6)**2, -3.235), slab(z-zb+.10*clip(-x-3.235, 0, 1)*-.6, -.034, -.004+.0*x), a-.625, r=.014)
    v = clip((z-.86)/.34, 0, 1); fuss = I(slab(x, -3.335-.100*v**1.6, -2.985-.260*v**.9), abs(a-.660+.060*v)-.021, slab(z, .84, 1.200), r=.018); return U(blatt, fuss, r=.045)
half('fluegel', 'paint', fluegel, ((-3.49, -2.94), (0, .72), (.84, 1.27)), .0042, 60000)
half('kofferfuge', 'seam', lambda x, y, z: I(abs(abs(y)-.700+.10*clip((-3.0-x)/.4, 0, 1))-.0026, abs(z-top(x, y))-.0035, slab(x, -3.32, -2.80)), ((-3.34, -2.78), (.55, .72), (.86, 1.0)), .0028, 4000)
half('stossfuge', 'seam', lambda x, y, z: I(abs(z-.728)-.0026, abs(huelle(x, y, z))-.0035, x+3.0), ((-3.56, -2.98), (0, .90), (.71, .74)), .0030, 8000)
half('kennz_h', 'white', lambda x, y, z: I(rect(y, z, 0, .622, .155, .066, .008), abs(x-heckx(y, z)-.016)-.004), ((-3.54, -3.49), (0, .17), (.54, .70)), .0032, 3000)
M.add('emblem_h', 'chrome', lambda x, y, z: I(ovale(y, z, .842, .85), abs(x-heckx(y, z)+.001)-.005), ((-3.48, -3.40), (-.05, .05), (.80, .88)), .0019, False, tris=9000)
M.add('supra', 'chrome', lambda x, y, z: I(text(-y, z, 'SUPRA', .030, KURSIV, .40, .884, 1.25), abs(x-heckx(y, z)+.001)-.005), ((-3.48, -3.30), (-.50, -.30), (.86, .91)), .0018, False, tris=9000)
M.add('toyota', 'chrome', lambda x, y, z: I(text(-y, z, 'TOYOTA', .026, FONT, -.41, .884, 1.25), abs(x-heckx(y, z)+.001)-.005), ((-3.48, -3.30), (.29, .53), (.86, .91)), .0018, False, tris=9000)
M.add('auspuff', 'chrome', lambda x, y, z: S_(I(np.hypot(y-.545, z-.285)-.056, slab(x, -3.560, -3.25), r=.006), I(np.hypot(y-.545, z-.285)-.047, x+3.42)), ((-3.57, -3.23), (.48, .61), (.22, .35)), .0032, False, tris=14000)
half('reflektor', 'red', lambda x, y, z: I(rect(x, z, -3.07, .600, .016, .060, .012), H0(x, y, z, -.004, .003), .6-abs(y)), ((-3.10, -3.04), (.75, .92), (.52, .68)), .0024, 5000)
half('schuerze', 'black', lambda x, y, z: I(slab(z, .245, .325), abs(x-heckx(y, z)-.02)-.012, abs(y)-.72), ((-3.56, -3.1), (0, .73), (.23, .34)), .005, 9000)
# ---------- Innenraum ----------
def sitz(cx, w, cy): return lambda x, y, z: U(box(x, y, z, (cx, cy, .42), (.25, w, .08), .06), box(x, y, z, (cx-.28-.30*(z-.68), cy, .70), (.06, w-.01, .27), .06), box(x, y, z, (cx-.40, cy, .99), (.040, .13, .07), .035))
half('seat1', 'interior', sitz(-1.62, .25, .36), ((-2.15, -1.3), (.08, .64), (.32, 1.08)), .008); half('seat2', 'interior', sitz(-2.25, .24, .32), ((-2.72, -1.95), (.05, .60), (.32, 1.08)), .009)
half('dash', 'black', lambda x, y, z: box(x, y, z, (-1.00, 0, .80), (.20, .68, .075), .05), ((-1.22, -.78), (0, .70), (.70, .89)), .008)
half('floor', 'dark', lambda x, y, z: U(box(x, y, z, (-1.70, 0, .26), (1.10, .74, .03)), box(x, y, z, (-1.55, 0, .40), (.90, .13, .15), .06)), ((-2.85, -.55), (0, .76), (.22, .57)), .014)
half('ablage', 'interior', lambda x, y, z: I(slab(x, -3.10, -2.55), y-.55, slab(z, .80, .84)), ((-3.12, -2.53), (0, .57), (.79, .85)), .012)
M.add('steer', 'black', lambda x, y, z: U(np.hypot(np.sqrt(((x+1.30)*.42+(z-.835)*.907)**2+(y-.36)**2)-.178, (x+1.30)*.907-(z-.835)*.42)-.015, capsule(x, y, z, (-1.30, .36, .835), (-1.0, .36, .73), .030), *[capsule(x, y, z, (-1.30, .36, .835), (-1.30-.16*.42*np.cos(a), .36+.17*np.sin(a), .835-.16*.907*np.cos(a)), .015) for a in (0, 1.75, -1.75)]), ((-1.42, -.97), (.16, .56), (.63, 1.02)), .005, False)
half('unterboden', 'dark', lambda x, y, z: I(slab(x, -3.35, .60), slab(z, .215, .250), abs(y)-.60), ((-3.37, .62), (0, .62), (.20, .26)), .012, 6000)
half('achsen', 'cast', lambda x, y, z: U(*[I(np.hypot(x-c, z-R)-.038, y-.68) for c in (0, -WB)], np.hypot(np.hypot(x+WB, y*.9), z-R)-.11, r=.02), ((-WB-.14, .06), (0, .70), (.20, .45)), .010)
# ---------- Raeder: fuenf breite Speichen ----------
Wh = Model(); tyre(Wh, R, .240, .218, 44)
def rim(x, y, z):
    r = np.hypot(x, z); a = np.arctan2(z, x); p = 2*np.pi/5; u = ((a+p/2-np.pi/2) % p-p/2); f = .100-.022*clip((r-.05)/.15, 0, 1); b = .046-.010*np.sin(np.pi*clip((r-.06)/.15, 0, 1))+.016*clip((r-.14)/.06, 0, 1)
    sp = I(abs(u)*r-b, abs(y-f+.016)-.016, r-.206, r=.010)
    return U(sp, I(r-.074, abs(y-f+.015)-.018, r=.010), I(abs(r-.205)-.007, abs(y)-.108), np.hypot(r-.213, abs(y)-.108)-.009, r=.014)
Wh.add('rim', 'steel', rim, ((-.23, .23), (-.120, .120), (-.23, .23)), .0036, False, tris=34000)
Wh.add('disc', 'cast', lambda x, y, z: I(np.hypot(x, z)-.160, abs(y-.030)-.013), ((-.17, .17), (.01, .05), (-.17, .17)), .0040, False, tris=6000)
Wh.add('caliper', 'black', lambda x, y, z: I(slab(np.hypot(x, z), .098, .176), abs(np.arctan2(z, x)-.35)-.42, slab(y, -.004, .062), r=.012), ((.05, .19), (-.01, .07), (-.05, .17)), .0036, False, tris=6000)
Wh.add('nuts', 'gun', lambda x, y, z: I(np.hypot(((np.arctan2(z, x)+np.pi/10*3) % (2*np.pi/5)-np.pi/5)*.056, np.hypot(x, z)-.056)-.009, slab(y, .08, .102)), ((-.07, .07), (.075, .11), (-.07, .07)), .0026, False)
Wh.add('cap', 'steel', lambda x, y, z: I(np.hypot(x, z)-.034, slab(y, .08, .106), r=.006), ((-.04, .04), (.075, .11), (-.04, .04)), .0026, False)
wheels(M, Wh, ((0, 'f', TR, R), (-WB, 'r', TR, R)))
if '--noao' not in sys.argv: M.ao()
M.save('models/supra93')
