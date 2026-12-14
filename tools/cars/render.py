"""How Cars Work - Part 14: Fuel injection.  python3 render.py stills t... | range a b out.mp4"""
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
SPRAY_A = ws('A', 'spray')
MIX_B = ws('B', 'mix')
MUCH_B = ws('B', 'much')
LITTLE_B = ws('B', 'little')
DAMAGE_B = ws('B', 'damage')
OLD_C = ws('C', 'carburetor')
SUCKED_C = ws('C', 'sucked')
PRECISE_C = ws('C', 'precise')
INJS_D = ws('D', 'injectors')
PUMP_D = ws('D', 'pump')
RAIL_D = ws('D', 'rail')
PRESS_D = ws('D', 'pressure')
INJ_E = ws('E', 'injector')
VALVE_E = ws('E', 'valve')
COIL_E = ws('E', 'coil')
OPENS_E = ws('E', 'opens')
MIST_E = ws('E', 'mist')
COMP_F = ws('F', 'computer')
MS_F = ws('F', 'milliseconds')
BLINK_F = ws('F', 'blink')
SENS_G = ws('G', 'sensors')
AIRS_G = ws('G', 'air')
EXH_G = ws('G', 'exhaust')
ADJ_G = ws('G', 'adjusts')
PEDAL_H = ws('H', 'pedal')
LONGER_H = ws('H', 'longer')
BURNS_H = ws('H', 'burns')
POWER_H = ws('H', 'power')
POLL_H = ws('H', 'pollution')
SAVES_I = ws('I', 'saves')
CLEAN_I = ws('I', 'clean')
LASTS_I = ws('I', 'lasts')
NEXT_S = ws('K', 'next')
HYB_K = ws('K', 'hybrid')
TWO_K = ws('K', 'two')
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
SPR_TITLE = fit(text_sprite([('PART 14: ', WHITE), ('FUEL INJECTION', YEL)], font(F_BLACK, 70)))


def badge(text, col=WHITE):
    return fit(text_sprite([(text, col)], font(F_XBOLD, 40), tracking=3))


BADGES = [(0.0, PART_S, badge('WHY DOES IT SPRAY?', YEL)),
          (PART_S, T['B'], badge('FUEL INJECTION')),
          (T['B'], T['C'], badge('THE RIGHT MIX', GREEN)),
          (T['C'], T['D'], badge('THE OLD WAY: CARBURETOR', ORANGE)),
          (T['D'], T['E'], badge('PUMP + FUEL RAIL', BLUE)),
          (T['E'], T['F'], badge('THE INJECTOR', CYAN)),
          (T['F'], T['G'], badge('THE COMPUTER DECIDES', YEL)),
          (T['G'], T['H'], badge('SENSORS ADJUST IT', GREEN)),
          (T['H'], T['I'], badge('PEDAL = LONGER SPRAY', ORANGE)),
          (T['I'], T['K'], badge('WHY IT MATTERS', GREEN)),
          (T['K'], 1e9, badge('NEXT: HYBRID CARS', CYAN))]
BIG = {k: fit(text_sprite([(k, c)], font(F_BLACK, 120), stroke=6, shadow=0.8), 980) for k, c in
       [('SPRAY?', YEL), ('2 MS', GREEN)]}
SPR_HEAD1 = fit(text_sprite([('FUEL', YEL)], font(F_BLACK, 170), shadow=0.8))
SPR_HEAD2 = fit(text_sprite([('INJECTION', WHITE)], font(F_BLACK, 80), shadow=0.8))
SPR_NEXT = fit(text_sprite([('PART 15: ', WHITE), ('HYBRID CARS', YEL)], font(F_BLACK, 66)))
SPR_FOLLOW = fit(text_sprite([('FOLLOW FOR PART 15', (10, 14, 24))], font(F_BLACK, 54), shadow=0), 560)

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


