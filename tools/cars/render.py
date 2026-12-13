"""How Cars Work - Part 13: Cooling system.  python3 render.py stills t... | range a b out.mp4"""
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
MELT_A = ws('A', 'melt')
BURN_B = ws('B', 'burning')
HOT_B = ws('B', 'hot')
CYL_B = ws('B', 'cylinders')
DEG_B = ws('B', 'degrees')
PUMP_C = ws('C', 'pump')
COOLANT_C = ws('C', 'coolant')
WATER_C = ws('C', 'water')
SOAKS_C = ws('C', 'soaks')
RAD_D = ws('D', 'radiator')
FINS_D = ws('D', 'fins')
AIR_D = ws('D', 'air')
AWAY_D = ws('D', 'away')
FAN_E = ws('E', 'fan')
STOPPED_E = ws('E', 'stopped')
SPEED_E = ws('E', 'speed')
WIND_E = ws('E', 'wind')
THERMO_F = ws('F', 'thermostat')
COLD_F = ws('F', 'cold')
SKIPS_F = ws('F', 'skips')
WARMS_F = ws('F', 'warms')
N195_F = ws('F', '195')
OPENS_F = ws('F', 'opens')
RETURNS_G = ws('G', 'returns')
REPEATS_G = ws('G', 'repeats')
N200_H = ws('H', '200')
BOILS_H = ws('H', 'boils')
DAMAGED_H = ws('H', 'damaged')
GAUGE_I = ws('I', 'gauge')
NEVER_I = ws('I', 'never')
CAP_I = ws('I', 'cap')
NEXT_S = ws('K', 'next')
FUEL_K = ws('K', 'fuel')
INJ_K = ws('K', 'injection')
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
SPR_TITLE = fit(text_sprite([('PART 13: ', WHITE), ('COOLING', YEL)], font(F_BLACK, 76)))


def badge(text, col=WHITE):
    return fit(text_sprite([(text, col)], font(F_XBOLD, 40), tracking=3))


BADGES = [(0.0, PART_S, badge('WHY DOESN\'T IT MELT?', YEL)),
          (PART_S, T['B'], badge('THE COOLING SYSTEM')),
          (T['B'], T['C'], badge('THE PROBLEM: HEAT', RED)),
          (T['C'], T['D'], badge('STEP 1: PUMP + COOLANT', BLUE)),
          (T['D'], T['E'], badge('STEP 2: RADIATOR', CYAN)),
          (T['E'], T['F'], badge('STEP 3: FAN OR WIND', GREEN)),
          (T['F'], T['G'], badge('THE THERMOSTAT VALVE', ORANGE)),
          (T['G'], T['H'], badge('THE LOOP REPEATS', BLUE)),
          (T['H'], T['I'], badge('IDEAL: ~200 DEGREES', YEL)),
          (T['I'], T['K'], badge('WHAT YOU SHOULD DO', ORANGE)),
          (T['K'], 1e9, badge('NEXT: FUEL INJECTION', CYAN))]
BIG = {k: fit(text_sprite([(k, c)], font(F_BLACK, 120), stroke=6, shadow=0.8), 980) for k, c in
       [('MELT?', RED), ('BOILS!', RED)]}
SPR_HEAD1 = fit(text_sprite([('COOLING', YEL)], font(F_BLACK, 170), shadow=0.8))
SPR_HEAD2 = fit(text_sprite([('SYSTEM', WHITE)], font(F_BLACK, 80), shadow=0.8))
SPR_NEXT = fit(text_sprite([('PART 14: ', WHITE), ('FUEL INJECTION', YEL)], font(F_BLACK, 66)))
SPR_FOLLOW = fit(text_sprite([('FOLLOW FOR PART 14', (10, 14, 24))], font(F_BLACK, 54), shadow=0), 560)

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


# ------------------------------------------------------------------ cooling helpers
EXY = (260, 860)            # engine centre
RADX = 810                  # radiator centre x
HOT_P = [(410, 780), (730, 780)]
COLD_P = [(730, 940), (410, 940)]
BYP_P = [(410, 780), (560, 780), (560, 940), (410, 940)]


