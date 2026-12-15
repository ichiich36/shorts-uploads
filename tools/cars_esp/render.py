"""How Cars Work - Part 21: ESP (style mix: old design + tilt-shift road scenes + cel-shaded cutaway).

   python3 render.py stills t... | ranges | range a b out.mp4
   3D frames first: see README.md (tiltshift/render.js -> frames_ts/, frames_cel/)."""
import math
import os
import subprocess
import sys
import cv2
import numpy as np
from PIL import Image
from scipy.interpolate import PchipInterpolator
import script as S
from common import *

_tl = S.load_timeline('timeline.json')
TL = S.Timeline(_tl['words'], _tl['duration'])
OUTRO = max(2.0, 63.5 - TL.duration)   # voice ends at 65.5 s -> 2 s visual outro with the comment cards (> 62 s, TikTok pays > 1 min)
DUR = TL.duration + OUTRO
N_FRAMES = int(math.ceil(DUR * FPS))
LOOP = 0.6                      # last 0.6 s blend into frame 0 -> seamless loop


def ws(seg, key, nth=1):
    return TL.word(seg, key, nth)[0]


T = {s: TL.seg_start(s) for s, _ in S.SEGMENTS}
GREEN = (74, 222, 128)
BLUE = (96, 165, 250)
ORANGE = (251, 146, 60)
RED = (248, 72, 72)
GREY = (120, 128, 140)
TIRE = (30, 34, 44)
DARK = (14, 22, 40)
OILC = (222, 160, 64)
COPPER = (214, 128, 60)





# --- word times (every visual event is keyed to the spoken word)
SWERVE_A = ws('A', 'swerve')
MPH_A = ws('A', '80')
BACK_A = ws('A', 'back')
OVER_A = ws('A', 'overtake')
FRONT_A = ws('A', 'front')
PART_S = ws('A', 'part')
SENS4_B = ws('B', '4')
WHEEL_B = ws('B', 'wheel')
STEER_B = ws('B', 'steering')
YAW_B = ws('B', 'yaw')
ROT_B = ws('B', 'rotate')
N25_C = ws('C', '25')
COMP_C = ws('C', 'compares')
STEER_C = ws('C', 'steer')
REALLY_C = ws('C', 'really')
NOW_D = ws('D', 'now')
SLIDE_E = ws('E', 'steps')
ROT_E = ws('E', 'rotates')
ASKS_E = ws('E', 'steering')
OVER_E = ws('E', 'oversteer')
BRAKES_F = ws('F', 'brakes')
CUTS_F = ws('F', 'cuts')
DRAGS_F = ws('F', 'drags')
LINE_F = ws('F', 'line')
WHY_G = ws('G', 'why')
PADDLE_G = ws('G', 'paddle')
Y1997_H = ws('H', '1997')
MERC_H = ws('H', 'mercedes')
ROLLED_H = ws('H', 'rolled')
MOOSE_H = ws('H', 'moose')
ESP_H = ws('H', 'esp')
STD_H = ws('H', 'standard')
Y2014_H = ws('H', '2014')
EVERY_H = ws('H', 'every')
TRACK_I = ws('I', 'track')
ON_I = ws('I', 'on')
OFF_I = ws('I', 'off')
FOLLOW_S = ws('K', 'follow')
NEXT_S = 1e9

# 3D segments (frames rendered by tiltshift/render.js into frames_ts/ and frames_cel/)
TS0, TS1 = NOW_D - 0.3, WHY_G + 0.15          # tilt-shift Autobahn
CEL0, CEL1 = WHY_G - 0.6, T['H'] + 0.35       # cel-shaded cutaway
X_H = (PART_S - 0.05, PART_S + 0.45)          # hook: tilt-shift spin in the panel from frame 0, closes into the old style
X_IN = (NOW_D - 0.25, NOW_D + 0.2)            # old style -> tilt-shift
X_MID = (WHY_G - 0.45, WHY_G + 0.05)          # tilt-shift -> cel
X_OUT = (T['H'] - 0.3, T['H'] + 0.2)          # cel -> old style
HERE = os.path.dirname(os.path.abspath(__file__))
FR_TS, FR_CEL = os.path.join(HERE, 'frames_ts'), os.path.join(HERE, 'frames_cel')

CARC = (220, 40, 52)          # hero car lacquer (same red as the 3D toy car)
INK = (36, 39, 44)
ACC = (229, 72, 40)
HWY = (31, 110, 67)
TEAL = (46, 196, 182)
FONTS = os.path.join(HERE, 'tiltshift', 'fonts')
F_OVER = os.path.join(FONTS, 'overpass-latin-800-normal.woff2')
F_OMONO = os.path.join(FONTS, 'overpass-mono-latin-600-normal.woff2')
F_ISEMI = '/usr/share/fonts/opentype/inter/Inter-SemiBold.otf'


def ramp(t, t0, d=0.3):
    return min(1.0, max(0.0, (t - t0) / d))


def eramp(t, t0, d=0.3):
    return ease_io(ramp(t, t0, d))


def pop_k(t, t0, d=0.35):
    """1 -> 0 pulse right after t0 (for scale pops)."""
    if t < t0:
        return 0.0
    return max(0.0, 1 - (t - t0) / d)


exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '_parts.py')).read())


SPR_SERIES = text_sprite([('HOW CARS WORK', CYAN)], font(F_XBOLD, 34), tracking=7, shadow=0.4)
SPR_TITLE = fit(text_sprite([('PART 21: ', WHITE), ('ESP', YEL)], font(F_BLACK, 70)))
def badge(text, col=WHITE):
    return fit(text_sprite([(text, col)], font(F_XBOLD, 40), tracking=3))


BADGES = [(0.0, PART_S, badge('WHAT STOPS A SPIN?', RED)),
          (PART_S, T['B'], badge('ESP · ELECTRONIC STABILITY', YEL)),
          (T['B'], T['C'], badge('THE SENSORS', CYAN)),
          (T['C'], X_IN[1], badge('THE BRAIN: 25 CHECKS / SECOND', YEL)),
          (X_IN[1], T['E'], badge('ON THE AUTOBAHN', CYAN)),
          (T['E'], T['F'], badge('OVERSTEER · SLOW MOTION', RED)),
          (T['F'], X_MID[0], badge('ESP: OUTER FRONT BRAKE', GREEN)),
          (X_MID[1], X_OUT[0], badge('WHY ONE WHEEL?', YEL)),
          (X_OUT[1], T['I'], badge('THE MOOSE TEST', ORANGE)),
          (T['I'], 1e9, badge('YOUR CALL', CYAN))]
SPR_FOLLOW = fit(text_sprite([('FOLLOW FOR PART 22', (10, 14, 24))], font(F_BLACK, 54), shadow=0), 560)


def mono(text, col=WHITE, size=30):
    return text_sprite([(text, col)], font(F_OMONO, size), tracking=2, shadow=0.7)


_tx = {}


def tx(text, col=WHITE, size=46):
    key = (text, col, size)
    if key not in _tx:
        _tx[key] = text_sprite([(text, col)], font(F_BLACK, size), shadow=0.6)
    return _tx[key]


class _Units(dict):
    def __missing__(self, k):
        self[k] = text_sprite([(k, M_LIGHT)], font(F_XBOLD, 24), tracking=3, shadow=0.3)
        return self[k]


UNIT = _Units()
_num = {}


def num_sprite(v, col, size=64):
    key = (v, col, size)
    if key not in _num:
        _num[key] = text_sprite([(str(v), col)], font(F_BLACK, size), shadow=0.5)
    return _num[key]


# ------------------------------------------------------------------ drawing helpers
def red_x(img, cx, cy, r, k):
    L = r * k
    line(img, cx - L, cy - L, cx + L, cy + L, C3(RED), 14)
    line(img, cx - L, cy + L, cx + L, cy - L, C3(RED), 14)


def check(img, cx, cy, r, k, col=GREEN):
    if k <= 0.01:
        return
    line(img, cx - r, cy, cx - r * 0.3, cy + r * 0.7, C3(col, k), 14)
    line(img, cx - r * 0.3, cy + r * 0.7, cx + r, cy - r * 0.6, C3(col, k), 14)


def arrow(img, x0, y0, x1, y1, col, th=10, head=26):
    L = math.hypot(x1 - x0, y1 - y0)
    if L < 2:
        return
    ux, uy = (x1 - x0) / L, (y1 - y0) / L
    head = min(head, L * 0.6)
    bx, by = x1 - ux * head, y1 - uy * head
    line(img, x0, y0, bx, by, col, th)
    poly(img, [(x1, y1), (bx - uy * head * 0.62, by + ux * head * 0.62), (bx + uy * head * 0.62, by - ux * head * 0.62)], col)


