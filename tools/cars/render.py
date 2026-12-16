"""How Cars Work - Part 17: Engine Oil.  python3 render.py stills t... | range a b out.mp4"""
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
PART_S = ws('A', 'part')
OIL_A = ws('A', 'oil')
RPM_B = ws('B', '6000')
STOPS_B = ws('B', 'stops')
TURNS_B = ws('B', 'turns')
N200_B = ws('B', '200')
HITS_B = ws('B', 'hits')
MPH_B = ws('B', '60')
STEEL_C = ws('C', 'steel')
RUB_C = ws('C', 'rubbing')
RED_C = ws('C', 'red')
SEIZE_C = ws('C', 'seize')
MIN_C = ws('C', 'minutes')
PUMP_D = ws('D', 'pump')
CRANK_D = ws('D', 'crankshaft')
PUSH_D = ws('D', 'pushes')
PSI_D = ws('D', '50')
FILTER_D = ws('D', 'filter')
DRILL_D = ws('D', 'drillings')
BEAR_E = ws('E', 'bearings')
TOUCH_E = ws('E', 'touches')
FLOAT_E = ws('E', 'floats')
FILM_E = ws('E', 'film')
TEN_E = ws('E', '10')
HAIR_E = ws('E', 'hair')
COOL_F = ws('F', 'cools')
JETS_F = ws('F', 'jets')
TOP_F = ws('F', 'top')
DEG_F = ws('F', '500')
CLEAN_G = ws('G', 'cleans')
SOOT_G = ws('G', 'soot')
FILTER_G = ws('G', 'filter')
BLACK_G = ws('G', 'black')
VISC_H = ws('H', '5w-30')
COLD_H = ws('H', 'cold')
HOT_H = ws('H', 'protects')
FLOWS_H = ws('H', 'flows')
YOUR_I = ws('I', 'your')
OW20_I = ws('I', '0w-20')
W530_I = ws('I', '5w-30')
NEXT_S = ws('K', 'next')
STALL_K = ws('K', 'stall')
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
SPR_TITLE = fit(text_sprite([('PART 17: ', WHITE), ('ENGINE OIL', YEL)], font(F_BLACK, 70)))


def badge(text, col=WHITE):
    return fit(text_sprite([(text, col)], font(F_XBOLD, 40), tracking=3))


BADGES = [(0.0, PART_S, badge('WHAT IF THE OIL IS GONE?', RED)),
          (PART_S, T['B'], badge('ENGINE OIL', YEL)),
          (T['B'], T['C'], badge('SLOW MOTION · 1 CYLINDER', CYAN)),
          (T['C'], T['D'], badge('NO OIL: METAL ON METAL', RED)),
          (T['D'], T['E'], badge('JOB 1: THE OIL CIRCUIT', YEL)),
          (T['E'], T['F'], badge('MAIN BEARING · GAP NOT TO SCALE', CYAN)),
          (T['F'], T['G'], badge('JOB 2: COOLING', ORANGE)),
          (T['G'], T['H'], badge('JOB 3: CLEANING', GREEN)),
          (T['H'], T['I'], badge('WHAT 5W-30 MEANS', YEL)),
          (T['I'], T['K'], badge('YOUR ENGINE?', CYAN)),
          (T['K'], 1e9, badge('NEXT: WHY CARS STALL', CYAN))]
BIG = {k: fit(text_sprite([(k, c)], font(F_BLACK, 120), stroke=6, shadow=0.8), 980) for k, c in
       [('ZERO OIL?', RED), ('SEIZED', RED), ('5W-30', YEL)]}
SPR_NEXT = fit(text_sprite([('PART 18: ', WHITE), ('WHY CARS STALL', YEL)], font(F_BLACK, 66)))
SPR_FOLLOW = fit(text_sprite([('FOLLOW FOR PART 18', (10, 14, 24))], font(F_BLACK, 54), shadow=0), 560)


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


# ------------------------------------------------------------------ crash view (side cutaway: car, dummy, bag, wall)
GY = 1200
CS = 1.05
WALLX = 975
CXH = WALLX - 266 * CS - 8        # car centre when the nose touches the wall
BAGC = (100, 120)                  # bag / steering wheel centre in car coords (u, v)


def car_x(t, t0, t1, x0=300.0):
    """car drives from x0 to the wall between t0 and t1, then stays (small crumple)"""
    if t < t1:
        return x0 + (CXH - x0) * min(1.0, max(0.0, (t - t0) / max(t1 - t0, 1e-3)))
    return CXH - 14 * ease_out3(ramp(t, t1, 0.25))


def wall(img):
    rrect(img, WALLX, GY - 400, WALLX + 70, GY + 60, 6, C3(M_MID))
    for j in range(9):
        line(img, WALLX + 6, GY - 380 + j * 50, WALLX + 64, GY - 330 + j * 50, C3(M_DARK), 5)


def dummy(img, cx, lean, belt=0.0, s=CS):
    wy = GY - 62 * s
    hx = cx - 20 * s + 35 * s * min(lean, 1.2)
    hy = wy - 88 * s
    rrect(img, cx - 70 * s, hy - 70 * s, cx - 40 * s, hy + 10 * s, 8, C3(mixc(M_DARK, M_MID, 0.5)))   # seat
    px, py = hx + math.sin(lean) * 58 * s, hy - math.cos(lean) * 58 * s
    line(img, hx, hy, px, py, C3(ORANGE), 30 * s)
    line(img, hx, hy, hx + 30 * s, hy + 4 * s, C3(ORANGE), 22 * s)
    hdx, hdy = px + math.sin(lean) * 26 * s, py - math.cos(lean) * 26 * s
    circle(img, hdx, hdy, 22 * s, C3(YEL))
    if belt > 0.01:
        sx, sy = px - math.cos(lean) * 14 * s - math.sin(lean) * 6 * s, py + 2
        e = (hx + 14 * s, hy + 6 * s)
        line(img, sx, sy, sx + (e[0] - sx) * belt, sy + (e[1] - sy) * belt, C3(BLUE), 9)
    return hdx, hdy


