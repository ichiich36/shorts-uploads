"""How Cars Work - Part 7: Suspension.  python3 render.py stills t... | range a b out.mp4"""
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
OUTRO = max(2.0, 63.5 - TL.duration)   # voice ends at 63.2 s -> 2 s visual outro with the comment cards (> 62 s, TikTok pays > 1 min)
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

# --- word times (every visual event is keyed to the spoken word)
BOUNCING_A = ws('A', 'bouncing')
BUMP_A = ws('A', 'bump')
PART_S = ws('A', 'part')
TWO_S = ws('B', 'two')
PRESSED_S = ws('B', 'pressed')
ROAD_S = ws('B', 'road')
GRIP_S = ws('B', 'grip')
BODY_B = ws('B', 'body')
CALM_S = ws('B', 'calm')
SPRING_C = ws('C', 'spring')
HIT_S = ws('C', 'hit')
BUMP_C = ws('C', 'bump')
WHEEL_C = ws('C', 'wheel')
JUMPS_S = ws('C', 'jumps')
COIL_S = ws('C', 'coil')
SQUEEZE_S = ws('C', 'squeezes')
STORES_S = ws('C', 'stores')
ENERGY_C = ws('C', 'energy')
BARELY_S = ws('C', 'barely')
GIVES_S = ws('D', 'gives')
BACK_S = ws('D', 'back')
ALONE_S = ws('D', 'alone')
BOUNCING_D = ws('D', 'bouncing')
ONCE_D = ws('D', 'once')
SECOND_S = ws('D', 'second')
SHOCK_S = ws('E', 'shock')
DAMPER_E = ws('E', 'damper')
INSIDE_S = ws('E', 'inside')
PISTON_S = ws('E', 'piston')
OIL_S = ws('E', 'oil')
TINY_S = ws('E', 'tiny')
HOLES_S = ws('E', 'holes')
RESIST_S = ws('F', 'resistance')
HEAT_S = ws('F', 'heat')
WARM_S = ws('F', 'warm')
ONE_F = ws('F', 'one')
REBOUND_S = ws('F', 'rebound')
SETTLES_S = ws('F', 'settles')
PUSH_G = ws('G', 'push')
HARD_S = ws('G', 'hard')
IF_S = ws('G', 'if')
ONCE_G = ws('G', 'once')
TWICE_S = ws('G', 'twice')
WORN_S = ws('G', 'worn')
FRONT_S = ws('H', 'front')
COMBINE_S = ws('H', 'combine')
WRAPS_S = ws('H', 'wraps')
AROUND_S = ws('H', 'around')
MACP_S = ws('H', 'macpherson')
STRUT_S = ws('H', 'strut')
NAMED_S = ws('H', 'named')
TURBO_S = ws('K', 'turbocharger')
SPUN_S = ws('K', 'spun')
EXHAUST_S = ws('K', 'exhaust')
NUM_S = ws('K', '100000')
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
SPR_TITLE = fit(text_sprite([('PART 7: ', WHITE), ('SUSPENSION', YEL)], font(F_BLACK, 76)))


def badge(text, col=WHITE):
    return fit(text_sprite([(text, col)], font(F_XBOLD, 40), tracking=3))


BADGES = [(0.0, PART_S, badge('BUMPY ROAD · CALM CAR?', YEL)),
          (PART_S, T['B'], badge('FROM THE ROAD TO YOUR SEAT')),
          (T['B'], T['C'], badge('TWO JOBS: GRIP AND A CALM BODY', CYAN)),
          (T['C'], T['D'], badge('STEP 1: THE SPRING', YEL)),
          (T['D'], T['E'], badge('SPRINGS ALONE KEEP BOUNCING', RED)),
          (T['E'], T['F'], badge('STEP 2: THE DAMPER', CYAN)),
          (T['F'], T['G'], badge('BOUNCING → HEAT', ORANGE)),
          (T['G'], T['H'], badge('QUICK CHECK: THE PUSH TEST', GREEN)),
          (T['H'], T['K'], badge('BOTH IN ONE: THE STRUT', YEL)),
          (T['K'], 1e9, badge('NEXT: TURBOCHARGER', CYAN))]
BIG = {k: fit(text_sprite([(k, c)], font(F_BLACK, 130), stroke=6, shadow=0.8), 980) for k, c in
       [('WHY?', YEL), ('+', WHITE)]}
SPR_HEAD1 = fit(text_sprite([('THE', WHITE)], font(F_BLACK, 110), shadow=0.8))
SPR_HEAD2 = fit(text_sprite([('SUSPENSION', YEL)], font(F_BLACK, 112), shadow=0.8))
SPR_PART8 = fit(text_sprite([('PART 8: ', WHITE), ('TURBOCHARGER', YEL)], font(F_BLACK, 74)))
SPR_FOLLOW = fit(text_sprite([('FOLLOW FOR PART 8', (10, 14, 24))], font(F_BLACK, 54), shadow=0))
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
             aura=0.0, hl=(0.0, 0.0)):
    """Side view, facing right. gy = ground line, pitch > 0 = nose down."""
    R = 62 * s
    wy = gy - R
    ca, sa = math.cos(pitch), math.sin(pitch)

    def Q(u, v):
        x, y = u * s, -v * s
        return (cx + x * ca - y * sa, wy + body_dy + x * sa + y * ca)
    if aura > 0.01:
        circle(glow, cx, wy - 50 * s, 290 * s, C3(YEL, 0.35 * aura), s=0.5)
    poly(img, [Q(u, v) for u, v in CAR_BODY], C3(CYAN))
    poly(img, [Q(u, v) for u, v in CAR_WIN1], C3(DARK))
    poly(img, [Q(u, v) for u, v in CAR_WIN2], C3(DARK))
    a, b = Q(-5, 22), Q(-5, 96)
    line(img, a[0], a[1], b[0], b[1], C3(mixc(CYAN, DARK, 0.4)), 3)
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


# ------------------------------------------------------------------ suspension parts
def coil(img, x, y0, y1, r, n, col, th=9, k=1.0, part='all'):
    """Coil spring from y0 (top) to y1 (bottom), side view; the back half of each turn is darker."""
    N = max(8, int(n * 22))
    pts = [(x + r * math.sin(2 * math.pi * n * i / N), y0 + (y1 - y0) * i / N, math.cos(2 * math.pi * n * i / N))
           for i in range(N + 1)]
    for want in (('back', 'front') if part == 'all' else (part,)):
        for i in range(N):
            a, b = pts[i], pts[i + 1]
            front = (a[2] + b[2]) > 0
            if front != (want == 'front'):
                continue
            line(img, a[0], a[1], b[0], b[1], C3(col if front else mixc(col, DARK, 0.55), k), th)