def arc_arrow(img, cx, cy, r, a0, a1, col, th=10, head=26):
    n = 28
    pts = [(cx + r * math.cos(a0 + (a1 - a0) * i / n), cy + r * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + 1)]
    polyline(img, pts[:-3], col, th)
    arrow(img, pts[-4][0], pts[-4][1], pts[-1][0], pts[-1][1], col, th, head)


def dashed(img, x0, y0, x1, y1, col, th=4, dash=18, gap=14):
    L = math.hypot(x1 - x0, y1 - y0)
    if L < 1:
        return
    ux, uy = (x1 - x0) / L, (y1 - y0) / L
    d = 0.0
    while d < L:
        e = min(L, d + dash)
        line(img, x0 + ux * d, y0 + uy * d, x0 + ux * e, y0 + uy * e, col, th)
        d += dash + gap


def tire_top(img, x, y, hw, hh, phase, rim_col, k=1.0):
    """Tyre seen from above; tread lines run with the rotation (forward = up)."""
    rrect(img, x - hw, y - hh, x + hw, y + hh, 22, C3(TIRE, k))
    for j in range(16):
        a = phase + 2 * math.pi * j / 16
        c = math.cos(a)
        if c <= 0.08:
            continue
        yy = y - (hh - 12) * math.sin(a)
        line(img, x - hw + 9, yy, x + hw - 9, yy, C3(mixc(TIRE, (120, 128, 144), 0.25 + 0.75 * c), k), 7)
    rrect_outline(img, x - hw, y - hh, x + hw, y + hh, 22, C3(rim_col, k), 5)


def tire_rot(img, x, y, hw, hh, ang, col, phase=0.0):
    """Tyre seen from above, rotated by ang (steering)."""
    ca, sa = math.cos(ang), math.sin(ang)

    def R(px, py):
        return (x + px * ca - py * sa, y + px * sa + py * ca)
    pts = [R(px, py) for px, py in rrect_pts(-hw, -hh, hw, hh, 20)]
    poly(img, pts, C3(TIRE))
    for j in range(7):
        v = -hh + 16 + (2 * hh - 32) * ((j / 6 + phase) % 1.0)
        a, b = R(-hw + 9, v), R(hw - 9, v)
        line(img, a[0], a[1], b[0], b[1], C3((70, 78, 94)), 6)
    polyline(img, pts, C3(col), 5, closed=True)


def wheel_icon(img, x, y, R, ang, col):
    circle(img, x, y, R, C3(TIRE))
    for j in range(12):
        a = ang + j * 2 * math.pi / 12
        line(img, x + R * 0.8 * math.cos(a), y + R * 0.8 * math.sin(a), x + R * 0.97 * math.cos(a),
             y + R * 0.97 * math.sin(a), C3((78, 86, 102)), 6)
    circle(img, x, y, R * 0.62, C3(mixc(col, DARK, 0.6)))
    circle(img, x, y, R * 0.62, C3(col), th=6)
    for j in range(5):
        a = ang + j * 2 * math.pi / 5
        line(img, x + R * 0.14 * math.cos(a), y + R * 0.14 * math.sin(a), x + R * 0.56 * math.cos(a),
             y + R * 0.56 * math.sin(a), C3(col), 9)
    circle(img, x, y, R * 0.16, C3(col))


def heat_col(heat):
    if heat <= 0.6:
        return mixc(M_LIGHT, ORANGE, heat / 0.6 * 0.8)
    return mixc(mixc(M_LIGHT, ORANGE, 0.8), RED, (heat - 0.6) / 0.4 * 0.55)


def brake_disc(img, glow, x, y, R, ang, heat=0.0, caliper=True, clamp=0.0):
    """Disc brake seen face-on (cross-drilled disc, hub, red caliper at 3 o'clock)."""
    circle(img, x, y, R, C3(heat_col(heat)))
    circle(img, x, y, R, C3(M_HI), th=max(2, R * 0.03))
    if heat > 0.05:
        circle(glow, x, y, R + 10, C3(ORANGE, 0.5 * heat), th=R * 0.22, s=0.5)
    for j in range(18):
        aa = ang + j * 2 * math.pi / 18
        for rr, off in ((0.62, 0.0), (0.8, 0.17)):
            circle(img, x + R * rr * math.cos(aa + off), y + R * rr * math.sin(aa + off), R * 0.038, C3(DARK))
    circle(img, x, y, R * 0.42, C3(M_MID))
    circle(img, x, y, R * 0.42, C3(M_HI), th=max(2, R * 0.02))
    for j in range(5):
        aa = ang + j * 2 * math.pi / 5
        circle(img, x + R * 0.25 * math.cos(aa), y + R * 0.25 * math.sin(aa), R * 0.06, C3(M_HI))
    circle(img, x, y, R * 0.11, C3(DARK))
    if caliper:
        x0 = x + R - R * 0.38 - clamp * R * 0.05
        rrect(img, x0, y - R * 0.57, x + R + R * 0.24, y + R * 0.57, R * 0.14, C3(RED))
        rrect(img, x0 + R * 0.09, y - R * 0.38, x0 + R * 0.22, y + R * 0.38, R * 0.04, C3((150, 40, 40)))


def flames(img, glow, x, y, t, k=1.0, n=3, sz=1.0):
    if k <= 0.01:
        return
    for j in range(n):
        fx = x + (j - (n - 1) / 2) * 42 * sz
        h = (70 + 22 * math.sin(t * 13 + j * 2.1)) * sz * k
        sway = 8 * math.sin(t * 9 + j) * sz
        poly(img, [(fx - 20 * sz, y), (fx + 20 * sz, y), (fx + sway, y - h)], C3(ORANGE))
        poly(img, [(fx - 10 * sz, y), (fx + 10 * sz, y), (fx + sway * 0.6, y - h * 0.55)], C3(YEL))
        circle(glow, fx, y - h * 0.4, 30 * sz, C3(ORANGE, 0.6 * k), s=0.5)


def sparks(img, glow, x, y, t, t0, dur=0.8, seed=3, dirx=1.0, n=26):
    if not (t0 <= t < t0 + dur + 0.4):
        return
    rng = np.random.default_rng(seed)
    for j in range(n):
        b = t0 + rng.random() * dur
        age = t - b
        if age < 0 or age > 0.35:
            continue
        a = math.radians(rng.uniform(40, 140))
        v = rng.uniform(500, 1100)
        x0 = x + math.cos(a) * v * age * dirx
        y0 = y + math.sin(a) * v * age + 400 * age * age
        x1 = x0 - math.cos(a) * 30 * dirx
        y1 = y0 - math.sin(a) * 30
        col = YEL if rng.random() < 0.6 else ORANGE
        line(img, x0, y0, x1, y1, C3(col), 4)
        circle(glow, x0, y0, 10, C3(col, 0.7), s=0.5)


def counter(img, x, y, v, col, unit, k=1.0, pop=0.0, hw=112):
    if k <= 0.01:
        return
    if k < 0.999:
        return fade_draw(img, k, lambda f: counter(f, x, y, v, col, unit, 1.0, pop, hw))
    rrect(img, x - hw, y - 54, x + hw, y + 54, 18, C3(DARK, k))
    rrect_outline(img, x - hw, y - 54, x + hw, y + 54, 18, C3(col, k), 4)
    blit(img, num_sprite(int(round(v)), col), x, y - 10, opacity=k, scale=1 + 0.3 * pop)
    blit(img, UNIT[unit], x, y + 33, opacity=k)


def weight_block(img, x, y, k=1.0):
    """'2 TONS' weight, y = centre."""
    poly(img, [(x - 75, y + 50), (x + 75, y + 50), (x + 52, y - 40), (x - 52, y - 40)], C3(M_MID, k))
    polyline(img, [(x - 75, y + 50), (x + 75, y + 50), (x + 52, y - 40), (x - 52, y - 40)], C3(M_HI, k), 3, closed=True)
    circle(img, x, y - 54, 18, C3(M_MID, k), th=8)
    blit(img, TXT_S['2 TONS'], x, y + 8, opacity=k)


def road_side(img, gy, offset):
    poly(img, [(0, gy), (W, gy), (W, gy + 120), (0, gy + 120)], C3(M_DARK))
    line(img, 0, gy, W, gy, C3(M_MID), 4)
    o = offset % 150
    for x0 in range(-150, W + 300, 150):
        xx = x0 - o
        rrect(img, xx, gy + 56, xx + 80, gy + 66, 4, C3(M_LIGHT))