def bag_pos(cx, s=CS):
    wy = GY - 62 * s
    return cx + BAGC[0] * s, wy - BAGC[1] * s


def draw_bag(img, glow, cx, r, s=CS, vents=0.0, t=0.0):
    if r < 3:
        return
    bx, by = bag_pos(cx, s)
    circle(img, bx, by, r, C3((236, 240, 248)))
    circle(img, bx, by, r, C3(M_LIGHT), th=6)
    circle(glow, bx, by, r + 14, C3(WHITE, 0.2), th=26, s=0.5)
    if vents > 0.01:
        for a in (-1.0, -0.2):
            vx, vy = bx + r * math.cos(a), by + r * math.sin(a)
            circle(img, vx, vy, 7, C3(DARK))
            for j in range(6):
                u = ((t * 1.6 + j / 6.0) % 1.0)
                d = 12 + 120 * u
                px, py = vx + math.cos(a) * d, vy + math.sin(a) * d - 40 * u * u
                circle(img, px, py, 8 * (1 - u * 0.6), C3(BLUE, vents * (1 - u)))


def crash_view(img, glow, cx, lean, bag_r=0.0, belt=0.0, vents=0.0, t=0.0, with_wall=True, wang=0.0):
    road_side(img, GY, 0)
    if with_wall:
        wall(img)
    car_side(img, glow, cx, GY, s=CS, wang=wang, body=CYAN)
    wy = GY - 62 * CS
    a = (cx + 70 * CS, wy - 98 * CS)
    b = (cx + 98 * CS, wy - 140 * CS)
    line(img, a[0], a[1], b[0], b[1], C3(M_HI), 10)       # steering wheel
    hd = dummy(img, cx, lean, belt)
    draw_bag(img, glow, cx, bag_r, vents=vents, t=t)
    return hd


def box(img, cx, cy, w, h, col, k=1.0):
    rrect(img, cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2, 22, C3(DARK, k))
    rrect_outline(img, cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2, 22, C3(col, k), 5)


def ecu(img, glow, cx, cy, act=0.0, k=1.0):
    box(img, cx, cy, 240, 110, YEL, k)
    blit(img, txf('COMPUTER', YEL, 34, 220), cx, cy, opacity=k)
    if act > 0.01:
        circle(glow, cx, cy, 110, C3(YEL, 0.4 * act), th=30, s=0.5)



# ------------------------------------------------------------------ engine cutaway (one cylinder, real slider-crank kinematics)
STEEL = (186, 194, 208)
STEEL_D = (120, 130, 148)
BLOCK = (44, 54, 72)
BLOCK_HI = (92, 104, 126)
WATER = (22, 70, 96)
OIL_NEW = (222, 160, 64)
OIL_OLD = (40, 30, 22)
SOOT = (20, 20, 24)
R_CR, L_ROD = 62.0, 200.0          # crank throw, rod length (r/L = 0.31 like a real road engine)


def pin_y(a):
    return -(R_CR * math.cos(a) + math.sqrt(L_ROD ** 2 - (R_CR * math.sin(a)) ** 2))


def piston_v(a):
    """piston speed per unit crank speed (exact slider-crank)"""
    s = math.sin(a)
    return R_CR * (s + R_CR * math.sin(2 * a) / (2 * math.sqrt(L_ROD ** 2 - (R_CR * s) ** 2)))


V_MAX = max(abs(piston_v(a)) for a in np.linspace(0, 2 * math.pi, 2000))


# crank speed (visual revs per second; real 6000 RPM is shown as slow motion)
def omega(t):
    if t < T['B']:
        return 2.2
    if t < T['C']:
        return 2.2 + (0.55 - 2.2) * eramp(t, T['B'], 0.6)
    if t < T['D']:
        u = min(1.0, max(0.0, (t - T['C']) / max(0.3, SEIZE_C + 0.15 - T['C'])))
        return 1.4 * (1 - u) ** 1.6
    if t < T['E']:
        return 1.6 * eramp(t, T['D'] - 0.1, 0.8)
    if t < T['F']:
        return 0.7
    if t < T['G']:
        return 1.0
    return 1.6


_tt = np.arange(0, 80, 0.002)
_ang = np.cumsum([omega(x) * 2 * math.pi * 0.002 for x in _tt])


def crank(t):
    return float(np.interp(t, _tt, _ang))


def oil_level(t):
    if t < T['B']:
        return 0.0
    if t < T['C']:
        return eramp(t, T['B'] - 0.2, 0.6)
    if t < T['D']:
        return 1 - eramp(t, T['C'] - 0.1, 0.8)
    return eramp(t, T['D'] - 0.1, 0.9)


def heat(t):
    if t < T['B']:
        return 0.75 + 0.15 * math.sin(t * 9)
    if t < T['C']:
        return 0.75 * (1 - eramp(t, T['B'] - 0.2, 0.6))
    if t < T['D']:
        return eramp(t, RUB_C, max(0.4, RED_C + 0.3 - RUB_C))
    return 1 - eramp(t, T['D'], 1.2)


def oil_col(t):
    return mixc(OIL_NEW, OIL_OLD, eramp(t, BLACK_G - 0.2, 0.8))