# ------------------------------------------------------------------ fuel injection helpers
def pump(img, cx, cy, t, k=1.0):
    circle(img, cx, cy, 38, C3(DARK, k))
    circle(img, cx, cy, 38, C3(BLUE, k), th=5)
    for j in range(4):
        a = t * 8 + j * math.pi / 2
        line(img, cx, cy, cx + 30 * math.cos(a), cy + 30 * math.sin(a), C3(BLUE, k), 7)


def injector(img, glow, cx, y0, op=0.0, t=0.0, scale=1.0, mist=1.0, n=16):
    s = scale
    rrect(img, cx - 34 * s, y0, cx + 34 * s, y0 + 190 * s, 10, C3(M_MID))
    rrect_outline(img, cx - 34 * s, y0, cx + 34 * s, y0 + 190 * s, 10, C3(CYAN), 4)
    rrect(img, cx - 44 * s, y0 + 40 * s, cx + 44 * s, y0 + 100 * s, 8, C3(COPPER))
    poly(img, [(cx - 34 * s, y0 + 190 * s), (cx + 34 * s, y0 + 190 * s), (cx + 8 * s, y0 + 225 * s), (cx - 8 * s, y0 + 225 * s)], C3(M_HI))
    if op > 0.01:
        ny = y0 + 225 * s
        for j in range(n):
            u = (t * 2.6 + j / n) % 1.0
            sp = (hsh(j, 7) - 0.5) * 2
            circle(img, cx + sp * 120 * s * u, ny + 260 * s * u, 7 * s, C3(YEL, op * mist * (1 - u * 0.6)))
        circle(glow, cx, ny + 60 * s, 80 * s, C3(YEL, 0.35 * op * mist), th=30, s=0.5)


def cyl(img, cx, cy, w, h, py=0.0):
    rrect(img, cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2, 14, C3(DARK))
    rrect_outline(img, cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2, 14, C3(M_HI), 5)
    rrect(img, cx - w / 2 + 8, cy + h / 2 - 60 + py, cx + w / 2 - 8, cy + h / 2 - 20 + py, 8, C3(M_LIGHT))


def ecu(img, glow, cx, cy, act=0.0, k=1.0):
    box(img, cx, cy, 240, 110, YEL, k)
    blit(img, txf('COMPUTER', YEL, 34, 220), cx, cy, opacity=k)
    if act > 0.01:
        circle(glow, cx, cy, 110, C3(YEL, 0.4 * act), th=30, s=0.5)


def pulse_bar(img, x0, y, w_ms, scale, col, k=1.0):
    rrect(img, x0, y - 22, x0 + w_ms * scale, y + 22, 8, C3(col, k))


# ------------------------------------------------------------------ 1 hook: injector sprays into a cylinder
def scene_intro(img, glow, t):
    cyl(img, 540, 1060, 260, 300, py=-30 * abs(math.sin(t * 3)))
    injector(img, glow, 540, 560, 1.0, t, 1.0)
    n = int(t * 14) + 1
    readout(img, 540, 1290, '%d' % n, YEL, 'SPRAYS', 1.0, 0.0, hw=120)
    if t >= SPRAY_A - 0.1:
        k = ease_out3((t - SPRAY_A + 0.1) / 0.3)
        blit(img, BIG['SPRAY?'], 540, 470, opacity=k, scale=1.5 - 0.5 * k)


def scene_title(img, glow, t):
    k = ease_out3((t - PART_S + 0.1) / 0.3)
    blit(img, SPR_HEAD1, 540, 640, opacity=k, scale=2.0 - k)
    k2 = ease_out3((t - PART_S - 0.15) / 0.3)
    blit(img, SPR_HEAD2, 540, 790, opacity=k2, scale=2.0 - k2)
    injector(img, glow, 540, 880, 1.0, t, 1.0)