def damper(img, glow, x, y_top, y_bot, k=1.0, heat=0.0, hl=0.0, tube=160, hw=28):
    """Damper (shock absorber), side view: rod from the body, tube on the wheel side."""
    ty = y_bot - tube
    line(img, x, y_top, x, ty + 8, C3(M_HI, k), 12)
    rrect(img, x - hw, ty, x + hw, y_bot, 10, C3(mixc(M_MID, ORANGE, heat), k))
    rrect_outline(img, x - hw, ty, x + hw, y_bot, 10, C3(mixc(M_HI, ORANGE, heat), k), 3)
    rrect(img, x - hw - 6, y_top - 4, x + hw + 6, y_top + 8, 4, C3(M_LIGHT, k))
    if hl > 0.01:
        circle(glow, x, (y_top + y_bot) / 2, 130, C3(CYAN, 0.5 * hl), th=16, s=0.5)


def env_lift(x, R, hfun, n=24):
    """Height of a wheel centre (radius R) rolling over the profile hfun, centred at x."""
    best = 0.0
    for i in range(-n, n + 1):
        dx = R * 0.95 * i / n
        best = max(best, hfun(x + dx) - (R - math.sqrt(R * R - dx * dx)))
    return best


def imp(tau, a, f=1.3, z=0.35):
    if tau <= 0:
        return 0.0
    w = 2 * math.pi * f
    return a * math.exp(-z * w * tau) * math.sin(w * math.sqrt(1 - z * z) * tau)


# ------------------------------------------------------------------ chain: bump -> body (persistent progress row)
CHAIN = ['BUMP', 'WHEEL', 'SPRING', 'DAMPER', 'BODY']
CH_COL = [ORANGE, WHITE, YEL, CYAN, CYAN]
CH_LBL_T = [HIT_S, WHEEL_C, COIL_S, ALONE_S, BARELY_S - 0.35]
CH_VALS = [[(BUMP_C, 'HITS', ORANGE)],
           [(JUMPS_S, 'JUMPS', WHITE)],
           [(SQUEEZE_S, 'SQUEEZES', YEL)],
           [(ALONE_S, 'NONE', RED), (SHOCK_S + 0.3, 'ADDED', GREEN), (HEAT_S, 'HEAT', ORANGE)],
           [(BARELY_S, 'CALM', GREEN), (BOUNCING_D, 'BOUNCES', RED), (SETTLES_S, 'CALM', GREEN)]]
CH_X = [120, 330, 540, 750, 960]
CH_Y = 522
CH_LSPR = [text_sprite([(a, M_LIGHT)], font(F_XBOLD, 22), tracking=2, shadow=0.3) for a in CHAIN]
CH_T0, CH_T1 = T['C'] - 0.15, T['G'] - 0.15
_chv = {}


def ch_val(text, col):
    if (text, col) not in _chv:
        _chv[(text, col)] = fit(text_sprite([(text, col)], font(F_BLACK, 38), shadow=0.5), 170)
    return _chv[(text, col)]


def chain_alpha(t):
    if t < CH_T0 or t > CH_T1 + 0.3:
        return 0.0
    return min(1.0, (t - CH_T0) / 0.3) * (1.0 if t < CH_T1 else max(0.0, 1 - (t - CH_T1) / 0.3))


def draw_chain(img, t):
    glow_list = []
    for i, x in enumerate(CH_X):
        k = ramp(t, CH_LBL_T[i] - 0.1, 0.25)
        vals = [v for v in CH_VALS[i] if v[0] - 0.1 <= t]
        kv = ramp(t, CH_VALS[i][0][0] - 0.1, 0.25) if vals else 0.0
        col = vals[-1][2] if vals else CH_COL[i]
        rrect(img, x - 96, CH_Y - 46, x + 96, CH_Y + 46, 16, C3(DARK))
        rrect_outline(img, x - 96, CH_Y - 46, x + 96, CH_Y + 46, 16, C3(mixc(M_DARK, col, max(0.5 * k, kv))), 3 + 2 * kv)
        if i > 0:
            cx_ = x - 105
            poly(img, [(cx_ - 6, CH_Y - 11), (cx_ + 7, CH_Y), (cx_ - 6, CH_Y + 11)], C3(mixc(M_DARK, col, max(0.6 * k, kv))))
        if k > 0.01:
            blit(img, CH_LSPR[i], x, CH_Y - 21 * ease_io(kv), opacity=k)
        if kv > 0.01:
            tv, txt, c = vals[-1]
            pop = pop_k(t, tv, 0.45)
            blit(img, ch_val(txt, c), x, CH_Y + 16, opacity=kv, scale=1 + 0.25 * pop)
            if pop > 0.01:
                glow_list.append((x, c, pop))
    return glow_list


# ------------------------------------------------------------------ 1 intro + 2 jobs: car with visible springs on a bumpy road
GY_I, S_I, V_I = 1180, 1.25, 640.0
XF_I, XR_I = 540 + 165 * S_I, 540 - 165 * S_I
BMP_X0, BMP_DX, BMP_HW, BMP_H = XF_I + 20, 448.0, 64.0, 34.0
HITS_F = [(BMP_X0 + BMP_DX * k - XF_I) / V_I for k in range(40)]
HITS_R = [(BMP_X0 + BMP_DX * k - XR_I) / V_I for k in range(40)]


def road_h_i(x, t):
    h = 0.0
    off = V_I * t
    for k in range(40):
        d = x - (BMP_X0 + BMP_DX * k - off)
        if abs(d) < BMP_HW:
            h = max(h, BMP_H * math.cos(math.pi * d / (2 * BMP_HW)) ** 2)
    return h


