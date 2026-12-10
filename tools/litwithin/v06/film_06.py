# Lit From Within 06 "1% better every day" – neuer Standard (lib.py/fig.py), echte Größen (Maßstab PX pro Einstellung).
# python3 film_06.py frames out_prefix 12 40 ...   |   python3 film_06.py video stumm.mp4
import sys, os, math, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import numpy as np
from lib import *
from fig import *

OFF = 0.2
WT = {  # Wort-Startzeiten aus align.py (Stimme) + OFF
    "one": [0.0, .5], "takes": [1.52, 1.81, 2.07, 2.17], "nobody": [2.97, 3.33, 3.84, 4.25], "every": [5.08, 5.42, 5.62, 5.92, 6.3],
    "days": [7.02, 7.2, 7.89, 8.11, 8.91, 9.43], "small": [10.93, 11.37, 11.92, 12.16, 12.31], "until": [13.18, 14.16, 14.41, 14.75],
    "far": [15.78, 15.94, 16.33, 16.64, 17.16, 17.39], "last": [18.51, 19.16, 20.02, 20.63, 21.1]}
WT = {k: [t + OFF for t in v] for k, v in WT.items()}
DUR = 21.39 + OFF + 1.5
BRICK = np.array([1.0, .52, .34], np.float32)
BR_W, BR_H, MORT = 21.0, 6.5, 1.0          # Ziegel 21 x 6,5 cm, Fuge 1 cm


def kc(T): return ease(T / 19.0)
def scol(T): return lerp(COLD, GOLD, kc(T)).astype(np.float32)
def bcol(T): return lerp(lerp(COLD, BRICK, .45), BRICK, kc(T)).astype(np.float32)


def ground(img, y, col, lit=.2):
    solid(img, mask(lambda d, s: d.rectangle([-50 * s, y * s, (W + 50) * s, (H + 50) * s], fill=255)), col * .6, lit, light=(0, -1), base=.02)


def brick_rects(x0, y_bottom, U, cols, rows, skip=None, offset=True):
    """Mauerverband: Liste von Rechtecken (px). x0 = linke Kante, y_bottom = Unterkante, U = px/cm"""
    R = []
    for r in range(rows):
        sh = (BR_W + MORT) / 2 if (offset and r % 2) else 0
        y1 = y_bottom - r * (BR_H + MORT) * U; y0 = y1 - BR_H * U
        for c in range(-1, cols + 1):
            xa = x0 + (c * (BR_W + MORT) - sh) * U; xb = xa + BR_W * U
            xa, xb = max(xa, x0), min(xb, x0 + (cols * (BR_W + MORT) - MORT) * U)
            if xb - xa > 2 * U: R.append((xa, y0, xb, y1))
    return R


def draw_bricks(img, rects, col, lit, light=(.6, -1)):
    if not rects: return
    solid(img, mask(lambda d, s: [d.rectangle([a * s, b * s, c * s, e * s], fill=255) for a, b, c, e in rects]), col, lit, light=light, base=.05)


def brick3d(img, x, y_bottom, U, col, lit, depth=10):
    """einzelner Ziegel, Vorderseite 21 x 6,5 cm + Oberseite in leichter Aufsicht"""
    w, h, dd = BR_W * U, BR_H * U, depth * U * .35
    top = mask(lambda d, s: d.polygon([(x * s, (y_bottom - h) * s), ((x + w) * s, (y_bottom - h) * s), ((x + w - dd * .3) * s, (y_bottom - h - dd) * s), ((x + dd * .3) * s, (y_bottom - h - dd) * s)], fill=255))
    solid(img, top, col, lit * .9 + .1, light=(.3, -1), base=.08)
    solid(img, mask(lambda d, s: d.rectangle([x * s, (y_bottom - h) * s, (x + w) * s, y_bottom * s], fill=255)), col, lit, light=(.5, -1), base=.05)