def flow_k(t):
    if t < PUSH_D - 0.1:
        return 0.0
    return eramp(t, PUSH_D - 0.1, 0.5)


def ecc(t):
    """journal eccentricity in the bearing: 1 = metal contact, ~0.25 = floating on the film"""
    e = 1 - oil_level(t) * 0.75
    if T['E'] - 0.3 <= t < FLOAT_E + 0.6:
        e = 0.9 - 0.65 * eramp(t, FLOAT_E - 0.05, 0.6)
    return e


# camera: local engine point (lx, ly) shown at screen (sx, sy) with scale s
CAM_FULL = (0, -135, 1.12, 540, 905)
CAM_BEAR_C = (0, 0, 2.5, 540, 900)
CAM_BEAR_E = (0, 0, 3.6, 540, 860)
CAM_PIST = (0, -190, 1.75, 540, 880)
CAM_FILT = (250, 40, 2.3, 600, 860)
CAM_KEYS = [(0.0, CAM_FULL), (STEEL_C - 0.1, CAM_BEAR_C), (T['D'] - 0.3, CAM_FULL), (T['E'] - 0.3, CAM_BEAR_E),
            (T['F'] - 0.3, CAM_PIST), (T['G'] - 0.3, CAM_FULL), (FILTER_G - 0.35, CAM_FILT), (BLACK_G - 0.45, CAM_FULL)]


def cam(t):
    c = CAM_KEYS[0][1]
    for t0, k in CAM_KEYS[1:]:
        if t >= t0:
            u = eramp(t, t0, 0.7)
            c = tuple(c[i] + (k[i] - c[i]) * u for i in range(5))
    return c


class V:
    """drawing in engine coordinates"""
    def __init__(self, c):
        self.lx, self.ly, self.s, self.sx, self.sy = c

    def p(self, x, y):
        return self.sx + (x - self.lx) * self.s, self.sy + (y - self.ly) * self.s

    def pts(self, pts):
        return [self.p(x, y) for x, y in pts]

    def circle(self, img, x, y, r, c, th=-1):
        X, Y = self.p(x, y)
        circle(img, X, Y, r * self.s, c, th if th < 0 else max(1, th * self.s))

    def line(self, img, x0, y0, x1, y1, c, th):
        X0, Y0 = self.p(x0, y0)
        X1, Y1 = self.p(x1, y1)
        line(img, X0, Y0, X1, Y1, c, max(1, th * self.s))

    def poly(self, img, pts, c):
        poly(img, self.pts(pts), c)

    def pline(self, img, pts, c, th, closed=False):
        polyline(img, self.pts(pts), c, max(1, th * self.s), closed)

    def rect(self, img, x0, y0, x1, y1, r, c):
        X0, Y0 = self.p(x0, y0)
        X1, Y1 = self.p(x1, y1)
        rrect(img, X0, Y0, X1, Y1, r * self.s, c)

    def rect_o(self, img, x0, y0, x1, y1, r, c, th):
        X0, Y0 = self.p(x0, y0)
        X1, Y1 = self.p(x1, y1)
        rrect_outline(img, X0, Y0, X1, Y1, r * self.s, c, max(1, th * self.s))


# oil paths in engine coordinates
P_FEED = [(95, 238), (95, 172), (140, 160), (232, 160), (262, 118)]               # pickup -> pump -> filter in
P_MAIN = [(288, -30), (168, -30), (168, -60), (52, -60), (0, -44)]                  # filter out -> gallery -> main bearing
P_UP = [(168, -60), (168, -420), (150, -470), (60, -470)]                           # riser -> camshafts
P_JET = [(168, -140), (128, -140)]                                                  # piston cooling jet feed
P_BACK = [(-150, -470), (-168, -440), (-168, 60), (-120, 150), (-60, 185)]          # drain back to the sump


def head_valves(V_, img, glow, a, hot):
    """pent-roof head with 2 valves, springs and 2 overhead cams (cams turn at half crank speed)"""
    ca = a / 2
    for side, x, ph in ((-1, -48, 0.0), (1, 48, math.pi)):
        cam_a = ca + ph
        lift = max(0.0, math.cos(cam_a)) ** 3 * 22
        cx_, cy_ = x * 1.15, -488
        # cam lobe
        lobe = [(cx_ + (30 + 16 * max(0.0, math.cos(q)) ** 4) * math.sin(q + cam_a), cy_ + (30 + 16 * max(0.0, math.cos(q)) ** 4) * math.cos(q + cam_a))
                for q in np.linspace(0, 2 * math.pi, 48)]
        V_.poly(img, lobe, C3(STEEL_D))
        V_.circle(img, cx_, cy_, 10, C3(BLOCK))
        # bucket + spring + stem + valve head
        top = -452 + lift
        V_.rect(img, x - 22, top, x + 22, top + 18, 4, C3(STEEL))
        for j in range(5):
            yy = top + 22 + j * 10
            V_.line(img, x - 18, yy, x + 18, yy + 6, C3(BLOCK_HI), 4)
        V_.line(img, x, top + 18, x, -352 + lift, C3(STEEL), 7)
        V_.poly(img, [(x - 26, -344 + lift), (x + 26, -344 + lift), (x + 8, -356 + lift), (x - 8, -356 + lift)], C3(STEEL))
    # ports
    V_.pline(img, [(-30, -360), (-90, -390), (-160, -400)], C3(INTAKE, 0.8), 14)
    V_.pline(img, [(30, -360), (90, -390), (160, -400)], C3(EXH, 0.8), 14)


