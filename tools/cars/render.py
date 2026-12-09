"""How Cars Work - Part 10: EV battery.  python3 render.py stills t... | range a b out.mp4"""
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
ENERGY_S = ws('A', 'energy')
N300_S = ws('A', '300')
MILES_S = ws('A', 'miles')
PART_S = ws('A', 'part')
FLOOR_B = ws('B', 'floor')
BATT_B = ws('B', 'battery')
PACK_B = ws('B', 'pack')
THOUS_B = ws('B', 'thousands')
LITH_B = ws('B', 'lithium-ion')
CELLS_B = ws('B', 'cells')
WIRED_B = ws('B', 'wired')
CELL_C = ws('C', 'cell')
SIDES_C = ws('C', 'sides')
NEG_C = ws('C', 'negative')
ANODE_C = ws('C', 'anode')
GRAPH_C = ws('C', 'graphite')
POS_C = ws('C', 'positive')
CATH_C = ws('C', 'cathode')
METAL_C = ws('C', 'metal')
CHARGE_D = ws('D', 'charge')
IONS_D = ws('D', 'ions')
SWIM_D = ws('D', 'swim')
ELYTE_D = ws('D', 'electrolyte')
PARK_D = ws('D', 'park')
GRAPH_D = ws('D', 'graphite')
DRIVE_E = ws('E', 'drive')
SWIM_E = ws('E', 'swim')
BACK_E = ws('E', 'back')
ELEC_E = ws('E', 'electrons')
CANT_E = ws('E', "can't")
LONG_E = ws('E', 'long')
MOTOR_E = ws('E', 'motor')
ONE_F = ws('F', 'one')
N4_F = ws('F', '4')
VOLTS_F = ws('F', 'volts')
N100_F = ws('F', '100')
ROW_F = ws('F', 'row')
N400_F = ws('F', '400')
BMS_G = ws('G', 'battery')
WATCH_G = ws('G', 'watches')
BAL_G = ws('G', 'balances')
LIQ_G = ws('G', 'liquid')
COOL_G = ws('G', 'cooling')
HOT_G = ws('G', 'hot')
FAST_H = ws('H', 'fast')
SLOWS_H = ws('H', 'slows')
N80_H = ws('H', '80')
FULL_H = ws('H', 'full')
GENTLE_H = ws('H', 'gentler')
WHOLE_I = ws('I', 'whole')
WEIGHS_I = ws('I', 'weighs')
N1000_I = ws('I', '1000')
FLAT_I = ws('I', 'flat')
LOW_I = ws('I', 'low')
STABLE_I = ws('I', 'stable')
CORNERS_I = ws('I', 'corners')
NEXT_S = ws('K', 'next')
ABS_K = ws('K', 'abs')
BRAKES_K = ws('K', 'brakes')
LOCK_K = ws('K', 'lock')
FOLLOW_S = ws('K', 'follow')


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
SPR_TITLE = fit(text_sprite([('PART 10: ', WHITE), ('EV BATTERY', YEL)], font(F_BLACK, 76)))


def badge(text, col=WHITE):
    return fit(text_sprite([(text, col)], font(F_XBOLD, 40), tracking=3))


BADGES = [(0.0, PART_S, badge('HOW DO EVs GO 300 MILES?', YEL)),
          (PART_S, T['B'], badge('INSIDE THE EV BATTERY')),
          (T['B'], T['C'], badge('STEP 1: THE PACK', GREEN)),
          (T['C'], T['D'], badge('STEP 2: ONE CELL', CYAN)),
          (T['D'], T['E'], badge('STEP 3: CHARGING', GREEN)),
          (T['E'], T['F'], badge('STEP 4: DRIVING', ORANGE)),
          (T['F'], T['G'], badge('STEP 5: VOLTAGE', YEL)),
          (T['G'], T['H'], badge('STEP 6: THE BRAIN + COOLING', BLUE)),
          (T['H'], T['I'], badge('WHY CHARGING SLOWS AT 80%', ORANGE)),
          (T['I'], T['K'], badge('BONUS: WEIGHT = GRIP', GREEN)),
          (T['K'], 1e9, badge('NEXT: ABS', CYAN))]
