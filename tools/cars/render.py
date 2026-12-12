"""How Cars Work - Part 11: ABS.  python3 render.py stills t... | range a b out.mp4"""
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
STEER_A = ws('A', 'steer')
SLAM_A = ws('A', 'slam')
BRAKES_A = ws('A', 'brakes')
PART_S = ws('A', 'part')
BRAKE_B = ws('B', 'brake')
WET_B = ws('B', 'wet')
ICY_B = ws('B', 'icy')
LOCK_B = ws('B', 'lock')
LOCKED_B = ws('B', 'locked')
SLIDES_B = ws('B', 'slides')
SLIDING_B = ws('B', 'sliding')
CANT_B = ws('B', "can't")
STEER_B = ws('B', 'steer')
ABS_C = ws('C', 'abs')
STOPS_C = ws('C', 'stops')
WHEEL_C = ws('C', 'wheel')
SENSOR_C = ws('C', 'sensor')
TOOTHED_C = ws('C', 'toothed')
SPINS_C = ws('C', 'spins')
MAGNET_C = ws('C', 'magnet')
TOOTH_C = ws('C', 'tooth')
PULSE_C = ws('C', 'pulse')
COMPUTER_D = ws('D', 'computer')
N4_D = ws('D', '4')
HUNDREDS_D = ws('D', 'hundreds')
SECOND_D = ws('D', 'second')
ONE_E = ws('E', 'one')
SLOWS_E = ws('E', 'slows')
FASTER_E = ws('E', 'faster')
CAR_E = ws('E', 'car')
LOCK_E = ws('E', 'lock')
VALVES_F = ws('F', 'valves')
RELEASE_F = ws('F', 'release')
PRESSURE_F = ws('F', 'pressure')
SPIN_F = ws('F', 'spin')
SQUEEZE_F = ws('F', 'squeeze')
RELEASE_G = ws('G', 'release')
HOLD_G = ws('G', 'hold')
SQUEEZE_G = ws('G', 'squeeze')
N15_G = ws('G', '15')
BUZZ_G = ws('G', 'buzzing')
PEDAL_G = ws('G', 'pedal')
WORKS_H = ws('H', 'works')
ROLLING_H = ws('H', 'rolling')
GRIPS_H = ws('H', 'grips')
SLIDING_H = ws('H', 'sliding')
STOPS_H = ws('H', 'stops')
STRAIGHT_H = ws('H', 'straight')
STEER_H = ws('H', 'steer')
EMERG_I = ws('I', 'emergency')
STAMP_I = ws('I', 'stamp')
HARD_I = ws('I', 'hard')
KEEP_I = ws('I', 'keep')
PUSH_I = ws('I', 'pushing')
STEER_I = ws('I', 'steer')
DANGER_I = ws('I', 'danger')
NEXT_S = ws('K', 'next')
AIRBAGS_K = ws('K', 'airbags')
CRASH_K = ws('K', 'crash')
CUSHION_K = ws('K', 'cushion')
BLINK_K = ws('K', 'blink')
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
SPR_TITLE = fit(text_sprite([('PART 11: ', WHITE), ('ABS', YEL)], font(F_BLACK, 76)))


def badge(text, col=WHITE):
    return fit(text_sprite([(text, col)], font(F_XBOLD, 40), tracking=3))


BADGES = [(0.0, PART_S, badge('HOW CAN YOU STILL STEER?', YEL)),
          (PART_S, T['B'], badge('ANTI-LOCK BRAKES')),
          (T['B'], T['C'], badge('THE PROBLEM: LOCKED WHEELS', RED)),
          (T['C'], T['D'], badge('STEP 1: SPEED SENSOR', CYAN)),
          (T['D'], T['E'], badge('STEP 2: THE COMPUTER', BLUE)),
          (T['E'], T['F'], badge('STEP 3: DANGER SPOTTED', ORANGE)),
          (T['F'], T['G'], badge('STEP 4: VALVES', GREEN)),
          (T['G'], T['H'], badge('15 TIMES PER SECOND', YEL)),
          (T['H'], T['I'], badge('WHY IT WORKS', GREEN)),
          (T['I'], T['K'], badge('WHAT YOU SHOULD DO', ORANGE)),
          (T['K'], 1e9, badge('NEXT: AIRBAGS', CYAN))]
