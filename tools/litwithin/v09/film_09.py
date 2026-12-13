# Lit From Within 09 "Stop waiting for Monday" – Wandkalender, Sofa, Wanduhr, Tür ins Licht.
# Echte Größen: Wandkalender 30 x 42 cm, Wanduhr Ø 30 cm, Sofa Sitzhöhe 45 cm / Tiefe 90 cm / Lehne 85 cm, Tür 90 x 200 cm.
# python3 film_09.py frames out_prefix 12 40 ...   |   python3 film_09.py video stumm.mp4
import sys, os, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import numpy as np
from PIL import ImageFont
from lib import *
from fig import *

OFF = 0.2
WT = {"monday": [0.0], "next": [1.69, 2.01, 3.43, 3.8], "wait": [5.2, 5.29, 5.51, 5.91, 6.02, 6.12, 6.61],
      "day": [7.91, 8.12, 8.36, 8.81, 9.2, 9.63], "never": [11.39, 12.38, 12.77], "today": [14.45, 14.65, 14.81, 15.3],
      "start": [16.96, 17.08, 17.35], "perfect": [18.71, 18.89], "now": [20.33, 20.97]}
WT = {k: [t + OFF for t in v] for k, v in WT.items()}
DUR = 21.55 + OFF + 1.5
PAPER = np.array([.82, .85, .92], np.float32)
WOOD = np.array([.75, .6, .5], np.float32)
REDP = np.array([1.0, .3, .25], np.float32)


def kc(T): return ease((T - 14.0) / 7.0)
def scol(T): return lerp(COLD, GOLD, kc(T)).astype(np.float32)
def _s(p, s): return [(x * s, y * s) for x, y in p]


def wall(img, T, FL, spot=(540, 900)):
    img += .012
    img += (np.exp(-(((xx - spot[0]) / 600) ** 2 + ((yy - spot[1]) / 700) ** 2)) * .06)[..., None] * scol(T)
    solid(img, mask(lambda d, s: d.rectangle([-50 * s, FL * s, (W + 50) * s, (H + 50) * s], fill=255)), scol(T) * .5, .25, light=(0, -1), base=.02)


def calendar(img, c, U, T, label, sub, col, lit, glow_k=0.0, page_col=None):
    """Wandkalender 30 x 42 cm, c = Mitte. label = großer Aufdruck (z. B. MON), sub = Zeile darunter"""
    w, h = 15 * U, 21 * U; x0, y0 = c[0] - w, c[1] - h
    solid(img, mask(lambda d, s: d.rectangle([(x0 - 1 * U) * s, (y0 - 1 * U) * s, (x0 + 2 * w + 1 * U) * s, (y0 + 2 * h + 1 * U) * s], fill=255)), col * .6, .3, light=(.4, -1), base=.03)
    pc = page_col if page_col is not None else PAPER
    pm = mask(lambda d, s: d.rectangle([x0 * s, y0 * s, (x0 + 2 * w) * s, (y0 + 2 * h) * s], fill=255))
    def txt(d, s):
        d.rectangle([x0 * s, y0 * s, (x0 + 2 * w) * s, (y0 + 8 * U) * s], fill=255)
        f = ImageFont.truetype(FONT, int(11 * U * s)) if len(label) <= 3 else ImageFont.truetype(FONT, int(7.2 * U * s))
        d.text((c[0] * s, (c[1] + 2 * U) * s), label, font=f, fill=255, anchor="mm")
        if sub: d.text((c[0] * s, (c[1] + 13.5 * U) * s), sub, font=ImageFont.truetype(FONT, int(2.6 * U * s)), fill=255, anchor="mm")
    tm = mask(txt)
    solid(img, pm, pc * (1 + glow_k), lit, light=(.4, -1), base=.18 + .4 * glow_k)
    img *= (1 - tm * .82)[..., None]
    band = mask(lambda d, s: d.rectangle([x0 * s, y0 * s, (x0 + 2 * w) * s, (y0 + 8 * U) * s], fill=255))
    img += band[..., None] * REDP * (.35 + .4 * glow_k)
    if glow_k > 0: img += glow(tm * pm, (4, 16, 60), (.3, .2, .15))[..., None] * GOLD * glow_k
    for k in range(4):   # Ringbindung
        rx = x0 + (2 * w) * (k + .5) / 4
        solid(img, mask(lambda d, s: d.ellipse([(rx - 1 * U) * s, (y0 - 2.2 * U) * s, (rx + 1 * U) * s, (y0 + 1 * U) * s], fill=255)), WHITE, .5, light=(.4, -1), base=.08)


