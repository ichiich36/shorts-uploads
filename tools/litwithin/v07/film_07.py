# Lit From Within 07 "Fall 7 times, stand up 8" – Sturm/Regen, neuer Standard (lib.py/fig.py), echte Größen (U = px/cm pro Einstellung).
# python3 film_07.py frames out_prefix 12 40 ...   |   python3 film_07.py video stumm.mp4
import sys, os, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import numpy as np
from lib import *
from fig import *

OFF = 0.2
WT = {  # Wort-Startzeiten (align.py) + OFF
    "down": [0.0, .5, .73, 1.15, 1.27], "hard": [2.17], "ready": [3.33, 3.46, 3.56, 3.86, 4.22, 4.33, 4.48],
    "fall": [5.66, 5.8, 5.96, 7.09, 8.03, 8.2], "seven": [9.58, 9.9, 10.35], "eight": [11.35, 11.74, 12.3],
    "nobody": [13.59, 13.93, 14.42, 14.55, 14.83, 14.94], "they": [16.06, 16.19, 16.85, 16.99, 17.09, 17.31, 17.53],
    "last": [18.59, 18.81, 19.1, 19.89, 20.05, 20.31]}
WT = {k: [t + OFF for t in v] for k, v in WT.items()}
DUR = 20.75 + OFF + 1.6
MUD = np.array([.55, .5, .55], np.float32)


def kc(T): return ease((T - 10.5) / 9.0) * .95
def scol(T): return lerp(COLD, GOLD, kc(T)).astype(np.float32)
def rainy(T): return 1 - ease((T - 15.5) / 3.5) * .85


def sky(img, T, flash=0.0):
    img += .012
    img += (np.exp(-(((yy - 500) / 700) ** 2)) * .05)[..., None] * COLD * (1 - kc(T))
    if kc(T) > 0:
        img += (np.exp(-(((xx - 760) / 600) ** 2 + ((yy - 1050) / 500) ** 2)) * .45 * kc(T))[..., None] * GOLD
    img += flash * .35 * np.array([.75, .8, 1], np.float32)


def bolt(img, T, t0, x0, k=1.0):
    t = T - t0
    if t < 0 or t > .35: return 0.0
    rng = np.random.default_rng(int(t0 * 100))
    pts = [(x0, -20)]
    while pts[-1][1] < 900: pts.append((pts[-1][0] + rng.uniform(-70, 70), pts[-1][1] + rng.uniform(60, 120)))
    e = math.exp(-t * 9) * (1 if (t < .06 or .1 < t < .16) else .5)
    line(img, lambda d, s: d.line(_s(pts, s), fill=255, width=int(5 * s), joint="curve"), np.array([.8, .85, 1], np.float32), 1.6 * e * k)
    return e


def _s(p, s): return [(x * s, y * s) for x, y in p]


def rain(img, T, k=1.0, slant=.18, n=260, length=70, seed=1):
    if k <= .02: return
    rng = np.random.default_rng(seed)
    X = rng.uniform(-200, W + 200, n); Y0 = rng.uniform(0, H, n); sp = rng.uniform(2200, 3000, n)
    def f(d, s):
        for x, y0, v in zip(X, Y0, sp):
            y = (y0 + v * T) % (H + 200) - 100; xx_ = x - slant * (y - y0)
            d.line([(xx_ * s, y * s), ((xx_ - slant * length) * s, (y - length) * s)], fill=255, width=int(2 * s))
    img += blur(mask(f), 1.5)[..., None] * COLD * .35 * k


def wet_ground(img, FL, col, T, refl=True):
    if refl:
        src = img[max(0, 2 * FL - H):FL]
        r = blur(np.flipud(src), 18) * .22
        h = min(r.shape[0], H - FL)
        under = img[FL:FL + h].copy()
    solid(img, mask(lambda d, s: d.rectangle([-50 * s, FL * s, (W + 50) * s, (H + 50) * s], fill=255)), col * .5, .25, light=(0, -1), base=.02)
    if refl: img[FL:FL + h] += r[:h] * np.linspace(1, .2, h)[:, None, None]