def hand_top(img, grip, U, col, lit, arm_ang=35):
    """Hand von oben auf einem Ziegel: Handfläche auf der Oberseite, Finger über die Vorderkante (Hand 19 cm, Unterarm aus dem Bild)"""
    gx, gy = grip
    a = math.radians(arm_ang); ca, sa = math.cos(a), math.sin(a)
    wrist = (gx + 9 * U * ca, gy - 9 * U * sa)
    elbow = (wrist[0] + 60 * U * ca, wrist[1] - 60 * U * sa)
    def sleeve(d, s): taper(d, s, elbow, (wrist[0] + 8 * U * ca, wrist[1] - 8 * U * sa), 5.2 * U, 4.2 * U)
    def skin(d, s):
        taper(d, s, (wrist[0] + 9 * U * ca, wrist[1] - 9 * U * sa), wrist, 3.6 * U, 3.3 * U)
        ell(d, s, (gx + 2 * U, gy - 1.5 * U), 6 * U, 3.2 * U, -math.degrees(a) * .3)                       # Handrücken
        for i in range(4):                                                                               # Finger über die Kante
            fx = gx - 4.5 * U + i * 2.1 * U
            taper(d, s, (fx, gy - .5 * U), (fx - 1.5 * U, gy + 5.5 * U - abs(i - 1.5) * .6 * U), 1.1 * U, .95 * U)
        taper(d, s, (gx + 3 * U, gy), (gx - 2 * U, gy + 2 * U), 1.2 * U, 1.1 * U)                         # Daumen hinten
    solid(img, mask(skin), lerp(col, GOLD, .6).astype(np.float32), lit * .8 + .3, light=(.6, -1), base=.12)
    solid(img, mask(sleeve), col * .8, lit * .6, light=(.6, -1), base=.04)


def dust(img, x, y, t, U, col):
    if t < 0 or t > .8: return
    rng = np.random.default_rng(3)
    def f(d, s):
        for i in range(26):
            vx, vy = rng.uniform(-1, 1) * 40 * U, -rng.uniform(.2, 1) * 18 * U
            px, py = x + vx * t, y + vy * t + 30 * U * t * t
            r = (.6 + rng.uniform(0, .8)) * U
            d.ellipse([(px - r) * s, (py - r) * s, (px + r) * s, (py + r) * s], fill=255)
    img += glow(mask(f), (0, 3, 10), (1, .5, .3))[..., None] * col * .5 * (1 - t / .8)


# ---------------------------------------------------------------- Einstellungen
def shot_drop(T):          # 0 – 1.72  "ONE PERCENT."  Nahaufnahme: Hand setzt den ersten Ziegel (PX 20)
    U = 26.0; img = np.zeros((H, W, 3), np.float32); img += .01
    col = scol(T); FL = 1390
    img += (np.exp(-(((xx - 540) / 500) ** 2 + ((yy - 1200) / 420) ** 2)) * .05)[..., None] * COLD
    ground(img, FL, col)
    hit = .32; p = ein(T / hit)
    x = 540 - BR_W * U / 2; yb = lerp(FL - 520, FL, p) if T < hit else FL + 6 * math.exp(-(T - hit) * 25) * math.sin((T - hit) * 60)
    brick3d(img, x, yb, U, bcol(T), .35 + .5 * math.exp(-max(T - hit, 0) * 3) * (T > hit))
    rel = ease((T - .95) / .5)
    hand_top(img, (540 + 3 * U, yb - BR_H * U - 1.3 * U - rel * 260), U, col, .45)
    if T > hit:
        e = math.exp(-(T - hit) * 6)
        img += (np.exp(-(((xx - 540) / 330) ** 2 + ((yy - FL) / 40) ** 2)) * e * .9)[..., None] * GOLD
        dust(img, 540, FL, T - hit, U * .5, GOLD)
    sh = 14 * math.exp(-max(T - hit, 0) * 14) * (T > hit)
    z = lerp(1.12, 1.0, eout(T / .4)) + .03 * ease((T - .4) / 1.3)
    img = camera(img, z, 540 + sh * math.sin(T * 80), 1250 + sh * math.cos(T * 70))
    return caption(img, T, "ONE PERCENT.", 0, 0, {"PERCENT."}, size=130, wt=WT["one"])