def flying_page(img, c, U, t, seed, col):
    """abgerissenes Blatt (30 x 42 cm) fliegt gedreht davon"""
    if t < 0 or t > 1.2: return
    rng = np.random.default_rng(seed)
    vx, vy, vr = rng.uniform(-1, 1) * 900, -rng.uniform(200, 600), rng.uniform(-400, 400)
    px, py = c[0] + vx * t, c[1] + vy * t + 900 * t * t; a = math.radians(vr * t)
    w, h = 15 * U * (1 - .3 * t), 21 * U * (1 - .3 * t)
    pts = [(px + (dx * math.cos(a) - dy * math.sin(a)), py + (dx * math.sin(a) + dy * math.cos(a))) for dx, dy in ((-w, -h), (w, -h), (w, h), (-w, h))]
    solid(img, mask(lambda d, s: d.polygon(_s(pts, s), fill=255)), PAPER * .8, .45, light=(.4, -1), base=.12)


def clock(img, c, U, T, spin, col):
    """Wanduhr Ø 30 cm: Rahmen, helles Zifferblatt, Striche, Zeiger"""
    R = 15 * U
    solid(img, mask(lambda d, s: d.ellipse([(c[0] - R) * s, (c[1] - R) * s, (c[0] + R) * s, (c[1] + R) * s], fill=255)), col * .7, .5, light=(.4, -1), base=.04)
    solid(img, mask(lambda d, s: d.ellipse([(c[0] - R + 2 * U) * s, (c[1] - R + 2 * U) * s, (c[0] + R - 2 * U) * s, (c[1] + R - 2 * U) * s], fill=255)), PAPER, .45, light=(.4, -1), base=.2)
    def ticks(d, s):
        for i in range(12):
            a = i / 12 * 2 * math.pi; r0, r1 = R - 3 * U, R - (5.5 if i % 3 == 0 else 4.2) * U
            d.line(_s([(c[0] + math.sin(a) * r0, c[1] - math.cos(a) * r0), (c[0] + math.sin(a) * r1, c[1] - math.cos(a) * r1)], s), fill=255, width=int((.8 if i % 3 == 0 else .5) * U * s))
    img *= (1 - mask(ticks) * .8)[..., None]
    am = spin * 2 * math.pi; ah = am / 12 + 2.1
    def hand(d, s, a, L, wd):
        tip = (c[0] + math.sin(a) * L, c[1] - math.cos(a) * L); back = (c[0] - math.sin(a) * 2 * U, c[1] + math.cos(a) * 2 * U)
        taper(d, s, back, tip, wd, wd * .45)
    solid(img, mask(lambda d, s: (hand(d, s, ah, 7.5 * U, .8 * U), hand(d, s, am, 11 * U, .55 * U), d.ellipse([(c[0] - 1 * U) * s, (c[1] - 1 * U) * s, (c[0] + 1 * U) * s, (c[1] + 1 * U) * s], fill=255))),
          col * .35, .3, light=(.4, -1), base=.02)