def engine(img, glow, t, V_, oil=1.0, hot=0.0, fl=0.0, show_jet=0.0, soot=0.0, pump_hl=0.0, filt_hl=0.0, drill_hl=0.0,
           crown_hot=0.0, filter_cut=0.0):
    a = crank(t)
    oc = oil_col(t)
    # block + head
    V_.poly(img, [(-176, -540), (176, -540), (176, -350), (172, -340), (172, -60), (236, -30), (236, 120),
                  (212, 128), (196, 262), (-196, 262), (-212, 128), (-236, 120), (-236, -30), (-172, -60),
                  (-172, -340), (-176, -350)], C3(BLOCK))
    V_.pline(img, [(-176, -540), (176, -540), (176, -350), (172, -340), (172, -60), (236, -30), (236, 120),
                   (212, 128), (196, 262), (-196, 262), (-212, 128), (-236, 120), (-236, -30), (-172, -60),
                   (-172, -340), (-176, -350)], C3(BLOCK_HI), 4, closed=True)
    V_.line(img, -176, -345, 176, -345, C3(BLOCK_HI), 3)          # head gasket
    V_.line(img, -236, 122, 236, 122, C3(BLOCK_HI), 3)            # sump flange
    # water jackets
    for sx in (-1, 1):
        V_.rect(img, sx * 100 - 8, -330, sx * 100 + 8 + (sx * 24 if False else 0), -150, 6, C3(WATER))
        V_.rect(img, sx * 118, -330, sx * 140, -150, 6, C3(WATER)) if sx > 0 else V_.rect(img, -140, -330, -118, -150, 6, C3(WATER))
    # cylinder + crankcase cavity
    V_.rect(img, -88, -342, 88, -118, 4, C3(CAVITY))
    V_.poly(img, [(-88, -120), (88, -120), (150, -50), (210, 0), (210, 118), (-210, 118), (-210, 0), (-150, -50)], C3(CAVITY))
    # head chamber + valves
    V_.poly(img, [(-170, -530), (170, -530), (170, -362), (88, -342), (60, -370), (-60, -370), (-88, -342), (-170, -362)], C3(BLOCK))
    V_.poly(img, [(-150, -520), (150, -520), (150, -440), (-150, -440)], C3(CAVITY))
    head_valves(V_, img, glow, a, hot)
    # sump oil
    lvl = 250 - 70 * oil
    if oil > 0.01:
        wob = 4 * math.sin(t * 5)
        V_.poly(img, [(-200 + 6, lvl + wob), (200 - 6, lvl - wob), (190, 258), (-190, 258)], C3(oc))
        V_.line(img, -194, lvl + wob, 194, lvl - wob, C3(mixc(oc, WHITE, 0.4)), 3)
    V_.rect(img, -200, 126, 200, 262, 4, C3((0, 0, 0), 0)) if False else None
    # pump (driven by a chain from the crank sprocket) + pickup
    pa = a * 1.6
    V_.circle(img, 0, 0, 30, C3(STEEL_D), th=0) if False else None
    X0, Y0 = V_.p(0, 0)
    X1, Y1 = V_.p(140, 172)
    chain = mixc(BLOCK_HI, YEL, pump_hl)
    for off in (-1, 1):
        nx, ny = -(Y1 - Y0), (X1 - X0)
        L = math.hypot(nx, ny)
        nx, ny = nx / L, ny / L
        line(img, X0 + off * nx * 24 * V_.s, Y0 + off * ny * 24 * V_.s, X1 + off * nx * 26 * V_.s, Y1 + off * ny * 26 * V_.s,
             C3(chain), max(2, 5 * V_.s))
    for g, (gx, sgn) in enumerate(((124, 1), (156, -1))):
        Xg, Yg = V_.p(gx, 172)
        poly(img, gear_pts(Xg, Yg, 16 * V_.s, 8, sgn * pa + g * 0.4, 7 * V_.s), C3(mixc(STEEL_D, YEL, pump_hl)))
        circle(img, Xg, Yg, 5 * V_.s, C3(BLOCK))
    if pump_hl > 0.01:
        Xg, Yg = V_.p(140, 172)
        circle(glow, Xg, Yg, 60 * V_.s, C3(YEL, 0.5 * pump_hl), s=0.5)
    V_.pline(img, [(140, 186), (95, 200), (95, 238)], C3(STEEL_D), 10)
    V_.rect(img, 75, 234, 115, 246, 4, C3(STEEL_D))
    # filter canister (outside the block)
    fc = mixc(BLUE, YEL, filt_hl)
    V_.rect(img, 238, -40, 320, 130, 14, C3((30, 64, 140)))
    V_.rect_o(img, 238, -40, 320, 130, 14, C3(fc), 4)
    if filter_cut > 0.01:
        V_.rect(img, 250, -28, 308, 118, 8, C3(mixc((30, 64, 140), CAVITY, filter_cut)))
        for j in range(9):
            y0 = -20 + j * 15
            V_.pline(img, [(258, y0), (300, y0 + 7), (258, y0 + 14)], C3(mixc(M_HI, oc, 0.3), filter_cut), 3)
    if filt_hl > 0.01:
        Xf, Yf = V_.p(279, 45)
        circle(glow, Xf, Yf, 120 * V_.s, C3(YEL, 0.45 * filt_hl), s=0.5)
    # drillings (oil galleries) in the block
    dcol = mixc(mixc(BLOCK_HI, oc, 0.35 + 0.65 * fl), YEL, drill_hl)
    for p_ in (P_FEED, P_MAIN, P_UP, P_JET):
        V_.pline(img, p_, C3(CAVITY), 15)
        V_.pline(img, p_, C3(dcol, 0.55 + 0.45 * max(fl, drill_hl)), 7)
    if drill_hl > 0.01:
        for p_ in (P_MAIN, P_UP):
            for q in np.linspace(0, 1, 7):
                x, y = path_point(p_, q)
                Xd, Yd = V_.p(x, y)
                circle(glow, Xd, Yd, 30 * V_.s, C3(YEL, 0.35 * drill_hl), s=0.5)
    # piston, rod, crank
    py = pin_y(a)
    cpx, cpy = R_CR * math.sin(a), -R_CR * math.cos(a)
    # counterweight + web
    cw = [(0, 0)] + [(-112 * math.sin(a + q), 112 * math.cos(a + q)) for q in np.linspace(-0.95, 0.95, 20)]
    V_.poly(img, cw, C3(mixc(STEEL_D, (255, 90, 40), hot * 0.25)))
    V_.line(img, 0, 0, cpx, cpy, C3(STEEL_D), 64)
    # main bearing: shell + oil film + journal (eccentric)
    e = ecc(t)
    gap = 9.0
    V_.circle(img, 0, 0, 50, C3(mixc((176, 120, 70), (255, 80, 40), hot)))      # bearing shell
    if oil > 0.01:
        V_.circle(img, 0, 0, 44, C3(mixc(CAVITY, oc, oil)))
    else:
        V_.circle(img, 0, 0, 44, C3(CAVITY))
    jx, jy = 0.0, e * gap * 0.85
    jcol = mixc(STEEL, (255, 70, 30), hot)
    V_.circle(img, jx, jy, 44 - gap, C3(jcol))
    V_.circle(img, jx, jy, 12, C3(STEEL_D))
    for q in range(3):
        qa = a + q * 2.094
        V_.line(img, jx, jy, jx + 26 * math.sin(qa), jy - 26 * math.cos(qa), C3(STEEL_D), 3)
    if hot > 0.05:
        Xh, Yh = V_.p(0, 0)
        circle(glow, Xh, Yh, 90 * V_.s, C3((255, 70, 30), 0.8 * hot), s=0.5)
    # rod + crank pin
    V_.line(img, cpx, cpy, 0, py, C3(STEEL), 30)
    V_.circle(img, cpx, cpy, 42, C3(STEEL))
    V_.circle(img, cpx, cpy, 28, C3(mixc(STEEL_D, (255, 90, 40), hot)))
    V_.circle(img, 0, py, 20, C3(STEEL))
    # piston
    crown = py - 58
    pc = mixc(M_LIGHT, (255, 120, 40), crown_hot)
    V_.poly(img, [(-84, crown + 6), (-78, crown), (78, crown), (84, crown + 6), (84, py + 28), (70, py + 46),
                  (-70, py + 46), (-84, py + 28)], C3(pc))
    for j in range(3):
        V_.line(img, -84, crown + 14 + j * 11, 84, crown + 14 + j * 11, C3(STEEL_D), 4)
    V_.circle(img, 0, py, 16, C3(STEEL_D))
    if crown_hot > 0.02:
        Xc, Yc = V_.p(0, crown + 10)
        circle(glow, Xc, Yc, 120 * V_.s, C3((255, 110, 40), 0.7 * crown_hot), s=0.5)
    # cooling jet: nozzle + spray onto the piston underside
    V_.rect(img, 118, -150, 140, -128, 4, C3(STEEL_D))
    if show_jet > 0.01:
        tx_, ty_ = 30, py + 40
        for j in range(16):
            u = ((t * 2.4) + j / 16) % 1.0
            x = 120 + (tx_ - 120) * u
            y = -140 + (ty_ + 140) * u - 60 * math.sin(math.pi * u)
            V_.circle(img, x, y, 5.5, C3(oc, show_jet * (0.5 + 0.5 * u)))
    # oil flow particles
    if fl > 0.01:
        for i, p_ in enumerate((P_FEED, P_MAIN, P_UP, P_JET, P_BACK)):
            pts = V_.pts(p_)
            n = max(3, int(plen(pts) / (34 * V_.s) * 1.0))
            flow(img, glow, pts, t, n * fl, 170 * V_.s, oc, r=5 * V_.s, seed=i, spread=1.5 * V_.s, gk=0.25)
            if soot > 0.01:
                flow(img, glow, pts, t + 0.31, n * 0.4 * soot, 170 * V_.s, SOOT, r=4.5 * V_.s, seed=i + 7, spread=2 * V_.s)
    return a, py, crown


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