BIG = {k: fit(text_sprite([(k, c)], font(F_BLACK, 120), stroke=6, shadow=0.8), 980) for k, c in
       [('300 MILES?', YEL)]}
SPR_HEAD1 = fit(text_sprite([('THE', WHITE)], font(F_BLACK, 110), shadow=0.8))
SPR_HEAD2 = fit(text_sprite([('EV BATTERY', YEL)], font(F_BLACK, 112), shadow=0.8))
SPR_PART11 = fit(text_sprite([('PART 11: ', WHITE), ('ABS', YEL)], font(F_BLACK, 74)))
SPR_FOLLOW = fit(text_sprite([('FOLLOW FOR PART 11', (10, 14, 24))], font(F_BLACK, 54), shadow=0), 560)
LET = {p: text_sprite([(p, WHITE)], font(F_BLACK, 46), shadow=0.4) for p in 'NS'}
LET_S = {p: text_sprite([(p, WHITE)], font(F_BLACK, 30), shadow=0.3) for p in 'NS'}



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


def counter(img, x, y, v, col, unit, k=1.0, pop=0.0):
    if k <= 0.01:
        return
    rrect(img, x - 80, y - 54, x + 80, y + 54, 18, C3(DARK, k))
    rrect_outline(img, x - 80, y - 54, x + 80, y + 54, 18, C3(col, k), 4)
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


# ------------------------------------------------------------------ 1 hook: car driving, range counter to 300 miles
def scene_intro(img, glow, t):
    off = 620 * (t + 0.5)
    lane(img, 1040, 1.0, off)
    car_side(img, glow, 540, 1040, 1.2, wang=off / (62 * 1.2), body=CYAN)
    floor_pack(img, glow, 540, 1040, 1.2, t, 1.0, hl=0.6 + 0.4 * math.sin(t * 5))
    u = ease_io(min(1.0, (t + 0.4) / (N300_S + 0.4)))
    miles = 300 * u
    counter(img, 400, 640, miles, YEL, 'MILES', 1.0, pop=pop_k(t, N300_S, 0.45))
    battery_icon(img, glow, 640, 600, 760, 700, 1 - 0.85 * u, 1.0, GREEN if u < 0.6 else ORANGE, hl=pop_k(t, ENERGY_S, 0.6))
    if t >= MILES_S - 0.1:
        k = ease_out3((t - MILES_S + 0.1) / 0.3)
        blit(img, BIG['300 MILES?'], 540, 1270, opacity=k, scale=1.5 - 0.5 * k)


# ------------------------------------------------------------------ 2 title
def scene_title(img, glow, t):
    k = ease_out3((t - PART_S + 0.1) / 0.3)
    blit(img, SPR_HEAD1, 540, 640, opacity=k, scale=2.0 - k)
    k2 = ease_out3((t - PART_S - 0.15) / 0.3)
    blit(img, SPR_HEAD2, 540, 790, opacity=k2, scale=2.0 - k2)
    lv = 0.15 + 0.85 * ((t - PART_S) * 0.6 % 1.0)
    battery_icon(img, glow, 450, 960, 630, 1300, lv, 1.0, GREEN, hl=0.7)


# ------------------------------------------------------------------ 3 the pack: under the floor, thousands of cells, wired
PGY = 900