BIG = {k: fit(text_sprite([(k, c)], font(F_BLACK, 120), stroke=6, shadow=0.8), 980) for k, c in
       [('STEER?', YEL), ('LOCKED!', RED)]}
SPR_HEAD1 = fit(text_sprite([('ABS', YEL)], font(F_BLACK, 170), shadow=0.8))
SPR_HEAD2 = fit(text_sprite([('ANTI-LOCK BRAKES', WHITE)], font(F_BLACK, 80), shadow=0.8))
SPR_PART12 = fit(text_sprite([('PART 12: ', WHITE), ('AIRBAGS', YEL)], font(F_BLACK, 74)))
SPR_FOLLOW = fit(text_sprite([('FOLLOW FOR PART 12', (10, 14, 24))], font(F_BLACK, 54), shadow=0), 560)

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


# ------------------------------------------------------------------ 1 hook: emergency stop, swerve around a cone, MPH falling
def mph_hook(t):
    return 62 - 34 * ease_io(min(1.0, max(0.0, t - SLAM_A + 0.2) / 1.8))


def scene_intro(img, glow, t):
    v = mph_hook(t) / 62
    off = 900 * t * (0.55 + 0.45 * v)
    road_top(img, off)
    cy = 560 + 210 * (t + 0.4)
    cone(img, 540, cy)
    sw = ease_io(min(1.0, max(0.0, t - STEER_A + 0.5) / 1.1))
    dsw = math.sin(math.pi * sw) * (1.0 if t < STEER_A + 0.6 else 0.0)
    car_top(img, glow, 540 + 190 * sw, 1050, ang=0.22 * dsw, steer=0.45 * dsw, phase=off / 300,
            brake=ramp(t, SLAM_A - 0.1, 0.15))
    counter(img, 900, 640, mph_hook(t), YEL, 'MPH', 1.0, pop=pop_k(t, SLAM_A, 0.45))
    if t >= STEER_A - 0.1:
        k = ease_out3((t - STEER_A + 0.1) / 0.3)
        blit(img, BIG['STEER?'], 540, 1250, opacity=k, scale=1.5 - 0.5 * k)


# ------------------------------------------------------------------ 2 title
def scene_title(img, glow, t):
    k = ease_out3((t - PART_S + 0.1) / 0.3)
    blit(img, SPR_HEAD1, 540, 640, opacity=k, scale=2.0 - k)
    k2 = ease_out3((t - PART_S - 0.15) / 0.3)
    blit(img, SPR_HEAD2, 540, 790, opacity=k2, scale=2.0 - k2)
    pul = 1.0 if math.sin(t * 22) > 0 else 0.0
    brake_disc(img, glow, 540, 1090, 170, 5.0 * t, heat=0.3, clamp=pul)


# ------------------------------------------------------------------ 3 the problem: wheels lock, a sliding tyre can't steer
def lock_wang(t):
    return 9.0 * min(t, LOCK_B) - 9.0 * T['B']