def car_springs(img, glow, t, press=0.0, calm=0.0):
    gy, s, cx = GY_I, S_I, 540
    road_side(img, gy, t * V_I)
    off = V_I * t
    for k in range(40):
        xb = BMP_X0 + BMP_DX * k - off
        if -80 < xb < W + 80:
            pts = [(xb + dx, gy - BMP_H * math.cos(math.pi * dx / (2 * BMP_HW)) ** 2) for dx in range(-64, 65, 4)]
            poly(img, pts + [(xb + 64, gy + 2), (xb - 64, gy + 2)], C3(M_DARK))
            polyline(img, pts, C3(M_MID), 4)
    bf = sum(imp(t - h, 3.0) for h in HITS_F if h < t)
    br = sum(imp(t - h, 3.0) for h in HITS_R if h < t)
    dy, pitch = -(bf + br), -(bf - br) * 0.002
    R = 62 * s
    wy = gy - R
    ca, sa = math.cos(pitch), math.sin(pitch)

    def Q(uu, v):
        return (cx + s * (uu * ca + v * sa), wy + dy + s * (uu * sa - v * ca))
    if calm > 0.01:
        circle(glow, cx, wy - 60 * s, 300 * s, C3(CYAN, 0.3 * calm), th=30, s=0.5)
    poly(img, [Q(a, b) for a, b in CAR_BODY], C3(CYAN))
    poly(img, [Q(a, b) for a, b in CAR_WIN1], C3(DARK))
    poly(img, [Q(a, b) for a, b in CAR_WIN2], C3(DARK))
    hx, hy = Q(256, 64)
    circle(img, hx, hy, 9 * s, C3(YEL))
    tx_, ty_ = Q(-260, 70)
    rrect(img, tx_ - 7 * s, ty_ - 12 * s, tx_ + 7 * s, ty_ + 12 * s, 3, C3((110, 30, 34)))
    for uu in (165, -165):
        x = cx + uu * s
        y = wy - env_lift(x, R, lambda xx: road_h_i(xx, t), 12)
        mx, my = Q(uu, 128)
        pts = [(x + (0 if j in (0, 10) else (15 * s if j % 2 else -15 * s)), y + (my - y) * j / 10) for j in range(11)]
        polyline(img, pts, C3(YEL), 6)
        wheel_icon(img, x, y, R, -t * V_I / R, M_HI)
        if press > 0.01:
            line(img, x - 44, gy + 4, x + 44, gy + 4, C3(GREEN, press), 8)
            circle(glow, x, gy, 70, C3(GREEN, 0.5 * press), th=24, s=0.5)
            for sd in (-1, 1):
                ax = x + sd * (R + 24)
                arrow(img, ax, gy - 120, ax, gy - 16, C3(GREEN, press), 8, 22)
    if calm > 0.01:
        dashed(img, 130, 898, 950, 898, C3(CYAN, calm), 4, 18, 12)


def scene_intro(img, glow, t):
    car_springs(img, glow, t)
    n = sum(1 for h in HITS_F if h <= t)
    last = max([h for h in HITS_F if h <= t], default=-9)
    counter(img, 330, 640, n, ORANGE, 'BUMPS', 1.0, pop=pop_k(t, last, 0.3))
    counter(img, 750, 640, 0, GREEN, 'BOUNCES', 1.0)
    if t >= BOUNCING_A - 0.1:
        k = ease_out3((t - BOUNCING_A + 0.1) / 0.3)
        blit(img, BIG['WHY?'], 540, 800, opacity=k, scale=1.5 - 0.5 * k)


def job_card(img, glow, x, y, num, text, col, k, kt, pop):
    if k <= 0.01:
        return
    c = mixc(M_DARK, col, max(0.45, kt))
    rrect(img, x - 222, y - 52, x + 222, y + 52, 22, C3(DARK, k))
    rrect_outline(img, x - 222, y - 52, x + 222, y + 52, 22, C3(c, k), 4)
    circle(img, x - 166, y, 32, C3(c, k))
    blit(img, tx(num, DARK, 44), x - 166, y + 2, opacity=k)
    if kt > 0.01:
        blit(img, tx(text, WHITE, 44), x + 32, y + 2, opacity=kt, scale=1 + 0.15 * pop)
    if pop > 0.01:
        circle(glow, x, y, 210, C3(col, 0.45 * pop), th=20, s=0.5)


def scene_jobs(img, glow, t):
    car_springs(img, glow, t, press=eramp(t, PRESSED_S - 0.1, 0.3), calm=eramp(t, BODY_B - 0.1, 0.3))
    k = ease_out3(ramp(t, TWO_S - 0.1, 0.3))
    job_card(img, glow, 300, 640, '1', 'GRIP', GREEN, k, ease_out3(ramp(t, GRIP_S - 0.1, 0.3)), pop_k(t, GRIP_S, 0.4))
    job_card(img, glow, 780, 640, '2', 'CALM BODY', CYAN, k, ease_out3(ramp(t, CALM_S - 0.1, 0.3)), pop_k(t, CALM_S, 0.4))


def scene_title(img, glow, t):
    k = ease_out3((t - PART_S + 0.1) / 0.3)
    blit(img, SPR_HEAD1, 540, 690, opacity=k, scale=2.0 - k)
    k2 = ease_out3((t - PART_S - 0.15) / 0.3)
    blit(img, SPR_HEAD2, 540, 850, opacity=k2, scale=2.0 - k2)
    u = t - PART_S
    wy = 1198 - 50 * max(0.0, math.sin(2 * math.pi * 1.1 * u)) ** 3
    line(img, 330, 1270, 750, 1270, C3(M_MID), 5)
    rrect(img, 400, 978, 680, 1022, 16, C3(CYAN))
    coil(img, 540, 1030, wy - 84, 34, 5.0, YEL, 8)
    rrect(img, 488, 1022, 592, 1030, 3, C3(M_LIGHT))
    rrect(img, 488, wy - 84, 592, wy - 76, 3, C3(M_LIGHT))
    line(img, 540, wy - 76, 540, wy, C3(M_HI), 12)
    wheel_icon(img, 540, wy, 70, -u * 5, M_HI)


# ------------------------------------------------------------------ 3-5 quarter car: bump (slow motion), spring, bouncing, damper
QX, QR, QGY, QBY = 540, 110, 1300, 790
SPX, DPX = 380, 700
QH, QPL, QRL = 95.0, 60.0, 70.0
_DK = [(11.0, -560.0), (14.55, -215.0), (15.45, -100.0), (20.9, 100.0), (21.6, 215.0), (22.3, 470.0),
       (45.0, 470.0 + 520.0 * 22.7)]
_DF = PchipInterpolator([a for a, b in _DK], [b for a, b in _DK])


def q_d(t):
    return float(_DF(min(max(t, 11.0), 45.0)))