def splash(img, x, y, t, U, col, n=22, k=1.0):
    if t < 0 or t > .7: return
    rng = np.random.default_rng(int(x))
    def f(d, s):
        for i in range(n):
            vx, vy = rng.uniform(-1, 1) * 120 * U, -rng.uniform(.5, 1.4) * 90 * U
            px, py = x + vx * t, y + vy * t + 450 * U * t * t
            if py > y + 2 * U: continue
            r = (.5 + rng.uniform(0, .6)) * U
            d.ellipse([(px - r) * s, (py - r) * s, (px + r) * s, (py + r) * s], fill=255)
    img += glow(mask(f), (0, 3, 10), (1, .5, .3))[..., None] * col * .7 * k * (1 - t / .7)


def pose_mix(A, B, t): return {k: lerp(A[k], B[k], t) for k in STAND}


def fall_state(t, U, x, FL, face=1):
    """t: 0 = steht, 1 = Vierfüßler (Knie + Hände am Boden). Hände per IK auf den Boden, sobald t > .6"""
    tt = ein(t) if t < 1 else 1
    P = pose_mix(STAND, ALL4, tt)
    stand_h = 95.0; hip_h = lerp(stand_h - .5, HIP_ALL4, tt)
    hip = (x + face * lerp(0, 18, tt) * U, FL - hip_h * U)
    if tt > .55:
        w = ((tt - .55) / .45)
        J = joints(hip, U, P, face)
        tgt = (J["sh"][0] + face * 6 * U, FL - 2.6 * U)
        Q = arm_to(hip, U, dict(P), tgt, "N", face); Q = arm_to(hip, U, Q, (tgt[0] - face * 4 * U, tgt[1]), "F", face)
        for k in ("uaN", "faN", "uaF", "faF"): P[k] = lerp(P[k], Q[k], ease(w))
    else:
        for k, v in (("uaN", 40), ("faN", 75), ("uaF", 30), ("faF", 70)): P[k] = lerp(STAND[k], v, ease(tt / .55))
    return hip, P


def rise_state(t, U, x, FL, face=1):
    """t: 0 = Vierfüßler, .5 = Kniestand (ein Knie oben), 1 = steht aufrecht"""
    if t < .5:
        w = ease(t / .5)
        P = pose_mix(ALL4, KNEE_UP, w)
        hip = (x + face * 18 * U * (1 - w), FL - lerp(HIP_ALL4, 50.5, w) * U)
        for k, v in (("uaN", 25), ("faN", 60), ("uaF", 10), ("faF", 40)): P[k] = lerp(P[k], v, w)
        if w < .4:
            J = joints(hip, U, P, face)
            Q = arm_to(hip, U, dict(P), (J["sh"][0] + face * 6 * U, FL - 2.6 * U), "N", face)
            for k in ("uaN", "faN"): P[k] = lerp(Q[k], P[k], w / .4)
        P["thN"] = lerp(P["thN"], 90, w); P["shN"] = lerp(P["shN"], 0, w)
    else:
        w = ease((t - .5) / .5)
        P = pose_mix(KNEE_UP, STAND, w)
        hip = (x, FL - lerp(50.5, 94.5, w) * U)
        P["head"] = lerp(172, 182, w)
        P.update(uaN=lerp(25, 8, w), faN=lerp(60, 4, w), uaF=lerp(10, -8, w), faF=lerp(40, -4, w))
        if w > 0:
            th, sh = leg_ik(hip, (hip[0] + face * 14 * U * (1 - w) + face * 2 * U, FL - 7.5 * U), U, face); P.update(thN=th, shN=sh)
            th, sh = leg_ik(hip, (hip[0] - face * 20 * U * (1 - w) - face * 2 * U, FL - 7.5 * U), U, face); P.update(thF=th, shF=sh)
    return hip, P