def scene_lock(img, glow, t):
    k1 = 1 - eramp(t, SLIDES_B - 0.25, 0.35)
    k2 = 1 - k1

    def side(f):
        sp = 1 - 0.55 * ramp(t, BRAKE_B, 1.2)
        off = 700 * (t - T['B']) * sp
        road_side(f, 1060, off)
        for j in range(5):
            xx = (j * 260 - off * 1.0) % 1300 - 110
            rrect(f, xx, 1068, xx + 150, 1080, 6, C3(mixc(M_DARK, BLUE, 0.7 * ramp(t, WET_B, 0.3))))
            if ramp(t, ICY_B, 0.3) > 0:
                rrect(f, xx + 160, 1068, xx + 230, 1080, 6, C3(mixc(M_DARK, (210, 235, 255), 0.7 * ramp(t, ICY_B, 0.3))))
        if t >= LOCK_B:
            L = min(520, 600 * (t - LOCK_B))
            for u in (165, -165):
                skid(f, 540 + u * 1.3 - L, 1064, 1064, 1.0)
                line(f, 540 + u * 1.3 - L, 1062, 540 + u * 1.3, 1062, C3((8, 10, 14)), 12)
        car_side(f, glow, 540, 1060, 1.3, wang=lock_wang(t), pitch=0.05 * ramp(t, BRAKE_B, 0.3),
                 brake=ramp(t, BRAKE_B, 0.2), body=CYAN)
        if t >= LOCK_B:
            for u in (165, -165):
                red_x(f, 540 + u * 1.3, 1060 - 80, 34, ease_out3((t - LOCK_B) / 0.25))
        chip_at(f, 270, 640, 'WET', BLUE, t, WET_B)
        chip_at(f, 540, 640, 'ICY', (200, 230, 255), t, ICY_B)
        if t >= LOCK_B - 0.1:
            k = ease_out3((t - LOCK_B + 0.1) / 0.3)
            blit(f, BIG['LOCKED!'], 540, 1250, opacity=k, scale=1.5 - 0.5 * k)

    def top(f):
        road_top(f, 0, wet=1.0, ice=0.6)
        p = ease_io(ramp(t, SLIDES_B - 0.2, 2.2))
        y = 1150 - 400 * p
        for u in (-78, 78):
            skid(f, 540 + u, y + 100, 1345, 1.0)
        dashed(f, 540, 1000, 540, 660, C3(RED), th=8)
        arrow(f, 540, 700, 540, 600, C3(RED), 10)
        pts = [(540 + 260 * (1 - math.cos(a)), 960 - 360 * math.sin(a)) for a in np.linspace(0, 1.2, 14)]
        if t >= SLIDING_B:
            polyline(f, pts, C3(GREEN, 0.7), 6)
        car_top(f, glow, 540, y, steer=0.5 * ramp(t, SLIDING_B, 0.4), wcol=[RED] * 4, brake=1.0)
        if t >= CANT_B - 0.1:
            red_x(f, pts[-1][0], pts[-1][1], 46, ease_out3((t - CANT_B + 0.1) / 0.25))
        chip_at(f, 540, 1250, "CAN'T STEER", RED, t, STEER_B, 44)
    faded(img, k1, side)
    faded(img, k2, top)


# ------------------------------------------------------------------ 4 sensor: toothed ring spins past a magnet -> pulses
NT = 30
RCX, RCY, RR = 540, 930, 210


def ring_ang(t):
    return 2.2 * (t - T['C'])


def tooth_on(t):
    return (ring_ang(t) * NT / (2 * math.pi) + 0.25) % 1.0 < 0.45


def scene_sensor(img, glow, t):
    kr = ease_out3(ramp(t, WHEEL_C - 0.2, 0.4))
    kt = pop_k(t, TOOTHED_C, 0.6) + pop_k(t, TOOTH_C, 0.6)
    faded(img, kr, lambda f: gear(f, glow, RCX, RCY, RR, NT, ring_ang(t) - math.pi / 2, M_HI, glow_k=0.5 * kt))
    km = ease_out3(ramp(t, SENSOR_C - 0.2, 0.3))
    if km > 0.01:
        on = tooth_on(t)
        rrect(img, 500, 610, 580, 690, 12, C3(RED, km))
        rrect(img, 500, 650, 580, 690, 12, C3(BLUE, km))
        line(img, 580, 630, 760, 630, C3(M_LIGHT, km), 6)
        if on:
            circle(glow, 540, 690, 50, C3(YEL, 0.8 * km), s=0.5)
    chip_at(img, 800, 560, 'SPEED SENSOR', CYAN, t, SENSOR_C, 32)
    chip_at(img, 280, 560, 'TOOTHED RING', M_HI, t, TOOTHED_C, 32)
    chip_at(img, 540, 500, 'ABS', YEL, t, ABS_C, 44)
    kw = ease_out3(ramp(t, MAGNET_C - 0.1, 0.3))
    if kw > 0.01:
        rrect(img, 140, 1190, 940, 1330, 18, C3(DARK, kw))
        rrect_outline(img, 140, 1190, 940, 1330, 18, C3(YEL, kw), 4)
        pts = []
        for i in range(161):
            tau = t - 1.6 * (1 - i / 160)
            v = 1.0 if tooth_on(tau) and tau > MAGNET_C - 0.1 else 0.0
            pts.append((160 + 760 * i / 160, 1300 - 80 * v))
        polyline(img, pts, C3(YEL, kw), 5)
        if t >= PULSE_C - 0.1:
            blit(img, txf('PULSE', YEL, 34), 540, 1160, opacity=ramp(t, PULSE_C - 0.1, 0.25),
                 scale=1 + 0.3 * pop_k(t, PULSE_C))