def q_bump(x):
    a = abs(x)
    if a <= QPL:
        return QH
    if a >= QPL + QRL:
        return 0.0
    return QH * math.cos(math.pi * (a - QPL) / QRL / 2) ** 2


def q_lift(t):
    return env_lift(q_d(t), QR, q_bump)


A_B, F_B, ZETA = 55.0, 1.0, 0.35          # springs only: ~1 bounce per second; damper: zeta 0.35
W_B = 2 * math.pi * F_B
T_B0 = BACK_S - 0.25 / F_B                # first bounce peaks exactly on 'back'
T_DAMP = SHOCK_S + 0.3
_PH = W_B * (T_DAMP - T_B0)
_Z0, _V0 = A_B * math.sin(_PH), A_B * W_B * math.cos(_PH)
_WD = W_B * math.sqrt(1 - ZETA ** 2)


def q_body(t):
    """Body height (px, + = up)."""
    if t < T_B0:
        return 7.0 * math.sin(math.pi * (t - 15.0) / (T_B0 - 15.0)) if 15.0 < t else 0.0
    if t < T_DAMP:
        return A_B * math.sin(W_B * (t - T_B0))
    tau = t - T_DAMP
    return math.exp(-ZETA * W_B * tau) * (_Z0 * math.cos(_WD * tau) + (_V0 + ZETA * W_B * _Z0) / _WD * math.sin(_WD * tau))


_tg = np.arange(T_B0, T_DAMP + 4.0, 0.004)
_bg = np.array([q_body(x) for x in _tg])
PEAKS = [float(_tg[i]) for i in range(1, len(_tg) - 1) if _bg[i] > _bg[i - 1] and _bg[i] >= _bg[i + 1] and _bg[i] > 0.25 * A_B]


def quarter(img, glow, t, w, b, dk=0.0, hl_s=0.0, hl_d=0.0, hl_b=0.0):
    d = q_d(t)
    poly(img, [(0, QGY), (W, QGY), (W, QGY + 80), (0, QGY + 80)], C3(M_DARK))
    line(img, 0, QGY, W, QGY, C3(M_MID), 4)
    o = d % 150
    for x0 in range(-150, W + 300, 150):
        xx = x0 - o
        rrect(img, xx, QGY + 36, xx + 80, QGY + 46, 4, C3(M_LIGHT))
    xb = QX - d
    hw = QPL + QRL
    if -hw - 20 < xb < W + hw + 20:
        pts = [(xb + dx, QGY - q_bump(dx)) for dx in np.linspace(-hw, hw, 41)]
        poly(img, pts + [(xb + hw, QGY + 2), (xb - hw, QGY + 2)], C3(M_MID))
        polyline(img, pts, C3(M_LIGHT), 4)
    wy = QGY - QR - w
    by = QBY - b
    bb, bt = by + 60, wy - 14
    if hl_s > 0.01:
        circle(glow, SPX, (bb + bt) / 2, 120, C3(YEL, 0.55 * hl_s), th=16, s=0.5)
    coil(img, SPX, bb + 10, bt - 10, 36, 6.5, YEL, 9)
    rrect(img, SPX - 50, bb, SPX + 50, bb + 10, 4, C3(M_LIGHT))
    rrect(img, SPX - 50, bt - 10, SPX + 50, bt, 4, C3(M_LIGHT))
    if dk > 0.01:
        damper(img, glow, DPX, bb, bt, dk, 0.0, hl_d)
    wheel_icon(img, QX, wy, QR, -d / QR, M_HI)
    rrect(img, 320, wy - 14, 760, wy + 14, 12, C3(M_MID))
    rrect_outline(img, 320, wy - 14, 760, wy + 14, 12, C3(M_HI), 3)
    circle(img, QX, wy, 24, C3(M_HI))
    if hl_b > 0.01:
        circle(glow, 540, by, 330, C3(CYAN, 0.35 * hl_b), th=24, s=0.5)
    rrect(img, 300, by - 60, 780, by + 60, 26, C3(CYAN))
    blit(img, tx('BODY', DARK, 46), 540, by + 2)
    return wy, by, bb, bt


def energy_bar(img, x, y0, y1, f, k):
    rrect(img, x - 26, y0, x + 26, y1, 14, C3(DARK, k))
    rrect_outline(img, x - 26, y0, x + 26, y1, 14, C3(M_MID, k), 3)
    if f > 0.01:
        top = y1 - 6 - (y1 - y0 - 12) * min(1.0, f)
        rrect(img, x - 18, top, x + 18, y1 - 6, 10, C3(YEL, k))
    blit(img, UNIT['STORED'], x, y1 + 30, opacity=k)
    blit(img, UNIT['ENERGY'], x, y1 + 58, opacity=k)