# ---------------------------------------------------------------- Einstellungen
def shot_knock(T):         # 0 – 2.25 "LIFE WILL KNOCK YOU DOWN."  Blitz, Windstoß, Figur stürzt auf Knie und Hände (U 4.6)
    U = 4.6; img = np.zeros((H, W, 3), np.float32); FL = 1560
    fl = bolt(np.zeros_like(img), T, .05, 800)
    sky(img, T, fl); bolt(img, T, .05, 820)
    rain(img, T, 1.0, slant=.35)
    hitT = WT["down"][2] - .05
    t = (T - hitT) / .55
    x = 380
    if T < hitT: hip, P = (x, FL - 94.5 * U), dict(STAND, torso=176, head=170, uaN=30, faN=120, haN=150, uaF=25, faF=110, haF=140)
    else: hip, P = fall_state(min(t, 1), U, x, FL)
    land = WT["down"][2] + .5
    figure(img, hip, U, P, scol(T), .35, face=1, light=(-1, -.6))
    wet_ground(img, FL, scol(T), T)
    splash(img, hip[0] + 60 * U, FL, T - land, U * .5, COLD)
    sh = 10 * math.exp(-max(T - land, 0) * 12) * (T > land)
    z = lerp(1.15, 1.25, ease(T / 2.2))
    img = camera(img, z, 520 + sh * math.sin(T * 90), 1300 + sh)
    return caption(img, T, "LIFE WILL KNOCK YOU DOWN.", 0, 0, {"DOWN."}, size=104, lines=[3, 2], wt=WT["down"])


def handprint(d, s, c, U, ang=0.0, mirror=1):
    a = math.radians(ang); ca, sa = math.cos(a), math.sin(a)
    def R(px, py): px *= mirror; return (c[0] + (px * ca - py * sa) * U, c[1] + (px * sa + py * ca) * U)
    ell(d, s, R(0, 0), 4.8 * U, 5.2 * U, ang)
    for i, (fx, L) in enumerate(((-3.2, 6.8), (-1.1, 7.8), (1.1, 7.4), (3.1, 6.0))):
        taper(d, s, R(fx * .9, -3.5), R(fx * 1.15, -3.5 - L), 1.1 * U, .95 * U)
    taper(d, s, R(4.2, 1), R(8.2, -3), 1.3 * U, 1.1 * U)


def shot_hard(T):          # 2.25 – 3.35 "HARD."  Nahaufnahme: Hand schlägt in die Pfütze (U 14)
    U = 14.0; img = np.zeros((H, W, 3), np.float32); FL = 1420; t = T - 2.25
    sky(img, T)
    rain(img, T, 1.0, slant=.2, n=180, length=110, seed=4)
    hit = WT["hard"][0] + .08 - 2.25
    p = ein(t / hit) if t < hit else 1
    wrist = (lerp(700, 600, p), lerp(FL - 52 * U, FL - 5.6 * U, p))
    col = scol(T)
    el = (wrist[0] + 12 * U, wrist[1] - 22 * U); shd = (el[0] + 22 * U, el[1] - 20 * U)
    def arm(d, s):
        taper(d, s, shd, el, 5.6 * U, 4.7 * U); taper(d, s, el, (wrist[0] + 2 * U, wrist[1] - 3.5 * U), 4.6 * U, 3.6 * U)
    solid(img, mask(arm), col * .8, .45, light=(-.6, -1), base=.04)
    fc = (wrist[0] - 4 * U, wrist[1] - 1.2 * U)                      # Faust ~10 x 9 cm
    def fist(d, s):
        taper(d, s, (wrist[0] + 3 * U, wrist[1] - 5 * U), wrist, 3.4 * U, 3.2 * U)
        ell(d, s, fc, 5.2 * U, 4.4 * U, -10)
        for i in range(4): d.ellipse([(fc[0] - 5.5 * U - 1.4 * U) * s, (fc[1] - 3.6 * U + i * 2.3 * U - 1.4 * U) * s, (fc[0] - 5.5 * U + 1.4 * U) * s, (fc[1] - 3.6 * U + i * 2.3 * U + 1.4 * U) * s], fill=255)
        taper(d, s, (fc[0] + 1 * U, fc[1] - 3 * U), (fc[0] - 4 * U, fc[1] - 1 * U), 1.5 * U, 1.3 * U)
    solid(img, mask(fist), lerp(col, GOLD, .55).astype(np.float32), .85, light=(-.6, -1), base=.12)
    wet_ground(img, FL, col, T)
    if t >= hit:
        splash(img, fc[0], FL, t - hit, U * .35, WHITE, n=40, k=1.4)
        e = math.exp(-(t - hit) * 5)
        def ring(d, s):
            r = 30 + (t - hit) * 900
            d.ellipse([(fc[0] - r) * s, (FL + 6 - r * .12) * s, (fc[0] + r) * s, (FL + 6 + r * .12) * s], outline=255, width=int(5 * s))
        img += glow(mask(ring), (0, 3, 10), (1, .5, .3))[..., None] * COLD * e
    sh = 16 * math.exp(-max(t - hit, 0) * 14) * (t > hit)
    img = camera(img, 1.06 + .04 * ease(t), 560 + sh * math.sin(T * 90), 1250 + sh)
    return caption(img, T, "HARD.", 0, 0, {"HARD."}, size=170, wt=WT["hard"])