CAR_BODY = [(-262, 10), (-266, 66), (-250, 86), (-150, 96), (-95, 152), (68, 152), (138, 98), (244, 86), (268, 58), (266, 10)]
CAR_WIN1 = [(-128, 100), (-84, 142), (-12, 142), (-12, 100)]
CAR_WIN2 = [(2, 100), (2, 142), (62, 142), (118, 100)]


def wheel_disc(img, glow, x, y, R, rd, ang, heat=0.0, hl=0.0):
    """Side-view wheel with the brake disc + caliper visible behind thin spokes."""
    circle(img, x, y, R, C3(TIRE))
    circle(img, x, y, R * 0.8, C3((24, 30, 44)))
    circle(img, x, y, rd, C3(heat_col(heat)))
    circle(img, x, y, rd, C3(M_HI), th=3)
    for j in range(10):
        aa = ang + j * 2 * math.pi / 10
        circle(img, x + rd * 0.72 * math.cos(aa), y + rd * 0.72 * math.sin(aa), rd * 0.07, C3(DARK))
    cal = [(x + rd * 1.02 * math.cos(a), y + rd * 1.02 * math.sin(a)) for a in np.linspace(-2.55, -1.75, 10)]
    polyline(img, cal, C3(RED), rd * 0.36)
    for j in range(5):
        aa = ang + j * 2 * math.pi / 5
        line(img, x + R * 0.2 * math.cos(aa), y + R * 0.2 * math.sin(aa), x + R * 0.78 * math.cos(aa),
             y + R * 0.78 * math.sin(aa), C3(M_HI), 5)
    circle(img, x, y, R * 0.2, C3(M_HI))
    circle(img, x, y, R * 0.8, C3(M_MID), th=3)
    if hl > 0.01:
        circle(glow, x, y, R + 12, C3(ORANGE, 0.55 * hl), th=16, s=0.5)


def car_side(img, glow, cx, gy, s=1.0, wang=0.0, pitch=0.0, brake=0.0, body_dy=0.0, discs=None, heat=0.0,
             aura=0.0, hl=(0.0, 0.0), body=CYAN):
    """Side view, facing right. gy = ground line, pitch > 0 = nose down."""
    R = 62 * s
    wy = gy - R
    ca, sa = math.cos(pitch), math.sin(pitch)

    def Q(u, v):
        x, y = u * s, -v * s
        return (cx + x * ca - y * sa, wy + body_dy + x * sa + y * ca)
    if aura > 0.01:
        circle(glow, cx, wy - 50 * s, 290 * s, C3(YEL, 0.35 * aura), s=0.5)
    poly(img, [Q(u, v) for u, v in CAR_BODY], C3(body))
    poly(img, [Q(u, v) for u, v in CAR_WIN1], C3(DARK))
    poly(img, [Q(u, v) for u, v in CAR_WIN2], C3(DARK))
    a, b = Q(-5, 22), Q(-5, 96)
    line(img, a[0], a[1], b[0], b[1], C3(mixc(body, DARK, 0.4)), 3)
    hx, hy = Q(256, 64)
    circle(img, hx, hy, 9 * s, C3(YEL))
    tx_, ty_ = Q(-260, 70)
    rrect(img, tx_ - 7 * s, ty_ - 12 * s, tx_ + 7 * s, ty_ + 12 * s, 3, C3(mixc((110, 30, 34), RED, brake)))
    if brake > 0.05:
        circle(glow, tx_, ty_, 34 * s, C3(RED, 0.9 * brake), s=0.5)
    for i, u in enumerate((165, -165)):
        x = cx + u * s
        if discs:
            wheel_disc(img, glow, x, wy, R, discs[i], wang, heat, hl[i])
        else:
            wheel_icon(img, x, wy, R, wang, M_HI)


def with_alpha(frame, a, fn):
    if a <= 0.01:
        return frame
    if a >= 0.999:
        fn(frame)
        return frame
    tmp = frame.copy()
    fn(tmp)
    return cv2.addWeighted(frame, 1 - a, tmp, a, 0)




def faded(img, k, fn):
    if k <= 0.01:
        return
    img[:] = with_alpha(img, k, fn)


def chip(img, x, y, spr, col, k=1.0, pop=0.0, h=34, pad=24):
    if k <= 0.01:
        return
    if k < 0.999:      # real transparency: no black box while fading in
        return fade_draw(img, k, lambda f: chip(f, x, y, spr, col, 1.0, pop, h, pad))
    sc = 1 + 0.12 * pop
    w = ((spr.shape[1] - 60) / 2 + pad) * sc
    hh = h * sc
    rrect(img, x - w, y - hh, x + w, y + hh, 16, C3(DARK, k))
    rrect_outline(img, x - w, y - hh, x + w, y + hh, 16, C3(col, k), 4)
    blit(img, spr, x, y + 2, opacity=k, scale=sc)


_txf = {}


def txf(text, col=WHITE, size=46, maxw=1030):
    key = (text, col, size, maxw)
    if key not in _txf:
        _txf[key] = fit(text_sprite([(text, col)], font(F_BLACK, size), shadow=0.6), maxw)
    return _txf[key]


def readout(img, x, y, text, col, unit, k=1.0, pop=0.0, hw=110):
    if k <= 0.01:
        return
    if k < 0.999:
        return fade_draw(img, k, lambda f: readout(f, x, y, text, col, unit, 1.0, pop, hw))
    rrect(img, x - hw, y - 56, x + hw, y + 56, 18, C3(DARK, k))
    rrect_outline(img, x - hw, y - 56, x + hw, y + 56, 18, C3(col, k), 4)
    blit(img, txf(text, col, 56, 2 * hw - 30), x, y - 12, opacity=k, scale=1 + 0.3 * pop)
    blit(img, UNIT[unit], x, y + 34, opacity=k)



def plen(path):
    return sum(math.dist(path[i], path[i + 1]) for i in range(len(path) - 1))


def hsh(a, b):
    v = math.sin(a * 12.9898 + b * 78.233) * 43758.5453
    return v - math.floor(v)


def flow(img, glow, path, t, n, v, col, r=7.0, k=1.0, seed=0, spread=9.0, gk=0.0):
    """particles moving along path at v px/s; n (may be fractional) sets the density"""
    if k <= 0.01 or n <= 0.01:
        return
    L = plen(path)
    for j in range(int(math.ceil(n))):
        s = (t * v / L + j * 0.618034 + 0.37 * seed) % 1.0
        x, y = path_point(path, s)
        x += (hsh(j, seed) - 0.5) * 2 * spread
        y += (hsh(seed + 0.5, j) - 0.5) * 2 * spread
        a = k * min(1.0, s / 0.05, (1 - s) / 0.05) * (1.0 if j < int(n) else n - int(n))
        circle(img, x, y, r, C3(col, a))
        if gk > 0.01:
            circle(glow, x, y, r * 2.2, C3(col, gk * a), s=0.5)



# ------------------------------------------------------------------ parts: bolt, motor, bar magnet, battery, inverter, waves, road
def bolt(img, x, y, s, col, k=1.0):
    pts = [(0.15, -1.0), (-0.55, 0.12), (-0.05, 0.12), (-0.2, 1.0), (0.55, -0.15), (0.05, -0.15)]
    poly(img, [(x + px * s, y + py * s) for px, py in pts], C3(col, k))


def coil_en(fa, k=1.0):
    """energy of the 6 stator coils for a 2-pole field pointing at angle fa"""
    return [k * (max(0.0, math.cos(j * math.pi / 3 - fa)) ** 4 + max(0.0, math.cos(j * math.pi / 3 - fa - math.pi)) ** 4)
            for j in range(6)]


