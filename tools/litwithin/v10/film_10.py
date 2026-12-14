# Lit From Within 10 "Your future self is watching" – goldene Zukunfts-Figur beobachtet, verblasst oder wächst, am Ende Faust an Faust.
# Bausteine aus v08 (Hantel, Raum) und v09 (Sofa, Sitzfigur). Echte Größen, U = px/cm pro Einstellung.
# python3 film_10.py frames out_prefix 12 40 ...   |   python3 film_10.py video stumm.mp4
import sys, os, math
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..")); sys.path.insert(0, os.path.join(HERE, "..", "v08")); sys.path.insert(0, os.path.join(HERE, "..", "v09"))
import numpy as np
from lib import *
from fig import *
import film_08 as F8
import film_09 as F9

OFF = 0.2
WT = {"watch": [0.0, .25, .72, 1.11, 1.35], "now": [2.75, 2.97], "build": [4.34, 4.69, 5.1, 5.21, 5.37, 5.82, 6.28, 6.76, 7.07, 7.47],
      "fade": [8.66, 9.01, 9.11, 9.73, 9.9, 10.01], "grow": [11.45, 11.67, 11.77, 12.35, 12.56, 12.69, 12.97], "day": [14.58, 15.06, 15.43],
      "meet": [17.11, 17.3, 18.06, 18.23, 18.44, 19.21, 19.51, 19.64], "proud": [21.15, 21.41, 21.62]}
WT = {k: [t + OFF for t in v] for k, v in WT.items()}
DUR = 22.17 + OFF + 1.6


def kc(T): return ease((T - 11.0) / 9.0)
def scol(T): return lerp(COLD, GOLD, kc(T)).astype(np.float32)
def _s(p, s): return [(x * s, y * s) for x, y in p]


def ground(img, FL, col):
    solid(img, mask(lambda d, s: d.rectangle([-50 * s, FL * s, (W + 50) * s, (H + 50) * s], fill=255)), col * .5, .25, light=(0, -1), base=.02)


def future(img, x, FL, U, lit, P=None, aura=1.0, dim=0.0):
    """die goldene Zukunfts-Figur (gleiche Person, gleiche Größe 1,79 m; kleiner nur durch Entfernung)"""
    P = P or dict(STAND, head=178)
    hip = (x, FL - 94.5 * U)
    img += (np.exp(-(((xx - x) / (40 * U)) ** 2 + ((yy - (FL - 90 * U)) / (110 * U)) ** 2)) * .35 * lit * aura)[..., None] * GOLD
    col = lerp(GOLD, COLD * .5, dim).astype(np.float32)
    figure(img, hip, U, P, col, lit, face=-1, light=(-1, -.4))


def far_ground(img, FL2, col):
    """hinterer Boden (weiter weg), etwas heller abgesetzt"""
    img += (np.exp(-((yy - FL2) / 4) ** 2) * .25)[..., None] * col


# ---------------------------------------------------------------- Einstellungen
def shot_watch(T):         # 0 – 2.6 "YOUR FUTURE SELF IS WATCHING."  Im Dunkeln flammt hinten die goldene Figur auf (vorne U 4.6, hinten U 2.6)
    img = np.zeros((H, W, 3), np.float32); img += .01; FL = 1700; FL2 = 1250
    on = ease((T - .12) / .25) * (1 if T > .12 else 0)
    flick = 1 if T > .45 else (.5 + .5 * math.sin(T * 90))
    img += (np.exp(-(((xx - 800) / 500) ** 2 + ((yy - 1000) / 600) ** 2)) * .1 * on)[..., None] * GOLD
    far_ground(img, FL2, GOLD * on)
    future(img, 800, FL2, 2.6, .9 * on * flick)
    ground(img, FL, COLD)
    P = dict(STAND, head=lerp(178, 192, ease((T - .4) / .6)))
    figure(img, (300, FL - 94.5 * 4.6), 4.6, P, COLD, .3, face=1)
    img += math.exp(-max(T - .12, 0) * 8) * (T > .12) * .25 * GOLD
    img = camera(img, lerp(1.0, 1.06, ease(T / 2.6)), 540, 1300)
    return caption(img, T, "YOUR FUTURE SELF IS WATCHING.", 0, 0, {"WATCHING."}, size=100, lines=[3, 2], wt=WT["watch"])


