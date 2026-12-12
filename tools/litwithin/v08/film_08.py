# Lit From Within 08 "The pain of discipline vs. the pain of regret" – Hantel (leicht) gegen Stein an Kette (schwer).
# Neuer Standard (lib.py/fig.py), echte Größen: Hantel 10 kg (Scheiben Ø 20 cm, Länge 35 cm), Stein 100 x 80 cm, Kettenglied 6 x 3,5 cm.
# python3 film_08.py frames out_prefix 12 40 ...   |   python3 film_08.py video stumm.mp4
import sys, os, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import numpy as np
from lib import *
from fig import *

OFF = 0.2
WT = {  # Wort-Startzeiten (align.py auf der Stimme mit eingefügten Pausen) + OFF
    "two": [0.0, .37, .53, .91, 1.3, 1.38], "disc": [2.68, 2.77, 3.2, 3.36, 3.89, 4.06],
    "gone": [5.18, 5.32, 5.58, 5.69, 6.16, 6.39, 6.86, 7.02], "regret": [8.7, 8.78, 9.03, 9.12, 10.03, 10.19],
    "years": [11.65, 11.72, 12.13, 13.38, 13.54, 13.96, 14.05, 14.22], "one": [15.9, 16.25, 16.53, 16.83, 17.01, 17.09],
    "light": [18.37, 18.61, 19.0, 19.07, 19.29], "today": [20.4, 20.69, 20.85]}
WT = {k: [t + OFF for t in v] for k, v in WT.items()}
DUR = 21.43 + OFF + 1.6
STONE = np.array([.62, .62, .7], np.float32)
IRON = np.array([.7, .75, .85], np.float32)


def kc(T): return ease((T - 15.0) / 6.5)
def scol(T): return lerp(COLD, GOLD, kc(T)).astype(np.float32)
def _s(p, s): return [(x * s, y * s) for x, y in p]


def room(img, T, FL, U, spot_x=540):
    img += .01
    img += (np.exp(-(((xx - spot_x) / 520) ** 2 + ((yy - (FL - 500)) / 700) ** 2)) * .07)[..., None] * scol(T)
    solid(img, mask(lambda d, s: d.rectangle([-50 * s, FL * s, (W + 50) * s, (H + 50) * s], fill=255)), scol(T) * .5, .25, light=(0, -1), base=.02)
    img += (np.exp(-(((xx - spot_x) / 480) ** 2 + ((yy - FL - 30) / 60) ** 2)) * .06)[..., None] * scol(T)


def dumbbell_side(img, cx, cy_bottom, U, col, lit, ang=0.0):
    """Hantel liegend, Achse in der Bildebene: Scheiben Ø 20 cm, 2 x 4 cm dick je Seite, Griff 14 cm, Gesamtlänge 35 cm"""
    a = math.radians(ang); ca, sa = math.cos(a), math.sin(a)
    cy = cy_bottom - 10 * U
    def R(px, py): return (cx + (px * ca - py * sa) * U, cy + (px * sa + py * ca) * U)
    def plates(d, s):
        for sx in (-1, 1):
            for k, (x0, x1, r) in enumerate(((7, 11.5, 10), (11.5, 15.5, 8.5))):
                d.polygon(_s([R(sx * x0, -r), R(sx * x1, -r), R(sx * x1, r), R(sx * x0, r)], s), fill=255)
            d.polygon(_s([R(sx * 15.5, -2), R(sx * 17.5, -2), R(sx * 17.5, 2), R(sx * 15.5, 2)], s), fill=255)
    solid(img, mask(lambda d, s: taper(d, s, R(-7, 0), R(7, 0), 1.5 * U, 1.5 * U)), IRON * .9, lit, light=(.4, -1), base=.06)
    solid(img, mask(plates), lerp(IRON, col, .4).astype(np.float32), lit, light=(.4, -1), base=.05)