def motor(img, glow, cx, cy, R, ra, en=None, k=1.0, coil_k=None, rotor_k=1.0, mag_hl=0.0, ecol=YEL, blur=0.0,
          ring_hl=0.0, letters=0.0, fpole=None):
    """Cross-section: stator ring with 6 copper coils, rotor with 4 magnet poles (red N / blue S)."""
    if k <= 0.01:
        return
    en = en or [0.0] * 6
    coil_k = coil_k or [1.0] * 6
    circle(img, cx, cy, R + 30, C3(M_DARK, k))
    circle(img, cx, cy, R + 30, C3(mixc(M_MID, YEL, ring_hl), k), th=8)
    if ring_hl > 0.01:
        circle(glow, cx, cy, R + 30, C3(YEL, 0.5 * ring_hl * k), th=24, s=0.5)
    circle(img, cx, cy, R - 4, C3(CAVITY, k))
    cw, r0, r1 = R * 0.21, R * 0.75, R + 4
    for j in range(6):
        ck = coil_k[j] * k
        if ck <= 0.01:
            continue
        a = j * math.pi / 3
        e = min(1.0, en[j])
        ca, sa = math.cos(a), math.sin(a)
        pts = [(cx + ca * r - sa * d, cy + sa * r + ca * d) for r, d in ((r0, -cw), (r1, -cw), (r1, cw), (r0, cw))]
        poly(img, pts, C3(mixc(COPPER, ecol, e), ck))
        for q in range(4):
            r = r0 + 6 + q * (r1 - r0 - 12) / 3
            line(img, cx + ca * r - sa * cw, cy + sa * r + ca * cw, cx + ca * r + sa * cw, cy + sa * r - ca * cw,
                 C3(mixc(COPPER, DARK, 0.45), ck), 3)
        if e > 0.05:
            circle(glow, cx + ca * R * 0.88, cy + sa * R * 0.88, R * 0.3, C3(ecol, 0.65 * e * ck), s=0.5)
    rk = rotor_k * k
    if rk > 0.01:
        rr = R * 0.66
        mid = mixc(RED, BLUE, 0.5)
        for q in range(4):
            a0 = ra + q * math.pi / 2
            arc = [(cx + rr * math.cos(a0 + math.pi / 2 * i / 10), cy + rr * math.sin(a0 + math.pi / 2 * i / 10)) for i in range(11)]
            col = mixc(RED if q % 2 == 0 else BLUE, mid, blur)
            poly(img, [(cx, cy)] + arc, C3(mixc(col, WHITE, 0.3 * mag_hl), rk))
        if blur > 0.05:
            for f in (0.38, 0.58, 0.8):
                circle(img, cx, cy, rr * f, C3(mixc(mid, WHITE, 0.3), rk * 0.6 * blur), th=4)
        circle(img, cx, cy, rr, C3(M_HI, rk), th=4)
        circle(img, cx, cy, R * 0.16, C3(M_LIGHT, rk))
        circle(img, cx, cy, R * 0.07, C3(DARK, rk))
        if mag_hl > 0.01:
            circle(glow, cx, cy, rr, C3(WHITE, 0.35 * mag_hl * rk), th=30, s=0.5)
        lk = rk * letters * max(0.0, 1 - 2 * blur)
        if lk > 0.01:
            for q in range(4):
                am = ra + q * math.pi / 2 + math.pi / 4
                blit(img, LET_S['N' if q % 2 == 0 else 'S'], cx + rr * 0.62 * math.cos(am), cy + rr * 0.62 * math.sin(am), opacity=lk)
    if fpole is not None and fpole[1] > 0.01:
        fa, fk, fp = fpole
        for p, col, off in (('N', RED, 0.0), ('S', BLUE, math.pi)):
            px, py = cx + (R + 14) * math.cos(fa + off), cy + (R + 14) * math.sin(fa + off)
            rp = 30 * (1 + 0.35 * fp)
            circle(img, px, py, rp, C3(col, fk * k))
            circle(img, px, py, rp, C3(WHITE, fk * k), th=3)
            circle(glow, px, py, 54, C3(col, 0.7 * fk * k), s=0.5)
            blit(img, LET_S[p], px, py + 1, opacity=fk * k)


def bar_magnet(img, glow, cx, cy, left, k=1.0, hl_l=0.0, hl_r=0.0, w=130, h=46):
    if k <= 0.01:
        return
    lc, rc = (RED, BLUE) if left == 'N' else (BLUE, RED)
    rrect(img, cx - w, cy - h, cx + w, cy + h, 16, C3(lc, k))
    rrect(img, cx, cy - h, cx + w, cy + h, 16, C3(rc, k))
    poly(img, [(cx, cy - h), (cx + 20, cy - h), (cx + 20, cy + h), (cx, cy + h)], C3(rc, k))
    rrect_outline(img, cx - w, cy - h, cx + w, cy + h, 16, C3(M_HI, k), 3)
    blit(img, LET[left], cx - w / 2, cy + 2, opacity=k)
    blit(img, LET['S' if left == 'N' else 'N'], cx + w / 2, cy + 2, opacity=k)
    if hl_l > 0.01:
        circle(glow, cx - w + 24, cy, 80, C3(lc, 0.7 * hl_l * k), s=0.5)
    if hl_r > 0.01:
        circle(glow, cx + w - 24, cy, 80, C3(rc, 0.7 * hl_r * k), s=0.5)


def battery_icon(img, glow, x0, y0, x1, y1, level, k=1.0, col=GREEN, hl=0.0, pop=0.0):
    if k <= 0.01:
        return
    cxm, cym = (x0 + x1) / 2, (y0 + y1) / 2
    sc = 1 + 0.08 * pop
    x0, x1 = cxm + (x0 - cxm) * sc, cxm + (x1 - cxm) * sc
    y0, y1 = cym + (y0 - cym) * sc, cym + (y1 - cym) * sc
    nw = (x1 - x0) * 0.2
    rrect(img, cxm - nw, y0 - 16 * sc, cxm + nw, y0 + 4, 5, C3(M_LIGHT, k))
    rrect(img, x0, y0, x1, y1, 16, C3(DARK, k))
    fy = y1 - 10 - (y1 - y0 - 20) * level
    rrect(img, x0 + 10, fy, x1 - 10, y1 - 10, 9, C3(mixc(col, DARK, 0.15), k))
    rrect_outline(img, x0, y0, x1, y1, 16, C3(mixc(M_LIGHT, col, 0.4 + 0.6 * min(1.0, hl)), k), 5)
    bolt(img, cxm, cym, min(x1 - x0, y1 - y0) * 0.3, WHITE, k)
    if hl > 0.01:
        circle(glow, cxm, cym, max(x1 - x0, y1 - y0) * 0.6, C3(col, 0.5 * min(1.0, hl) * k), s=0.5)


def inverter_box(img, glow, cx, cy, t, k=1.0, act=0.0, pop=0.0):
    if k <= 0.01:
        return
    s = 1 + 0.12 * pop
    w, h = 105 * s, 85 * s
    rrect(img, cx - w, cy - h, cx + w, cy + h, 18, C3(DARK, k))
    rrect_outline(img, cx - w, cy - h, cx + w, cy + h, 18, C3(CYAN, k), 4)
    for i in range(3):                        # one half-bridge (upper + lower switch) per phase
        for r in range(2):
            x, y = cx + (i - 1) * 60 * s, cy + (r - 0.5) * 72 * s
            on = act > 0.01 and math.sin(t * 97.0 + i * 2.1 + r * math.pi) > 0
            rrect(img, x - 21 * s, y - 21 * s, x + 21 * s, y + 21 * s, 6, C3(YEL if on else M_DARK, k))
            if on:
                circle(glow, x, y, 30, C3(YEL, 0.6 * act * k), s=0.5)


def wave(img, x0, x1, yc, amp, cyc, ph, col, k=1.0, frac=1.0, th=6):
    if k <= 0.01 or frac <= 0.01:
        return
    n = 90
    m = max(2, int(n * frac))
    pts = [(x0 + (x1 - x0) * i / n, yc - amp * math.sin(ph + 2 * math.pi * cyc * i / n)) for i in range(m + 1)]
    polyline(img, pts, C3(col, k), th)


def lane(img, gy, k=1.0, off=0.0):
    poly(img, [(0, gy), (W, gy), (W, gy + 64), (0, gy + 64)], C3(M_DARK, k))
    line(img, 0, gy, W, gy, C3(M_MID, k), 4)
    o = off % 150
    for x0 in range(-150, W + 300, 150):
        rrect(img, x0 - o, gy + 28, x0 - o + 80, gy + 36, 4, C3(M_LIGHT, k))


# ------------------------------------------------------------------ battery parts
def floor_pack(img, glow, cx, gy, s, t, k=1.0, lit0=None, lit1=None, hl=0.0, cols=12):
    """battery pack under the car floor (side view), cells light up one by one between lit0 and lit1"""
    if k <= 0.01:
        return
    wy = gy - 62 * s
    hw, y0, y1 = 94 * s, wy - 46 * s, wy - 12 * s
    rrect(img, cx - hw - 8, y0 - 8, cx + hw + 8, y1 + 8, 10, C3(DARK, k))
    rrect_outline(img, cx - hw - 8, y0 - 8, cx + hw + 8, y1 + 8, 10, C3(mixc(GREEN, WHITE, 0.5 * hl), k), 4)
    rows = 2
    cw, ch = 2 * hw / cols, (y1 - y0) / rows
    for r in range(rows):
        for i in range(cols):
            lit = 1.0 if lit0 is None else ramp(t, lit0 + (i + r * cols) * (lit1 - lit0) / (cols * rows), 0.12)
            x, y = cx - hw + i * cw, y0 + r * ch
            rrect(img, x + 3, y + 3, x + cw - 3, y + ch - 3, 4, C3(mixc(M_DARK, GREEN, lit), k))
    circle(glow, cx, (y0 + y1) / 2, 125 * s / 1.5, C3(GREEN, k * (0.22 + 0.45 * hl)), s=0.5)