def oil_light(img, glow, x, y, on):
    col = RED if on else M_DARK
    poly(img, [(x - 60, y + 22), (x + 30, y + 22), (x + 52, y - 8), (x + 92, y - 22), (x + 50, y + 4),
               (x + 30, y - 18), (x - 30, y - 18), (x - 30, y - 30), (x - 50, y - 30), (x - 60, y - 6)], C3(col))
    circle(img, x + 96, y + 8, 9, C3(col))
    if on:
        circle(glow, x + 10, y, 70, C3(RED, 0.45), s=0.5)


# ------------------------------------------------------------------ main scene: the engine (segments A-G)
def scene_engine(img, glow, t):
    c = cam(t)
    V_ = V(c)
    oil = oil_level(t)
    hot = heat(t)
    pump_hl = pop_k(t, PUMP_D, 1.2) if t >= PUMP_D else 0.0
    pump_hl = max(pump_hl, 0.8 * pop_k(t, CRANK_D, 1.0)) if t >= CRANK_D else pump_hl
    filt_hl = max(pop_k(t, FILTER_D, 1.2) if t >= FILTER_D else 0, pop_k(t, FILTER_G, 1.6) if t >= FILTER_G else 0)
    drill_hl = pop_k(t, DRILL_D, 1.4) if t >= DRILL_D else 0.0
    jet = eramp(t, JETS_F - 0.1, 0.3) * (1 - eramp(t, T['G'] + 0.5, 0.5)) if t >= JETS_F - 0.1 else 0.0
    crown_hot = eramp(t, TOP_F - 0.1, 0.5) * (1 - eramp(t, T['G'], 0.5)) * (0.85 + 0.15 * math.sin(t * 7)) if t >= TOP_F - 0.1 else 0.0
    soot = eramp(t, SOOT_G - 0.1, 0.5) if t >= SOOT_G - 0.1 else 0.0
    fcut = eramp(t, FILTER_G - 0.2, 0.5) * (1 - eramp(t, BLACK_G - 0.3, 0.4)) if t >= FILTER_G - 0.2 else 0.0
    shake = 0.0
    if T['C'] <= t < T['D']:
        shake = 6 * pop_k(t, SEIZE_C, 0.5) if t >= SEIZE_C else 0.0
    if t < T['B']:
        shake = 2.5 * abs(math.sin(crank(t)))              # rod knock
    if shake:
        c = (c[0], c[1], c[2], c[3] + shake * math.sin(t * 90), c[4] + shake * math.cos(t * 77))
        V_ = V(c)
    a, py, crown = engine(img, glow, t, V_, oil, hot, flow_k(t), jet, soot, pump_hl, filt_hl, drill_hl, crown_hot, fcut)
    # sparks at the bearing when metal touches metal
    if hot > 0.4 and (t < T['B'] or T['C'] <= t < SEIZE_C + 0.2):
        Xb, Yb = V_.p(30, 40)
        sparks(img, glow, Xb, Yb, t, max(0.0, t - 0.5), 0.5, seed=int(t * 4), n=10)
    clip_top(img)
    _overlays(img, glow, t, V_, a, py, crown)