def engine_blk(img, glow, cx, cy, heat, t, shake=0.0, fire=0.0):
    sx = shake * math.sin(t * 70)
    col = mixc(M_MID, RED, heat)
    rrect(img, cx - 150 + sx, cy - 120, cx + 150 + sx, cy + 120, 22, C3(col))
    rrect_outline(img, cx - 150 + sx, cy - 120, cx + 150 + sx, cy + 120, 22, C3(M_HI), 5)
    for j in range(3):
        x = cx - 90 + 90 * j + sx
        rrect(img, x - 30, cy - 95, x + 30, cy + 10, 8, C3(DARK))
        if fire > 0.01:
            h = (40 + 22 * math.sin(t * 17 + j * 2.0)) * fire
            poly(img, [(x - 20, cy + 5), (x + 20, cy + 5), (x, cy + 5 - h)], C3(ORANGE))
            poly(img, [(x - 10, cy + 5), (x + 10, cy + 5), (x, cy + 5 - h * 0.55)], C3(YEL))
            circle(glow, x, cy - 30, 46, C3(ORANGE, 0.6 * fire), s=0.5)
        rrect(img, x - 24, cy - 30 + 12 * math.sin(t * 17 + j * 2.0) * fire, x + 24, cy + 20, 6, C3(M_LIGHT))
    if heat > 0.2:
        circle(glow, cx, cy, 170, C3(RED, 0.55 * heat), th=50, s=0.5)


def radiator(img, glow, cx, cy, hot=0.0, k=1.0):
    rrect(img, cx - 80, cy - 190, cx + 80, cy + 190, 14, C3(M_DARK, k))
    rrect_outline(img, cx - 80, cy - 190, cx + 80, cy + 190, 14, C3(CYAN, k), 5)
    for j in range(7):
        line(img, cx - 60 + 20 * j, cy - 165, cx - 60 + 20 * j, cy + 165, C3(mixc(CYAN, ORANGE, hot), 0.8 * k), 5)


def fan(img, cx, cy, r, ang, k=1.0):
    circle(img, cx, cy, r, C3(DARK, k))
    circle(img, cx, cy, r, C3(M_HI, k), th=5)
    for j in range(3):
        a = ang + j * 2 * math.pi / 3
        poly(img, [(cx, cy), (cx + r * 0.9 * math.cos(a - 0.45), cy + r * 0.9 * math.sin(a - 0.45)),
                   (cx + r * 0.9 * math.cos(a + 0.35), cy + r * 0.9 * math.sin(a + 0.35))], C3(M_LIGHT, k))
    circle(img, cx, cy, r * 0.16, C3(M_HI, k))


def pump(img, cx, cy, t, k=1.0):
    circle(img, cx, cy, 38, C3(DARK, k))
    circle(img, cx, cy, 38, C3(BLUE, k), th=5)
    for j in range(4):
        a = t * 8 + j * math.pi / 2
        line(img, cx, cy, cx + 30 * math.cos(a), cy + 30 * math.sin(a), C3(BLUE, k), 7)


def pipes(img, k=1.0, valve=None):
    line(img, 410, 780, 730, 780, C3(M_MID, k), 14)
    line(img, 730, 940, 410, 940, C3(M_MID, k), 14)


def temp_gauge(img, x, y, v, col=YEL, k=1.0):
    readout(img, x, y, '%d' % round(v), col, 'DEGREES F', k, hw=120)


# ------------------------------------------------------------------ 1 hook: engine heats up
def scene_intro(img, glow, t):
    heat = 0.35 + 0.6 * min(1.0, t / MELT_A)
    engine_blk(img, glow, 540, 800, heat, t, shake=6 * heat, fire=1.0)
    v = 200 + (2000 - 200) * min(1.0, t / MELT_A) ** 1.5
    temp_gauge(img, 540, 1050, v, ORANGE if heat < 0.8 else RED)
    if t >= MELT_A - 0.1:
        k = ease_out3((t - MELT_A + 0.1) / 0.3)
        blit(img, BIG['MELT?'], 540, 1190, opacity=k, scale=1.5 - 0.5 * k)
        circle(glow, 540, 800, 220, C3(RED, 0.5 * pop_k(t, MELT_A, 0.5)), th=50, s=0.5)