def dumbbell_end(img, c, U, col, lit):
    """Hantel von der Seite (Achse ins Bild hinein): Scheibe Ø 20 cm mit Nabe"""
    solid(img, mask(lambda d, s: d.ellipse([(c[0] - 10 * U) * s, (c[1] - 10 * U) * s, (c[0] + 10 * U) * s, (c[1] + 10 * U) * s], fill=255)), lerp(IRON, col, .4).astype(np.float32), lit, light=(.4, -1), base=.05)
    solid(img, mask(lambda d, s: d.ellipse([(c[0] - 2.2 * U) * s, (c[1] - 2.2 * U) * s, (c[0] + 2.2 * U) * s, (c[1] + 2.2 * U) * s], fill=255)), IRON, lit * .8, light=(.4, -1), base=.06)


def stone(img, x, FL, U, lit, w=100, h=80, seed=2):
    rng = np.random.default_rng(seed)
    pts = []
    for i in range(14):
        a = i / 14 * 2 * math.pi
        r = 1 + rng.uniform(-.06, .06)
        px = x + math.cos(a) * w / 2 * U * r; py = FL - h / 2 * U + math.sin(a) * h / 2 * U * r * 1.02
        pts.append((px, min(py, FL)))
    solid(img, mask(lambda d, s: d.polygon(_s(pts, s), fill=255)), STONE, lit, light=(.5, -1), base=.05)
    line(img, lambda d, s: (d.line(_s([(x - w * .2 * U, FL - h * .7 * U), (x - w * .05 * U, FL - h * .5 * U), (x + w * .02 * U, FL - h * .55 * U)], s), fill=255, width=int(3 * s)),
                            d.line(_s([(x + w * .2 * U, FL - h * .3 * U), (x + w * .3 * U, FL - h * .2 * U)], s), fill=255, width=int(3 * s))), STONE, .15)
    return (x - w / 2 * U * .92, FL - h * .3 * U)     # Ösenpunkt links