def _overlays(img, glow, t, V_, a, py, crown):
    # A: hook
    if t < T['B'] + 0.2:
        k = 1 - eramp(t, T['B'] - 0.2, 0.3)
        blink = (t * 3) % 1.0 < 0.6
        fade_draw(img, k, lambda f: oil_light(f, glow, 880, 600, blink))
        fade_draw(img, k, lambda f: counter(f, 150, 560, 0, RED, 'OIL PSI'))
        fade_draw(img, k, lambda f: counter(f, 150, 700, 220 + 95 * t * t, RED, 'BEARING °F'))
        if t >= OIL_A - 0.1:
            kk = ease_out3((t - OIL_A + 0.1) / 0.3) * k
            blit(img, BIG['ZERO OIL?'], 540, 1340, opacity=kk, scale=1.5 - 0.5 * min(1, kk + 1e-9))
    # B: 6000 rpm, 200 stops a second, 60 mph peak piston speed
    if T['B'] - 0.2 <= t < T['C'] + 0.2:
        k = eramp(t, T['B'] - 0.2, 0.3) * (1 - eramp(t, T['C'] - 0.1, 0.3))
        rpm = 6000 * eramp(t, RPM_B - 0.4, 0.6)
        fade_draw(img, k, lambda f: counter(f, 150, 600, rpm, ORANGE, 'RPM', pop=pop_k(t, RPM_B)))
        if t >= N200_B - 0.1:
            fade_draw(img, k * eramp(t, N200_B - 0.1, 0.25), lambda f: counter(f, 150, 760, 200, YEL, 'STOPS / SEC', pop=pop_k(t, N200_B)))
        if t >= HITS_B - 0.1:
            mph = 61 * abs(piston_v(a)) / V_MAX
            fade_draw(img, k * eramp(t, HITS_B - 0.1, 0.25),
                      lambda f: counter(f, 930, 600, mph, GREEN if mph > 55 else WHITE, 'PISTON MPH', pop=pop_k(t, MPH_B)))
        # TDC / BDC marks: the piston really stops there
        if t >= STOPS_B - 0.1:
            kk = k * eramp(t, STOPS_B - 0.1, 0.3)
            for yy, lbl in ((pin_y(0) - 58, 'TDC'), (pin_y(math.pi) - 58, 'BDC')):
                X0, Y0 = V_.p(-110, yy)
                X1, Y1 = V_.p(110, yy)
                fade_draw(img, kk, lambda f: dashed(f, X0, Y0, X1, Y1, C3(CYAN), 4))
                fade_draw(img, kk, lambda f: blit(f, txf(lbl, CYAN, 30), X1 + 50, Y1))
            ca = a % (2 * math.pi)
            for c0 in (0.0, math.pi, 2 * math.pi):
                if abs(ca - c0) < 0.35:
                    Xs, Ys = V_.p(0, pin_y(c0) - 58)
                    fade_draw(img, kk, lambda f: chip(f, Xs - 240, Ys, txf('STOP', RED, 34), RED))
    # C: no oil -> red hot -> seized
    if T['C'] - 0.1 <= t < T['D'] + 0.1:
        k = eramp(t, T['C'] - 0.1, 0.3) * (1 - eramp(t, T['D'] - 0.2, 0.3))
        temp = 220 + 1180 * heat(t)
        fade_draw(img, k, lambda f: counter(f, 900, 1250, temp, RED if temp > 600 else ORANGE, 'BEARING °F', pop=pop_k(t, RED_C)))
        if t >= RUB_C - 0.1:
            Xb, Yb = V_.p(0, 44)
            lead_chip(img, 330, 1250, Xb, Yb, 'STEEL ON STEEL', RED, k * eramp(t, RUB_C - 0.1, 0.3))
        if t >= SEIZE_C - 0.1:
            kk = ease_out3((t - SEIZE_C + 0.1) / 0.25) * k
            blit(img, BIG['SEIZED'], 540, 560, opacity=kk, scale=1.6 - 0.6 * min(1, kk + 1e-9))
    # D: oil circuit
    if T['D'] - 0.1 <= t < T['E']:
        k = eramp(t, T['D'] - 0.1, 0.3) * (1 - eramp(t, T['E'] - 0.3, 0.3))
        if t >= PUMP_D - 0.1:
            X, Y = V_.p(140, 172)
            lead_chip(img, 300, 1330, X, Y, 'OIL PUMP', YEL, k * eramp(t, PUMP_D - 0.1, 0.3))
        if t >= CRANK_D - 0.1:
            X, Y = V_.p(20, 20)
            lead_chip(img, 250, 1180, X, Y, 'DRIVEN BY CRANK', ORANGE, k * eramp(t, CRANK_D - 0.1, 0.3))
        if t >= PSI_D - 0.4:
            psi = 50 * eramp(t, PSI_D - 0.4, 0.5)
            fade_draw(img, k, lambda f: counter(f, 930, 580, psi, GREEN, 'OIL PSI', pop=pop_k(t, PSI_D)))
        if t >= FILTER_D - 0.1:
            X, Y = V_.p(320, 20)
            lead_chip(img, 900, 760, X, Y, 'FILTER', BLUE, k * eramp(t, FILTER_D - 0.1, 0.3))
        if t >= DRILL_D - 0.1:
            X, Y = V_.p(168, -250)
            lead_chip(img, 860, 900, X, Y, 'DRILLINGS', YEL, k * eramp(t, DRILL_D - 0.1, 0.3))
    # E: oil film vs human hair
    if T['E'] - 0.2 <= t < T['F'] + 0.1:
        k = eramp(t, T['E'] - 0.2, 0.3) * (1 - eramp(t, T['F'] - 0.2, 0.3))
        if t >= TOUCH_E - 0.1:
            X, Y = V_.p(0, 46)
            lead_chip(img, 290, 1170, X, Y, 'NO METAL CONTACT', GREEN, k * eramp(t, TOUCH_E - 0.1, 0.3))
        if t >= FILM_E - 0.1:
            X, Y = V_.p(32, -32)
            lead_chip(img, 820, 560, X, Y, 'OIL FILM', YEL, k * eramp(t, FILM_E - 0.1, 0.3))
        if t >= TEN_E - 0.1:
            kk = k * eramp(t, TEN_E - 0.1, 0.35)

            def cmp_(f):
                rrect(f, 120, 1210, 960, 1380, 24, C3(DARK))
                rrect_outline(f, 120, 1210, 960, 1380, 24, C3(M_MID), 4)
                circle(f, 250, 1295, 62, C3((120, 84, 52)))
                circle(f, 250, 1295, 62, C3((170, 120, 80)), th=4)
                blit(f, txf('HAIR 0.07 MM', M_HI, 34, 300), 430, 1270)
                rrect(f, 600, 1291, 606, 1299, 2, C3(oil_col(t)))
                blit(f, txf('OIL FILM ~0.007 MM', YEL, 34, 330), 780, 1270)
                blit(f, txf('10× THINNER', GREEN, 40, 360), 680, 1335)
            fade_draw(img, kk, cmp_)
    # F: cooling jets + hot crown
    if T['F'] - 0.2 <= t < T['G'] + 0.1:
        k = eramp(t, T['F'] - 0.2, 0.3) * (1 - eramp(t, T['G'] - 0.2, 0.3))
        if t >= JETS_F - 0.1:
            X, Y = V_.p(130, -140)
            lead_chip(img, 860, 1240, X, Y, 'OIL JET', YEL, k * eramp(t, JETS_F - 0.1, 0.3))
        if t >= TOP_F - 0.4:
            deg = 200 + 320 * eramp(t, TOP_F - 0.4, max(0.4, DEG_F - TOP_F + 0.4))
            fade_draw(img, k, lambda f: counter(f, 160, 620, deg, RED if deg > 480 else ORANGE, 'CROWN °F', pop=pop_k(t, DEG_F)))
    # G: cleaning
    if T['G'] - 0.2 <= t < T['H']:
        k = eramp(t, T['G'] - 0.2, 0.3)
        if SOOT_G - 0.1 <= t < FILTER_G - 0.3:
            fade_draw(img, k * eramp(t, SOOT_G - 0.1, 0.3) * (1 - eramp(t, FILTER_G - 0.6, 0.3)),
                      lambda f: chip(f, 290, 1330, txf('SOOT + METAL DUST', M_HI, 34, 520), M_LIGHT))
        if FILTER_G - 0.2 <= t < BLACK_G - 0.3:
            fade_draw(img, eramp(t, FILTER_G, 0.3) * (1 - eramp(t, BLACK_G - 0.6, 0.3)),
                      lambda f: chip(f, 540, 1330, txf('PAPER PLEATS TRAP THE BIG BITS', BLUE, 34, 760), BLUE))
        if t >= BLACK_G - 0.2:
            kk = eramp(t, BLACK_G - 0.2, 0.3)

            def jars(f):
                for x, lbl, col in ((170, 'NEW', OIL_NEW), (910, 'OLD', OIL_OLD)):
                    rrect(f, x - 70, 1180, x + 70, 1360, 20, C3(DARK))
                    rrect(f, x - 58, 1240, x + 58, 1348, 14, C3(col))
                    rrect_outline(f, x - 70, 1180, x + 70, 1360, 20, C3(M_HI), 4)
                    blit(f, txf(lbl, WHITE, 34), x, 1210)
            fade_draw(img, kk, jars)