# ------------------------------------------------------------------ 2 title: a spinning fan
def scene_title(img, glow, t):
    k = ease_out3((t - PART_S + 0.1) / 0.3)
    blit(img, SPR_HEAD1, 540, 640, opacity=k, scale=2.0 - k)
    k2 = ease_out3((t - PART_S - 0.15) / 0.3)
    blit(img, SPR_HEAD2, 540, 790, opacity=k2, scale=2.0 - k2)
    fan(img, 540, 1090, 190, (t - PART_S) * 9.0)
    circle(glow, 540, 1090, 210, C3(CYAN, 0.3), th=30, s=0.5)


# ------------------------------------------------------------------ 3 the problem: heat
def scene_heat(img, glow, t):
    heat = 0.5 + 0.5 * ramp(t, T['B'], DEG_B - T['B'])
    engine_blk(img, glow, 540, 800, heat, t, shake=4, fire=1.0)
    chip_at(img, 540, 540, 'FUEL BURNS', ORANGE, t, BURN_B, 34)
    chip_at(img, 540, 1010, 'VERY HOT', RED, t, HOT_B, 34)
    v = 90 + (2000 - 90) * ease_io(ramp(t, CYL_B - 0.2, DEG_B + 0.3 - CYL_B))
    if t >= CYL_B - 0.3:
        readout(img, 540, 1130, '%d' % round(v), RED, 'DEGREES F IN THE CYLINDER', ramp(t, CYL_B - 0.3, 0.3), pop_k(t, DEG_B, 0.4), hw=250)


# ------------------------------------------------------------------ 4 pump pushes coolant through the engine
def scene_pump(img, glow, t):
    k = ramp(t, T['C'], 0.3)
    engine_blk(img, glow, 540, 800, 0.9 - 0.45 * ramp(t, SOAKS_C - 0.2, 1.5), t, shake=2, fire=0.0)
    pump(img, 540, 1110, t, ramp(t, PUMP_C - 0.1, 0.3))
    chip_at(img, 540, 540, 'WATER PUMP', BLUE, t, PUMP_C, 34)
    chip_at(img, 540, 1250, 'COOLANT: MOSTLY WATER', BLUE, t, COOLANT_C, 32)
    if t >= PUMP_C:
        pth = [(300, 1110), (180, 1110), (180, 800), (330, 800), (330, 880), (750, 880), (750, 740), (630, 740)]
        pth2 = [(540, 1072), (540, 940)]
        flow(img, glow, [(480, 1110), (180, 1110), (180, 760), (260, 760)], t, 7, 220, BLUE, 8, ramp(t, PUMP_C, 0.3), gk=0.5)
        flow(img, glow, [(260, 760), (820, 760), (820, 1110), (600, 1110)], t, 12, 260, mixc(BLUE, ORANGE, ramp(t, SOAKS_C, 1.0)),
             8, ramp(t, PUMP_C, 0.3), seed=2, gk=0.5)
    if t >= SOAKS_C - 0.1:
        blit(img, txf('HEAT -> COOLANT', ORANGE, 34, 520), 540, 590, opacity=ramp(t, SOAKS_C - 0.1, 0.3))


# ------------------------------------------------------------------ 5 radiator
def scene_radiator(img, glow, t):
    hot = 0.8 - 0.5 * ramp(t, AWAY_D - 1.0, 1.2)
    engine_blk(img, glow, EXY[0], EXY[1], 0.5, t, shake=2)
    pipes(img)
    radiator(img, glow, RADX, 860, hot)
    flow(img, glow, HOT_P, t, 9, 220, ORANGE, 8, ramp(t, RAD_D - 0.4, 0.3), gk=0.4)
    flow(img, glow, COLD_P, t, 9, 220, BLUE, 8, ramp(t, AWAY_D - 0.8, 0.3), seed=3, gk=0.4)
    chip_at(img, 540, 540, 'HOT COOLANT', ORANGE, t, T['D'] + 0.2, 34)
    chip_at(img, 540, 620, 'RADIATOR', CYAN, t, RAD_D, 34)
    chip_at(img, 540, 1180, 'METAL FINS + AIR', M_HI, t, FINS_D, 34)
    if t >= AIR_D - 0.1:
        k = ramp(t, AIR_D - 0.1, 0.3)
        for j in range(5):
            u = ((t - AIR_D) * 1.1 + j / 5.0) % 1.0
            y = 720 + 70 * j
            arrow(img, 520 + 120 * u, y, 640 + 120 * u, y, C3(WHITE, k * (1 - u * 0.7)), 6, 18)
    if t >= AWAY_D:
        for j in range(4):
            u = ((t - AWAY_D) * 0.9 + j / 4.0) % 1.0
            circle(img, RADX - 50 + 33 * j, 650 - 90 * u, 10, C3(ORANGE, 1 - u))