# ------------------------------------------------------------------ 2 the right mix
def scene_mix(img, glow, t):
    x0, x1, y = 170, 910, 860
    rrect(img, x0, y - 30, x1, y + 30, 12, C3(M_DARK))
    for a, b, col in ((0.0, 0.35, RED), (0.35, 0.65, GREEN), (0.65, 1.0, RED)):
        rrect(img, x0 + (x1 - x0) * a, y - 30, x0 + (x1 - x0) * b, y + 30, 10, C3(col, 0.8))
    u = 0.5 + 0.0
    u += 0.4 * ease_io(ramp(t, MUCH_B - 0.3, 0.8)) * (1 if t < LITTLE_B - 0.6 else 0)
    if t >= LITTLE_B - 0.6:
        u = 0.9 - 0.8 * ease_io(ramp(t, LITTLE_B - 0.6, 1.0))
    mx = x0 + (x1 - x0) * u
    poly(img, [(mx, y - 38), (mx - 22, y - 86), (mx + 22, y - 86)], C3(WHITE))
    blit(img, txf('AIR', BLUE, 40, 160), 260, y + 90)
    blit(img, txf('FUEL', YEL, 40, 160), 820, y + 90)
    chip_at(img, 540, 560, 'FUEL + AIR: RIGHT MIX', GREEN, t, MIX_B - 0.3, 34)
    chip_at(img, 540, 1150, 'TOO MUCH: WASTES GAS', RED, t, MUCH_B - 0.3, 32)
    if t >= LITTLE_B - 0.2:
        chip(img, 540, 1250, txf('TOO LITTLE: DAMAGE', RED, 32), RED, ramp(t, LITTLE_B - 0.2, 0.25), pop_k(t, DAMAGE_B))


# ------------------------------------------------------------------ 3 carburetor
def scene_carb(img, glow, t):
    cy = 850
    rrect(img, 120, cy - 70, 960, cy - 20, 10, C3(M_MID))
    rrect(img, 120, cy + 20, 960, cy + 70, 10, C3(M_MID))
    poly(img, [(380, cy - 20), (540, cy - 4), (700, cy - 20), (700, cy + 20), (540, cy + 4), (380, cy + 20)], C3(M_HI))
    rrect(img, 440, cy + 150, 640, cy + 260, 14, C3(DARK))
    rrect_outline(img, 440, cy + 150, 640, cy + 260, 14, C3(YEL), 4)
    line(img, 540, cy + 150, 540, cy + 4, C3(YEL, 0.6), 8)
    k = ramp(t, T['C'], 0.3)
    for j in range(7):
        u = ((t - T['C']) * 0.9 + j / 7.0) % 1.0
        arrow(img, 150 + 780 * u, cy - 0, 190 + 780 * u, cy, C3(WHITE, k * min(1, u * 5, (1 - u) * 5) * 0.8), 6, 16)
    if t >= SUCKED_C - 0.1:
        for j in range(9):
            u = ((t - SUCKED_C) * 1.0 + j / 9.0) % 1.0
            circle(img, 540 + 160 * u * (1 if u > 0.5 else 0) * 0 + 12 * math.sin(j) + 120 * max(0, u - 0.5) * 2, cy + 130 - 130 * min(1, u * 2), 8, C3(YEL, (1 - u * 0.5)))
    chip_at(img, 540, 560, 'CARBURETOR', ORANGE, t, OLD_C - 0.2, 34)
    chip_at(img, 540, 650, 'AIR FLOW SUCKS FUEL IN', BLUE, t, SUCKED_C - 0.3, 32)
    if t >= PRECISE_C - 0.5:
        kk = ramp(t, PRECISE_C - 0.5, 0.25)
        chip(img, 540, 1250, txf('NOT PRECISE', RED, 36), RED, kk, pop_k(t, PRECISE_C))
        red_x(img, 540, 1130, 60, kk)