def scene_pack(img, glow, t):
    off = 200 * (t - T['B'])
    lane(img, PGY, 1.0, off)
    car_side(img, glow, 540, PGY, 1.5, wang=off / 93, body=CYAN)
    kp = ease_out3(ramp(t, BATT_B - 0.15, 0.35))
    floor_pack(img, glow, 540, PGY, 1.5, t, kp, THOUS_B - 0.1, CELLS_B + 0.3, hl=pop_k(t, PACK_B, 1.0) + pop_k(t, FLOOR_B, 0.8))
    kz = ease_out3(ramp(t, THOUS_B - 0.2, 0.35))
    if kz > 0.01:
        wy = PGY - 93
        dashed(img, 540 - 141, wy - 18, 150, 1000, C3(M_LIGHT, kz), 3)
        dashed(img, 540 + 141, wy - 18, 930, 1000, C3(M_LIGHT, kz), 3)
        rrect(img, 140, 1000, 940, 1370, 22, C3(DARK, kz))
        rrect_outline(img, 140, 1000, 940, 1370, 22, C3(GREEN, kz), 4)
        cols, rows = 13, 5
        for r in range(rows):
            for i in range(cols):
                x, y = 200 + i * 56.7, 1068 + r * 58
                lit = ramp(t, THOUS_B + (i + r) * 0.06, 0.2)
                circle(img, x, y, 24, C3(mixc(M_DARK, GREEN, lit), kz))
                circle(img, x, y, 10, C3(mixc(M_MID, WHITE, 0.6 * lit), kz))
        kw = ease_out3(ramp(t, WIRED_B - 0.1, 0.3))
        if kw > 0.01:
            for i in range(cols):
                x = 200 + i * 56.7
                line(img, x, 1044, x, 1300, C3(YEL, kw), 5)
            line(img, 200, 1044, 200 + 12 * 56.7, 1044, C3(YEL, kw), 5)
            circle(glow, 540, 1180, 380, C3(YEL, 0.25 * kw * (0.5 + pop_k(t, WIRED_B, 1.0))), s=0.5)
        chip(img, 540, 1000, txf('THOUSANDS OF CELLS', GREEN, 38), GREEN, kz, pop_k(t, CELLS_B, 0.4))


# ------------------------------------------------------------------ 4-5 one cell: anode (graphite) | electrolyte | cathode (metal oxide)
CX0, CY0, CX1, CY1 = 150, 670, 930, 1070
NI = 12