def scene_quarter(img, glow, t):
    w, b = q_lift(t), q_body(t)
    dk = ease_out3(ramp(t, SHOCK_S - 0.1, 0.35))
    hl_s = max(pop_k(t, SPRING_C, 0.8), pop_k(t, SQUEEZE_S, 0.8))
    hl_d = max(pop_k(t, SHOCK_S + 0.2, 0.8), pop_k(t, DAMPER_E, 0.8))
    hl_b = max(pop_k(t, BARELY_S, 0.8), pop_k(t, BOUNCING_D, 0.6))
    wy, by, bb, bt = quarter(img, glow, t, w, b, dk, hl_s, hl_d, hl_b)
    # slow motion tag while the wheel crosses the bump
    ks = ramp(t, HIT_S - 0.35, 0.3) * (1 - ramp(t, GIVES_S - 0.45, 0.3))
    chip(img, 200, 650, tx('SLOW MOTION', M_LIGHT, 34), M_MID, ks)
    # wheel lift: rest line + arrow
    kw = ramp(t, JUMPS_S - 0.15, 0.3) * (1 - ramp(t, GIVES_S, 0.4))
    if kw > 0.01:
        y0 = QGY - QR
        dashed(img, 252, y0, 336, y0, C3(YEL, kw), 4, 12, 8)
        if y0 - wy > 10:
            arrow(img, 292, y0, 292, wy, C3(YEL, kw), 8, 22)
    # stored energy (spring squeezed) -> given back
    ke = ramp(t, STORES_S - 0.3, 0.3) * (1 - ramp(t, BACK_S + 0.3, 0.3))
    if ke > 0.01:
        f = max(0.0, w - b) / QH
        energy_bar(img, 930, 860, 1130, f * f * 1.05, ke)
        if f > 0.2 and t < GIVES_S:
            circle(glow, 930, 1000, 90, C3(YEL, 0.35 * ke * min(1.0, f)), th=16, s=0.5)
    # the body barely moves
    kb = ramp(t, BARELY_S - 0.15, 0.3) * (1 - ramp(t, GIVES_S, 0.4))
    if kb > 0.01:
        dashed(img, 236, QBY - 62, 844, QBY - 62, C3(GREEN, kb), 4, 16, 10)
        chip(img, 540, 668, tx('BARELY MOVES', GREEN, 34), GREEN, kb, pop_k(t, BARELY_S))
    # energy back: spring pushes the body up
    kg = ramp(t, GIVES_S - 0.1, 0.3) * (1 - ramp(t, ALONE_S - 0.45, 0.3))
    if kg > 0.01:
        arrow(img, 292, bt - 40, 292, bb + 6, C3(CYAN, kg), 10, 28)
        chip(img, 200, 650, tx('ENERGY BACK', CYAN, 34), CYAN, kg, pop_k(t, GIVES_S))
    # springs only: bouncing, ~1 per second
    ka = ease_out3(ramp(t, ALONE_S - 0.1, 0.3)) * (1 - ramp(t, SHOCK_S - 0.2, 0.3))
    chip(img, 200, 650, tx('SPRINGS ONLY', RED, 34), RED, ka, pop_k(t, ALONE_S))
    kc = ramp(t, T_B0 + 0.1, 0.25)
    if kc > 0.01:
        n = sum(1 for p in PEAKS if p <= t)
        last = max([p for p in PEAKS if p <= t], default=-9)
        col = RED if t < T_DAMP + 0.4 else GREEN
        counter(img, 165, 900, n, col, 'BOUNCES', kc, pop=pop_k(t, last, 0.3))
        k1 = ramp(t, ONCE_D - 0.1, 0.3) * (1 - ramp(t, T_DAMP, 0.4))
        if k1 > 0.01:
            blit(img, UNIT['≈ 1 PER SECOND'], 165, 982, opacity=k1 * kc)


# ------------------------------------------------------------------ 6 inside the damper: piston, oil, tiny holes -> heat
CUT_X0, CUT_X1, CUT_Y0, CUT_Y1 = 410, 670, 700, 1250
HOLES = (470, 540, 610)
P_T = 1.9


def yp(t):
    return 975 + 150 * math.sin(2 * math.pi * (t - INSIDE_S) / P_T)


def vp(t):
    return 150 * 2 * math.pi / P_T * math.cos(2 * math.pi * (t - INSIDE_S) / P_T)


def thermo(img, glow, x, y0, y1, f, k):
    col = mixc(BLUE, RED, f)
    rrect(img, x - 22, y0, x + 22, y1, 22, C3(DARK, k))
    rrect_outline(img, x - 22, y0, x + 22, y1, 22, C3(M_HI, k), 4)
    for j in range(5):
        yy = y0 + 40 + j * (y1 - y0 - 80) / 4
        line(img, x + 30, yy, x + 48, yy, C3(M_MID, k), 4)
    top = y1 - (y1 - y0 - 24) * (0.12 + 0.88 * f)
    rrect(img, x - 11, top, x + 11, y1 + 10, 10, C3(col, k))
    circle(img, x, y1 + 30, 40, C3(col, k))
    circle(img, x, y1 + 30, 40, C3(M_HI, k), th=4)
    if f > 0.2:
        circle(glow, x, y1 + 30, 80, C3(RED, 0.45 * f * k), th=24, s=0.5)


def scene_inside(img, glow, t):
    heat = ease_io(ramp(t, HEAT_S - 0.7, 1.8))
    oil = mixc(mixc(DARK, OILC, 0.6), mixc(DARK, (244, 110, 44), 0.8), heat)
    y, v = yp(t), vp(t)
    mag = min(1.0, abs(v) / 420.0)
    wall = mixc(M_MID, ORANGE, heat)
    circle(img, 540, 628, 24, C3(M_LIGHT), th=10)
    circle(img, 540, CUT_Y1 + 46, 24, C3(M_LIGHT), th=10)
    rrect(img, 528, CUT_Y1 + 8, 552, CUT_Y1 + 24, 4, C3(M_LIGHT))
    if heat > 0.01:
        circle(glow, 540, 975, 300, C3(ORANGE, 0.4 * heat), th=50, s=0.5)
    rrect(img, CUT_X0 - 14, CUT_Y0 - 14, CUT_X1 + 14, CUT_Y1 + 14, 30, C3(wall))
    rrect(img, CUT_X0, CUT_Y0, CUT_X1, CUT_Y1, 22, C3(oil))
    rrect(img, 500, CUT_Y0 - 22, 580, CUT_Y0 + 6, 6, C3(M_HI))
    rrect(img, 528, 650, 552, y - 20, 6, C3(M_LIGHT))
    direc = -1 if v > 0 else 1                    # oil is squeezed through the holes against the motion
    jc = mixc(OILC, YEL, 0.55)
    for hx in HOLES:
        for j in range(7):
            s = (t * 2.4 + j / 7 + hx * 0.013) % 1.0
            yy = y + direc * (28 + 120 * s)
            if CUT_Y0 + 10 < yy < CUT_Y1 - 10:
                circle(img, hx + 7 * math.sin(s * 8 + j * 1.7), yy, 4 + 8 * (1 - s), C3(mixc(oil, jc, mag * (1 - 0.6 * s))))
    rrect(img, CUT_X0 + 6, y - 24, CUT_X1 - 6, y + 24, 8, C3(M_HI))
    for hx in HOLES:
        rrect(img, hx - 8, y - 24, hx + 8, y + 24, 3, C3(mixc(oil, jc, mag)))
    if pop_k(t, HOLES_S, 0.6) > 0.01:
        for hx in HOLES:
            circle(glow, hx, y, 34, C3(YEL, 0.6 * pop_k(t, HOLES_S, 0.6)), th=10, s=0.5)
    # resistance: the oil pushes back against every move
    kr = ramp(t, RESIST_S - 0.1, 0.3)
    if kr > 0.01 and mag > 0.12:
        sg = 1 if v > 0 else -1
        a = kr * min(1.0, mag * 1.5)
        arrow(img, 362, y - sg * 70, 362, y + sg * 70, C3(WHITE, a), 10, 26)
        arrow(img, 718, y + sg * 70, 718, y - sg * 70, C3(RED, a), 10, 26)
    # heat
    if heat > 0.01:
        for x0 in (300, 790):
            for j in range(3):
                pts = [(x0 + (j - 1) * 24 + 9 * math.sin(yy * 0.035 + t * 7 + j * 2), yy) for yy in range(1150, 760, -20)]
                polyline(img, pts, C3(ORANGE, heat * 0.55), 4)
    kt = ease_out3(ramp(t, HEAT_S - 0.4, 0.35))
    if kt > 0.01:
        thermo(img, glow, 900, 780, 1090, heat, kt)
    kw = ease_out3(ramp(t, WARM_S - 0.1, 0.3))
    chip(img, 900, 1205, tx('WARM', ORANGE, 40), ORANGE, kw, pop_k(t, WARM_S))