def couch(img, x_back, FL, U, col, lit, face=1):
    """Sofa im Profil: Sitz 90 cm tief, Sitzhöhe 45 cm, Lehne 20 cm dick / 85 cm hoch, Füße 10 cm"""
    f = face; xb = x_back; xf = xb + f * 90 * U
    lo, hi = min(xb, xf), max(xb, xf)
    solid(img, mask(lambda d, s: [d.rectangle([(x - 3 * U) * s, (FL - 10 * U) * s, (x + 3 * U) * s, FL * s], fill=255) for x in (lo + 8 * U, hi - 8 * U)]), WOOD * .5, .3, light=(.5, -1), base=.03)
    solid(img, mask(lambda d, s: d.rounded_rectangle([min(xb, xb + f * 20 * U) * s, (FL - 85 * U) * s, max(xb, xb + f * 20 * U) * s, (FL - 10 * U) * s], int(6 * U * s), fill=255)), col * .75, lit, light=(.5, -1), base=.04)
    solid(img, mask(lambda d, s: d.rounded_rectangle([lo * s, (FL - 32 * U) * s, hi * s, (FL - 10 * U) * s], int(5 * U * s), fill=255)), col * .75, lit, light=(.5, -1), base=.04)
    solid(img, mask(lambda d, s: d.rounded_rectangle([min(xb + f * 18 * U, xf) * s, (FL - 46 * U) * s, max(xb + f * 18 * U, xf) * s, (FL - 31 * U) * s], int(6 * U * s), fill=255)), col * .85, lit, light=(.5, -1), base=.05)


SIT_COUCH = dict(STAND, torso=168, head=165, thN=84, shN=6, ftN=90, thF=80, shF=2, ftF=90, uaN=20, faN=70, haN=80, uaF=16, faF=66, haF=80)
SLUMP_COUCH = dict(SIT_COUCH, torso=150, head=125, uaN=12, faN=55, uaF=8, faF=50)


def seated(img, x_back, FL, U, P, col, lit, face=1, hface=None):
    hip = (x_back + face * 30 * U, FL - 49 * U)
    P = dict(P)
    P["thN"], P["shN"] = leg_ik(hip, (hip[0] + face * 46 * U, FL - 7.5 * U), U, face)
    P["thF"], P["shF"] = leg_ik(hip, (hip[0] + face * 42 * U, FL - 7.5 * U), U, face)
    figure(img, hip, U, P, col, lit, face=face, hface=hface)
    return hip


# ---------------------------------------------------------------- Einstellungen
def shot_monday(T):        # 0 – 1.6 "MONDAY."  Nahaufnahme: Kalenderblatt MONDAY klappt mit Schlag herunter (U 14)
    U = 19.0; img = np.zeros((H, W, 3), np.float32); img += .012
    img += (np.exp(-(((xx - 540) / 520) ** 2 + ((yy - 1200) / 600) ** 2)) * .08)[..., None] * COLD
    flip = eout(min(T / .18, 1))
    c = (540, 1200)
    calendar(img, c, U, T, "MON", "THE PERFECT START", scol(T), .55 * flip + .1, glow_k=.3 * math.exp(-max(T - .18, 0) * 5))
    if flip < 1: img *= np.clip((yy - (c[1] - 21 * U)) / max(42 * U * flip, 1), 0, 1)[..., None] * 0 + 1
    sh = 14 * math.exp(-max(T - .18, 0) * 12) * (T > .18)
    img = camera(img, lerp(1.1, 1.0, eout(T / .5)) + .02 * ease((T - .5) / 1.1), 540 + sh * math.sin(T * 80), 1240 + sh)
    return caption(img, T, "MONDAY.", 0, 0, {"MONDAY."}, size=150, wt=WT["monday"])


MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]


def shot_next(T):          # 1.6 – 4.9 "NEXT MONTH. NEXT YEAR."  Blätter reißen ab und fliegen davon (U 10)
    U = 14.0; img = np.zeros((H, W, 3), np.float32); t = T - 1.6; FL = 1900
    img += .012; img += (np.exp(-(((xx - 540) / 560) ** 2 + ((yy - 1200) / 650) ** 2)) * .07)[..., None] * COLD
    c = (540, 1200)
    tm, ty = WT["next"][1] - 1.6, WT["next"][3] - 1.6
    if t < tm: lab, sub, n = "MON", "", 0
    elif t < ty: lab, sub, n = "FEB", "NEXT MONTH", 1
    else:
        k = min(int((t - ty) / .08), 11); lab, sub, n = MONTHS[(k + 2) % 12], "2028", 2 + k
    calendar(img, c, U, T, lab, sub, scol(T), .55)
    tears = [tm] + [ty + i * .08 for i in range(12)]
    for i, t0 in enumerate(tears): flying_page(img, c, U, t - t0, 40 + i, scol(T))
    img = camera(img, lerp(1.0, 1.08, ease(t / 3.3)), 540, 1240)
    return caption(img, T, "NEXT MONTH. NEXT YEAR.", 0, 0, {"YEAR."}, size=120, lines=[2, 2], wt=WT["next"])