# ------------------------------------------------------------------ 4 pump + rail + injectors
def scene_rail(img, glow, t):
    ry = 880
    rrect(img, 120, 1130, 300, 1260, 16, C3(DARK))
    rrect_outline(img, 120, 1130, 300, 1260, 16, C3(YEL), 5)
    blit(img, txf('TANK', YEL, 32, 150), 210, 1195)
    rrect(img, 330, ry - 24, 960, ry + 24, 12, C3(M_MID))
    rrect_outline(img, 330, ry - 24, 960, ry + 24, 12, C3(BLUE, ramp(t, RAIL_D - 0.1, 0.3)), 5)
    for x in (450, 640, 830):
        rrect(img, x - 26, ry + 24, x + 26, ry + 120, 8, C3(M_HI))
    pump(img, 210, 1020, t, ramp(t, PUMP_D - 0.1, 0.3))
    if t >= PUMP_D:
        f = ramp(t, PUMP_D, 0.3)
        flow(img, glow, [(210, 1130), (210, 1060)], t, 3, 180, YEL, 8, f, gk=0.4)
        flow(img, glow, [(210, 980), (210, ry), (940, ry)], t, 14, 300, YEL, 8, f, seed=2, gk=0.4)
    chip_at(img, 540, 560, 'FUEL FLOWS TO THE INJECTORS', CYAN, t, INJS_D - 0.3, 32)
    chip_at(img, 540, 1060, 'FUEL PUMP', BLUE, t, PUMP_D, 32)
    chip_at(img, 700, 740, 'FUEL RAIL', BLUE, t, RAIL_D, 32)
    if t >= PRESS_D - 0.4:
        v = 60 * ease_io(ramp(t, PRESS_D - 0.4, 0.8))
        readout(img, 640, 1180, '%d' % round(v), ORANGE, 'PSI: HIGH PRESSURE', 1.0, pop_k(t, PRESS_D, 0.4), hw=190)


# ------------------------------------------------------------------ 5 the injector valve
def scene_inj(img, glow, t):
    coil = ease_io(ramp(t, COIL_E - 0.1, 0.25))
    op = ease_io(ramp(t, OPENS_E - 0.1, 0.2))
    cx = 540
    rrect(img, cx - 90, 560, cx + 90, 880, 18, C3(M_DARK))
    rrect_outline(img, cx - 90, 560, cx + 90, 880, 18, C3(CYAN), 5)
    for j in range(6):
        y = 620 + 34 * j
        line(img, cx - 70, y, cx + 70, y, C3(mixc(COPPER, YEL, coil), 1.0), 8)
    circle(glow, cx, 720, 150, C3(YEL, 0.4 * coil), th=40, s=0.5)
    rrect(img, cx - 14, 750 + 0, cx + 14, 900 - 40 * op, 6, C3(M_HI))
    poly(img, [(cx - 90, 880), (cx + 90, 880), (cx + 12, 960), (cx - 12, 960)], C3(M_HI))
    if t >= OPENS_E - 0.1:
        injector_spray(img, glow, cx, 960, op, t)
    chip_at(img, 540, 520, 'TINY ELECTRIC VALVE', CYAN, t, VALVE_E - 0.2, 34)
    chip_at(img, 280, 1200, 'COIL ON', YEL, t, COIL_E, 32)
    chip_at(img, 800, 1200, 'VALVE OPENS', GREEN, t, OPENS_E, 32)
    chip_at(img, 540, 1290, 'FINE MIST', ORANGE, t, MIST_E, 34)


def injector_spray(img, glow, cx, ny, op, t):
    for j in range(18):
        u = (t * 2.8 + j / 18.0) % 1.0
        sp = (hsh(j, 9) - 0.5) * 2
        circle(img, cx + sp * 130 * u, ny + 260 * u, 7, C3(YEL, op * (1 - u * 0.6)))
    circle(glow, cx, ny + 70, 90, C3(YEL, 0.35 * op), th=30, s=0.5)