def ion_cath(i):
    return 735 + 68 * (i % 3), 722 + 98 * (i // 3)


def ion_an(i):
    return 205 + 82 * (i % 3), 758 + 98 * (i // 3)


def ion_pos(i, p, t):
    (ax, ay), (bx, by) = ion_cath(i), ion_an(i)
    u = ease_io(p)
    x = ax + (bx - ax) * u
    y = ay + (by - ay) * u - 70 * math.sin(math.pi * u) * (1 if i % 2 else -0.6)
    return x + 3 * math.sin(t * 7 + i), y + 3 * math.cos(t * 6 + 2 * i)


def ion(img, glow, x, y, k=1.0, hl=0.0):
    circle(img, x, y, 17, C3(YEL, k))
    line(img, x - 8, y, x + 8, y, C3(DARK, k), 4)
    line(img, x, y - 8, x, y + 8, C3(DARK, k), 4)
    circle(glow, x, y, 28, C3(YEL, (0.35 + 0.5 * hl) * k), s=0.5)


def cell_body(img, glow, t, k=1.0, an_hl=0.0, ca_hl=0.0, el_hl=0.0, labels=1.0, pops=None):
    pops = pops or {}
    rrect(img, CX0, CY0, CX1, CY1, 26, C3(DARK, k))
    blend_rect(img, 410, CY0 + 10, 670, CY1 - 10, BLUE, 0.10 + 0.12 * el_hl)
    for y in np.arange(CY0 + 30, CY1 - 10, 46):             # liquid electrolyte ripples
        ph = t * 2 + y * 0.05
        polyline(img, [(x, y + 5 * math.sin(ph + x * 0.03)) for x in range(420, 662, 12)], C3(mixc(DARK, BLUE, 0.35 + 0.4 * el_hl), k), 2)
    dashed(img, 540, CY0 + 14, 540, CY1 - 14, C3(M_LIGHT, k), 3)
    for r in range(5):                                       # graphite sheets
        y = 705 + 98 * r
        rrect(img, 172, y - 11, 398, y + 11, 6, C3(mixc((70, 74, 84), WHITE, 0.25 * an_hl), k))
    for r in range(4):                                       # metal oxide lattice
        for c in range(4):
            x, y = 700 + 68 * c, 758 + 98 * r
            circle(img, x, y, 13, C3(mixc((90, 110, 170), WHITE, 0.3 * ca_hl), k))
    rrect_outline(img, CX0, CY0, CX1, CY1, 26, C3(M_LIGHT, k), 4)
    if an_hl > 0.01:
        circle(glow, 285, 870, 170, C3(WHITE, 0.25 * an_hl * k), s=0.5)
    if ca_hl > 0.01:
        circle(glow, 805, 870, 170, C3(BLUE, 0.4 * ca_hl * k), s=0.5)
    kl = labels * k
    if kl > 0.01:
        chip(img, 285, 1120, txf('GRAPHITE', M_HI, 34), M_LIGHT, kl * pops.get('g', 1.0), pops.get('gp', 0.0))
        chip(img, 805, 1120, txf('METAL OXIDE', BLUE, 34), BLUE, kl * pops.get('m', 1.0), pops.get('mp', 0.0))


def pole(img, x, y, sign, col, k=1.0, pop=0.0):
    if k <= 0.01:
        return
    s = 1 + 0.3 * pop
    circle(img, x, y, 30 * s, C3(col, k))
    line(img, x - 14 * s, y, x + 14 * s, y, C3(DARK, k), 6)
    if sign > 0:
        line(img, x, y - 14 * s, x, y + 14 * s, C3(DARK, k), 6)


def scene_cell(img, glow, t):
    kc = ease_out3(ramp(t, CELL_C - 0.2, 0.35))
    if kc <= 0.01:
        return
    an = pop_k(t, ANODE_C, 1.2) + pop_k(t, GRAPH_C, 1.0)
    ca = pop_k(t, CATH_C, 1.2) + pop_k(t, METAL_C, 1.0)
    cell_body(img, glow, t, kc, min(1, an), min(1, ca), 0.0, 1.0,
              dict(g=ramp(t, GRAPH_C - 0.1, 0.25), gp=pop_k(t, GRAPH_C), m=ramp(t, METAL_C - 0.1, 0.25), mp=pop_k(t, METAL_C)))
    ks = ramp(t, SIDES_C - 0.1, 0.25)
    pole(img, 285, 600, -1, WHITE, ks, pop_k(t, NEG_C))
    pole(img, 805, 600, 1, ORANGE, ks, pop_k(t, POS_C))
    kn = ramp(t, ANODE_C - 0.1, 0.25)
    if kn > 0.01:
        blit(img, txf('ANODE', WHITE, 40), 285, 535, opacity=kn, scale=1 + 0.25 * pop_k(t, ANODE_C))
    kp = ramp(t, CATH_C - 0.1, 0.25)
    if kp > 0.01:
        blit(img, txf('CATHODE', ORANGE, 40), 805, 535, opacity=kp, scale=1 + 0.25 * pop_k(t, CATH_C))
    ki = ramp(t, METAL_C + 0.3, 0.4)
    for i in range(NI):
        x, y = ion_pos(i, 0.0, t)
        if ki > 0.01:
            ion(img, glow, x, y, ki)


WIRE = [(285, 630), (285, 560), (540, 560), (805, 560), (805, 630)]


def ion_p_charge(i, t):
    t0 = SWIM_D - 0.25 + i * (PARK_D + 0.3 - SWIM_D) / NI
    return ramp(t, t0, 0.9)


def ion_p_drive(i, t):
    t0 = SWIM_E - 0.25 + i * (BACK_E + 1.6 - SWIM_E) / NI
    return 1 - ramp(t, t0, 0.9)


def scene_charge(img, glow, t):
    cell_body(img, glow, t, 1.0, pop_k(t, PARK_D, 1.0) + pop_k(t, GRAPH_D, 1.0), 0.0, pop_k(t, ELYTE_D, 1.2) + 0.4 * ramp(t, SWIM_D, 0.3))
    pole(img, 285, 600, -1, WHITE)
    pole(img, 805, 600, 1, ORANGE)
    on = ramp(t, CHARGE_D - 0.1, 0.3)
    polyline(img, WIRE, C3(mixc(M_MID, GREEN, on)), 8)
    rrect(img, 450, 505, 630, 615, 20, C3(DARK))
    rrect_outline(img, 450, 505, 630, 615, 20, C3(GREEN), 4)
    bolt(img, 540, 560, 36, YEL)
    if on > 0.01:
        circle(glow, 540, 560, 90, C3(GREEN, 0.5 * on * (0.6 + 0.4 * math.sin(t * 8))), s=0.5)
        flow(img, glow, WIRE[::-1], t, 9 * on, 260, CYAN, 7, on, seed=2, spread=3, gk=0.5)
    for i in range(NI):
        x, y = ion_pos(i, ion_p_charge(i, t), t)
        ion(img, glow, x, y, 1.0, pop_k(t, PARK_D, 0.6))
    lv = 5 + 95 * ease_io(ramp(t, SWIM_D - 0.2, PARK_D + 1.0 - SWIM_D))
    readout(img, 540, 1200, f'{int(lv)}%', GREEN, 'CHARGED', 1.0, pop_k(t, PARK_D, 0.4))


def scene_drive(img, glow, t):
    cell_body(img, glow, t, 1.0, 0.0, 0.0, 0.4 * ramp(t, SWIM_E, 0.3))
    pole(img, 285, 600, -1, WHITE)
    pole(img, 805, 600, 1, ORANGE)
    on = ramp(t, LONG_E - 0.2, 0.3)
    polyline(img, WIRE, C3(mixc(M_MID, CYAN, on)), 8)
    ra = 9.0 * max(0.0, t - LONG_E)
    motor(img, glow, 540, 560, 58, ra, coil_en(ra + math.pi / 4, on), ring_hl=pop_k(t, MOTOR_E, 1.0))
    if on > 0.01:
        flow(img, glow, WIRE, t, 9 * on, 300, CYAN, 7, on, seed=4, spread=3, gk=0.6)
    for i in range(NI):
        x, y = ion_pos(i, ion_p_drive(i, t), t)
        ion(img, glow, x, y)
    kb = ramp(t, ELEC_E - 0.1, 0.25) * (1 - ramp(t, LONG_E, 0.3))
    if kb > 0.01:                                            # an electron tries the short way and is blocked
        ex = 470 + min(60.0, 120 * max(0.0, t - ELEC_E))
        circle(img, ex, 930, 11, C3(CYAN, kb))
        circle(glow, ex, 930, 22, C3(CYAN, 0.7 * kb), s=0.5)
        if t >= CANT_E - 0.05:
            red_x(img, 540, 930, 44, kb * ramp(t, CANT_E - 0.05, 0.15))
    chip(img, 540, 1300, txf('ELECTRONS: THE LONG WAY', CYAN, 34), CYAN, ramp(t, LONG_E - 0.1, 0.25), pop_k(t, LONG_E))
    lv = 100 - 15 * ease_io(ramp(t, SWIM_E, T['F'] - SWIM_E))
    readout(img, 540, 1200, f'{int(round(lv))}%', ORANGE, 'CHARGED', 1.0)


# ------------------------------------------------------------------ 6 voltage: 1 cell = 4 V, 100 in a row = 400 V
def scene_volts(img, glow, t):
    cyl_cell(img, glow, 230, 800, 120, 250, 1.0, GREEN, pop_k(t, N4_F, 0.8))
    readout(img, 230, 1030, '4 V', YEL, 'ONE CELL', ramp(t, N4_F - 0.1, 0.25), pop_k(t, N4_F, 0.4))
    n = 9
    for j in range(n):
        kj = ease_out3(ramp(t, N100_F - 0.1 + j * 0.07, 0.25))
        x = 430 + j * 62
        cyl_cell(img, glow, x, 800 + 30 * (1 - kj), 48, 170, kj, GREEN, pop_k(t, ROW_F + j * 0.05, 0.5))
        if j < n - 1 and kj > 0.5:
            line(img, x + 20, 715, x + 42, 715, C3(YEL, kj), 5)
    kx = ramp(t, N100_F - 0.1, 0.25)
    chip(img, 680, 610, txf('× 100 IN A ROW', GREEN, 36), GREEN, kx, pop_k(t, ROW_F))
    if kx > 0.01:
        u = ease_io(ramp(t, N100_F, N400_F - N100_F))
        v = 4 + 396 * u
        readout(img, 680, 1030, f'{int(round(v))} V', YEL, 'WHOLE PACK', kx, pop_k(t, N400_F, 0.5), hw=150)
        if t >= N400_F - 0.1:
            circle(glow, 680, 1030, 220, C3(YEL, 0.5 * pop_k(t, N400_F, 1.2)), s=0.5)
            bolt(img, 680, 1240, 60 * (1 + 0.3 * pop_k(t, N400_F, 0.5)), YEL, ramp(t, N400_F - 0.1, 0.2))


# ------------------------------------------------------------------ 7 BMS + cooling
GR_X = [215 + j * 130 for j in range(6)]
GR_Y = [760, 905, 1050]
LV0 = [0.62, 0.9, 0.74, 0.55, 0.85, 0.68, 0.8, 0.58, 0.93, 0.7, 0.64, 0.88, 0.75, 0.6, 0.82, 0.92, 0.57, 0.71]


def heat_at(t):
    return 1.0 - ease_io(ramp(t, COOL_G, HOT_G + 0.6 - COOL_G))


def scene_bms(img, glow, t):
    kb = ease_out3(ramp(t, BMS_G - 0.2, 0.3))
    rrect(img, 420, 500, 660, 600, 18, C3(DARK, kb))
    rrect_outline(img, 420, 500, 660, 600, 18, C3(CYAN, kb), 4 + 2 * pop_k(t, WATCH_G, 0.6))
    blit(img, txf('BMS', CYAN, 52), 540, 552, opacity=kb)
    for x in GR_X:
        line(img, 540, 600, x, 680, C3(mixc(M_DARK, CYAN, 0.6), kb), 2)
    kc = ramp(t, COOL_G - 0.2, 0.3)
    if kc > 0.01:                                             # coolant loop snaking between the rows
        path = [(130, 832), (950, 832), (950, 977), (130, 977), (130, 1122), (950, 1122)]
        polyline(img, path, C3(mixc(DARK, BLUE, 0.8), kc), 18)
        flow(img, glow, path, t, 22 * kc, 420, (150, 210, 255), 6, kc, seed=7, spread=2, gk=0.5)
    bal = ease_io(ramp(t, BAL_G - 0.1, 1.2))
    h = heat_at(t) * ramp(t, WATCH_G, 0.6)
    scan = int((t - WATCH_G) * 9) % 18 if WATCH_G <= t < BAL_G + 0.3 else -1
    for r, y in enumerate(GR_Y):
        for j, x in enumerate(GR_X):
            q = r * 6 + j
            lv = LV0[q] + (0.8 - LV0[q]) * bal
            hc = h * (0.4 + 0.6 * ((q * 7) % 5) / 4)
            col = mixc(GREEN, RED, hc)
            cyl_cell(img, glow, x, y, 70, 110, 1.0, col, 1.0 if q == scan else 0.0, lv)
    temp = 140 - 55 * (1 - heat_at(t))
    readout(img, 540, 1250, f'{int(round(temp))}°F', mixc(GREEN, RED, heat_at(t)), 'CELL TEMP', ramp(t, LIQ_G - 0.2, 0.3), pop_k(t, HOT_G, 0.4))
    chip(img, 540, 650, txf('BALANCED', GREEN, 32), GREEN, ramp(t, BAL_G + 0.3, 0.3) * (1 - ramp(t, COOL_G - 0.4, 0.2)), pop_k(t, BAL_G + 0.3))


# ------------------------------------------------------------------ 8 fast charging curve
GX0, GY0, GX1, GY1 = 190, 1180, 910, 690


def pw(x):
    return 235 - 0.45 * x if x <= 80 else 199 - (x - 80) * 7.9


def gpt2(x, p):
    return GX0 + (GX1 - GX0) * x / 100, GY0 - (GY0 - GY1) * p / 250


def soc(t):
    return float(np.interp(t, [FAST_H - 0.2, N80_H, GENTLE_H + 0.6], [10, 80, 100]))


def scene_curve(img, glow, t):
    line(img, GX0, GY0, GX1 + 20, GY0, C3(M_LIGHT), 4)
    line(img, GX0, GY0, GX0, GY1 - 30, C3(M_LIGHT), 4)
    blit(img, UNIT['CHARGE %'], (GX0 + GX1) / 2, GY0 + 34)
    blit(img, UNIT['POWER'], GX0 + 60, GY1 - 50)
    x = soc(t)
    pts = [gpt2(v, pw(v)) for v in np.arange(10, x + 0.01, 1.0)] or [gpt2(10, pw(10))]
    if len(pts) > 1:
        polyline(img, pts, C3(mixc(GREEN, ORANGE, ramp(t, N80_H, 0.4))), 10)
    k8 = ramp(t, N80_H - 0.15, 0.25)
    if k8 > 0.01:
        ax, _ = gpt2(80, 0)
        dashed(img, ax, GY0, ax, GY1, C3(ORANGE, k8), 4)
        chip(img, ax, GY1 - 20, txf('80%', ORANGE, 40), ORANGE, k8, pop_k(t, N80_H))
    px, py = pts[-1]
    circle(img, px, py, 18, C3(WHITE))
    circle(glow, px, py, 40, C3(YEL, 0.7), s=0.5)
    readout(img, 330, 560, f'{int(x)}%', GREEN, 'CHARGED', 1.0)
    readout(img, 750, 560, f'{int(pw(x))}', ORANGE if x > 80 else YEL, 'KW', 1.0, pop_k(t, SLOWS_H, 0.4))
    chip(img, 560, 1290, txf('NEARLY FULL = GENTLER', ORANGE, 36), ORANGE, ramp(t, FULL_H - 0.2, 0.3), pop_k(t, GENTLE_H))


# ------------------------------------------------------------------ 9 weight: 1,000+ lb low in the floor
def scene_weight(img, glow, t):
    off = 260 * (t - T['I'])
    lane(img, 1000, 1.0, off)
    tilt = 0.035 * math.sin(2.2 * (t - CORNERS_I)) * ramp(t, CORNERS_I - 0.2, 0.4)
    car_side(img, glow, 540, 1000, 1.5, wang=off / 93, pitch=tilt, body=CYAN)
    floor_pack(img, glow, 540, 1000, 1.5, t, 1.0, hl=pop_k(t, WHOLE_I, 1.0) + pop_k(t, FLAT_I, 1.0))
    kw = ramp(t, WEIGHS_I - 0.1, 0.25)
    readout(img, 540, 600, '1,000+', YEL, 'POUNDS', kw, pop_k(t, N1000_I, 0.5), hw=150)
    if kw > 0.01:
        for j, x in enumerate((420, 540, 660)):
            yy = 690 + 14 * ((t * 2 + j * 0.3) % 1.0)
            arrow(img, x, yy, x, yy + 70, C3(YEL, kw), 8, 22)
    kl = ease_out3(ramp(t, LOW_I - 0.15, 0.3))
    if kl > 0.01:
        cy = 1000 - 93 - 30
        cg_mark(img, 540, cy - 60 * (1 - kl), 26, kl)
        circle(glow, 540, cy, 60, C3(WHITE, 0.4 * kl), s=0.5)
        chip(img, 540, 1140, txf('LOW CENTER OF GRAVITY', WHITE, 34), GREEN, kl, pop_k(t, LOW_I))
    ks = ramp(t, STABLE_I - 0.1, 0.25)
    if ks > 0.01:
        chip(img, 540, 1250, txf('STABLE IN CORNERS', GREEN, 36), GREEN, ks, pop_k(t, CORNERS_I))


# ------------------------------------------------------------------ 10 teaser: ABS
def scene_teaser(img, glow, t):
    ang = 7.0 * (t - T['K']) * (1 - 0.6 * ramp(t, BRAKES_K, 0.4))
    pul = 0.5 + 0.5 * math.copysign(1.0, math.sin(t * 28)) if t >= BRAKES_K else 0.0
    brake_disc(img, glow, 540, 900, 160, ang, heat=0.3 * ramp(t, BRAKES_K, 0.5), clamp=pul)
    ka = ramp(t, ABS_K - 0.1, 0.25)
    chip(img, 540, 1080, txf('ABS', YEL, 48), YEL, ka, pop_k(t, ABS_K))
    kl = ramp(t, LOCK_K - 0.1, 0.25)
    if kl > 0.01:
        chip(img, 860, 760, txf('NO LOCK', GREEN, 32), GREEN, kl, pop_k(t, LOCK_K))
    if t >= NEXT_S - 0.1:
        blit(img, SPR_PART11, W / 2, 1185, opacity=ease_out3((t - NEXT_S + 0.1) / 0.3))
    kc = ease_out3(ramp(t, FOLLOW_S - 0.45, 0.35))
    if kc > 0.01:
        blit(img, txf('WOULD YOU BUY AN EV?', WHITE, 46, 980), 540, 512, opacity=kc)
        for x, key, col in ((298, 'YES', GREEN), (782, 'NOT YET', ORANGE)):
            rrect(img, x - 228, 560, x + 228, 650, 22, C3(DARK, kc))
            rrect_outline(img, x - 228, 560, x + 228, 650, 22, C3(col, kc), 4)
            if key == 'YES':
                bolt(img, x - 170, 605, 28, YEL, kc)
            else:
                circle(img, x - 170, 605, 26, C3(M_LIGHT, kc), th=5)
                line(img, x - 170, 605, x - 170, 589, C3(M_LIGHT, kc), 5)
                line(img, x - 170, 605, x - 158, 612, C3(M_LIGHT, kc), 5)
            blit(img, txf(key, WHITE, 46, 300), x + 30, 607, opacity=kc)
        blit(img, txf('COMMENT BELOW', M_LIGHT, 36), 540, 690, opacity=kc)


SCENES = [(0.0, scene_intro), (PART_S - 0.15, scene_title), (T['B'] - 0.15, scene_pack),
          (T['C'] - 0.15, scene_cell), (T['D'] - 0.15, scene_charge), (T['E'] - 0.15, scene_drive),
          (T['F'] - 0.15, scene_volts), (T['G'] - 0.15, scene_bms), (T['H'] - 0.15, scene_curve),
          (T['I'] - 0.15, scene_weight), (T['K'] - 0.15, scene_teaser)]
FADE = 0.25
LABELS = []
CH_WIN = []
CH_Y = 522


def chain_alpha(t):
    return 0.0


def draw_chain(img, t):
    return []



def render_core(t):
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
    ca = chain_alpha(t)
    if ca > 0.01:
        gl = []
        frame = with_alpha(frame, ca, lambda f: gl.extend(draw_chain(f, t)))
        for x, col, p in gl:
            circle(glow, x, CH_Y, 110, C3(col, 0.45 * p * ca), th=20, s=0.5)
    if t >= FOLLOW_S - 0.1:
        fa = min(1, (t - FOLLOW_S + 0.1) / 0.25)
        pulse = 1 + 0.05 * math.sin((t - FOLLOW_S) * 8)
        bw, bh = 300 * pulse, 52 * pulse
        rrect(frame, W / 2 - bw, 1300 - bh, W / 2 + bw, 1300 + bh, 52, C3(YEL, fa))
        circle(glow, W / 2, 1300, 200, C3(YEL, 0.35 * fa), th=40, s=0.5)
        blit(frame, SPR_FOLLOW, W / 2, 1302, opacity=fa, scale=pulse)
    g = cv2.GaussianBlur(glow, (0, 0), 8)
    frame = cv2.add(frame, cv2.resize(g, (W, H), interpolation=cv2.INTER_LINEAR))
    draw_labels(frame, t)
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