def cyl_cell(img, glow, x, y, w, h, k=1.0, col=GREEN, hl=0.0, lv=1.0):
    """upright cylindrical cell (side view), + cap on top"""
    if k <= 0.01:
        return
    rrect(img, x - w * 0.18, y - h / 2 - 12, x + w * 0.18, y - h / 2 + 4, 4, C3(M_LIGHT, k))
    rrect(img, x - w / 2, y - h / 2, x + w / 2, y + h / 2, w * 0.18, C3(DARK, k))
    fy = y + h / 2 - 6 - (h - 12) * lv
    rrect(img, x - w / 2 + 6, fy, x + w / 2 - 6, y + h / 2 - 6, w * 0.12, C3(mixc(col, DARK, 0.2), k))
    rrect_outline(img, x - w / 2, y - h / 2, x + w / 2, y + h / 2, w * 0.18, C3(mixc(M_LIGHT, col, 0.5 + 0.5 * hl), k), 4)
    if hl > 0.01:
        circle(glow, x, y, max(w, h) * 0.6, C3(col, 0.5 * hl * k), s=0.5)


def cg_mark(img, x, y, r, k=1.0):
    """centre-of-gravity symbol"""
    circle(img, x, y, r, C3(WHITE, k))
    for q in (0, 2):
        a0 = q * math.pi / 2
        poly(img, [(x, y)] + [(x + r * math.cos(a0 + math.pi / 2 * i / 8), y + r * math.sin(a0 + math.pi / 2 * i / 8)) for i in range(9)],
             C3(DARK, k))
    circle(img, x, y, r, C3(DARK, k), th=3)


# ------------------------------------------------------------------ ABS helpers
def car_top(img, glow, x, y, ang=0.0, steer=0.0, phase=0.0, brake=0.0, body=CYAN, s=1.0, wcol=None):
    """Car seen from above, nose up when ang = 0 (ang in radians, + = clockwise)."""
    ca, sa = math.cos(ang), math.sin(ang)

    def R(px, py):
        px, py = px * s, py * s
        return (x + px * ca - py * sa, y + px * sa + py * ca)
    for i, (px, py) in enumerate(((-78, -100), (78, -100), (-78, 105), (78, 105))):
        wx, wy = R(px, py)
        tire_rot(img, wx, wy, 20 * s, 38 * s, ang + (steer if py < 0 else 0.0), wcol[i] if wcol else M_HI, phase)
    poly(img, [R(px, py) for px, py in rrect_pts(-70, -160, 70, 160, 40)], C3(body))
    poly(img, [R(-56, -70), R(56, -70), R(46, -28), R(-46, -28)], C3(DARK))
    poly(img, [R(-48, 92), R(48, 92), R(42, 124), R(-42, 124)], C3(DARK))
    for sx in (-46, 46):
        hx, hy = R(sx, -150)
        circle(img, hx, hy, 9 * s, C3(YEL))
        bx, by = R(sx, 154)
        circle(img, bx, by, 9 * s, C3(mixc((110, 30, 34), RED, brake)))
        if brake > 0.05:
            circle(glow, bx, by, 30 * s, C3(RED, 0.9 * brake), s=0.5)


def road_top(img, off, x0=200, x1=880, y0=455, y1=1345, wet=0.0, ice=0.0):
    poly(img, [(x0, y0), (x1, y0), (x1, y1), (x0, y1)], C3(M_DARK))
    line(img, x0, y0, x0, y1, C3(M_LIGHT), 5)
    line(img, x1, y0, x1, y1, C3(M_LIGHT), 5)
    xm = (x0 + x1) / 2
    o = off % 140
    for yy in range(int(y0) - 140, int(y1) + 140, 140):
        a, b = max(y0, yy + o), min(y1, yy + o + 70)
        if b > a:
            line(img, xm, a, xm, b, C3(M_LIGHT), 6)
    for j in range(7):
        if wet + ice <= 0.01:
            break
        yy = y0 + ((j * 211 + off) % (y1 - y0))
        xx = x0 + 70 + (j * 157) % (x1 - x0 - 140)
        col = mixc(M_DARK, BLUE if j % 2 == 0 else (200, 230, 255), 0.55 * (wet if j % 2 == 0 else ice))
        rrect(img, xx - 60, yy - 14, xx + 60, yy + 14, 14, C3(col))


def cone(img, x, y, k=1.0):
    poly(img, [(x - 34, y + 30), (x + 34, y + 30), (x, y - 50)], C3(ORANGE, k))
    line(img, x - 20, y, x + 20, y, C3(WHITE, k), 8)
    rrect(img, x - 46, y + 26, x + 46, y + 38, 4, C3(ORANGE, k))


def pedal(img, x, y, press=0.0, shake=0.0, k=1.0, col=M_HI):
    dy = 36 * press
    line(img, x, y - 150, x + shake, y + dy - 10, C3(M_MID, k), 14)
    rrect(img, x - 80 + shake, y + dy - 26, x + 80 + shake, y + dy + 26, 12, C3(col, k))
    for j in range(4):
        line(img, x - 60 + shake, y + dy - 12 + j * 8, x + 60 + shake, y + dy - 12 + j * 8, C3(M_DARK, k), 3)


def skid(img, x, y0, y1, k=1.0):
    if k > 0.01 and y1 > y0:
        line(img, x, y0, x, y1, C3((8, 10, 14), k), 22)


def chip_at(img, x, y, text, col, t, t0, size=36):
    k = ramp(t, t0 - 0.1, 0.25)
    if k > 0.01:
        chip(img, x, y, txf(text, col, size), col, k, pop_k(t, t0))


def clip_top(img):
    """keep zoomed parts out of the title area"""
    img[:430] = BG[:430]
    k = np.linspace(0, 1, 40, dtype=np.float32)[:, None, None]
    img[430:470] = (BG[430:470] * (1 - k) + img[430:470] * k).astype(np.uint8)


def fade_draw(img, k, fn):
    """real transparency (no black boxes while fading in)"""
    if k <= 0.01:
        return
    if k >= 0.999:
        fn(img)
        return
    tmp = img.copy()
    fn(tmp)
    img[:] = cv2.addWeighted(img, 1 - k, tmp, k, 0)


def lead_chip(img, x, y, tx_, ty_, text, col, k, size=34):
    def d(f):
        line(f, x, y, tx_, ty_, C3(col), 3)
        circle(f, tx_, ty_, 7, C3(col))
        chip(f, x, y, txf(text, col, size, 520), col)
    fade_draw(img, k, d)



# ------------------------------------------------------------------ Autobahn from above (same metres as the 3D board: 48 px/m at zoom 1)
PXM = 48.0
CY = 960


def road_ab(img, Z, scroll, camx=0.0, k=1.0):
    sx = lambda wx: 540 + (wx - camx) * PXM * Z
    for x0, x1 in ((-6.4, 8.6), (-25.6, -9.6)):
        a, b = sx(x0), sx(x1)
        if b > 0 and a < W:
            poly(img, [(a, 470), (b, 470), (b, H), (a, H)], C3(M_DARK, k))
    for x in (-7.3, -8.7):
        line(img, sx(x), 470, sx(x), H, C3(M_MID, k), max(2, int(3 * Z)))
    for x in (-5.75, 5.75, -10.35, -21.6):
        line(img, sx(x), 470, sx(x), H, C3(M_LIGHT, k), max(2, int(0.3 * PXM * Z * 0.5)))
    o = scroll % 18.0
    for x in (-1.875, 1.875, -14.1, -17.85):
        for kk in range(-40, 30):
            y0 = CY + (kk * 18 + o) * PXM * Z
            y1 = y0 + 6 * PXM * Z
            if y1 < 470 or y0 > H:
                continue
            line(img, sx(x), max(470, y0), sx(x), min(H, y1), C3(M_LIGHT, k), max(2, int(0.16 * PXM * Z)))


def car_s(Z):
    return 0.675 * Z