# ------------------------------------------------------------------ 6 computer + 2 ms
def scene_comp(img, glow, t):
    ecu(img, glow, 540, 640, 1.0)
    for j in range(3):
        line(img, 540, 700, 540, 790, C3(YEL, 0.5), 6)
    rrect(img, 140, 880, 940, 884, 2, C3(M_MID))
    # pulse train
    ph = (t * 1.4) % 1.0
    for j in range(5):
        x = 160 + 150 * j + 150 * (1 - ph) - 150
        if 150 < x < 900:
            rrect(img, x, 830, x + 28, 880, 4, C3(YEL))
    k = ramp(t, MS_F - 0.5, 0.3)
    if k > 0:
        blit(img, BIG['2 MS'], 540, 1030, opacity=k, scale=1.4 - 0.4 * k)
    chip_at(img, 540, 540, 'COMPUTER SETS THE TIME', YEL, t, COMP_F, 32)
    if t >= BLINK_F - 0.1:
        kb = ramp(t, BLINK_F - 0.1, 0.3)
        rrect(img, 140, 1170, 940, 1180, 5, C3(M_MID))
        rrect(img, 140, 1150, 140 + 760 * kb, 1200, 8, C3(BLUE, 0.9))
        chip(img, 540, 1260, txf('A BLINK = 300 MS', BLUE, 32), BLUE, kb, pop_k(t, BLINK_F))


# ------------------------------------------------------------------ 7 sensors
def scene_sens(img, glow, t):
    ecu(img, glow, 540, 880, 0.6 + 0.4 * math.sin(t * 6))
    box(img, 220, 640, 300, 90, BLUE, ramp(t, AIRS_G - 0.3, 0.3))
    box(img, 860, 640, 300, 90, ORANGE, ramp(t, EXH_G - 0.3, 0.3))
    if t >= AIRS_G - 0.3:
        blit(img, txf('AIR SENSOR', BLUE, 30, 260), 220, 640, opacity=ramp(t, AIRS_G - 0.3, 0.3))
        flow(img, glow, [(220, 685), (220, 880), (420, 880)], t, 7, 200, BLUE, 7, ramp(t, AIRS_G, 0.3), gk=0.3)
    if t >= EXH_G - 0.3:
        blit(img, txf('EXHAUST SENSOR', ORANGE, 28, 280), 860, 640, opacity=ramp(t, EXH_G - 0.3, 0.3))
        flow(img, glow, [(860, 685), (860, 880), (660, 880)], t, 7, 200, ORANGE, 7, ramp(t, EXH_G, 0.3), seed=4, gk=0.3)
    chip_at(img, 540, 540, 'SENSORS HELP', GREEN, t, SENS_G, 34)
    if t >= ADJ_G - 0.2:
        k = ramp(t, ADJ_G - 0.2, 0.3)
        arrow(img, 540, 940, 540, 1080, C3(YEL, k), 10, 26)
        chip(img, 540, 1180, txf('FUEL ADJUSTED NON-STOP', YEL, 34), YEL, k, pop_k(t, ADJ_G))
        injector(img, glow, 540, 1080, 0.0, t, 0.4)


# ------------------------------------------------------------------ 8 pedal -> longer pulses
def scene_pedal(img, glow, t):
    pr = ease_io(ramp(t, PEDAL_H - 0.1, 0.5))
    pedal(img, 200, 900, pr, 0.0, ramp(t, T['H'], 0.3))
    w = 30 + 120 * ease_io(ramp(t, LONGER_H - 0.2, 0.6))
    ph = (t * 2.0) % 1.0
    for j in range(3):
        x = 330 + 190 * j
        rrect(img, x, 930 - 16 - w * 0.0, x + w, 930 + 16, 8, C3(YEL))
    chip_at(img, 540, 540, 'PEDAL DOWN', ORANGE, t, PEDAL_H, 34)
    chip_at(img, 640, 1020, 'INJECTOR OPEN LONGER', YEL, t, LONGER_H - 0.2, 30)
    injector(img, glow, 700, 640, 0.4 + 0.6 * pr, t, 0.7, mist=0.5 + 0.5 * pr)
    chip_at(img, 300, 1220, 'BURNS FASTER', ORANGE, t, BURNS_H - 0.2, 30)
    chip_at(img, 760, 1220, 'MORE POWER', GREEN, t, POWER_H - 0.2, 30)
    chip_at(img, 540, 1290, 'LESS POLLUTION', GREEN, t, POLL_H - 0.3, 32)