# ------------------------------------------------------------------ H: what 5W-30 means
def scene_visc(img, glow, t):
    k0 = ease_out3(ramp(t, VISC_H - 0.15, 0.3))
    blit(img, BIG['5W-30'], 540, 560, opacity=k0, scale=1.4 - 0.4 * k0)
    for side, x, key, col, word in ((0, 290, '5W = COLD', CYAN, FLOWS_H), (1, 790, '30 = HOT', ORANGE, HOT_H)):
        k = eramp(t, word - 0.25, 0.35)
        if k <= 0.01:
            continue

        def panel(f, x=x, key=key, col=col, side=side):
            rrect(f, x - 220, 680, x + 220, 1340, 28, C3(DARK))
            rrect_outline(f, x - 220, 680, x + 220, 1340, 28, C3(col), 5)
            blit(f, txf(key, col, 50, 400), x, 740)
            # thermometer
            tx0 = x - 150
            rrect(f, tx0 - 14, 820, tx0 + 14, 1080, 14, C3(M_DARK))
            circle(f, tx0, 1100, 30, C3(col))
            lvl = 1040 if side == 0 else 850
            rrect(f, tx0 - 8, lvl, tx0 + 8, 1090, 8, C3(col))
            blit(f, txf('-4°F' if side == 0 else '212°F', col, 34, 160), tx0 + 4, 1170)
            if side == 0:
                # thin oil rushes into the engine at a cold start
                for j in range(14):
                    u = ((t - word) * 1.8 + j / 14) % 1.0
                    circle(f, x + 40 + 30 * math.sin(j), 830 + 420 * u, 11, C3(OIL_NEW))
                blit(f, txf('FLOWS FAST', WHITE, 36, 280), x + 40, 1290)
            else:
                # thick film keeps metal apart at operating temp
                circle(f, x + 40, 1010, 120, C3((176, 120, 70)))
                circle(f, x + 40, 1010, 106, C3(OIL_NEW))
                circle(f, x + 40, 1010 + 4, 88, C3(STEEL))
                circle(f, x + 40, 1014, 20, C3(STEEL_D))
                blit(f, txf('STAYS THICK', WHITE, 36, 280), x + 40, 1290)
        fade_draw(img, k, panel)