def shot_now(T):           # 2.6 – 4.3 "RIGHT NOW."  Nahaufnahme: goldenes Gesicht im Profil (U 15)
    U = 7.5; img = np.zeros((H, W, 3), np.float32); img += .012; t = T - 2.6
    img += (np.exp(-(((xx - 560) / 420) ** 2 + ((yy - 1150) / 560) ** 2)) * .15)[..., None] * GOLD
    hip = (600, 760 + 70 * U)
    P = dict(STAND, head=lerp(176, 182, ease(t / 1.7)), uaN=6, faN=4, uaF=-6, faF=-4)
    figure(img, hip, U, P, GOLD, .9, face=-1, light=(-1, -.4))
    img = camera(img, lerp(1.0, 1.08, ease(t / 1.7)), 560, 1250)
    return caption(img, T, "RIGHT NOW.", 0, 0, {"NOW."}, size=140, wt=WT["now"])


def shot_build(T):         # 4.3 – 8.5 "EVERY CHOICE YOU MAKE TODAY BUILDS THEM, OR BREAKS THEM."  Hantel oder Sofa, hinten reagiert die Zukunfts-Figur (U 4.2)
    U = 4.2; img = np.zeros((H, W, 3), np.float32); img += .01; t = T - 4.3; FL = 1720; FL2 = 1260
    b, br = WT["build"][5], WT["build"][8]
    lit = .55 + .4 * ease((T - b) / .4) - .55 * ease((T - br) / .3)
    if T > br: lit *= (.75 + .25 * math.sin(T * 40))
    future(img, 820, FL2, 2.4, max(lit, .15))
    far_ground(img, FL2, GOLD * .6)
    ground(img, FL, scol(T))
    F9.couch(img, 40, FL, U, lerp(COLD, F9.WOOD, .3).astype(np.float32), .35)
    F8.dumbbell_side(img, 900, FL, U, scol(T), .6 + .4 * ease((T - b) / .4) * (T < br))
    look = 1 if T < br - .3 else -1
    P = dict(STAND, head=172)
    figure(img, (560, FL - 94.5 * U), U, P, scol(T), .4, face=1, hface=look)
    img = camera(img, lerp(1.0, 1.05, ease(t / 4.2)), 540, 1320)
    return caption(img, T, "EVERY CHOICE YOU MAKE TODAY BUILDS THEM, OR BREAKS THEM.", 0, 0, {"BUILDS", "BREAKS"}, size=88, lines=[3, 3, 2, 2], wt=WT["build"])


def shot_fade(T):          # 8.5 – 11.3 "SKIP THE WORK, AND THEY FADE."  Figur liegt im Sofa, hinten verblasst die Zukunft (U 4.4)
    U = 4.4; img = np.zeros((H, W, 3), np.float32); img += .01; t = T - 8.5; FL = 1700; FL2 = 1260
    fade = ease((T - WT["fade"][5] + .5) / 1.0)
    future(img, 830, FL2, 2.4, lerp(.7, .05, fade), aura=1 - fade, dim=fade * .85)
    far_ground(img, FL2, GOLD * (.5 - .45 * fade))
    ground(img, FL, COLD)
    F9.couch(img, 60, FL, U, lerp(COLD, F9.WOOD, .3).astype(np.float32), .3)
    P = {k: lerp(F9.SIT_COUCH[k], F9.SLUMP_COUCH[k], ease(t / 1.5)) for k in F9.SIT_COUCH}
    F9.seated(img, 60, FL, U, P, COLD, .28)
    img = camera(img, lerp(1.05, 1.0, ease(t / 2.8)), 540, 1320)
    return caption(img, T, "SKIP THE WORK, AND THEY FADE.", 0, 0, {"FADE."}, size=100, lines=[3, 3], wt=WT["fade"])