def hook_pose(t):
    """hook: swerve at 80 mph without ESP -> the rear comes round (world x, yaw rad, + = clockwise)"""
    x = -2.2 * eramp(t, SWERVE_A - 0.1, 1.1) + 1.2 * eramp(t, 1.2, 2.2)
    ang = -0.14 * math.sin(math.pi * min(1, max(0, (t - SWERVE_A + 0.1) / 1.2))) + 3.25 * ease_io(min(1, max(0, (t - 1.15) / (FRONT_A - 0.95))))
    return x, ang


def skid_trail(img, pose_fn, t, ta, Z, camx, scroll_fn, cy=CY, k=1.0):
    if t < ta + 0.05:
        return
    s = car_s(Z)
    for lx in (-78, 78):
        pts = []
        for i in range(0, 41):
            ti = ta + (t - ta) * i / 40
            x, ang = pose_fn(ti)
            ox, oy = lx * s, 105 * s
            px = 540 + (x - camx) * PXM * Z + ox * math.cos(ang) - oy * math.sin(ang)
            py = cy + (scroll_fn(t) - scroll_fn(ti)) * PXM * Z + ox * math.sin(ang) + oy * math.cos(ang)
            pts.append((px, py))
        polyline(img, pts, C3((8, 10, 16), k), max(4, int(24 * s)))


def scene_hook(img, glow, t):
    Z = 1.55
    scroll = lambda tt_: 36.0 * tt_
    x, ang = hook_pose(t)
    camx = x * 0.6
    road_ab(img, Z, scroll(t), camx)
    skid_trail(img, hook_pose, t, 1.2, Z, camx, scroll)
    cx = 540 + (x - camx) * PXM * Z
    car_top(img, glow, cx, CY, ang, steer=-0.3 * ramp(t, 0.3, 0.2) * (1 - ramp(t, 1.0, 0.3)), phase=t * 3, body=CARC, s=car_s(Z))
    if t > BACK_A - 0.1:   # rear swings out
        k = ramp(t, BACK_A - 0.1, 0.3)
        fade_draw(img, k, lambda f: arc_arrow(f, cx, CY, 300, math.pi * 0.62 + ang, math.pi * 1.05 + ang, RED, 12, 32))
    counter(img, 190, 560, 80, ORANGE, 'MPH', 1.0, pop_k(t, MPH_A))
    chip(img, 860, 560, txf('NO ESP', RED, 38), RED, 1.0)
    if t > OVER_A - 0.2:
        k = ease_out3(ramp(t, OVER_A - 0.2, 0.3))
        blit(img, BIG['SPIN OUT'], W / 2, 1250, opacity=k, scale=0.9 + 0.1 * k)


def sensor_ring(img, glow, x, y, t, t0, col=CYAN, r=30):
    if t < t0:
        return
    k = ramp(t, t0, 0.2)
    circle(img, x, y, r, C3(col, k), th=6)
    circle(img, x, y, 10, C3(col, k))
    p = (t - t0) % 1.0
    circle(img, x, y, r + 40 * p, C3(col, k * (1 - p)), th=3)
    circle(glow, x, y, 60, C3(col, 0.5 * k), th=20, s=0.5)


def steering_icon(img, x, y, R, ang, col, k=1.0):
    circle(img, x, y, R, C3(col, k), th=14)
    circle(img, x, y, R * 0.22, C3(col, k))
    for a in (math.pi / 2, math.pi * 7 / 6, -math.pi / 6):
        aa = a + ang
        line(img, x + R * 0.2 * math.cos(aa), y + R * 0.2 * math.sin(aa), x + R * 0.95 * math.cos(aa), y + R * 0.95 * math.sin(aa), C3(col, k), 12)
    circle(img, x + R * math.cos(-math.pi / 2 + ang), y + R * math.sin(-math.pi / 2 + ang), 10, C3(YEL, k))


def zoom_BC(t):
    return 2.3 + (1.0 - 2.3) * eramp(t, REALLY_C + 0.35, 0.75)


def car_wheels(Z, ang=0.0, x=540, y=CY):
    s = car_s(Z)
    return [(x + px * s * math.cos(ang) - py * s * math.sin(ang), y + px * s * math.sin(ang) + py * s * math.cos(ang))
            for px, py in ((-78, -100), (78, -100), (-78, 105), (78, 105))]


def scene_sensors(img, glow, t):
    Z = zoom_BC(t)
    road_ab(img, Z, 10.0 * t)
    wig = 0.07 * math.sin((t - ROT_B) * 7) * ramp(t, ROT_B - 0.2, 0.2) * (1 - ramp(t, ROT_B + 0.8, 0.3))
    steer = 0.25 * math.sin((t - STEER_B) * 3.2) * ramp(t, STEER_B - 0.1, 0.2) * (1 - ramp(t, T['C'], 0.4))
    car_top(img, glow, 540, CY, wig, steer, t * 1.5, body=CARC, s=car_s(Z))
    kz = 1 - ramp(t, REALLY_C + 0.3, 0.3)         # labels go before the zoom-out
    wl = car_wheels(Z, wig)
    for i, (wx, wy) in enumerate(wl):
        if kz > 0.01:
            fade_draw(img, kz, lambda f: sensor_ring(f, glow, wx, wy, t, SENS4_B + i * 0.14))
    if t > WHEEL_B - 0.1 and kz > 0.01:
        lead_chip(img, 230, 600, wl[0][0] - 20, wl[0][1], '4× WHEEL SPEED', CYAN, ramp(t, WHEEL_B - 0.1, 0.25) * kz)
    if t > STEER_B - 0.15 and kz > 0.01:
        k = ramp(t, STEER_B - 0.15, 0.25) * kz
        fade_draw(img, k, lambda f: steering_icon(f, 880, 700, 80, steer * 2.5, M_HI))
        readout(img, 880, 860, f'{int(round(abs(steer) * 2.5 * 57.3))}°', YEL, 'STEERING', k, 0.0, 100)
    if t > YAW_B - 0.15 and kz > 0.01:
        k = ramp(t, YAW_B - 0.15, 0.25) * kz
        s = car_s(Z)

        def yaw_box(f):
            rrect(f, 540 - 34 * s, CY - 24 * s, 540 + 34 * s, CY + 24 * s, 8, C3(YEL))
            a0 = -math.pi * 0.8 + wig * 6
            arc_arrow(f, 540, CY, 78 * s, a0, a0 + math.pi * 0.9, YEL, 8, 22)
        fade_draw(img, k, yaw_box)
        lead_chip(img, 300, 1330, 540 - 30 * s, CY + 20 * s, 'YAW RATE SENSOR', YEL, k)


def scene_brain(img, glow, t):
    Z = zoom_BC(t)
    road_ab(img, Z, 10.0 * t)
    car_top(img, glow, 540, CY, 0.0, 0.0, t * 1.5, body=CARC, s=car_s(Z))
    kz = 1 - ramp(t, REALLY_C + 0.3, 0.3)
    if kz <= 0.01:
        return
    s = car_s(Z)
    wl = car_wheels(Z)
    k = ease_out3(ramp(t, T['C'] - 0.1, 0.3)) * kz

    def ecu(f):
        for (wx, wy) in wl + [(540, CY)]:
            dashed(f, 540, 1255, wx, wy, C3(M_LIGHT), 3)
            p = ((t * 2.5) % 1.0)
            circle(f, wx + (540 - wx) * p, wy + (1255 - wy) * p, 8, C3(CYAN))
        rrect(f, 380, 1255, 700, 1345, 18, C3(DARK))
        rrect_outline(f, 380, 1255, 700, 1345, 18, C3(YEL), 4)
        blit(f, txf('ESP COMPUTER', YEL, 36, 290), 540, 1302)
    fade_draw(img, k, ecu)
    # 25 checks per second: a ring of 25 dots that fills once every second
    if t > N25_C - 0.1:
        k2 = ramp(t, N25_C - 0.1, 0.25) * kz

        def ring(f):
            n = int(((t - N25_C) % 1.0) * 25) + 1
            for i in range(25):
                a = -math.pi / 2 + 2 * math.pi * i / 25
                circle(f, 170 + 70 * math.cos(a), 900 + 70 * math.sin(a), 8, C3(YEL if i < n else M_DARK))
            blit(f, num_sprite(25, YEL, 60), 170, 892)
            blit(f, UNIT['PER SECOND'], 170, 1010)
        fade_draw(img, k2, ring)
    nose = CY - 160 * s
    if t > STEER_C - 0.1:
        k3 = ramp(t, STEER_C - 0.1, 0.25) * kz
        fade_draw(img, k3, lambda f: (dashed(f, 515, nose - 10, 515, 500, C3(CYAN), 8, 26, 16),
                                       chip(f, 300, 560, txf('YOU STEER', CYAN, 32), CYAN)))
    if t > REALLY_C - 0.25:
        k4 = ramp(t, REALLY_C - 0.25, 0.25) * kz
        fade_draw(img, k4, lambda f: (arrow(f, 565, nose - 10, 565, 500, ORANGE, 8, 26),
                                       chip(f, 790, 560, txf('CAR GOES', ORANGE, 32), ORANGE),
                                       check(f, 900, 900, 44, 1.0)))