def shot_alone(T):         # 1.72 – 4.97  "THAT'S ALL IT TAKES." / "NOBODY NOTICES ONE PERCENT."  Figur sitzt neben dem Ziegel (PX 6)
    U = 6.0; img = np.zeros((H, W, 3), np.float32); img += .008
    col = scol(T); FL = 1560
    img += (np.exp(-(((xx - 470) / 380) ** 2 + ((yy - 1250) / 520) ** 2)) * .07)[..., None] * COLD   # kalter Lichtkegel von oben
    ground(img, FL, col)
    img += (np.exp(-(((xx - 520) / 380) ** 2 + ((yy - FL - 20) / 50) ** 2)) * .05)[..., None] * COLD
    t = T - 1.72
    sl = ease((t - 1.1) / .9)                 # sackt bei "nobody notices" zusammen
    P = {k: lerp(GSIT[k], GSLUMP[k], sl) for k in GSIT}
    hip = (330, FL - 12 * U)
    th, sh = leg_ik(hip, (hip[0] + 47 * U, FL - 7.8 * U), U); P.update(thN=th, shN=sh, thF=th - 4, shF=sh + 3)
    figure(img, hip, U, P, col, lerp(.4, .25, sl), face=1)
    brick3d(img, 760, FL, U, bcol(T), .45)
    img += (np.exp(-(((xx - 823) / 90) ** 2 + ((yy - FL + 25) / 40) ** 2)) * .12)[..., None] * BRICK
    z = lerp(1.0, 1.12, ease(t / 3.2))
    img = camera(img, z, 560, 1300)
    if T < WT["nobody"][0] - .1:
        return caption(img, T, "THAT'S ALL IT TAKES.", 0, 0, {"TAKES."}, size=100, wt=WT["takes"])
    return caption(img, T, "NOBODY NOTICES ONE PERCENT.", 0, 0, {"NOBODY"}, size=96, lines=[2, 3], wt=WT["nobody"])


GSIT = dict(STAND, torso=168, head=165, thN=118, shN=22, ftN=90, thF=112, shF=16, ftF=90, uaN=48, faN=98, haN=95, uaF=44, faF=94, haF=95)
GSLUMP = dict(GSIT, torso=146, head=112, uaN=38, faN=88, uaF=34, faF=84)


def shot_build(T):         # 4.97 – 6.95  "BUT DO IT EVERY DAY."  Nahaufnahme: Ziegel um Ziegel (PX 12)
    U = 12.0; img = np.zeros((H, W, 3), np.float32); img += .01
    col = scol(T); FL = 1500; t = T - 4.97
    ground(img, FL, col)
    x0 = 540 - 1.5 * (BR_W + MORT) * U
    seq = [(0, 0), (1, 0), (2, 0), (.5, 1), (1.5, 1)]          # (Spalte, Reihe)
    times = [-1, .15, .6, 1.05, 1.45]
    hand = None
    for (c, r), ts in zip(seq, times):
        if t < ts - .35: break
        p = ein((t - (ts - .35)) / .35) if t < ts else 1
        x = x0 + c * (BR_W + MORT) * U; yb = FL - r * (BR_H + MORT) * U - (1 - p) * 300
        glow_k = math.exp(-max(t - ts, 0) * 4) if ts > 0 and t >= ts else 0
        brick3d(img, x, yb, U, bcol(T), .45 + .5 * glow_k)
        if ts > 0 and t < ts + .25: hand = (x + BR_W * U / 2 + 3 * U, yb - BR_H * U - 1.3 * U - max(t - ts, 0) * 900)
        if ts > 0 and 0 <= t - ts < .5: dust(img, x + BR_W * U / 2, yb, t - ts, U * .4, GOLD)
    if hand: hand_top(img, hand, U, col, .5)
    z = lerp(1.12, 1.2, ease(t / 2.0))
    img = camera(img, z, 540, 1330)
    return caption(img, T, "BUT DO IT EVERY DAY.", 0, 0, {"EVERY"}, size=110, lines=[3, 2], wt=WT["every"])