def shot_grow(T):          # 11.3 – 14.3 "DO THE WORK, AND THEY GROW STRONGER."  Curls vorne, hinten kommt die Zukunft näher und strahlt (U 5)
    U = 5.0; img = np.zeros((H, W, 3), np.float32); img += .012; t = T - 11.3; FL = 1720
    g = ease((T - WT["grow"][4]) / 1.6)
    FL2 = lerp(1260, 1440, g); U2 = lerp(2.4, 3.4, g)
    future(img, lerp(840, 800, g), FL2, U2, lerp(.6, 1.0, g), aura=1 + .6 * g)
    far_ground(img, FL2, GOLD * .6)
    ground(img, FL, scol(T))
    ph = (math.sin(t * 2 * math.pi / 1.0 - math.pi / 2) + 1) / 2
    P = dict(STAND, torso=lerp(180, 177, ph), head=lerp(180, 176, ph), uaN=lerp(4, 12, ph), faN=lerp(2, 155, ph), haN=lerp(2, 160, ph), uaF=-6, faF=-2)
    hip = (330, FL - 94.5 * U)
    J = joints(hip, U, dict(STAND, **P), 1)
    hc = (J["wrN"][0] + math.sin(math.radians(P["haN"])) * 7 * U, J["wrN"][1] + math.cos(math.radians(P["haN"])) * 7 * U)
    F8.dumbbell_end(img, hc, U, scol(T), .7)
    figure(img, hip, U, P, scol(T), .55 + .2 * g, face=1)
    img = camera(img, lerp(1.0, 1.06, ease(t / 3)), 540, 1320)
    return caption(img, T, "DO THE WORK, AND THEY GROW STRONGER.", 0, 0, {"STRONGER."}, size=96, lines=[3, 2, 2], wt=WT["grow"])


def shot_days(T):          # 14.3 – 16.9 "EVERY SINGLE DAY."  Figur läuft, der Himmel wechselt dreimal von Nacht zu Morgen (U 4.2)
    U = 4.2; img = np.zeros((H, W, 3), np.float32); t = T - 14.3; FL = 1700
    cyc = (t / .85) % 1; day = (math.sin(cyc * 2 * math.pi - math.pi / 2) + 1) / 2
    img += .012 + (np.exp(-(((yy - 1300) / 500) ** 2)) * (.05 + .3 * day))[..., None] * lerp(COLD, GOLD, day)
    sx = lerp(-100, 1180, cyc); sy = 1300 - 500 * math.sin(cyc * math.pi)
    sun = mask(lambda d, s: d.ellipse([(sx - 90) * s, (sy - 90) * s, (sx + 90) * s, (sy + 90) * s], fill=255))
    img += sun[..., None] * lerp(COLD, GOLD, day) * (.3 + .6 * day)
    ground(img, FL, scol(T))
    dist = 20 + t * 300
    hip, P = walk_pose(dist, U, 330 - dist * U, FL, stride=130)
    sw = math.cos(dist / 130 * 2 * math.pi)
    P.update(torso=170, head=174, uaN=-45 * sw, faN=-45 * sw + 95, haN=-45 * sw + 95, uaF=45 * sw, faF=45 * sw + 95, haF=45 * sw + 95)
    figure(img, hip, U, P, scol(T), .6 + .3 * day, face=1)
    img = camera(img, 1.04, 540, 1320)
    return caption(img, T, "EVERY SINGLE DAY.", 0, 0, {"DAY."}, size=120, lines=[2, 1], wt=WT["day"])


def shot_meet(T):          # 16.9 – 20.9 "ONE DAY, YOU'LL MEET THEM, FACE TO FACE."  beide Figuren stehen sich gegenüber (U 5.2)
    U = 5.2; img = np.zeros((H, W, 3), np.float32); img += .015; t = T - 16.9; FL = 1720
    img += (np.exp(-(((xx - 540) / 600) ** 2 + ((yy - 1250) / 600) ** 2)) * .12)[..., None] * GOLD
    ground(img, FL, scol(T))
    dist = min(t * 70, 150)
    x = 120 + dist * U * .9 / 1.5
    x = lerp(150, 330, ease(t / 2.6))
    if t < 2.6:
        hip, P = walk_pose(20 + t * 70, U, 0, FL)
        hip = (x, hip[1])
        P["thN"], P["shN"] = leg_ik(hip, (hip[0] + 14 * U * math.sin(t * 6), FL - 7.5 * U), U, 1)
        P["thF"], P["shF"] = leg_ik(hip, (hip[0] - 14 * U * math.sin(t * 6), FL - 7.5 * U), U, 1)
    else:
        hip, P = (x, FL - 94.5 * U), dict(STAND, head=182)
    future(img, 760, FL, U, .95, P=dict(STAND, head=182))
    figure(img, hip, U, P, scol(T), .7, face=1)
    img = camera(img, lerp(1.0, 1.12, ease((t - 2.2) / 1.8)), 545, 1300)
    return caption(img, T, "ONE DAY, YOU'LL MEET THEM, FACE TO FACE.", 0, 0, {"FACE."}, size=96, lines=[2, 3, 3], wt=WT["meet"])