# ------------------------------------------------------------------ 9 why it matters
def scene_tips(img, glow, t):
    for y, key, t0, col in ((640, 'SAVES GAS', SAVES_I - 0.2, GREEN), (860, 'CLEAN ENGINE', CLEAN_I - 0.3, CYAN),
                            (1080, 'GOOD FUEL = LONG LIFE', LASTS_I - 1.0, YEL)):
        k = ramp(t, t0, 0.3)
        if k <= 0:
            continue
        rrect(img, 120, y - 60, 960, y + 60, 24, C3(DARK, k))
        rrect_outline(img, 120, y - 60, 960, y + 60, 24, C3(col, k), 5)
        check(img, 200, y, 30, k)
        blit(img, txf(key, WHITE, 42, 640), 600, y + 2, opacity=k, scale=1 + 0.1 * pop_k(t, t0 + 0.2))


# ------------------------------------------------------------------ 10 teaser: hybrid
def scene_teaser(img, glow, t):
    cards = ease_out3(ramp(t, FOLLOW_S - 0.45, 0.35))
    gy = 980
    road_side(img, gy + 70, t * 300)
    car_side(img, glow, 540, gy, s=0.9, wang=t * 10, body=CYAN)
    if t >= HYB_K - 0.1:
        k = ramp(t, HYB_K - 0.1, 0.3)
        box(img, 300, 800, 190, 70, ORANGE, k)
        blit(img, txf('ENGINE', ORANGE, 30, 170), 300, 800, opacity=k)
    if t >= TWO_K - 0.1:
        k = ramp(t, TWO_K - 0.1, 0.3)
        box(img, 780, 800, 190, 70, GREEN, k)
        blit(img, txf('BATTERY', GREEN, 30, 170), 780, 800, opacity=k)
        circle(glow, 540, 900, 150, C3(GREEN, 0.3 * pop_k(t, TWO_K, 0.5)), th=40, s=0.5)
    if t >= NEXT_S - 0.1:
        blit(img, SPR_NEXT, W / 2, 1185, opacity=ease_out3((t - NEXT_S + 0.1) / 0.3))
    if cards > 0.01:
        kc = cards
        blit(img, txf('EVER RUN OUT OF GAS?', WHITE, 46, 980), 540, 512, opacity=kc)
        for x, key, col in ((298, 'NEVER', GREEN), (782, 'ONCE OR MORE', ORANGE)):
            rrect(img, x - 228, 560, x + 228, 650, 22, C3(DARK, kc))
            rrect_outline(img, x - 228, 560, x + 228, 650, 22, C3(col, kc), 4)
            if key == 'NEVER':
                check(img, x - 165, 605, 24, kc)
            else:
                red_x(img, x - 165, 605, 20, kc)
            blit(img, txf(key, WHITE, 42, 300), x + 30, 607, opacity=kc)
        blit(img, txf('COMMENT BELOW', M_LIGHT, 36), 540, 690, opacity=kc)


SCENES = [(0.0, scene_intro), (PART_S - 0.15, scene_title), (T['B'] - 0.15, scene_mix),
          (T['C'] - 0.15, scene_carb), (T['D'] - 0.15, scene_rail), (T['E'] - 0.15, scene_inj),
          (T['F'] - 0.15, scene_comp), (T['G'] - 0.15, scene_sens), (T['H'] - 0.15, scene_pedal),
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