def shot_wall(T):          # 6.95 – 10.75  "DAY 1. DAY 30. DAY 100."  Mauer wächst neben der Figur (PX 3.6)
    U = 3.6; img = np.zeros((H, W, 3), np.float32); img += .01
    col = scol(T); FL = 1700; t = T
    img += (np.exp(-(((xx - 700) / 520) ** 2 + ((yy - 1300) / 600) ** 2)) * .06)[..., None] * col
    ground(img, FL, col)
    d1, d30, d100 = WT["days"][0], WT["days"][2], WT["days"][4]
    rows = 1
    if T > d30: rows = int(lerp(1, 12, eout((T - d30) / .35)))
    if T > d100: rows = int(lerp(12, 28, eout((T - d100) / .45)))
    draw_bricks(img, brick_rects(470, FL, U, 6, rows), bcol(T), .5 + .2 * kc(T))
    top = FL - rows * (BR_H + MORT) * U
    flash = max([math.exp(-(T - d) * 7) for d in (d1 + .1, d30, d100) if T > d] + [0])
    img += (np.exp(-(((xx - 700) / 300) ** 2 + ((yy - top) / 30) ** 2)) * flash * .6)[..., None] * GOLD
    look = ease((T - d100 - .2) / .6)
    P = dict(STAND, head=lerp(180, 205, look), torso=lerp(180, 186, look))
    hip = (300, 0); hip = (300, FL - (feet_y(hip, U, P) - hip[1]))
    figure(img, hip, U, P, col, lerp(.35, .6, kc(T)), face=1)
    z = lerp(1.08, 1.0, ease((T - 6.95) / 3.5))
    img = camera(img, z, 560, 1240)
    return caption(img, T, "DAY 1. DAY 30. DAY 100.", 0, 0, {"100."}, size=110, lines=[2, 2, 2], wt=WT["days"])


STEP_T, STEP_R = 28.0, 15.0     # Stufe: 28 cm Auftritt, 15 cm Höhe (2 Ziegelreihen + Fugen)


def stairs_rects(x0, y0, U, n, cols_per_step=None):
    """Ziegeltreppe nach rechts oben. x0,y0 = Vorderkante unten der ersten Stufe. Jede Stufe 2 Reihen, Mauerwerk bis zum Boden."""
    R = []
    for i in range(n):
        xa = x0 + i * STEP_T * U
        R += brick_rects(xa, y0 - i * STEP_R * U, U, 9, 2, offset=True) if False else []
    # als Stufenmauer: Spalte i reicht von Boden bis Stufe i
    for i in range(n):
        xa = x0 + i * STEP_T * U
        rows = 2 * (i + 1)
        for r in range(rows):
            y1 = y0 - r * (BR_H + MORT) * U; yb = y1 - BR_H * U
            sh = (BR_W + MORT) / 2 if r % 2 else 0
            c0 = xa - sh * U
            for c in range(3):
                a = c0 + c * (BR_W + MORT) * U; b = a + BR_W * U
                a, b = max(a, xa), min(b, xa + (STEP_T - MORT) * U)
                if b - a > 2 * U: R.append((a, yb, b, y1))
    return R


def step_pose(i_f, U, x0, y0, face=1):
    """Gehen auf der Treppe: i_f = Fortschritt in Stufen (float). Liefert hip und pose (IK für beide Füße)."""
    def foot(k):   # Knöchelposition auf Stufe k (Mitte des Auftritts)
        return (x0 + (k * STEP_T + 12) * U, y0 - ((k + 1) * STEP_R + L_ANK - .5) * U)
    k = math.floor(i_f); fr = i_f - k
    # Fuß A steht auf Stufe k, Fuß B schwingt von k-1 nach k+1
    a = foot(k)
    b0, b1 = foot(k - 1), foot(k + 1)
    pb = ease(fr)
    b = (lerp(b0[0], b1[0], pb), lerp(b0[1], b1[1], pb) - math.sin(pb * math.pi) * 14 * U)
    hip = (lerp(a[0], b1[0], fr * .5) - 2 * U, min(a[1], b[1]) - 84 * U + 3 * U * math.sin(fr * math.pi))
    thA, shA = leg_ik(hip, a, U, face); thB, shB = leg_ik(hip, b, U, face)
    near, far = ((thB, shB), (thA, shA)) if k % 2 == 0 else ((thA, shA), (thB, shB))
    sw = math.sin(i_f * math.pi)
    P = dict(STAND, torso=176, head=172, thN=near[0], shN=near[1], thF=far[0], shF=far[1],
             uaN=-18 * sw, faN=-10 * sw + 10, uaF=18 * sw, faF=18 * sw + 10)
    return hip, P