def rear_car(img, gx, gy, roll, k=1.0, col=CARC, lean_side=1):
    """car seen from behind, standing on gy, rolled by `roll` (rad) round its outer wheel (lean_side = +1: right)."""
    px, py = gx + lean_side * 170, gy
    c, s = math.cos(roll * lean_side), math.sin(roll * lean_side)

    def R(x, y):
        dx, dy = x - px, y - py
        return (px + dx * c - dy * s, py + dx * s + dy * c)
    for wx in (-150, 150):
        poly(img, [R(gx + wx - 32, gy - 70), R(gx + wx + 32, gy - 70), R(gx + wx + 32, gy), R(gx + wx - 32, gy)], C3(TIRE, k))
    poly(img, [R(x, y) for x, y in rrect_pts(gx - 175, gy - 190, gx + 175, gy - 45, 30)], C3(col, k))
    poly(img, [R(gx - 130, gy - 190), R(gx + 130, gy - 190), R(gx + 100, gy - 300), R(gx - 100, gy - 300)], C3(mixc(col, DARK, 0.25), k))
    poly(img, [R(gx - 110, gy - 196), R(gx + 110, gy - 196), R(gx + 88, gy - 284), R(gx - 88, gy - 284)], C3(DARK, k))
    for sx in (-1, 1):
        poly(img, [R(gx + sx * 150 - 22, gy - 160), R(gx + sx * 150 + 22, gy - 160), R(gx + sx * 150 + 22, gy - 130), R(gx + sx * 150 - 22, gy - 130)], C3(RED, k))
    poly(img, [R(gx - 60, gy - 105), R(gx + 60, gy - 105), R(gx + 60, gy - 80), R(gx - 60, gy - 80)], C3(WHITE, k))


def scene_moose(img, glow, t):
    gy = 1180
    poly(img, [(0, gy), (W, gy), (W, gy + 90), (0, gy + 90)], C3(M_DARK))
    line(img, 0, gy, W, gy, C3(M_MID), 4)
    for x in (110, 970):
        cone(img, x, gy - 30)
    ky = ease_out3(ramp(t, Y1997_H - 0.1, 0.3))
    readout(img, 190, 560, '1997', ORANGE, 'SWEDEN', ky, pop_k(t, Y1997_H), 120)
    if MERC_H - 0.1 < t < ESP_H - 0.25:
        chip(img, 720, 560, txf('A-CLASS · NO ESP', RED, 34), RED, ramp(t, MERC_H - 0.1, 0.25))
    # first run: lane change -> body rolls over onto its side (sharp swerve at the moose)
    if t < ESP_H - 0.25:
        sway = 120 * math.sin(math.pi * min(1, max(0, (t - MERC_H) / 1.4)))
        roll = 0.08 * math.sin(math.pi * min(1, max(0, (t - MERC_H) / 1.0))) + (math.pi / 2) * ease_io(ramp(t, ROLLED_H - 0.05, 0.5))
        rear_car(img, 540 - sway * (1 - ramp(t, ROLLED_H, 0.3)), gy, roll)
        if t > ROLLED_H + 0.3:
            red_x(img, 800, gy - 330, 80, ease_out3(ramp(t, ROLLED_H + 0.3, 0.25)))
            circle(glow, 800, gy - 330, 220, C3(RED, 0.3), th=50, s=0.5)
        if t > MOOSE_H - 0.1:
            chip(img, 540, 700, txf('MOOSE TEST: SUDDEN SWERVE', YEL, 34), YEL, ramp(t, MOOSE_H - 0.1, 0.25))
        return
    # second run with ESP: same swerve, stays flat
    k = ease_out3(ramp(t, ESP_H - 0.25, 0.3))
    sway = 120 * math.sin(math.pi * min(1, max(0, (t - ESP_H) / 1.4)))
    rear_car(img, 540 - sway, gy, 0.05 * math.sin(math.pi * min(1, max(0, (t - ESP_H) / 1.4))), k)
    chip(img, 520, 680, txf('ESP: STANDARD', GREEN, 40), GREEN, ramp(t, STD_H - 0.15, 0.25), pop_k(t, STD_H))
    if t > STD_H:
        check(img, 800, 680, 40, ease_out3(ramp(t, STD_H, 0.3)))
    if t > Y2014_H - 0.15:
        k2 = ramp(t, Y2014_H - 0.15, 0.25)

        def eu(f):
            for i in range(12):
                a = 2 * math.pi * i / 12
                circle(f, 880 + 62 * math.cos(a), 560 + 62 * math.sin(a), 9, C3(YEL))
        fade_draw(img, k2, eu)
        readout(img, 190, 560, '2014', CYAN, 'EU LAW', k2, pop_k(t, Y2014_H), 120)
    if t > EVERY_H - 0.1:
        chip(img, 540, 800, txf('EVERY NEW CAR', WHITE, 40), CYAN, ramp(t, EVERY_H - 0.1, 0.25), pop_k(t, EVERY_H))


def scene_question(img, glow, t):
    kc = ease_out3(ramp(t, T['I'] - 0.1, 0.35))

    def cards(f):
        blit(f, txf('TRACK DAY:', WHITE, 56, 980), 540, 540)
        for x, key, col, wt in ((298, 'ESP ON', GREEN, ON_I), (782, 'ESP OFF', RED, OFF_I)):
            hl = pop_k(t, wt, 0.6) if t >= wt else 0.0
            rrect(f, x - 228, 600, x + 228, 700, 22, C3(DARK))
            rrect_outline(f, x - 228, 600, x + 228, 700, 22, C3(mixc(col, WHITE, hl)), 4 + 4 * hl)
            blit(f, txf(key, col, 52, 400), x, 652, scale=1 + 0.15 * hl)
        blit(f, txf('COMMENT BELOW', M_LIGHT, 36), 540, 750)
    fade_draw(img, kc, cards)
    # a lap of the skid pad: the car drifts round a circle, ESP light blinks
    a = (t - T['I']) * 1.3
    cx, cy, r = 540, 1060, 170
    circle(img, cx, cy, r + 60, C3(M_DARK), th=110)
    x, y = cx + r * math.cos(a), cy + r * math.sin(a)
    car_top(img, glow, x, y, a + math.pi + 0.35, 0.3, t * 3, body=CARC, s=0.5)


SCENES = [(0.0, scene_hook), (T['B'] - 0.15, scene_sensors), (T['C'] - 0.15, scene_brain),
          (X_OUT[0], scene_moose), (T['I'] - 0.15, scene_question)]
FADE = 0.25
BIG = {k: fit(text_sprite([(k, c)], font(F_BLACK, 120), stroke=6, shadow=0.8), 980) for k, c in [('SPIN OUT', RED)]}