# ------------------------------------------------------------------ 5+6 computer compares 4 wheels, one is about to lock
WH = [(220, 610), (860, 610), (220, 1110), (860, 1110)]


def wheel_v(i, t):
    if i == 0 and t >= SLOWS_E - 0.1:
        return 40 - 33 * ease_io(min(1.0, (t - SLOWS_E + 0.1) / 1.2))
    return 40.0


def wheel_a(i, t):
    a = 3.0 * (t - T['D'])
    if i == 0 and t > SLOWS_E - 0.1:
        a = 3.0 * (SLOWS_E - 0.1 - T['D']) + 3.0 * 0.4 * (t - SLOWS_E + 0.1)
    return a


def scene_ecu(img, glow, t):
    danger = ramp(t, SLOWS_E, 0.6)
    ke = ease_out3(ramp(t, COMPUTER_D - 0.2, 0.35))
    for i, (x, y) in enumerate(WH):
        col = RED if (i == 0 and danger > 0.5) else GREEN
        hl = pop_k(t, N4_D + 0.12 * i, 0.5)
        if ke > 0.01:
            path = [(x, y), (540, 860)]
            line(img, x, y, 540, 860, C3(mixc(M_DARK, col, 0.5), ke), 5)
            flow(img, glow, path, t, 4, 0.9, col, 7.0, ke, seed=i)
        wheel_icon(img, x, y, 70 * (1 + 0.2 * hl), wheel_a(i, t), col)
        counter(img, x, y + 135, wheel_v(i, t), col, 'MPH', ke)
    if ke > 0.01:
        ec = mixc(BLUE, ORANGE, danger)
        rrect(img, 400, 790, 680, 930, 22, C3(DARK, ke))
        rrect_outline(img, 400, 790, 680, 930, 22, C3(ec, ke), 6)
        blit(img, txf('ABS', ec, 54), 540, 845, opacity=ke)
        blit(img, txf('COMPUTER', M_LIGHT, 28), 540, 895, opacity=ke)
        if danger > 0.01 and math.sin(t * 16) > 0:
            circle(glow, 540, 860, 170, C3(ORANGE, 0.5 * danger), th=24, s=0.5)
    kh = ramp(t, HUNDREDS_D - 0.1, 0.25) * (1 - ramp(t, T['E'], 0.25))
    if kh > 0.01:
        chip(img, 540, 1000, txf('100s OF CHECKS / SECOND', BLUE, 32), BLUE, kh, pop_k(t, HUNDREDS_D))
    kc = ramp(t, CAR_E - 0.1, 0.25)
    if kc > 0.01:
        chip(img, 540, 1000, txf('CAR: 40 MPH', WHITE, 34), WHITE, kc * (1 - ramp(t, LOCK_E - 0.15, 0.2)), pop_k(t, CAR_E))
    chip_at(img, 540, 1000, 'ABOUT TO LOCK!', RED, t, LOCK_E, 40)
    chip_at(img, 540, 720, 'TOO SLOW!', RED, t, FASTER_E, 34)


# ------------------------------------------------------------------ 7 valves: release pressure, wheel spins up, squeeze again
def press_f(t):
    p = 1.0 - 0.85 * eramp(t, RELEASE_F, 0.35)
    return p + 0.85 * eramp(t, SQUEEZE_F, 0.3)


def wspeed_f(t):
    return 7 + 31 * eramp(t, SPIN_F - 0.2, 0.9) - 6 * eramp(t, SQUEEZE_F + 0.2, 0.8)