def shot_steps(T):         # 10.75 – 12.95  "SMALL STEPS FEEL LIKE NOTHING."  Nahaufnahme Füße auf der Ziegeltreppe (PX 9)
    U = 9.0; img = np.zeros((H, W, 3), np.float32); img += .01
    col = scol(T); t = T - 10.75
    x0, y0 = -220, 1560
    i_f = 1.0 + t / .9
    hip, P = step_pose(i_f, U, x0, y0)
    camx = hip[0] + 60; camy = hip[1] + 80 * U
    draw_bricks(img, stairs_rects(x0, y0, U, 9), bcol(T), .45)
    figure(img, hip, U, P, col, .5, face=1)
    img = camera(img, 1.0, camx, camy - 120)
    return caption(img, T, "SMALL STEPS FEEL LIKE NOTHING.", 0, 0, {"NOTHING."}, size=96, lines=[2, 3], top=1560, wt=WT["small"])


def shot_lookback(T):      # 12.95 – 15.55  "UNTIL YOU LOOK BACK..."  Figur oben auf der Treppe dreht den Kopf zurück (PX 4.2)
    U = 4.2; img = np.zeros((H, W, 3), np.float32); img += .01
    col = scol(T); t = T - 12.95
    n = 30; x0 = 720 - 29 * STEP_T * U; y0 = 1460 + 29 * STEP_R * U + STEP_R * U
    img += (np.exp(-(((xx - 900) / 600) ** 2 + ((yy - 900) / 700) ** 2)) * .06)[..., None] * GOLD
    draw_bricks(img, stairs_rects(x0, y0, U, n), bcol(T), .5)
    # Treppe verliert sich unten links im Dunkeln
    img *= np.clip(.15 + (xx / 700), 0, 1)[..., None]
    turn = ease((t - .6) / .5)
    P = dict(STAND, torso=lerp(178, 170, turn), head=lerp(175, 150, turn), uaN=lerp(8, -12, turn))
    k = 29; ank = (x0 + (k * STEP_T + 12) * U, y0 - ((k + 1) * STEP_R + L_ANK - .5) * U)
    hip = (ank[0] - 2 * U, ank[1] - 84.5 * U)
    th, sh = leg_ik(hip, ank, U); P.update(thN=th, shN=sh, thF=th - 6, shF=sh + 4)
    figure(img, hip, U, P, col, .6, face=1, hface=(1 if turn < .5 else -1))
    z = lerp(1.18, 1.05, ease(t / 2.5))
    img = camera(img, z, 640, 1220)
    return caption(img, T, "UNTIL YOU LOOK BACK...", 0, 0, {"BACK..."}, size=104, lines=[2, 2], wt=WT["until"])