def fist(img, knuck, U, side, col, lit):
    """Faust von der Seite, Knöchel zeigen zu 'side' (+1 rechts / -1 links), Unterarm waagerecht aus dem Bild"""
    c = (knuck[0] - side * 5 * U, knuck[1])
    wr = (c[0] - side * 8 * U, c[1] + 1 * U)
    solid(img, mask(lambda d, s: taper(d, s, (wr[0] - side * 70 * U, wr[1] + 8 * U), (wr[0] - side * 4 * U, wr[1]), 4.8 * U, 3.6 * U)), col * .8, lit * .6, light=(side * .5, -1), base=.04)
    def f(d, s):
        taper(d, s, (wr[0] - side * 6 * U, wr[1]), wr, 3.4 * U, 3.3 * U)
        ell(d, s, c, 5.2 * U, 4.6 * U, 0)
        for i in range(4):
            q = (c[0] + side * 4.2 * U, c[1] - 3.4 * U + i * 2.3 * U)
            d.ellipse([(q[0] - 1.4 * U) * s, (q[1] - 1.4 * U) * s, (q[0] + 1.4 * U) * s, (q[1] + 1.4 * U) * s], fill=255)
        taper(d, s, (c[0] - side * 2 * U, c[1] + 3.2 * U), (c[0] + side * 3 * U, c[1] + 2.6 * U), 1.5 * U, 1.3 * U)
    solid(img, mask(f), lerp(col, GOLD, .5).astype(np.float32), lit * .8 + .3, light=(side * .5, -1), base=.12)


def shot_proud(T):         # 20.9 – Ende "MAKE THEM PROUD!"  Nahaufnahme: Faust an Faust, goldener Blitz (U 12)
    U = 19.0; img = np.zeros((H, W, 3), np.float32); img += .02; t = T - 20.9
    hit = WT["proud"][2] + .05
    p = ein(min((T - 20.9) / max(hit - 20.9, .1), 1))
    sun = (540, 1150)
    d2 = ((xx - sun[0]) ** 2 + (yy - sun[1]) ** 2) / 1e4
    img += (np.exp(-d2 / 60) * .6 + np.exp(-d2 / 600) * .15)[..., None] * GOLD
    gap = lerp(420, 0, p)
    fist(img, (540 - gap - 2, 1250), U, 1, scol(T), .8)
    fist(img, (540 + gap + 2, 1250), U, -1, GOLD, 1.0)
    if T > hit:
        e = math.exp(-(T - hit) * 3)
        img += (np.exp(-(((xx - 540) / 150) ** 2 + ((yy - 1250) / 150) ** 2)) * 1.2 * e)[..., None] * GOLD
        img += e * .3 * GOLD
    sh = 12 * math.exp(-max(T - hit, 0) * 12) * (T > hit)
    img = camera(img, lerp(1.0, 1.08, ease(t / 2.5)) + .03 * (T > hit) * math.exp(-max(T - hit, 0) * 4), 540 + sh, 1250 + sh)
    return caption(img, T, "MAKE THEM PROUD!", 0, 0, {"PROUD!"}, size=140, lines=[2, 1], wt=WT["proud"])


SHOTS = [(0, shot_watch), (2.6, shot_now), (4.3, shot_build), (8.5, shot_fade), (11.3, shot_grow), (14.3, shot_days), (16.9, shot_meet), (20.9, shot_proud)]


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