def chain(img, a, b, U, col, lit, sag=0.0, link=6.0):
    """Kette von a nach b, Glieder 6 x 3,5 cm abwechselnd flach/hochkant, gefüllte Metallringe"""
    L = math.hypot(b[0] - a[0], b[1] - a[1]); n = max(int(L / (link * .8 * U)), 2)
    def P(t): return (lerp(a[0], b[0], t), lerp(a[1], b[1], t) + math.sin(t * math.pi) * sag * U)
    def f(d, s):
        for i in range(n):
            t0, t1 = i / n, (i + 1) / n; p0, p1 = P(t0), P(t1)
            ang = math.degrees(math.atan2(p1[1] - p0[1], p1[0] - p0[0])); c = ((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2)
            if i % 2 == 0:
                ell(d, s, c, link / 2 * U, 1.75 * U, ang)
            else:
                ell(d, s, c, link / 2 * U, .6 * U, ang)
    m = mask(f)
    def holes(d, s):
        for i in range(0, n, 2):
            t0, t1 = i / n, (i + 1) / n; p0, p1 = P(t0), P(t1)
            ang = math.degrees(math.atan2(p1[1] - p0[1], p1[0] - p0[0])); c = ((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2)
            ell(d, s, c, (link / 2 - 1) * U, .75 * U, ang)
    m = np.clip(m - mask(holes), 0, 1)
    solid(img, m, lerp(IRON, col, .3).astype(np.float32), lit, light=(.3, -1), base=.06)


def shackle(img, an, U, col, lit):
    solid(img, mask(lambda d, s: d.rounded_rectangle([(an[0] - 5.5 * U) * s, (an[1] - 4 * U) * s, (an[0] + 5.5 * U) * s, (an[1] + 1 * U) * s], int(1.5 * U * s), fill=255)), IRON, lit, light=(.3, -1), base=.06)
    return (an[0] + 5 * U, an[1] - 1.5 * U)


def ankle_pt(hip, U, P, s="N", face=1): return joints(hip, U, P, face)["an" + s]


def dust(img, x, y, t, U, col, n=26, k=1.0):
    if t < 0 or t > .9: return
    rng = np.random.default_rng(int(x) + 7)
    def f(d, s):
        for i in range(n):
            vx, vy = rng.uniform(-1, 1) * 60 * U, -rng.uniform(.1, .8) * 25 * U
            px, py = x + vx * t, y + vy * t + 30 * U * t * t
            r = (.6 + rng.uniform(0, .9)) * U
            d.ellipse([(px - r) * s, (py - r) * s, (px + r) * s, (py + r) * s], fill=255)
    img += glow(mask(f), (0, 3, 10), (1, .5, .3))[..., None] * col * .45 * k * (1 - t / .9)


# ---------------------------------------------------------------- Einstellungen
def shot_two(T):           # 0 – 2.6 "THERE ARE TWO KINDS OF PAIN."  Hantel und Stein krachen neben der Figur auf den Boden (U 4.4)
    U = 4.4; img = np.zeros((H, W, 3), np.float32); FL = 1620
    room(img, T, FL, U)
    t1, t2 = .12, .62
    ydb = FL - (1 - ein(min(T / t1, 1))) * 700 if T < t1 else FL
    yst = FL - (1 - ein(min(T / t2, 1))) * 1500 if T < t2 else FL
    stone(img, 830, yst, U, .5)
    dumbbell_side(img, 230, ydb, U, scol(T), .6)
    P = dict(STAND, head=lerp(175, 172, ease(T)), uaN=10, faN=6, uaF=-6, faF=-2)
    figure(img, (520, FL - 94.5 * U), U, P, scol(T), .4, face=1)
    dust(img, 230, FL, T - t1, U * .5, COLD, k=.6)
    dust(img, 830, FL, T - t2, U * 1.2, COLD, n=40, k=1.2)
    sh = 18 * math.exp(-max(T - t2, 0) * 10) * (T > t2) + 5 * math.exp(-max(T - t1, 0) * 14) * (T > t1)
    img += math.exp(-max(T - t2, 0) * 6) * (T > t2) * .08 * COLD
    img = camera(img, lerp(1.08, 1.0, ease(T / 2.5)), 540 + sh * math.sin(T * 80), 1250 + sh)
    return caption(img, T, "THERE ARE TWO KINDS OF PAIN.", 0, 0, {"PAIN."}, size=104, lines=[3, 3], wt=WT["two"])


def fist_on_bar(img, c, U, col, lit, arm_ang=60):
    """Faust um den Hantelgriff (Achse in der Bildebene): Faust ~10 x 9 cm, Unterarm nach oben aus dem Bild"""
    a = math.radians(arm_ang); ca, sa = math.cos(a), math.sin(a)
    wr = (c[0] + 7 * U * ca, c[1] - 7 * U * sa); el = (wr[0] + 26 * U * ca, wr[1] - 26 * U * sa)
    solid(img, mask(lambda d, s: taper(d, s, (el[0] + 30 * U * ca, el[1] - 30 * U * sa), (wr[0] + 6 * U * ca, wr[1] - 6 * U * sa), 4.6 * U, 3.6 * U)), col * .8, lit * .6, light=(.5, -1), base=.04)
    def f(d, s):
        taper(d, s, (wr[0] + 5 * U * ca, wr[1] - 5 * U * sa), wr, 3.4 * U, 3.3 * U)
        ell(d, s, (c[0] + 1 * U * ca, c[1] - 1 * U * sa), 5.0 * U, 4.6 * U, -arm_ang)
        for i in range(4):
            q = (c[0] - 3.6 * U + i * 2.4 * U, c[1] + 3.2 * U)
            d.ellipse([(q[0] - 1.35 * U) * s, (q[1] - 1.35 * U) * s, (q[0] + 1.35 * U) * s, (q[1] + 1.35 * U) * s], fill=255)
        taper(d, s, (c[0] + 3 * U, c[1] - 2.5 * U), (c[0] - 2.5 * U, c[1] - 3 * U), 1.4 * U, 1.2 * U)
    solid(img, mask(f), lerp(col, GOLD, .55).astype(np.float32), lit * .8 + .3, light=(.5, -1), base=.12)


def shot_disc(T):          # 2.6 – 4.9 "THE PAIN OF DISCIPLINE IS LIGHT."  Nahaufnahme: Faust greift den Griff, hebt mühelos (U 12)
    U = 12.0; img = np.zeros((H, W, 3), np.float32); FL = 1540; t = T - 2.6
    room(img, T, FL, U)
    lift = ease((t - .6) / .7) * 26 * U + math.sin(max(t - 1.3, 0) * 3) * 2 * U * (t > 1.3)
    cx = 540; cyb = FL - lift
    dumbbell_side(img, cx, cyb, U, scol(T), .7)
    fist_on_bar(img, (cx, cyb - 10 * U), U, scol(T), .7)
    if lift > 0: img += (np.exp(-(((xx - cx) / 260) ** 2 + ((yy - FL - 10) / 26) ** 2)) * .12 * (1 - lift / (26 * U)))[..., None] * COLD
    img = camera(img, lerp(1.0, 1.08, ease(t / 2.2)), 540, 1250)
    return caption(img, T, "THE PAIN OF DISCIPLINE IS LIGHT.", 0, 0, {"LIGHT."}, size=100, lines=[3, 3], wt=WT["disc"])


def shot_curl(T):          # 4.9 – 8.4 "YOU FEEL IT TODAY, AND THEN IT'S GONE."  Figur macht Curls, stellt die Hantel ab, richtet sich auf (U 5.6)
    U = 5.6; img = np.zeros((H, W, 3), np.float32); FL = 1660; t = T - 4.9
    room(img, T, FL, U, spot_x=480)
    gone = WT["gone"][4] - 4.9          # "and then it's gone"
    if t < gone:
        ph = (math.sin(t * 2 * math.pi / 1.15 - math.pi / 2) + 1) / 2     # 0 = unten, 1 = oben
        strain = ph
        P = dict(STAND, torso=lerp(180, 177, strain), head=lerp(180, 176, strain), uaN=lerp(4, 12, ph), faN=lerp(2, 155, ph), haN=lerp(2, 160, ph), uaF=-6, faF=-2)
        lit = .45
    else:
        w = ease((t - gone) / .9)
        P = dict(STAND, head=lerp(180, 186, w), uaN=lerp(4, 8, w), faN=lerp(2, 4, w), uaF=-6, faF=-2)
        lit = lerp(.45, .75, w)
    hip = (470, FL - 94.5 * U)
    J = joints(hip, U, dict(STAND, **P), 1)
    hc = (J["wrN"][0] + math.sin(math.radians(P["haN"])) * 7 * U, J["wrN"][1] + math.cos(math.radians(P["haN"])) * 7 * U)
    if t < gone + .35:
        put = ease((t - gone) / .35) if t > gone else 0
        c = (lerp(hc[0], hip[0] + 30 * U, put), lerp(hc[1], FL - 10 * U, put))
        dumbbell_end(img, c, U, scol(T), .6)
    else:
        dumbbell_side(img, hip[0] + 30 * U, FL, U, scol(T), .55)
    figure(img, hip, U, P, scol(T), lit, face=1)
    if t > gone:
        e = math.exp(-(t - gone - .3) * 2) if t > gone + .3 else ease((t - gone) / .3)
        img += (np.exp(-(((xx - hip[0]) / 240) ** 2 + ((yy - hip[1] + 30 * U) / 420) ** 2)) * .2 * e)[..., None] * GOLD
    img = camera(img, lerp(1.0, 1.1, ease(t / 3.5)), 520, 1300)
    return caption(img, T, "YOU FEEL IT TODAY, AND THEN IT'S GONE.", 0, 0, {"GONE."}, size=96, lines=[4, 4], wt=WT["gone"])


def shot_regret(T):        # 8.4 – 11.3 "THE PAIN OF REGRET IS HEAVY."  Fußfessel, Kette spannt sich zum Stein, Figur wird zurückgerissen (U 5.5)
    U = 5.5; img = np.zeros((H, W, 3), np.float32); FL = 1610; t = T - 8.4
    room(img, T, FL, U, spot_x=420)
    jerk = WT["regret"][5] - 8.4
    pull = ease((t - jerk + .25) / .25) if t > jerk - .25 else 0
    walk = min(t, jerk) * 30
    hip, P = walk_pose(walk + 10, U, 330 + (walk + 10) * U * 0 , FL, stride=50, face=-1)
    hip = (250 + pull * 4 * U, hip[1])
    P.update(torso=lerp(172, 186, pull), head=lerp(170, 160, pull))
    th, sh = leg_ik(hip, (hip[0] + lerp(20, 38, pull) * U, FL - 7.5 * U), U, -1); P.update(thN=th * 1, shN=sh)
    P["thN"], P["shN"] = leg_ik(hip, (hip[0] + 30 * U, FL - 7.5 * U), U, -1)
    P["thF"], P["shF"] = leg_ik(hip, (hip[0] - 22 * U, FL - 7.5 * U), U, -1)
    eye = stone(img, 800, FL, U, .45)
    figure(img, hip, U, P, scol(T), .35, face=-1)
    an = ankle_pt(hip, U, P, "N", -1)
    ring = shackle(img, an, U, scol(T), .5)
    chain(img, ring, eye, U, scol(T), .55, sag=lerp(8, 0, pull))
    sh = 10 * math.exp(-max(t - jerk, 0) * 12) * (t > jerk)
    img = camera(img, lerp(1.0, 1.06, ease(t / 2.9)), 540 + sh, 1150 + sh)
    return caption(img, T, "THE PAIN OF REGRET IS HEAVY.", 0, 0, {"HEAVY."}, size=104, lines=[3, 3], wt=WT["regret"])


def shot_drag(T):          # 11.3 – 15.6 "IT NEVER LEAVES. YOU CARRY IT FOR YEARS."  Figur zieht gebeugt den Stein hinter sich her (U 3.6)
    U = 3.6; img = np.zeros((H, W, 3), np.float32); FL = 1650; t = T - 11.3
    dist = 10 + t * 38
    x0 = 330 + dist * U                   # nach links gehen, Welt läuft mit
    room(img, T, FL, U, spot_x=420)
    # Schleifspur
    img += (np.exp(-((yy - FL - 8) / 6) ** 2) * (xx > 640) * .08)[..., None] * STONE
    hip, P = walk_pose(dist, U, x0, FL, stride=50, face=-1)
    P.update(torso=158, head=135, uaN=P["uaN"] * .4 + 10, faN=P["faN"] * .3 + 20, uaF=P["uaF"] * .4 + 5, faF=P["faF"] * .3 + 15)
    eye = stone(img, 860, FL, U, .4, seed=5)
    figure(img, hip, U, P, scol(T) * lerp(1, .7, ease(t / 4)), lerp(.35, .22, ease(t / 4)), face=-1)
    an = ankle_pt(hip, U, P, "F", -1)
    ring = shackle(img, an, U, scol(T), .4)
    chain(img, ring, eye, U, scol(T), .45, sag=2)
    dust(img, 860 - 40 * U, FL, (t % .9), U * .4, STONE, n=12, k=.5)
    img = camera(img, 1.05, 560, 1300)
    if T < WT["years"][3] - .15:
        return caption(img, T, "IT NEVER LEAVES.", 0, 0, {"NEVER"}, size=110, wt=WT["years"][:3])
    return caption(img, T, "YOU CARRY IT FOR YEARS.", 0, 0, {"YEARS."}, size=104, lines=[3, 2], wt=WT["years"][3:])


def shot_choice(T):        # 15.6 – 18.3 "YOU WILL CARRY ONE OF THEM."  Figur zwischen Hantel und Stein, schaut nach links, dann rechts (U 4.6)
    U = 4.6; img = np.zeros((H, W, 3), np.float32); FL = 1640; t = T - 15.6
    room(img, T, FL, U)
    dumbbell_side(img, 210, FL, U, scol(T), .65)
    eye = stone(img, 850, FL, U, .4, seed=2)
    look = 1 if t < 1.1 else -1
    P = dict(STAND, head=176)
    hip = (520, FL - 94.5 * U)
    figure(img, hip, U, P, scol(T), .5, face=1, hface=-look)
    an = ankle_pt(hip, U, P, "N", 1)
    ring = shackle(img, an, U, scol(T), .45)
    chain(img, ring, eye, U, scol(T), .45, sag=6)
    img = camera(img, lerp(1.0, 1.08, ease(t / 2.7)), 540, 1290)
    return caption(img, T, "YOU WILL CARRY ONE OF THEM.", 0, 0, {"ONE"}, size=104, lines=[3, 3], wt=WT["one"])


def shot_grab(T):          # 18.3 – 20.3 "SO CHOOSE THE LIGHT ONE."  Nahaufnahme: Fessel springt auf, Faust greift die Hantel (U 12)
    U = 12.0; img = np.zeros((H, W, 3), np.float32); FL = 1540; t = T - 18.3
    room(img, T, FL, U)
    grab = WT["light"][1] - 18.3
    p = eout(t / max(grab, .1))
    lift = ease((t - grab - .2) / .5) * 30 * U
    cx = 540; cyb = FL - lift
    dumbbell_side(img, cx, cyb, U, scol(T), .8)
    fist_on_bar(img, (lerp(cx + 40 * U, cx, p), lerp(cyb - 60 * U, cyb - 10 * U, p)), U, scol(T), .8)
    if t > grab:
        img += (np.exp(-(((xx - cx) / 300) ** 2 + ((yy - cyb + 10 * U) / 200) ** 2)) * .25 * math.exp(-(t - grab) * 3))[..., None] * GOLD
    img = camera(img, lerp(1.02, 1.1, ease(t / 2)), 540, 1250)
    return caption(img, T, "SO CHOOSE THE LIGHT ONE.", 0, 0, {"LIGHT"}, size=108, lines=[2, 3], wt=WT["light"])


def shot_today(T):         # 20.3 – Ende "CHOOSE IT TODAY!"  Untersicht: Hantel über Kopf, Sonne, Kette liegt offen am Boden (U 4.2)
    U = 4.2; img = np.zeros((H, W, 3), np.float32); img += .02; FL = 1720; t = T - 20.3
    sun = (760, 1170 - 40 * ease(t / 3))
    d2 = ((xx - sun[0]) ** 2 + (yy - sun[1]) ** 2) / 1e4
    img += (np.exp(-d2 / 9) * 1.1 + np.exp(-d2 / 120) * .35 + np.exp(-d2 / 900) * .12)[..., None] * GOLD
    img += mask(lambda d, s: d.ellipse([(sun[0] - 140) * s, (sun[1] - 140) * s, (sun[0] + 140) * s, (sun[1] + 140) * s], fill=255))[..., None] * GOLD * .9
    solid(img, mask(lambda d, s: d.rectangle([-50 * s, FL * s, (W + 50) * s, (H + 50) * s], fill=255)), lerp(COLD, GOLD, .7).astype(np.float32) * .5, .5, light=(0, -1), base=.03)
    up = eout((T - WT["today"][0]) / .4)
    P = dict(STAND, torso=lerp(180, 183, up), head=lerp(180, 190, up), uaN=lerp(20, 168, up), faN=lerp(120, 176, up), haN=lerp(120, 178, up))
    hip = (420, FL - 94.5 * U)
    J = joints(hip, U, dict(STAND, **P), 1)
    hc = (J["wrN"][0] + math.sin(math.radians(P["haN"])) * 7 * U, J["wrN"][1] + math.cos(math.radians(P["haN"])) * 7 * U)
    dumbbell_end(img, hc, U, GOLD, .9)
    figure(img, hip, U, P, GOLD, lerp(.8, 1.0, up), face=1, light=(1, -.3))
    chain(img, (180, FL - 1.5 * U), (60, FL - 1.5 * U), U, GOLD, .5)
    burst = math.exp(-max(T - WT["today"][2] - .2, 0) * 3) * (T > WT["today"][2] + .2)
    img += burst * .3 * GOLD
    img = camera(img, lerp(1.06, 1.0, ease(t / 2.8)) + .03 * burst, 540, 1300)
    return caption(img, T, "CHOOSE IT TODAY!", 0, 0, {"TODAY!"}, size=130, lines=[2, 1], wt=WT["today"])


SHOTS = [(0, shot_two), (2.6, shot_disc), (4.9, shot_curl), (8.4, shot_regret), (11.3, shot_drag), (15.6, shot_choice), (18.3, shot_grab), (20.3, shot_today)]


def render(fi):
    T = fi / FPS
    fn = [f for t0, f in SHOTS if T >= t0][-1]
    return out_frame(fn(T), np.random.default_rng(fi))


if __name__ == "__main__":
    import subprocess
    from PIL import Image
    if sys.argv[1] == "frames":
        for f in sys.argv[3:]: Image.fromarray(render(int(f))).save(f"{sys.argv[2]}_{int(f):03d}.png")
        sys.exit()
    from multiprocessing import Pool
    N = int(DUR * FPS)
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", sys.argv[2]], stdin=subprocess.PIPE)
    with Pool(4) as pool:
        for fr in pool.imap(render, range(N), chunksize=4): p.stdin.write(fr.tobytes())
    p.stdin.close(); p.wait()