def scene_valve(img, glow, t):
    p = press_f(t)
    ang = sum(0.0 for _ in ()) + (t - T['F']) * 0.0
    # integrate wheel angle cheaply: speed ~ wspeed_f
    ang = 0.2 * (t - T['F']) + 0.11 * max(0.0, t - SPIN_F) ** 1.0 * 1.0 * (1 if t > SPIN_F else 0) * 28
    brake_disc(img, glow, 600, 900, 210, ang, heat=0.2 + 0.3 * p, clamp=1 - p)
    for j in (-1, 1):
        if p > 0.3:
            arrow(img, 600 + 300, 900 + j * 70, 600 + 220, 900 + j * 70, C3(RED, p), 10, 22)
    # pressure bar
    rrect(img, 120, 600, 200, 1200, 16, C3(DARK))
    rrect_outline(img, 120, 600, 200, 1200, 16, C3(RED), 4)
    rrect(img, 132, 1188 - 576 * p, 188, 1188, 10, C3(RED))
    blit(img, txf('PRESSURE', RED, 28), 160, 1240)
    kv = ease_out3(ramp(t, VALVES_F - 0.1, 0.3))
    if kv > 0.01:
        op = eramp(t, RELEASE_F, 0.3) * (1 - eramp(t, SQUEEZE_F, 0.25))
        circle(img, 160, 545, 38, C3(DARK, kv))
        circle(img, 160, 545, 38, C3(GREEN, kv), th=5)
        a = math.pi / 2 * (1 - op)
        line(img, 160 - 30 * math.cos(a), 545 - 30 * math.sin(a), 160 + 30 * math.cos(a), 545 + 30 * math.sin(a), C3(GREEN, kv), 8)
        blit(img, txf('VALVE', GREEN, 28), 285, 548, opacity=kv)
    counter(img, 880, 600, wspeed_f(t), GREEN if t > SPIN_F else RED, 'WHEEL MPH', 1.0, pop=pop_k(t, SPIN_F, 0.4))
    for t0, t1, txt, col in ((RELEASE_F, SPIN_F, 'RELEASE', GREEN), (SPIN_F, SQUEEZE_F, 'SPINS UP', CYAN),
                             (SQUEEZE_F, 1e9, 'SQUEEZE AGAIN', RED)):
        if t0 - 0.1 <= t < t1 - 0.05:
            chip(img, 600, 1240, txf(txt, col, 40), col, ramp(t, t0 - 0.1, 0.2), pop_k(t, t0))


# ------------------------------------------------------------------ 8 15 times per second, buzzing pedal
def abs_wave(tau):
    ph = (tau * 1.6) % 1.0
    if ph < 0.25:
        return 1.0 - ph / 0.25 * 0.8
    if ph < 0.5:
        return 0.2
    if ph < 0.65:
        return 0.2 + (ph - 0.5) / 0.15 * 0.8
    return 1.0


def scene_pulse(img, glow, t):
    kg = ease_out3(ramp(t, T['G'] - 0.1, 0.3))
    rrect(img, 120, 520, 960, 840, 20, C3(DARK, kg))
    rrect_outline(img, 120, 520, 960, 840, 20, C3(YEL, kg), 4)
    pts = [(150 + 780 * i / 160, 800 - 240 * abs_wave(t * 1.0 - 2.0 * (1 - i / 160))) for i in range(161)]
    polyline(img, pts, C3(YEL, kg), 6)
    circle(glow, pts[-1][0], pts[-1][1], 26, C3(YEL, 0.8 * kg), s=0.5)
    blit(img, txf('BRAKE PRESSURE (SLOW MOTION)', M_LIGHT, 26), 540, 548, opacity=kg)
    for x, t0, txt, col in ((220, RELEASE_G, 'RELEASE', GREEN), (540, HOLD_G, 'HOLD', CYAN), (860, SQUEEZE_G, 'SQUEEZE', RED)):
        chip_at(img, x, 910, txt, col, t, t0, 34)
    kn = ramp(t, N15_G - 0.1, 0.25)
    readout(img, 300, 1130, '15', YEL, 'PER SECOND', kn, pop_k(t, N15_G, 0.45))
    bz = ramp(t, BUZZ_G - 0.1, 0.2)
    sh = 9 * bz * (1 if math.sin(t * 90) > 0 else -1)
    pedal(img, 780, 1170, 0.8, sh, 1.0, YEL if bz > 0.5 else M_HI)
    if bz > 0.01:
        for j in (-1, 1):
            for r in (120, 150):
                pts2 = [(780 + j * r + 8 * math.sin(i * 1.6 + t * 30), 1110 + i * 12) for i in range(10)]
                polyline(img, pts2, C3(YEL, bz * 0.8), 4)
    chip_at(img, 780, 1290, 'BUZZ!', YEL, t, PEDAL_G, 34)