# ------------------------------------------------------------------ 7 springs only vs with damper: one gentle rebound
GX0, GX1, GY0, GY1, GZ = 130, 950, 690, 1230, 960
A_G = 190.0
_WG = 2 * math.pi
_WDG = _WG * math.sqrt(1 - ZETA ** 2)
TAU_RB = (math.atan2(_WDG, ZETA * _WG) + math.pi) / _WDG


def g_x(tau):
    return GX0 + 40 + (GX1 - GX0 - 80) * tau / 4.0


def z_spr(tau):
    return A_G * math.sin(_WG * tau) * math.exp(-0.04 * tau)


def z_dmp(tau):
    return A_G * (_WG / _WDG) * math.exp(-ZETA * _WG * tau) * math.sin(_WDG * tau)


def scene_graph(img, glow, t):
    x0 = g_x(0)
    rrect(img, GX0, GY0, GX1, GY1, 28, C3(DARK))
    rrect_outline(img, GX0, GY0, GX1, GY1, 28, C3(M_DARK), 3)
    line(img, x0, GY0 + 60, x0, GY1 - 40, C3(M_MID), 4)
    dashed(img, x0, GZ, GX1 - 30, GZ, C3(M_MID), 3, 14, 10)
    blit(img, UNIT['BODY HEIGHT'], x0 + 104, GY0 + 36)
    blit(img, UNIT['TIME'], GX1 - 74, GZ + 28)
    line(img, 600, GY0 + 38, 650, GY0 + 38, C3(GREY), 5)
    blit(img, tx('SPRINGS ONLY', GREY, 28), 760, GY0 + 40)
    line(img, 600, GY0 + 80, 650, GY0 + 80, C3(CYAN), 8)
    blit(img, tx('WITH DAMPER', CYAN, 28), 755, GY0 + 82)
    r = ramp(t, ONE_F - 0.05, (SETTLES_S + 0.25) - (ONE_F - 0.05))
    tm = 4.0 * r
    n = max(2, int(200 * r))
    p1 = [(g_x(tm * i / n), GZ - z_spr(tm * i / n)) for i in range(n + 1)]
    p2 = [(g_x(tm * i / n), GZ - z_dmp(tm * i / n)) for i in range(n + 1)]
    for i in range(0, n, 2):
        line(img, p1[i][0], p1[i][1], p1[i + 1][0], p1[i + 1][1], C3(GREY), 5)
    polyline(img, p2, C3(CYAN), 8)
    circle(img, p1[-1][0], p1[-1][1], 9, C3(GREY))
    circle(img, p2[-1][0], p2[-1][1], 11, C3(CYAN))
    circle(glow, p2[-1][0], p2[-1][1], 26, C3(CYAN, 0.7), s=0.5)
    kr = ease_out3(ramp(t, REBOUND_S - 0.1, 0.3))
    if kr > 0.01:
        rx, ry = g_x(TAU_RB), GZ - z_dmp(TAU_RB)
        circle(img, rx, ry, 30 + 10 * pop_k(t, REBOUND_S, 0.4), C3(YEL, kr), th=5)
        line(img, rx, ry + 32, rx, GY1 - 92, C3(YEL, kr), 3)
        chip(img, max(rx, 330), GY1 - 58, tx('1 GENTLE REBOUND', YEL, 32), YEL, kr, pop_k(t, REBOUND_S))
    ks = ease_out3(ramp(t, SETTLES_S - 0.1, 0.3))
    if ks > 0.01:
        chip(img, g_x(3.0), GZ - 64, tx('SETTLED ✓', GREEN, 36), GREEN, ks, pop_k(t, SETTLES_S))


# ------------------------------------------------------------------ 8 push test: good dampers (1 rebound) vs worn (keeps bouncing)
GY_A, GY_B, S_P, TH0, F_P = 930, 1270, 0.85, 0.085, 1.3
Z_OK, Z_WORN = 0.35, 0.06
T_REL = IF_S - 0.15


def push_th(t, zeta):
    t_on = PUSH_G - 0.05
    if t < t_on:
        return 0.0
    if t < T_REL:
        return TH0 * ease_io((t - t_on) / 0.45)
    tau = t - T_REL
    w = 2 * math.pi * F_P
    q = math.sqrt(1 - zeta * zeta)
    return TH0 * math.exp(-zeta * w * tau) * (math.cos(w * q * tau) + zeta / q * math.sin(w * q * tau))


def rebounds(zeta):
    w = 2 * math.pi * F_P
    wd = w * math.sqrt(1 - zeta * zeta)
    out, m = [], 1
    while m < 40:
        tau = m * math.pi / wd
        if math.exp(-zeta * w * tau) > 0.15:
            out.append(T_REL + tau)
        m += 2
    return out


RB_OK, RB_WORN = rebounds(Z_OK), rebounds(Z_WORN)