def shot_wait(T):          # 4.9 – 7.7 "YOU KEEP WAITING FOR THE PERFECT START."  Figur auf dem Sofa, Uhr und Kalender an der Wand (U 4.4)
    U = 4.4; img = np.zeros((H, W, 3), np.float32); FL = 1660; t = T - 4.9
    wall(img, T, FL, spot=(560, 1100))
    clock(img, (820, 900), U, T, t * .25, scol(T))
    calendar(img, (820, 1160), U, T, "MON", "", scol(T), .4)
    couch(img, 120, FL, U, lerp(COLD, WOOD, .3).astype(np.float32), .35)
    P = dict(SIT_COUCH, head=lerp(165, 182, ease((t - .6) / .6)))
    seated(img, 120, FL, U, P, scol(T), .35)
    img = camera(img, lerp(1.0, 1.08, ease(t / 2.8)), 520, 1300)
    return caption(img, T, "YOU KEEP WAITING FOR THE PERFECT START.", 0, 0, {"PERFECT"}, size=94, lines=[3, 2, 2], wt=WT["wait"])


def shot_clock(T):         # 7.7 – 10.9 "BUT THERE IS NO PERFECT DAY."  Nahaufnahme: Zeiger rasen (U 13)
    U = 21.0; img = np.zeros((H, W, 3), np.float32); t = T - 7.7
    img += .012; img += (np.exp(-(((xx - 540) / 520) ** 2 + ((yy - 1220) / 520) ** 2)) * .08)[..., None] * COLD
    stop = WT["day"][5] - 7.7
    spin = (t * lerp(.5, 4, ease(t / 1.2))) if t < stop else (stop * 4)
    spin = t * t * 1.4 if t < stop else stop * stop * 1.4
    clock(img, (540, 1150), U, T, spin, scol(T))
    img = camera(img, lerp(1.0, 1.1, ease(t / 3.2)), 540, 1240, rot=.6 * math.sin(t * 1.3))
    return caption(img, T, "BUT THERE IS NO PERFECT DAY.", 0, 0, {"NO"}, size=104, lines=[3, 3], wt=WT["day"])


def shot_never(T):         # 10.9 – 14.2 "MONDAY NEVER COMES."  Figur sackt auf dem Sofa zusammen, Kalenderblätter häufen sich (U 5.4)
    U = 5.4; img = np.zeros((H, W, 3), np.float32); FL = 1660; t = T - 10.9
    wall(img, T, FL, spot=(460, 1100))
    couch(img, 960, FL, U, lerp(COLD, WOOD, .3).astype(np.float32), .3, face=-1)
    P = {k: lerp(SIT_COUCH[k], SLUMP_COUCH[k], ease(t / 2.5)) for k in SIT_COUCH}
    seated(img, 960, FL, U, P, scol(T) * lerp(1, .75, ease(t / 3)), lerp(.35, .22, ease(t / 3)), face=-1)
    rng = np.random.default_rng(5); n = int(min(t / 3.0, 1) * 26)
    def pages(d, s):
        for i in range(n):
            x = rng.uniform(80, 560); ww = 15 * U; hh = rng.uniform(1.2, 2.5) * U; a = rng.uniform(-.25, .25)
            pts = [(x + dx * math.cos(a) - dy * math.sin(a), FL - hh - i * .5 * U + dx * math.sin(a) + dy * math.cos(a)) for dx, dy in ((-ww, -hh), (ww, -hh), (ww, hh), (-ww, hh))]
            d.polygon(_s(pts, s), fill=255)
    solid(img, mask(pages), PAPER * .6, .35, light=(.4, -1), base=.1)
    for i in range(3): flying_page(img, (300 + i * 120, 820), U * .9, (t - .3 - i * .9) * .9, 90 + i, scol(T))
    img = camera(img, lerp(1.06, 1.0, ease(t / 3.3)), 540, 1300)
    return caption(img, T, "MONDAY NEVER COMES.", 0, 0, {"NEVER"}, size=110, lines=[2, 1], wt=WT["never"])