def shot_ready(T):         # 3.35 – 5.7 "AND IT DOESN'T CARE IF YOU'RE READY."  Figur im Vierfüßler im Regen, Kopf hängt (U 6)
    U = 6.0; img = np.zeros((H, W, 3), np.float32); FL = 1600; t = T - 3.35
    sky(img, T); rain(img, T, 1.0, slant=.15, seed=7)
    hip, P = fall_state(1, U, 300, FL)
    br = math.sin(t * 5) * 1.5
    P["torso"] += br * .6; P["head"] = 118 + br
    figure(img, (hip[0], hip[1] + br * .4 * U), U, P, scol(T), .3, face=1)
    wet_ground(img, FL, scol(T), T)
    img = camera(img, lerp(1.0, 1.12, ease(t / 2.3)), 560, 1280)
    return caption(img, T, "AND IT DOESN'T CARE IF YOU'RE READY.", 0, 0, {"READY."}, size=90, lines=[3, 2, 2], wt=WT["ready"])


def shot_again(T):         # 5.7 – 9.65 "YOU WILL FALL. AGAIN AND AGAIN."  drei Stürze aus wechselnden Winkeln
    t = T - 5.7
    falls = [WT["fall"][2] + .05, WT["fall"][3] + .05, WT["fall"][5] + .05]
    i = 0 if T < falls[1] - .55 else (1 if T < falls[2] - .55 else 2)
    U, face, x, FL, z, cx, cy = [(5.0, 1, 380, 1600, 1.05, 540, 1250), (7.5, -1, 700, 1650, 1.0, 560, 1220), (4.0, 1, 420, 1580, 1.1, 540, 1260)][i]
    img = np.zeros((H, W, 3), np.float32)
    fT = falls[i]; ft = (T - (fT - .5)) / .5
    sky(img, T); rain(img, T, 1.0, slant=.25 * face, seed=10 + i)
    if ft < 0:   # halb aufgerichtet, will hoch
        hip, P = rise_state(lerp(.2, .45, ease((T - (fT - 1.1)) / .6)), U, x, FL, face)
    else:
        hip, P = fall_state(min(ft, 1), U, x, FL, face) if ft < 1 else fall_state(1, U, x, FL, face)
    figure(img, hip, U, P, scol(T), .3, face=face)
    wet_ground(img, FL, scol(T), T)
    splash(img, hip[0] + face * 55 * U, FL, T - fT - .02, U * .5, COLD)
    sh = 9 * math.exp(-max(T - fT, 0) * 12) * (T > fT)
    img = camera(img, z + .03 * ease((T - fT + .5)), cx + sh, cy + sh)
    if T < WT["fall"][3] - .15:
        return caption(img, T, "YOU WILL FALL.", 0, 0, {"FALL."}, size=110, wt=WT["fall"][:3])
    return caption(img, T, "AGAIN AND AGAIN.", 0, 0, {"AGAIN."}, size=110, wt=WT["fall"][3:])