def push_car(img, glow, t, gy, zeta, rb, verdict):
    road_side(img, gy, 0.0)
    th = push_th(t, zeta)
    s = S_P
    car_side(img, glow, 540, gy, s=s, pitch=th, body_dy=165 * s * math.sin(th))
    wy = gy - 62 * s
    hx = 540 + 200 * s * math.cos(th) + 96 * s * math.sin(th)
    hy = wy + 165 * s * math.sin(th) + 200 * s * math.sin(th) - 96 * s * math.cos(th)
    kp = ramp(t, PUSH_G - 0.2, 0.25) * (1 - ramp(t, T_REL, 0.25))
    if kp > 0.01:
        up = 110 * ramp(t, T_REL, 0.3)
        arrow(img, hx, hy - 170 - up, hx, hy - 12 - up, C3(YEL, kp), 14, 36)
        blit(img, tx('PUSH', YEL, 40), hx + 100, hy - 100 - up, opacity=kp)
        if pop_k(t, HARD_S, 0.4) > 0.01:
            circle(glow, hx, hy, 60, C3(YEL, 0.6 * pop_k(t, HARD_S, 0.4)), th=16, s=0.5)
    kc = ramp(t, T_REL - 0.05, 0.25)
    if kc > 0.01:
        n = sum(1 for p in rb if p <= t)
        last = max([p for p in rb if p <= t], default=-9)
        counter(img, 905, gy - 125, n, GREEN if zeta > 0.2 else RED, 'BOUNCES', kc, pop=pop_k(t, last, 0.3))
    if verdict:
        tv, spr, col = verdict
        kv = ease_out3(ramp(t, tv - 0.1, 0.3))
        chip(img, 168, gy - 125, spr, col, kv, pop_k(t, tv), h=38)


def scene_push(img, glow, t):
    push_car(img, glow, t, GY_A, Z_OK, RB_OK, (ONCE_G, tx('OK ✓', GREEN, 44), GREEN))
    push_car(img, glow, t, GY_B, Z_WORN, RB_WORN, (WORN_S, tx('WORN?', RED, 44), RED))


# ------------------------------------------------------------------ 9 the MacPherson strut: spring wrapped around the damper
SX0, DX0 = 320, 760
ST_TOP, ST_SU, ST_SL, ST_BOT, ST_TUBE = 772, 806, 1072, 1214, 236


def scene_strut(img, glow, t):
    kc = ease_out3(ramp(t, T['H'] - 0.15, 0.3)) * (1 - eramp(t, COMBINE_S - 0.3, 0.35))
    if kc > 0.01:
        faded(img, kc, lambda f: (road_side(f, 1150, 0.0), car_side(f, glow, 540, 1150, s=1.15)))
        fx, fy = 540 + 165 * 1.15, 1150 - 62 * 1.15
        pf = 0.6 + 0.4 * math.sin((t - FRONT_S) * 8) if t >= FRONT_S - 0.1 else 0.0
        if pf > 0.01:
            circle(glow, fx, fy, 95, C3(YEL, 0.6 * pf * kc), th=22, s=0.5)
            circle(img, fx, fy, 84, C3(YEL, kc * min(1.0, ramp(t, FRONT_S - 0.1, 0.25))), th=6)
            chip(img, fx, 760, tx('UP FRONT', YEL, 36), YEL, kc * ramp(t, FRONT_S - 0.1, 0.25), pop_k(t, FRONT_S))
            arrow(img, fx, 800, fx, fy - 96, C3(YEL, kc * ramp(t, FRONT_S - 0.1, 0.25)), 8, 22)
    kp = ease_out3(ramp(t, COMBINE_S - 0.2, 0.35))
    if kp <= 0.01:
        return
    f = ease_io(ramp(t, WRAPS_S - 0.1, AROUND_S + 0.4 - (WRAPS_S - 0.1)))
    sx, dx = SX0 + (540 - SX0) * f, DX0 + (540 - DX0) * f
    comp = 30 * max(0.0, math.sin(2 * math.pi * 0.9 * (t - AROUND_S - 0.6))) ** 2 if t > AROUND_S + 0.6 else 0.0
    bot = ST_BOT - comp
    sl = ST_SL - comp
    hl = pop_k(t, MACP_S, 0.8)
    if hl > 0.01:
        circle(glow, 540, 1000, 260, C3(YEL, 0.45 * hl), th=30, s=0.5)
    # damper (rod + tube + knuckle) and spring (back half behind the damper, front half in front)
    coil(img, sx, ST_SU + 8, sl - 8, 58, 5.5, YEL, 10, kp, 'back')
    ty = bot - ST_TUBE
    line(img, dx, ST_TOP, dx, ty + 10, C3(M_HI, kp), 14)
    rrect(img, dx - 30, ty, dx + 30, bot, 12, C3(M_MID, kp))
    rrect_outline(img, dx - 30, ty, dx + 30, bot, 12, C3(M_HI, kp), 3)
    poly(img, [(dx - 34, bot - 4), (dx + 34, bot - 4), (dx + 52, bot + 46), (dx - 20, bot + 46)], C3(M_LIGHT, kp))
    circle(img, dx + 16, bot + 46, 26, C3(M_HI, kp))
    circle(img, dx + 16, bot + 46, 10, C3(DARK, kp))
    rrect(img, dx - 70, ST_TOP - 10, dx + 70, ST_TOP + 6, 6, C3(M_LIGHT, kp))
    coil(img, sx, ST_SU + 8, sl - 8, 58, 5.5, YEL, 10, kp, 'front')
    rrect(img, sx - 72, ST_SU, sx + 72, ST_SU + 10, 4, C3(M_LIGHT, kp))
    rrect(img, sx - 72, sl - 10, sx + 72, sl, 4, C3(M_LIGHT, kp))
    kl = kp * (1 - ramp(t, WRAPS_S, 0.3))
    if kl > 0.01:
        blit(img, tx('SPRING', YEL, 38), sx, 1296, opacity=kl)
        blit(img, tx('DAMPER', CYAN, 38), dx, 1296, opacity=kl)
        blit(img, BIG['+'], 540, 1000, opacity=kl, scale=0.6 + 0.4 * ease_out3(ramp(t, COMBINE_S, 0.3)))
    km = ease_out3(ramp(t, MACP_S - 0.1, 0.3))
    if km > 0.01:
        blit(img, tx('MACPHERSON STRUT', YEL, 54), 540, 1318, opacity=km, scale=1 + 0.15 * pop_k(t, MACP_S))
    kn = ease_out3(ramp(t, NAMED_S - 0.1, 0.3))
    chip(img, 540, 680, tx('NAMED AFTER EARLE S. MACPHERSON', WHITE, 30), YEL, kn, pop_k(t, NAMED_S))


# ------------------------------------------------------------------ 10 teaser: turbocharger (spun by exhaust gas, > 100,000 rpm)
TB_X, TB_Y, TB_R = 540, 905, 150
_tk = np.arange(T['K'] - 0.5, DUR + 0.2, 1 / 600)
_rf = np.clip((_tk - (SPUN_S - 0.3)) / (NUM_S - SPUN_S + 0.3), 0, 1)
_rf = _rf * _rf * (3 - 2 * _rf)
_om = 1.2 + 8.0 * _rf
_an = np.cumsum(_om) / 600