def shot_today(T):         # 14.2 – 16.8 "THERE IS ONLY TODAY."  Nahaufnahme: Kalenderblatt TODAY leuchtet golden (U 14)
    U = 19.0; img = np.zeros((H, W, 3), np.float32); t = T - 14.2
    img += .015; img += (np.exp(-(((xx - 540) / 560) ** 2 + ((yy - 1230) / 620) ** 2)) * .12)[..., None] * GOLD * ease(t / 1.5)
    g = ease((T - WT["today"][3] + .2) / .6)
    calendar(img, (540, 1200), U, T, "TODAY", "", scol(T), .6, glow_k=.5 * g, page_col=lerp(PAPER, np.array([1, .9, .7], np.float32), g).astype(np.float32))
    flying_page(img, (540, 1200), U, t, 120, scol(T))
    img = camera(img, lerp(1.0, 1.08, ease(t / 2.6)), 540, 1250)
    return caption(img, T, "THERE IS ONLY TODAY.", 0, 0, {"TODAY."}, size=118, lines=[3, 1], wt=WT["today"])


def shot_start(T):         # 16.8 – 18.6 "SO START NOW."  Figur springt vom Sofa auf (U 4.6)
    U = 4.6; img = np.zeros((H, W, 3), np.float32); FL = 1680; t = T - 16.8
    wall(img, T, FL, spot=(560, 1000))
    couch(img, 100, FL, U, lerp(COLD, WOOD, .35).astype(np.float32), .4)
    up = eout((T - WT["start"][1] + .1) / .45)
    xb = 100
    hip_s = (xb + 30 * U, FL - 49 * U); hip_t = (xb + 62 * U, FL - 94.5 * U)
    hip = (lerp(hip_s[0], hip_t[0], up), lerp(hip_s[1], hip_t[1], up))
    P = {k: lerp(SIT_COUCH[k], STAND[k], up) for k in STAND}
    P["torso"] = lerp(168, 180, up) - 14 * math.sin(up * math.pi); P["head"] = lerp(175, 184, up)
    ank = (lerp(hip_s[0] + 46 * U, hip_t[0] + 2 * U, up), FL - 7.5 * U)
    P["thN"], P["shN"] = leg_ik(hip, ank, U, 1); P["thF"], P["shF"] = leg_ik(hip, (ank[0] - 4 * U, ank[1]), U, 1)
    figure(img, hip, U, P, scol(T), lerp(.45, .75, up), face=1)
    img += (np.exp(-(((xx - hip[0]) / 260) ** 2 + ((yy - hip[1] + 20 * U) / 480) ** 2)) * .18 * up)[..., None] * GOLD
    img = camera(img, lerp(1.08, 1.0, ease(t / 1.8)), 520, 1300)
    return caption(img, T, "SO START NOW.", 0, 0, {"NOW."}, size=130, lines=[2, 1], wt=WT["start"])