def shot_seven(T):         # 9.65 – 11.45 "FALL SEVEN TIMES."  Aufsicht: 7 Handabdrücke im nassen Boden (U 6.5)
    U = 9.5; img = np.zeros((H, W, 3), np.float32); t = T - 9.65
    img += .02
    img += (np.exp(-(((xx - 540) / 600) ** 2 + ((yy - 1200) / 700) ** 2)) * .05)[..., None] * COLD
    pos = [(270, 1760, -12, 1), (800, 1640, 14, -1), (290, 1450, -8, 1), (790, 1300, 10, -1), (300, 1120, -14, 1), (780, 990, 8, -1), (540, 820, 0, 1)]
    ts = [i * .2 for i in range(7)]
    for (x, y, a, m), t0 in zip(pos, ts):
        if t < t0: continue
        e = math.exp(-(t - t0) * 4)
        pm = mask(lambda d, s: handprint(d, s, (x, y), U, a, m))
        solid(img, pm, lerp(MUD, scol(T), .5).astype(np.float32), .55 + .9 * e, light=(0, -1), base=.06)
        splash(img, x, y, t - t0, U * .35, COLD, n=14, k=.8)
    rain(img, T, .7, slant=0, n=120, length=30, seed=13)
    img = camera(img, lerp(1.08, 1.0, ease(t / 1.8)), 540, 1200)
    return caption(img, T, "FALL SEVEN TIMES.", 0, 0, {"SEVEN"}, size=120, lines=[2, 1], top=240, wt=WT["seven"])


def shot_eight(T):         # 11.45 – 13.65 "STAND UP EIGHT."  Untersicht: Figur steht auf, Blitz im Rücken, erstes Gold (U 5.2)
    U = 5.2; img = np.zeros((H, W, 3), np.float32); FL = 1700; t = T - 11.45
    fl = bolt(np.zeros_like(img), T, WT["eight"][2] - .05, 640)
    sky(img, T, fl * .7); bolt(img, T, WT["eight"][2] - .05, 660, 1.3)
    rain(img, T, .9, slant=.1, seed=17)
    w = ease((T - WT["eight"][0] + .25) / 1.25)
    hip, P = rise_state(w, U, 470, FL)
    lit = lerp(.35, .75, w) + fl * .3
    figure(img, hip, U, P, scol(T), lit, face=1, light=(1, -.9))
    wet_ground(img, FL, scol(T), T)
    img = camera(img, lerp(1.12, 1.0, ease(t / 2)), 540, 1300)
    return caption(img, T, "STAND UP EIGHT.", 0, 0, {"EIGHT."}, size=124, lines=[2, 1], wt=WT["eight"])


def shot_walk_feet(T):     # 13.65 – 15.95 "NOBODY REMEMBERS HOW OFTEN YOU FELL."  Nahaufnahme Schuhe durch Pfützen (U 9)
    U = 9.0; img = np.zeros((H, W, 3), np.float32); FL = 1500; t = T - 13.65
    sky(img, T); rain(img, T, rainy(T), slant=.1, seed=21)
    dist = 20 + t * 120
    x0 = 380 - dist * U
    hip, P = walk_pose(dist, U, x0, FL)
    figure(img, hip, U, P, scol(T), .5, face=1)
    wet_ground(img, FL, scol(T), T)
    for kk in range(0, 8):
        sx = x0 + (kk * 35 + 12) * U + 12 * U; tt = (dist - kk * 35 + 35) / 120
        if 0 < tt < .7: splash(img, sx, FL, tt, U * .35, COLD, n=10, k=.7)
    img = camera(img, 1.25, 560, FL - 250)
    return caption(img, T, "NOBODY REMEMBERS HOW OFTEN YOU FELL.", 0, 0, {"FELL."}, size=82, lines=[2, 2, 2], top=1460, wt=WT["nobody"])