# ------------------------------------------------------------------ I + K: comment question + teaser (stall)
def scene_teaser(img, glow, t):
    kc = ease_out3(ramp(t, T['I'] - 0.1, 0.35))
    if kc > 0.01:
        def cards(f):
            blit(f, txf("WHAT'S IN YOUR ENGINE?", WHITE, 46, 980), 540, 512)
            for x, key, col, wt in ((298, '0W-20', CYAN, OW20_I), (782, '5W-30', ORANGE, W530_I)):
                hl = pop_k(t, wt, 0.6) if t >= wt else 0.0
                rrect(f, x - 228, 560, x + 228, 650, 22, C3(DARK))
                rrect_outline(f, x - 228, 560, x + 228, 650, 22, C3(mixc(col, WHITE, hl)), 4 + 4 * hl)
                rrect(f, x - 190, 578, x - 150, 632, 8, C3(OIL_NEW))
                blit(f, txf(key, WHITE, 46, 300), x + 30, 607, scale=1 + 0.15 * hl)
            blit(f, txf('COMMENT BELOW', M_LIGHT, 36), 540, 690)
        fade_draw(img, kc, cards)
    if t < T['K'] - 0.2:
        # the engine keeps idling under the question
        V_ = V((0, -120, 0.62, 540, 1060))
        engine(img, glow, t, V_, 1.0, 0.0, 1.0, 0.0, 0.0)
        return
    # teaser: clutch released too fast -> rpm needle falls to 0 -> stall
    k = ease_out3(ramp(t, T['K'] - 0.2, 0.35))
    rpm = 900 * (1 - eramp(t, STALL_K - 0.3, 0.5)) + 40 * math.sin(t * 30) * (1 - ramp(t, STALL_K, 0.4))

    def tk(f):
        cx, cy, R = 380, 960, 170
        circle(f, cx, cy, R + 14, C3(DARK))
        circle(f, cx, cy, R + 14, C3(M_MID), th=5)
        a0, a1 = math.radians(140), math.radians(400)
        for v in range(0, 9):
            aa = a0 + (a1 - a0) * v / 8
            line(f, cx + (R - 30) * math.cos(aa), cy + (R - 30) * math.sin(aa), cx + (R - 4) * math.cos(aa),
                 cy + (R - 4) * math.sin(aa), C3(RED if v >= 6 else M_HI), 5)
        aa = a0 + (a1 - a0) * rpm / 8000
        line(f, cx, cy, cx + (R - 30) * math.cos(aa), cy + (R - 30) * math.sin(aa), C3(RED if rpm < 300 else WHITE), 9)
        circle(f, cx, cy, 18, C3(M_HI))
        blit(f, UNIT['RPM'], cx, cy + 80)
        pedal(f, 760, 900, press=1 - eramp(t, STALL_K - 0.5, 0.25), k=1.0)
        blit(f, txf('CLUTCH', M_LIGHT, 32), 760, 1080)
        if t >= STALL_K:
            chip(f, 380, 1065, txf('STALL!', RED, 40), RED, pop=pop_k(t, STALL_K))
    fade_draw(img, k, tk)
    if t >= NEXT_S - 0.1:
        blit(img, SPR_NEXT, W / 2, 1200, opacity=ease_out3((t - NEXT_S + 0.1) / 0.3))


SCENES = [(0.0, scene_engine), (T['H'] - 0.15, scene_visc), (T['I'] - 0.15, scene_teaser)]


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