# ------------------------------------------------------------------ 6 fan (stopped) / wind (speed)
def scene_fan(img, glow, t):
    ph = t * 12
    top = ramp(t, T['E'], 0.3)
    # panel 1: stopped -> fan
    radiator(img, glow, 540, 700, 0.5)
    fan(img, 540, 700, 110, ph if t < SPEED_E else ph * 0.4, 1.0)
    chip_at(img, 540, 540, 'STOPPED: FAN', GREEN, t, FAN_E, 34)
    if t >= FAN_E:
        for j in range(4):
            u = ((t - FAN_E) * 1.2 + j / 4.0) % 1.0
            x = 360 + 60 * j
            arrow(img, x, 1020 - 0 * u, x, 860 - 70 * u, C3(WHITE, ramp(t, FAN_E, 0.3) * (1 - u * 0.6) * (1 if t < SPEED_E else 0.3)), 6, 18)
    # panel 2: at speed -> wind
    if t >= SPEED_E - 0.3:
        k = ramp(t, SPEED_E - 0.3, 0.3)
        gy = 1250
        faded(img, k, lambda im: (road_side(im, gy, (t - SPEED_E) * 500),
                                  car_side(im, glow, 480, gy, s=0.8, wang=(t - SPEED_E) * 14, body=CYAN)))
        chip_at(img, 540, 1010, 'AT SPEED: WIND', CYAN, t, SPEED_E, 34)
        for j in range(5):
            u = ((t - SPEED_E) * 1.5 + j / 5.0) % 1.0
            y = 1090 + 22 * j
            line(img, 900 - 560 * u, y, 900 - 560 * u + 90, y, C3(WHITE, k * 0.7 * min(1, u * 6, (1 - u) * 6)), 5)


# ------------------------------------------------------------------ 7 thermostat valve
def scene_thermo(img, glow, t):
    op = ease_io(ramp(t, OPENS_F - 0.1, 0.5))
    warm = ease_io(ramp(t, COLD_F, N195_F + 0.2 - COLD_F))
    temp = 90 + 105 * warm
    engine_blk(img, glow, EXY[0], EXY[1], 0.15 + 0.5 * warm, t, shake=1)
    pipes(img)
    line(img, 560, 780, 560, 940, C3(M_MID), 14)
    radiator(img, glow, RADX, 860, 0.5 * op)
    # valve flap
    ang = -0.1 - 1.2 * op
    circle(img, 560, 780, 24, C3(DARK))
    circle(img, 560, 780, 24, C3(ORANGE), th=5)
    line(img, 560, 780, 560 + 52 * math.cos(ang), 780 + 52 * math.sin(ang), C3(ORANGE), 10)
    byp = 1 - op
    flow(img, glow, BYP_P, t, 9, 220, mixc(BLUE, ORANGE, warm), 8, ramp(t, COLD_F - 0.2, 0.3) * byp, gk=0.4)
    flow(img, glow, [(560, 780), (730, 780)], t, 5, 220, ORANGE, 8, op, seed=4, gk=0.4)
    flow(img, glow, COLD_P, t, 5, 220, BLUE, 8, op, seed=5, gk=0.4)
    chip_at(img, 540, 540, 'THERMOSTAT', ORANGE, t, THERMO_F, 34)
    chip_at(img, 540, 620, 'COLD: SKIP RADIATOR', BLUE, t, SKIPS_F - 0.8, 32)
    chip_at(img, 540, 1180, 'ENGINE WARMS UP FAST', YEL, t, WARMS_F, 32)
    readout(img, 540, 1060, '%d' % round(temp), YEL if op < 0.5 else ORANGE, 'DEGREES F', 1.0, pop_k(t, N195_F, 0.4), hw=120)
    if t >= OPENS_F:
        chip(img, 700, 560, txf('VALVE OPENS', GREEN, 32), GREEN, ramp(t, OPENS_F, 0.25), pop_k(t, OPENS_F))