def shot_walk(T):          # 15.95 – 18.6 "THEY REMEMBER THAT YOU GOT BACK UP."  Figur geht aufrecht ins Licht, Wolken reißen auf (U 4.4)
    U = 4.4; img = np.zeros((H, W, 3), np.float32); FL = 1680; t = T - 15.95
    sky(img, T); rain(img, T, rainy(T), slant=.05, seed=25)
    rays = mask(lambda d, s: [d.polygon(_s([(760, 300), (760 + 40 * math.cos(a), 300), (760 + 1400 * math.sin(a + .03), 1900), (760 + 1400 * math.sin(a - .03), 1900)], s), fill=255) for a in np.linspace(-.6, .6, 7)])
    img += blur(rays, 20)[..., None] * GOLD * .08 * ease(t / 2)
    dist = 30 + t * 115
    hip, P = walk_pose(dist, U, 360 - dist * U, FL)
    P["torso"] = 179; P["head"] = 182
    figure(img, hip, U, P, scol(T), .65 + .2 * ease(t / 2), face=1)
    wet_ground(img, FL, scol(T), T)
    img = camera(img, lerp(1.0, 1.1, ease(t / 2.6)), 560, 1260)
    return caption(img, T, "THEY REMEMBER THAT YOU GOT BACK UP.", 0, 0, {"UP."}, size=92, lines=[2, 3, 2], wt=WT["they"])


def shot_last(T):          # 18.6 – Ende "SO GET UP. ONE MORE TIME!"  Untersicht: Faust in die Luft, Sonne (U 4.2)
    U = 4.2; img = np.zeros((H, W, 3), np.float32); img += .02; FL = 1720; t = T - 18.6
    sun = (760, 1160 - 50 * ease(t / 4))
    d2 = ((xx - sun[0]) ** 2 + (yy - sun[1]) ** 2) / 1e4
    img += (np.exp(-d2 / 9) * 1.1 + np.exp(-d2 / 120) * .35 + np.exp(-d2 / 900) * .12)[..., None] * GOLD
    img += mask(lambda d, s: d.ellipse([(sun[0] - 140) * s, (sun[1] - 140) * s, (sun[0] + 140) * s, (sun[1] + 140) * s], fill=255))[..., None] * GOLD * .9
    rain(img, T, .15, slant=0, n=80, seed=31)
    up = eout((T - WT["last"][2]) / .35)
    P = dict(STAND, torso=lerp(180, 183, up), head=lerp(180, 192, up), uaN=lerp(8, 165, up), faN=lerp(4, 178, up), haN=lerp(0, 180, up))
    hip = (420, FL - 94.5 * U)
    figure(img, hip, U, P, GOLD, lerp(.8, 1.0, up), face=1, light=(1, -.3))
    wet_ground(img, FL, lerp(COLD, GOLD, .7).astype(np.float32), T)
    burst = math.exp(-max(T - WT["last"][5] - .1, 0) * 3) * (T > WT["last"][5] + .1)
    img += burst * .3 * GOLD
    img = camera(img, lerp(1.06, 1.0, ease(t / 3)) + .03 * burst, 540, 1300)
    return caption(img, T, "SO GET UP. ONE MORE TIME!", 0, 0, {"TIME!"}, size=116, lines=[3, 3], wt=WT["last"])


SHOTS = [(0, shot_knock), (2.25, shot_hard), (3.35, shot_ready), (5.7, shot_again), (9.65, shot_seven), (11.45, shot_eight),
         (13.65, shot_walk_feet), (15.95, shot_walk), (18.6, shot_last)]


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