def shot_far(T):           # 15.55 – 18.4  "AND SEE HOW FAR YOU'VE COME."  Totale: lange Treppe von unten bis oben, Sonnenaufgang (PX 1.45)
    U = 1.45; img = np.zeros((H, W, 3), np.float32); img += .012
    col = scol(T); t = T - 15.55
    HOR = 1250
    img += (np.exp(-(((xx - 980) / 600) ** 2 + ((yy - HOR) / 260) ** 2)) * .35 * ease(t / 2))[..., None] * GOLD
    img += (np.exp(-((yy - HOR) / 18) ** 2) * .25)[..., None] * GOLD * ease(t / 2)
    n = 26; x0 = -30; y0 = 1880
    draw_bricks(img, stairs_rects(x0, y0, U, n), bcol(T), .65)
    k = n - 1; ank = (x0 + (k * STEP_T + 12) * U, y0 - ((k + 1) * STEP_R + L_ANK - .5) * U)
    hip = (ank[0] - 2 * U, ank[1] - 84.5 * U)
    P = dict(STAND, head=168); th, sh = leg_ik(hip, ank, U); P.update(thN=th, shN=sh, thF=th - 6, shF=sh + 4)
    figure(img, hip, U, P, col, .8, face=-1)
    z = lerp(2.4, 1.0, eout(t / 2.2))
    cx, cy = lerp(hip[0], 540, eout(t / 2.2)), lerp(hip[1], 1300, eout(t / 2.2))
    img = camera(img, z, cx, cy)
    return caption(img, T, "AND SEE HOW FAR YOU'VE COME.", 0, 0, {"FAR"}, size=100, lines=[3, 3], wt=WT["far"])


def shot_top(T):           # 18.4 – Ende  "1% BETTER. EVERY SINGLE DAY!"  Untersicht: Figur oben, Arme hoch, Sonne (PX 4.2)
    U = 3.8; img = np.zeros((H, W, 3), np.float32); img += .02
    t = T - 18.4; col = scol(T); FL = 1720
    sun = (720, 1180 - 60 * ease(t / 4))
    d2 = ((xx - sun[0]) ** 2 + (yy - sun[1]) ** 2) / 1e4
    img += (np.exp(-d2 / 9) * 1.2 + np.exp(-d2 / 120) * .35 + np.exp(-d2 / 900) * .12)[..., None] * GOLD
    disk = mask(lambda d, s: d.ellipse([(sun[0] - 150) * s, (sun[1] - 150) * s, (sun[0] + 150) * s, (sun[1] + 150) * s], fill=255))
    img += disk[..., None] * GOLD * .9
    draw_bricks(img, brick_rects(-40, FL + 24 * (BR_H + MORT) * U, U, 20, 26), bcol(T), .9, light=(0, -1))
    up = eout((T - WT["last"][1] + .15) / .45)
    P = {k: lerp(STAND[k], ARMS_UP[k], up) for k in STAND}
    P["head"] = lerp(180, 192, up); P["torso"] = lerp(180, 184, up)
    hip = (440, 0); hip = (440, FL - (feet_y(hip, U, P) - hip[1]))
    figure(img, hip, U, P, GOLD, lerp(.8, 1.0, up), face=1, light=(1, -.3))
    burst = math.exp(-max(T - WT["last"][4] - .1, 0) * 3) * (T > WT["last"][4] + .1)
    img += burst * .3 * GOLD
    z = lerp(1.06, 1.0, ease(t / 3)) + .03 * burst
    img = camera(img, z, 540, 1300)
    return caption(img, T, "1% BETTER. EVERY SINGLE DAY!", 0, 0, {"DAY!"}, size=116, lines=[2, 2, 1], wt=[WT["last"][0], WT["last"][1], WT["last"][2], WT["last"][3], WT["last"][4]])


SHOTS = [(0, shot_drop), (1.72, shot_alone), (4.97, shot_build), (6.95, shot_wall), (10.75, shot_steps), (12.95, shot_lookback), (15.55, shot_far), (18.4, shot_top)]


def render(fi):
    T = fi / FPS
    fn = [f for t0, f in SHOTS if T >= t0][-1]
    img = fn(T)
    return out_frame(img, np.random.default_rng(fi))


if __name__ == "__main__":
    import subprocess
    from PIL import Image
    mode = sys.argv[1]
    if mode == "frames":
        pre = sys.argv[2]
        for f in sys.argv[3:]: Image.fromarray(render(int(f))).save(f"{pre}_{int(f):03d}.png")
        sys.exit()
    from multiprocessing import Pool
    out = sys.argv[2]; N = int(DUR * FPS)
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
    with Pool(4) as pool:
        for fr in pool.imap(render, range(N), chunksize=4): p.stdin.write(fr.tobytes())
    p.stdin.close(); p.wait()