def shot_door(T):          # 18.6 – 20.3 "NOT PERFECT."  Figur reißt die Tür auf, Licht flutet herein (U 4.2)
    U = 4.2; img = np.zeros((H, W, 3), np.float32); FL = 1700; t = T - 18.6
    wall(img, T, FL, spot=(540, 1100))
    dx0, dy0 = 600, FL - 200 * U; dw = 90 * U
    op = eout((T - WT["perfect"][0]) / .5)
    light = mask(lambda d, s: d.rectangle([dx0 * s, dy0 * s, (dx0 + dw) * s, FL * s], fill=255))
    img += light[..., None] * GOLD * 1.1 * op
    img += blur(light, 60)[..., None] * GOLD * .5 * op
    beam = mask(lambda d, s: d.polygon(_s([(dx0, FL), (dx0 + dw, FL), (dx0 - 200, H + 50), (dx0 - 900, H + 50)], s), fill=255))
    img += blur(beam, 30)[..., None] * GOLD * .25 * op
    solid(img, mask(lambda d, s: (d.rectangle([(dx0 - 6 * U) * s, (dy0 - 6 * U) * s, (dx0 + dw + 6 * U) * s, FL * s], fill=255), d.rectangle([dx0 * s, dy0 * s, (dx0 + dw) * s, FL * s], fill=0))), WOOD * .7, .5, light=(-1, -.5), base=.04)
    pw = dw * math.cos(op * 1.35)
    solid(img, mask(lambda d, s: d.rectangle([(dx0 + dw - pw) * s, dy0 * s, (dx0 + dw) * s, FL * s], fill=255)), WOOD * .8, .45, light=(-1, -.5), base=.05)
    if pw > 10 * U: solid(img, mask(lambda d, s: d.rounded_rectangle([(dx0 + dw - pw + 6 * U) * s, (FL - 105 * U) * s, (dx0 + dw - pw + 14 * U) * s, (FL - 102 * U) * s], int(U * s), fill=255)), WHITE, .6, light=(-1, -.5), base=.1)
    dist = 40 + t * 90
    hip, P = walk_pose(dist, U, 220 + 0 * U, FL, stride=70)
    hip = (lerp(330, 470, ease(t / 1.7)), hip[1])
    P["thN"], P["shN"] = leg_ik(hip, (hip[0] + 18 * U, FL - 7.5 * U), U, 1); P["thF"], P["shF"] = leg_ik(hip, (hip[0] - 18 * U, FL - 7.5 * U), U, 1)
    P.update(uaN=lerp(10, 75, op), faN=lerp(15, 88, op), haN=88)
    figure(img, hip, U, P, scol(T), .6 + .3 * op, face=1, light=(1, -.3))
    img = camera(img, lerp(1.0, 1.06, ease(t / 1.7)), 540, 1300)
    return caption(img, T, "NOT PERFECT.", 0, 0, {"PERFECT."}, size=130, lines=[1, 1], wt=WT["perfect"])


def shot_now(T):           # 20.3 – Ende "JUST NOW!"  Untersicht: Figur rennt in den Sonnenaufgang (U 4.0)
    U = 4.0; img = np.zeros((H, W, 3), np.float32); img += .02; FL = 1730; t = T - 20.3
    sun = (720, 1200 - 40 * ease(t / 3))
    d2 = ((xx - sun[0]) ** 2 + (yy - sun[1]) ** 2) / 1e4
    img += (np.exp(-d2 / 9) * 1.1 + np.exp(-d2 / 120) * .35 + np.exp(-d2 / 900) * .12)[..., None] * GOLD
    img += mask(lambda d, s: d.ellipse([(sun[0] - 140) * s, (sun[1] - 140) * s, (sun[0] + 140) * s, (sun[1] + 140) * s], fill=255))[..., None] * GOLD * .9
    solid(img, mask(lambda d, s: d.rectangle([-50 * s, FL * s, (W + 50) * s, (H + 50) * s], fill=255)), lerp(COLD, GOLD, .7).astype(np.float32) * .5, .5, light=(0, -1), base=.03)
    dist = 20 + t * 320
    hip, P = walk_pose(dist, U, 330 - dist * U, FL, stride=130)
    sw = math.cos(dist / 130 * 2 * math.pi)
    P.update(torso=170, head=174, uaN=-45 * sw, faN=-45 * sw + 95, haN=-45 * sw + 95, uaF=45 * sw, faF=45 * sw + 95, haF=45 * sw + 95)
    figure(img, hip, U, P, GOLD, 1.0, face=1, light=(1, -.3))
    burst = math.exp(-max(T - WT["now"][1] - .1, 0) * 3) * (T > WT["now"][1] + .1)
    img += burst * .3 * GOLD
    img = camera(img, lerp(1.06, 1.0, ease(t / 2.8)) + .03 * burst, 540, 1300)
    return caption(img, T, "JUST NOW!", 0, 0, {"NOW!"}, size=160, lines=[1, 1], wt=WT["now"])


SHOTS = [(0, shot_monday), (1.6, shot_next), (4.9, shot_wait), (7.7, shot_clock), (10.9, shot_never), (14.2, shot_today), (16.8, shot_start), (18.6, shot_door), (20.3, shot_now)]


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