# ------------------------------------------------------------------ 9 why: rolling grips better -> straight stop + steering
def scene_grip(img, glow, t):
    k1 = 1 - eramp(t, STOPS_H - 0.3, 0.35)

    def bars(f):
        kr = ease_out3(ramp(t, ROLLING_H - 0.2, 0.3))
        ks = ease_out3(ramp(t, SLIDING_H - 0.2, 0.3))
        for x, kk, rot, col, g, txt in ((300, kr, True, GREEN, 1.0, 'ROLLING'), (780, ks, False, RED, 0.7, 'SLIDING')):
            if kk <= 0.01:
                continue
            wheel_icon(f, x, 700, 110, 4.0 * t if rot else 0.3, col)
            line(f, x - 170, 812, x + 170, 812, C3(M_LIGHT, kk), 5)
            if not rot:
                for j in range(3):
                    line(f, x - 40 - 60 * j, 822, x - 90 - 60 * j, 822, C3(M_MID, kk), 8)
            blit(f, txf(txt, col, 42), x, 880, opacity=kk)
            gk = ease_out3(ramp(t, GRIPS_H - 0.1, 0.6)) * kk
            rrect(f, x - 60, 1260 - 300, x + 60, 1260, 14, C3(DARK, kk))
            rrect(f, x - 48, 1248 - 276 * g * gk, x + 48, 1248, 10, C3(col, kk))
            blit(f, txf('GRIP', M_LIGHT, 30), x, 1295, opacity=kk)
        if t >= GRIPS_H:
            check(f, 300, 560, 40, ramp(t, GRIPS_H, 0.25))
            red_x(f, 780, 560, 34, ease_out3((t - SLIDING_H) / 0.25) if t > SLIDING_H else 0)

    def top(f):
        p = ease_io(ramp(t, STOPS_H - 0.3, 2.6))
        road_top(f, 900 * p, wet=1.0, ice=0.6)
        sw = ease_io(ramp(t, STEER_H - 0.3, 1.0))
        cy = 520 + 330 * p
        cone(f, 540, cy)
        car_top(f, glow, 540 + 190 * sw, 1100, ang=0.2 * math.sin(math.pi * sw), steer=0.4 * math.sin(math.pi * sw),
                phase=p * 3, brake=1.0, wcol=[GREEN] * 4)
        chip_at(f, 540, 1290, 'STRAIGHT STOP', GREEN, t, STRAIGHT_H, 36)
        if t >= STEER_H - 0.1:
            check(f, 820, 560, 40, ramp(t, STEER_H, 0.25))
    faded(img, k1, bars)
    faded(img, 1 - k1, top)