# ------------------------------------------------------------------ 8 the loop repeats
def scene_loop(img, glow, t):
    warm = 1.0
    engine_blk(img, glow, EXY[0], EXY[1], 0.45, t, shake=1)
    pipes(img)
    radiator(img, glow, RADX, 860, 0.35)
    pump(img, 560, 940, t)
    flow(img, glow, HOT_P, t, 10, 240, ORANGE, 8, 1.0, gk=0.4)
    flow(img, glow, COLD_P, t, 10, 240, BLUE, 8, 1.0, seed=3, gk=0.4)
    arc_arrow(img, 540, 860, 150, -2.6, -0.6 + 6.28 * 0 + 0.0, C3(M_HI, 0.0), 1, 1)
    chip_at(img, 540, 560, 'COOLED LIQUID RETURNS', BLUE, t, RETURNS_G - 0.2, 32)
    if t >= REPEATS_G - 0.1:
        k = ramp(t, REPEATS_G - 0.1, 0.3)
        arc_arrow(img, 540, 1120, 110, math.pi * 0.1, math.pi * 1.75, C3(YEL, k), 10, 26)
        chip(img, 540, 1260, txf('LOOP: ALL DAY LONG', YEL, 34), YEL, k, pop_k(t, REPEATS_G))


# ------------------------------------------------------------------ 9 ideal ~200, too hot boils
def scene_ideal(img, glow, t):
    x0, x1, y = 170, 910, 800
    for a, b, col in ((0.0, 0.6, BLUE), (0.6, 0.8, GREEN), (0.8, 1.0, RED)):
        rrect(img, x0 + (x1 - x0) * a, y - 26, x0 + (x1 - x0) * b, y + 26, 10, C3(col))
    for v, lab in ((0.0, '100'), (0.7, '200'), (1.0, '260')):
        blit(img, txf(lab, M_LIGHT, 32, 120), x0 + (x1 - x0) * v, y + 70)
    u = 0.35 + 0.35 * ease_io(ramp(t, T['H'], N200_H + 0.4 - T['H']))
    u += 0.28 * ease_io(ramp(t, BOILS_H - 1.2, 1.2))
    mx = x0 + (x1 - x0) * u
    poly(img, [(mx, y - 34), (mx - 22, y - 80), (mx + 22, y - 80)], C3(WHITE))
    chip_at(img, 540, 540, 'BEST: ~200 DEGREES', GREEN, t, N200_H, 34)
    readout(img, 540, 1000, '%d' % round(100 + 160 * u), GREEN if u < 0.8 else RED, 'DEGREES F', 1.0, pop_k(t, N200_H, 0.4), hw=120)
    if t >= BOILS_H - 0.1:
        k = ease_out3((t - BOILS_H + 0.1) / 0.3)
        blit(img, BIG['BOILS!'], 540, 1150, opacity=k, scale=1.5 - 0.5 * k)
        for j in range(8):
            w = ((t - BOILS_H) * 1.3 + j / 8.0) % 1.0
            circle(img, 300 + 70 * j + 15 * math.sin(t * 6 + j), 920 - 160 * w, 10, C3(WHITE, (1 - w) * 0.8))
    if t >= DAMAGED_H:
        chip(img, 540, 1260, txf('ENGINE DAMAGE', RED, 34), RED, ramp(t, DAMAGED_H, 0.25), pop_k(t, DAMAGED_H))