def old_frame(t):
    frame = BG.copy()
    glow = np.zeros((H // 2, W // 2, 3), np.uint8)
    for i, (t0, fn) in enumerate(SCENES):
        t1 = SCENES[i + 1][0] if i + 1 < len(SCENES) else 1e9
        if t < t0 or t >= t1 + FADE:
            continue
        a = min(1.0, (t - t0) / FADE) if i > 0 else 1.0
        if t >= t1:
            a *= max(0.0, 1 - (t - t1) / FADE)
        if a <= 0.01:
            continue
        if a < 0.999:
            tmp = BG.copy()
            fn(tmp, glow, t)
            frame = cv2.addWeighted(frame, 1 - a, tmp, a, 0)
        else:
            fn(frame, glow, t)
    if t >= FOLLOW_S - 0.1:
        fa = min(1, (t - FOLLOW_S + 0.1) / 0.25)
        pulse = 1 + 0.05 * math.sin((t - FOLLOW_S) * 8)
        bw, bh = 300 * pulse, 52 * pulse
        rrect(frame, W / 2 - bw, 1300 - bh, W / 2 + bw, 1300 + bh, 52, C3(YEL, fa))
        circle(glow, W / 2, 1300, 200, C3(YEL, 0.35 * fa), th=40, s=0.5)
        blit(frame, SPR_FOLLOW, W / 2, 1302, opacity=fa, scale=pulse)
    g = cv2.GaussianBlur(glow, (0, 0), 8)
    return cv2.add(frame, cv2.resize(g, (W, H), interpolation=cv2.INTER_LINEAR))


def load3d(d, t):
    i = int(round(t * FPS))
    p = os.path.join(d, f'{i:05d}.jpg')
    if not os.path.exists(p):
        sys.exit(f'missing 3D frame {p}: run tiltshift/render.js first (see README)')
    return cv2.cvtColor(cv2.imread(p), cv2.COLOR_BGR2RGB)


def xf(t, a, b):
    return ease_io(min(1.0, max(0.0, (t - a) / (b - a))))


PANEL = (50, 455, 1030, 1395)     # 3D examples play inside this frame; the old background stays around it
_pm = np.zeros((H, W, 3), np.uint8)
rrect(_pm, *PANEL, 30, (255, 255, 255))
PMASK = (_pm[..., :1].astype(np.float32) / 255)
PX0, PY0, PX1, PY1 = PANEL


def panel_content(t):
    ts = lambda: load3d(FR_TS, t)[PY0:PY1, PX0:PX1]
    if t < X_MID[0]:
        return ts()
    cel = load3d(FR_CEL, t)
    if t < X_MID[1]:
        return cv2.addWeighted(ts(), 1 - xf(t, *X_MID), cel, xf(t, *X_MID), 0)
    return cel


def mixf(a, b, k):
    return (a.astype(np.float32) * (1 - k) + b.astype(np.float32) * k).astype(np.uint8)


def base_frame(t):
    """old style full screen; road and cutaway examples inside a rounded panel on the old background"""
    if X_H[1] <= t < X_IN[0] or t >= X_OUT[1]:
        return old_frame(t)
    if t < X_H[0]:
        k, old, under = 1.0, None, BG.copy()
    elif t < X_H[1]:
        k = 1 - xf(t, *X_H)
        old = old_frame(t)
        under = mixf(old, BG, k)
    elif t < X_IN[1]:
        k = xf(t, *X_IN)            # panel opens: old road fades out around it, 3D fades in inside it
        old = old_frame(t)
        under = mixf(old, BG, k)
    elif t >= X_OUT[0]:
        k = 1 - xf(t, *X_OUT)       # panel closes into the next old-style scene
        old = old_frame(t)
        under = mixf(old, BG, k)
    else:
        k, old, under = 1.0, None, BG.copy()
    inner = panel_content(t)
    if old is not None:
        inner = mixf(old[PY0:PY1, PX0:PX1], inner, k)
    frame = under
    if k > 0.01:
        fade_draw(frame, 0.6 * k, lambda f: rrect(f, PX0 + 6, PY0 + 14, PX1 + 6, PY1 + 14, 30, (2, 4, 10)))
    m = PMASK[PY0:PY1, PX0:PX1]
    reg = frame[PY0:PY1, PX0:PX1].astype(np.float32)
    frame[PY0:PY1, PX0:PX1] = (reg * (1 - m) + inner.astype(np.float32) * m).astype(np.uint8)
    if k > 0.01:
        fade_draw(frame, k, lambda f: rrect_outline(f, *PANEL, 30, M_LIGHT, 4))
    return frame


_mono = {}


def mono_at(frame, text, x, y, col=WHITE, size=30, opacity=1.0):
    key = (text, col, size)
    if key not in _mono:
        _mono[key] = mono(text, col, size)
    spr = _mono[key]
    blit(frame, spr, x + (spr.shape[1] - 60) / 2, y, opacity=opacity)


def hud_hook(frame, t):
    k = 1 - xf(t, *X_H)
    if k <= 0.01:
        return
    slow = t >= SWERVE_A + 1.1
    fade_draw(frame, 0.55 * k, lambda f: rrect(f, 76, 480, 476, 576, 12, (10, 14, 24)))
    mono_at(frame, '×0.35 SLOW MOTION' if slow else '×1 REAL TIME', 98, 508, YEL if slow else WHITE, 30, k)
    mono_at(frame, '80 MPH · 130 KM/H', 98, 548, M_HI, 26, k)
    chip(frame, 870, 528, txf('NO ESP', RED, 38), RED, k)
    if t > OVER_A - 0.2:
        kb = ease_out3(ramp(t, OVER_A - 0.2, 0.3)) * k
        blit(frame, BIG['SPIN OUT'], W / 2, 1250, opacity=kb, scale=0.9 + 0.1 * kb)


def hud_ts(frame, t):
    """tilt-shift HUD: time base + live yaw numbers (Overpass Mono, 80 px safe margin)"""
    if t < X_H[1]:
        return hud_hook(frame, t)
    k = ramp(t, NOW_D + 0.2, 0.3) * (1 - ramp(t, WHY_G - 0.5, 0.3))
    if k <= 0.01:
        return
    slow = t >= SLIDE_E - 0.3
    fade_draw(frame, 0.55 * k, lambda f: rrect(f, 76, 480, 476, 576 if t < ROT_E else 668, 12, (10, 14, 24)))
    mono_at(frame, '×0.25 SLOW MOTION' if slow else '×1 REAL TIME', 98, 508, YEL if slow else WHITE, 30, k)
    mono_at(frame, '80 MPH · 130 KM/H', 98, 548, M_HI, 26, k)
    if t > ROT_E - 0.1:
        tgt = 10
        act = 10 + 22 * eramp(t, ROT_E - 0.1, OVER_E - ROT_E) - 22 * eramp(t, BRAKES_F + 0.2, DRAGS_F - BRAKES_F + 0.6)
        kk = k * ramp(t, ROT_E - 0.1, 0.25)
        mono_at(frame, f'STEERING ASKS {tgt:2d}°/S', 98, 600, TEAL, 26, kk)
        mono_at(frame, f'CAR TURNS     {int(round(act)):2d}°/S', 98, 638, (255, 92, 104) if act > 14 else TEAL, 26, kk)
    if t > CUTS_F - 0.1:
        chip(frame, 790, 528, mono('ENGINE POWER: CUT', WHITE, 28), RED, k * ramp(t, CUTS_F - 0.1, 0.25), pop_k(t, CUTS_F))


def render_core(t):
    frame = base_frame(t)
    blit(frame, SPR_SERIES, W / 2, 168)
    blit(frame, SPR_TITLE, W / 2, 238)
    prog = min(1.0, t / max(DUR - LOOP, 1))
    rrect(frame, 140, 300, 940, 310, 5, C3(M_DARK))
    rrect(frame, 140, 300, 140 + max(12, 800 * prog), 310, 5, C3(CYAN))
    for b0, b1, spr in BADGES:
        if b0 <= t < b1:
            first = b0 <= 0.0
            blit(frame, spr, W / 2, 395, opacity=1.0 if first else min(1.0, (t - b0 + 0.05) / 0.25),
                 scale=1.0 if first else 0.9 + 0.1 * ease_out3((t - b0) / 0.25))
    hud_ts(frame, t)
    draw_caption(frame, t)
    return frame


_F0 = None


def render_frame(t):
    global _F0
    f = render_core(t)
    if t > DUR - LOOP:
        if _F0 is None:
            _F0 = render_core(0.0)
        a = ease_io((t - (DUR - LOOP)) / LOOP)
        f = cv2.addWeighted(f, 1 - a, _F0, a, 0)
    return f


def main():
    if len(sys.argv) > 1 and sys.argv[1] == 'stills':
        for ts in sys.argv[2:]:
            Image.fromarray(render_frame(float(ts))).save(f'still_{float(ts):05.2f}.png')
        print('stills done; DUR', round(DUR, 2), 'frames', N_FRAMES)
        return
    if len(sys.argv) > 1 and sys.argv[1] == 'ranges':     # frame ranges the 3D pages must render
        print(f'hook 0:{int(math.ceil(X_H[1] * FPS)) + 1}  ts {int(TS0 * FPS)}:{int(math.ceil(TS1 * FPS)) + 1}  cel {int(CEL0 * FPS)}:{int(math.ceil(CEL1 * FPS)) + 1}')
        return
    a, b, out = int(sys.argv[2]), min(int(sys.argv[3]), N_FRAMES), sys.argv[4]
    cmd = ['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}',
           '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p',
           '-threads', '2', out + '.tmp.mp4']
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for i in range(a, b):
        proc.stdin.write(render_frame(i / FPS).tobytes())
    proc.stdin.close()
    if proc.wait() == 0:
        os.replace(out + '.tmp.mp4', out)
        print('done', a, b, out)
    else:
        sys.exit('ffmpeg failed')


if __name__ == '__main__':
    main()