# ------------------------------------------------------------------ 10 what to do: stamp, keep pushing, steer
def scene_tips(img, glow, t):
    for y, t0, txt, col in ((500, STAMP_I, '1  STAMP HARD', ORANGE), (590, KEEP_I, '2  KEEP PUSHING', YEL),
                            (680, STEER_I, '3  STEER AROUND', GREEN)):
        chip_at(img, 540, y, txt, col, t, t0, 36)
    off = 700 * (t - T['I']) * (1 - 0.5 * ramp(t, STAMP_I, 1.5))
    road_top(img, off, y0=760, y1=1345)
    sw = ease_io(ramp(t, STEER_I - 0.3, 1.1))
    cy = 700 + 320 * ramp(t, T['I'], DANGER_I + 0.6 - T['I'])
    cone(img, 540, cy, ramp(t, T['I'], 0.4))
    car_top(img, glow, 540 + 190 * sw, 1180, ang=0.2 * math.sin(math.pi * sw), steer=0.4 * math.sin(math.pi * sw), s=0.75,
            phase=off / 300, brake=ramp(t, STAMP_I, 0.15))
    pr = eramp(t, STAMP_I - 0.05, 0.2)
    sh = 6 * pr * (1 if math.sin(t * 90) > 0 else -1) * (1 if t > PUSH_I else 0)
    pedal(img, 120, 1100, pr, sh, 1.0, ORANGE if pr > 0.5 else M_HI)
    if t >= DANGER_I - 0.1:
        check(img, 960, 1100, 36, ramp(t, DANGER_I, 0.25))


# ------------------------------------------------------------------ 11 teaser: airbags
def scene_teaser(img, glow, t):
    cards = ease_out3(ramp(t, FOLLOW_S - 0.45, 0.35))
    circle(img, 540, 900, 180, C3(M_DARK))
    circle(img, 540, 900, 180, C3(M_HI), th=26)
    for a in (math.pi / 2, math.pi * 7 / 6, -math.pi / 6):
        line(img, 540, 900, 540 + 165 * math.cos(a), 900 + 165 * math.sin(a), C3(M_HI), 22)
    circle(img, 540, 900, 55, C3(M_MID))
    if t >= CRASH_K:
        shake = 10 * pop_k(t, CRASH_K, 0.4) * math.sin(t * 80)
        r = 165 * ease_out3(min(1.0, (t - CUSHION_K + 0.1) / 0.18)) if t >= CUSHION_K - 0.1 else 0
        if r > 2:
            circle(img, 540 + shake, 905, r, C3((236, 240, 248)))
            circle(img, 540 + shake, 905, r, C3(M_LIGHT), th=6)
            circle(glow, 540, 905, r + 20, C3(WHITE, 0.25), th=30, s=0.5)
        circle(glow, 540, 900, 260, C3(RED, 0.6 * pop_k(t, CRASH_K, 0.5)), th=40, s=0.5)
    if cards < 0.99:
        chip_at(img, 860, 640, 'CRASH', RED, t, CRASH_K, 34) if cards < 0.01 else None
        if t >= BLINK_K - 0.1 and cards < 0.01:
            chip(img, 540, 1110, txf('FASTER THAN A BLINK', YEL, 36), YEL, ramp(t, BLINK_K - 0.1, 0.25), pop_k(t, BLINK_K))
    if t >= NEXT_S - 0.1 and t < BLINK_K - 0.1 or cards > 0.01:
        blit(img, SPR_PART12, W / 2, 1185, opacity=ease_out3((t - NEXT_S + 0.1) / 0.3))
    if cards > 0.01:
        kc = cards
        blit(img, txf('EVER FELT THE PEDAL BUZZ?', WHITE, 46, 980), 540, 512, opacity=kc)
        for x, key, col in ((298, 'YES', GREEN), (782, 'NEVER', ORANGE)):
            rrect(img, x - 228, 560, x + 228, 650, 22, C3(DARK, kc))
            rrect_outline(img, x - 228, 560, x + 228, 650, 22, C3(col, kc), 4)
            if key == 'YES':
                check(img, x - 165, 605, 24, kc)
            else:
                red_x(img, x - 165, 605, 20, kc)
            blit(img, txf(key, WHITE, 46, 300), x + 30, 607, opacity=kc)
        blit(img, txf('COMMENT BELOW', M_LIGHT, 36), 540, 690, opacity=kc)


SCENES = [(0.0, scene_intro), (PART_S - 0.15, scene_title), (T['B'] - 0.15, scene_lock),
          (T['C'] - 0.15, scene_sensor), (T['D'] - 0.15, scene_ecu),
          (T['F'] - 0.15, scene_valve), (T['G'] - 0.15, scene_pulse), (T['H'] - 0.15, scene_grip),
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