# ------------------------------------------------------------------ 10 tips: gauge + hot cap
def scene_tips(img, glow, t):
    cx, cy, R = 540, 780, 150
    circle(img, cx, cy, R + 14, C3(DARK))
    circle(img, cx, cy, R + 14, C3(M_MID), th=5)
    for j in range(16):
        a = math.radians(150 + 240 * j / 15)
        col = RED if j >= 12 else (GREEN if 7 <= j <= 10 else M_LIGHT)
        line(img, cx + (R - 30) * math.cos(a), cy + (R - 30) * math.sin(a), cx + (R - 4) * math.cos(a), cy + (R - 4) * math.sin(a), C3(col), 6)
    v = 0.62 + 0.04 * math.sin(t * 3)
    a = math.radians(150 + 240 * v)
    line(img, cx, cy, cx + (R - 40) * math.cos(a), cy + (R - 40) * math.sin(a), C3(WHITE), 8)
    circle(img, cx, cy, 14, C3(M_HI))
    chip_at(img, 540, 540, '1  WATCH THE GAUGE', GREEN, t, GAUGE_I, 34)
    # radiator cap
    px, py = 540, 1090
    rrect(img, px - 70, py - 10, px + 70, py + 40, 10, C3(M_MID))
    rrect(img, px - 50, py - 50, px + 50, py - 8, 12, C3(RED))
    rrect_outline(img, px - 50, py - 50, px + 50, py - 8, 12, C3(M_HI), 4)
    chip_at(img, 540, 1250, '2  NEVER OPEN A HOT CAP', ORANGE, t, NEVER_I, 32)
    if t >= CAP_I:
        k = ramp(t, CAP_I, 0.25)
        red_x(img, px, py - 20, 90, k)
        for j in range(5):
            w = ((t - CAP_I) * 1.2 + j / 5.0) % 1.0
            circle(img, px - 40 + 20 * j, py - 70 - 90 * w, 10, C3(WHITE, (1 - w) * 0.8 * k))


# ------------------------------------------------------------------ 11 teaser: fuel injection
def scene_teaser(img, glow, t):
    cards = ease_out3(ramp(t, FOLLOW_S - 0.45, 0.35))
    cx, cy = 540, 890
    rrect(img, cx - 130, cy - 40, cx + 130, cy + 200, 14, C3(M_DARK))
    rrect_outline(img, cx - 130, cy - 40, cx + 130, cy + 200, 14, C3(M_HI), 5)
    rrect(img, cx - 36, cy - 190, cx + 36, cy - 40, 10, C3(CYAN))
    poly(img, [(cx - 36, cy - 40), (cx + 36, cy - 40), (cx + 12, cy - 4), (cx - 12, cy - 4)], C3(M_HI))
    if t >= FUEL_K - 0.1:
        k = ramp(t, FUEL_K - 0.1, 0.3)
        for j in range(14):
            u = ((t - FUEL_K) * 2.2 + j / 14.0) % 1.0
            sp = (hsh(j, 1) - 0.5) * 2
            circle(img, cx + sp * 90 * u, cy + 10 + 200 * u, 7, C3(YEL, k * (1 - u * 0.5)))
    if t >= INJ_K - 0.1:
        circle(glow, cx, cy + 100, 120, C3(ORANGE, 0.5 * pop_k(t, INJ_K, 0.5)), th=40, s=0.5)
    if t >= NEXT_S - 0.1:
        blit(img, SPR_NEXT, W / 2, 1185, opacity=ease_out3((t - NEXT_S + 0.1) / 0.3))
    if cards > 0.01:
        kc = cards
        blit(img, txf('HAS YOUR GAUGE EVER GONE RED?', WHITE, 46, 980), 540, 512, opacity=kc)
        for x, key, col in ((298, 'NEVER', GREEN), (782, 'ONCE OR MORE', ORANGE)):
            rrect(img, x - 228, 560, x + 228, 650, 22, C3(DARK, kc))
            rrect_outline(img, x - 228, 560, x + 228, 650, 22, C3(col, kc), 4)
            if key == 'NEVER':
                check(img, x - 165, 605, 24, kc)
            else:
                red_x(img, x - 165, 605, 20, kc)
            blit(img, txf(key, WHITE, 42, 300), x + 30, 607, opacity=kc)
        blit(img, txf('COMMENT BELOW', M_LIGHT, 36), 540, 690, opacity=kc)


SCENES = [(0.0, scene_intro), (PART_S - 0.15, scene_title), (T['B'] - 0.15, scene_heat),
          (T['C'] - 0.15, scene_pump), (T['D'] - 0.15, scene_radiator), (T['E'] - 0.15, scene_fan),
          (T['F'] - 0.15, scene_thermo), (T['G'] - 0.15, scene_loop), (T['H'] - 0.15, scene_ideal),
          (T['I'] - 0.15, scene_tips), (T['K'] - 0.15, scene_teaser)]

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