def scene_teaser(img, glow, t):
    ang = float(np.interp(t, _tk, _an))
    rf = float(np.interp(t, _tk, _rf))
    ke = ease_out3(ramp(t, T['K'] - 0.1, 0.4))
    # exhaust duct into the bottom of the housing
    rrect(img, 20, TB_Y + TB_R - 6, TB_X, TB_Y + TB_R + 66, 20, C3(M_DARK))
    rrect_outline(img, 20, TB_Y + TB_R - 6, TB_X, TB_Y + TB_R + 66, 20, C3(M_MID), 4)
    for j in range(18):
        s = (t * (0.35 + 1.1 * rf) + j / 18) % 1.0
        x = 40 + (TB_X - 60) * s
        y = TB_Y + TB_R + 30 + 14 * math.sin(j * 2.3 + t * 3)
        circle(img, x, y, 9 + 6 * abs(math.sin(j * 1.7)), C3(mixc(EXH, ORANGE, 0.35 + 0.5 * rf), ke * (0.35 + 0.65 * math.sin(math.pi * s))))
    kx = ease_out3(ramp(t, EXHAUST_S - 0.1, 0.3))
    if kx > 0.01:
        blit(img, tx('EXHAUST GAS →', ORANGE, 32), 210, TB_Y + TB_R - 40, opacity=kx, scale=1 + 0.15 * pop_k(t, EXHAUST_S))
    # housing + spinning turbine wheel
    circle(img, TB_X, TB_Y, TB_R + 30, C3(M_DARK))
    circle(img, TB_X, TB_Y, TB_R + 30, C3(M_MID), th=12)
    circle(img, TB_X, TB_Y, TB_R + 4, C3(mixc(DARK, M_MID, 0.4 * rf)))
    nb = 11
    for j in range(nb):
        a0 = -ang + j * 2 * math.pi / nb
        bp = [(TB_X + TB_R * (0.22 + 0.76 * u) * math.cos(a0 - 0.6 * u * u), TB_Y + TB_R * (0.22 + 0.76 * u) * math.sin(a0 - 0.6 * u * u))
              for u in np.linspace(0, 1, 9)]
        polyline(img, bp, C3(mixc(M_HI, ORANGE, 0.3), 1 - 0.45 * rf), 10)
    circle(img, TB_X, TB_Y, TB_R * 0.24, C3(M_LIGHT))
    circle(img, TB_X, TB_Y, TB_R * 0.1, C3(DARK))
    if rf > 0.05:
        circle(glow, TB_X, TB_Y, TB_R + 40, C3(ORANGE, 0.45 * rf), th=24, s=0.5)
    # rpm readout
    kr = ease_out3(ramp(t, SPUN_S - 0.4, 0.3))
    if kr > 0.01:
        rx, ry = 890, 905
        rrect(img, rx - 128, ry - 62, rx + 128, ry + 62, 18, C3(DARK, kr))
        rrect_outline(img, rx - 128, ry - 62, rx + 128, ry + 62, 18, C3(YEL, kr), 4)
        if t >= NUM_S - 0.05:
            blit(img, fit(tx('100,000+', YEL, 54), 230), rx, ry - 12, opacity=kr, scale=1 + 0.3 * pop_k(t, NUM_S, 0.4))
        else:
            v = int(round(100000 * rf / 100.0)) * 100
            blit(img, fit(tx(f'{v:,}', WHITE, 54), 230), rx, ry - 12, opacity=kr)
        blit(img, UNIT['RPM'], rx, ry + 36, opacity=kr)
    if t >= TURBO_S - 0.1:
        blit(img, SPR_PART8, W / 2, 1185, opacity=ease_out3((t - TURBO_S + 0.1) / 0.3))
    kc = ease_out3(ramp(t, FOLLOW_S - 0.45, 0.35))
    if kc > 0.01:
        blit(img, tx('SOFT OR SPORTY RIDE?', WHITE), 540, 512, opacity=kc)
        for x, key, col, soft in ((298, 'SOFT & COMFY', BLUE, True), (782, 'FIRM & SPORTY', ORANGE, False)):
            rrect(img, x - 228, 560, x + 228, 650, 22, C3(DARK, kc))
            rrect_outline(img, x - 228, 560, x + 228, 650, 22, C3(col, kc), 4)
            coil(img, x - 186, 576, 634, 16, 3.0 if soft else 6.0, col, 5, kc)
            blit(img, fit(tx(key, WHITE), 330), x + 30, 607, opacity=kc)
        blit(img, tx('COMMENT BELOW', M_LIGHT, 36), 540, 690, opacity=kc)


SCENES = [(0.0, scene_intro), (PART_S - 0.15, scene_title), (T['B'] - 0.15, scene_jobs),
          (T['C'] - 0.15, scene_quarter), (INSIDE_S - 0.15, scene_inside), (ONE_F - 0.15, scene_graph),
          (T['G'] - 0.15, scene_push), (T['H'] - 0.15, scene_strut), (T['K'] - 0.15, scene_teaser)]
FADE = 0.25


def _spring_mid(t):
    w, b = q_lift(t), q_body(t)
    return (SPX - 36, ((QBY - b + 60) + (QGY - QR - w - 14)) / 2)


def _damper_mid(t):
    w = q_lift(t)
    return (DPX + 28, QGY - QR - w - 14 - 80)


LABELS = [('COIL SPRING', YEL, 172, 1010, _spring_mid, SPRING_C, GIVES_S - 0.35),
          ('SHOCK ABSORBER', CYAN, 850, 1236, _damper_mid, SHOCK_S, DAMPER_E - 0.05),
          ('DAMPER', YEL, 850, 1236, _damper_mid, DAMPER_E, INSIDE_S - 0.45),
          ('PISTON', WHITE, 200, 975, lambda t: (CUT_X0 + 10, yp(t)), PISTON_S, RESIST_S - 0.35),
          ('OIL', ORANGE, 880, 1180, lambda t: (CUT_X1 - 16, 1190), OIL_S, RESIST_S - 0.35),
          ('TINY HOLES', YEL, 860, 812, lambda t: (HOLES[2] + 4, yp(t) - 6), TINY_S, RESIST_S - 0.35)]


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
