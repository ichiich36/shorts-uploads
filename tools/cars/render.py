"""How Cars Work - Part 5: The Brakes.  python3 render.py stills t... | range a b out.mp4"""
import math
import os
import subprocess
import sys
import cv2
import numpy as np
from PIL import Image
import script as S
from common import *

_tl = S.load_timeline('timeline.json')
TL = S.Timeline(_tl['words'], _tl['duration'])
OUTRO = 2.5                     # voice ends at 61.5 s -> visual outro keeps the video > 62 s (TikTok pays > 1 min)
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
PADC = (150, 110, 80)

# --- word times (every visual event is keyed to the spoken word)
FOOT_S = ws('A', 'foot')
STOP_S = ws('A', 'stop')
TON_S = ws('A', 'two-ton')
CAR_A = ws('A', 'car')
PART_S = ws('A', 'part')
SIXTY_S = ws('B', 'sixty')
ENERGY_S = ws('B', 'energy')
LIFT_S = ws('B', 'lift')
TWELVE_S = ws('B', 'twelve')
STORIES_S = ws('B', 'stories')
BRAKES_B = ws('B', 'brakes')
HEAT_B = ws('B', 'heat')
STARTS_S = ws('C', 'starts')
PEDAL_S = ws('C', 'pedal')
LEVER_S = ws('C', 'lever')
MULT_S = ws('C', 'multiplies')
PUSH_S = ws('C', 'push')
FOUR_S = ws('C', 'four')
BOOSTER_S = ws('C', 'booster')
AGAIN_S = ws('C', 'again')
PUSHES_S = ws('D', 'pushes')
MASTER_S = ws('D', 'master')
FLUID_S = ws('D', 'fluid')
BARELY_S = ws('D', 'barely')
PRESSURE_D = ws('D', 'pressure')
EVERY_S = ws('D', 'every')
CIRCUITS_S = ws('E', 'circuits')
LEAK_S = ws('E', 'leak')
CANT_S = ws('E', "can't")
ALL_S = ws('E', 'all')
CALIPER_F = ws('F', 'caliper')
WIDER_S = ws('F', 'wider')
SAME_S = ws('F', 'same')
MORE_S = ws('F', 'more')
FIFTY_S = ws('F', 'fifty')
TONS_S = ws('F', 'tons')
CLAMPS_S = ws('G', 'clamps')
PADS_S = ws('G', 'pads')
DISC_S = ws('G', 'disc')
SPINS_S = ws('G', 'spins')
FRICTION_S = ws('G', 'friction')
HEAT_G = ws('G', 'heat')
SLOWS_S = ws('G', 'slows')
FRONT_H = ws('H', 'front')
SEVENTY_S = ws('H', 'seventy')
WEIGHT_S = ws('H', 'weight')
SHIFTS_S = ws('H', 'shifts')
STOP_H = ws('H', 'stop')
FRONT2_H = ws('H', 'front', 2)
BIGGER_S = ws('H', 'bigger')
STEER_S = ws('K', 'steering')
WHEELS_K = ws('K', 'wheels')
POINT_S = ws('K', 'point')
SAMEWAY_S = ws('K', 'same')
TURN_S = ws('K', 'turn')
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
SPR_TITLE = fit(text_sprite([('PART 5: ', WHITE), ('THE BRAKES', YEL)], font(F_BLACK, 76)))


def badge(text, col=WHITE):
    return fit(text_sprite([(text, col)], font(F_XBOLD, 40), tracking=3))


BADGES = [(0.0, PART_S, badge('ONE FOOT · TWO TONS?', YEL)),
          (PART_S, T['B'], badge('FROM YOUR FOOT TO FOUR WHEELS')),
          (T['B'], T['C'], badge('THE PROBLEM: HUGE ENERGY', ORANGE)),
          (T['C'], BOOSTER_S, badge('STEP 1: THE PEDAL IS A LEVER', YEL)),
          (BOOSTER_S, T['D'], badge('STEP 2: THE BOOSTER', YEL)),
          (T['D'], T['E'], badge('STEP 3: HYDRAULIC PRESSURE', BLUE)),
          (T['E'], T['F'], badge('SAFETY: TWO SEPARATE CIRCUITS', GREEN)),
          (T['F'], T['G'], badge('STEP 4: A MUCH WIDER PISTON', YEL)),
          (T['G'], T['H'], badge('STEP 5: PADS SQUEEZE THE DISC', ORANGE)),
          (T['H'], T['K'], badge('THE FRONT DOES MOST OF THE WORK', CYAN))]
TXT = {k: text_sprite([(k, c)], font(F_BLACK, 46), shadow=0.6) for k, c in
       [('1 FOOT', WHITE), ('ENERGY', YEL), ('HEAT', ORANGE), ('LEVER', YEL), ('BOOSTER', ORANGE),
        ('50 LB', YEL), ('200 LB', ORANGE), ('800 LB', ORANGE), ('4,000 LB', RED), ('BARELY COMPRESSES', BLUE),
        ('CIRCUIT 1', BLUE), ('CIRCUIT 2', GREEN), ('LEAK!', RED), ('STILL BRAKES', GREEN), ('WEIGHT', WHITE),
        ('BIGGER', ORANGE), ('1', ORANGE), ('4', YEL), ('BRAKES', WHITE), ('FRONT', WHITE)]}
TXT_S = {k: text_sprite([(k, c)], font(F_BLACK, 36), shadow=0.6) for k, c in
         [('REAR 30%', WHITE), ('FRONT 70%', (10, 14, 24)), ('2 TONS', WHITE), ('STOP', WHITE),
          ('≈ 37 M · 120 FT', M_HI)]}
BIG = {k: fit(text_sprite([(k, c)], font(F_BLACK, 130), stroke=6, shadow=0.8), 980) for k, c in
       [('HOW?', YEL), ('×4', YEL), ('×5', YEL), ('≠', RED)]}
SPR_AREA = text_sprite([('AREA', YEL)], font(F_BLACK, 40), shadow=0.6)
SPR_HEAD1 = fit(text_sprite([('THE', WHITE)], font(F_BLACK, 110), shadow=0.8))
SPR_HEAD2 = fit(text_sprite([('BRAKES', YEL)], font(F_BLACK, 112), shadow=0.8))
SPR_PART6 = fit(text_sprite([('PART 6: ', WHITE), ('STEERING', YEL)], font(F_BLACK, 74)))
SPR_FOLLOW = fit(text_sprite([('FOLLOW FOR PART 6', (10, 14, 24))], font(F_BLACK, 54), shadow=0))
SPR_AHA = fit(text_sprite([('50 LB', YEL), ('  →  ', WHITE), ('2 TONS', RED)], font(F_BLACK, 84), stroke=6, shadow=0.8), 980)
UNIT = {k: text_sprite([(k, M_LIGHT)], font(F_XBOLD, 24), tracking=3, shadow=0.3) for k in ('MPH', 'STORIES')}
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


# ------------------------------------------------------------------ force chain (persistent progress row)
CHAIN = [('YOUR FOOT', '50 LB', WHITE), ('PEDAL ×4', '200 LB', YEL), ('BOOSTER', '800 LB', ORANGE),
         ('CALIPER', '4,000 LB', RED)]
CH_T = [STARTS_S, FOUR_S, AGAIN_S, MORE_S]
CH_X = [150, 410, 670, 930]
CH_Y = 522
CH_SPR = [(text_sprite([(a, M_LIGHT)], font(F_XBOLD, 24), tracking=2, shadow=0.3),
           fit(text_sprite([(b, c)], font(F_BLACK, 44), shadow=0.5), 200)) for a, b, c in CHAIN]
SPR_TYP = text_sprite([('TYPICAL CAR · FORCE AFTER EACH STEP', M_LIGHT)], font(F_XBOLD, 21), tracking=2, shadow=0.3)
CH_T0, CH_T1 = T['C'] - 0.15, T['G'] - 0.15


def chain_alpha(t):
    if t < CH_T0 or t > CH_T1 + 0.3:
        return 0.0
    return min(1.0, (t - CH_T0) / 0.3) * (1.0 if t < CH_T1 else max(0.0, 1 - (t - CH_T1) / 0.3))


def draw_chain(img, t):
    glow_list = []
    for i, ((lbl, val), x, tc) in enumerate(zip(CH_SPR, CH_X, CH_T)):
        col = CHAIN[i][2]
        k = ramp(t, tc - 0.1, 0.25)
        rrect(img, x - 115, CH_Y - 48, x + 115, CH_Y + 48, 16, C3(DARK))
        rrect_outline(img, x - 115, CH_Y - 48, x + 115, CH_Y + 48, 16, C3(mixc(M_DARK, col, k)), 3 + 2 * k)
        if i > 0:
            cx_ = x - 130
            poly(img, [(cx_ - 7, CH_Y - 12), (cx_ + 8, CH_Y), (cx_ - 7, CH_Y + 12)], C3(mixc(M_DARK, col, k)))
        if k > 0.01:
            pop = pop_k(t, tc, 0.4)
            if i == 0:
                pop = max(pop, pop_k(t, FIFTY_S, 0.6))
            if i == 3:
                pop = max(pop, pop_k(t, TONS_S, 0.6))
            blit(img, lbl, x, CH_Y - 25, opacity=k)
            blit(img, val, x, CH_Y + 13, opacity=k, scale=1 + 0.25 * pop)
            if pop > 0.01:
                glow_list.append((x, col, pop))
    blit(img, SPR_TYP, 540, CH_Y + 70, opacity=0.9)
    return glow_list


# ------------------------------------------------------------------ 1 intro: car at 60 mph, one foot vs two tons
ROAD_Y = 1140
CAR_X = 560


SHOE = [(-70, 0), (80, 0), (92, 10), (94, 22), (84, 34), (58, 44), (20, 54), (-12, 72), (-24, 82), (-58, 84),
        (-72, 56), (-76, 24)]


def shoe(img, cx, cy, a, sc=1.0, k=1.0):
    """Sneaker in side view, sole facing right when a = 0 (toes up). (cx, cy) = ball of the foot on the sole."""
    eu = (math.sin(a), -math.cos(a))
    ev = (-math.cos(a), -math.sin(a))

    def L(u, v):
        u, v = (u - 30) * sc, v * sc
        return (cx + eu[0] * u + ev[0] * v, cy + eu[1] * u + ev[1] * v)
    ax, ay = L(-40, 70)
    line(img, ax, ay, ax + (0.75 * ev[0] + 0.66 * eu[0]) * 330 * sc, ay + (0.75 * ev[1] + 0.66 * eu[1]) * 330 * sc,
         C3((54, 70, 104), k), 58 * sc)
    pts = [L(u, v) for u, v in SHOE]
    poly(img, pts, C3((44, 52, 70), k))
    poly(img, [L(-70, 0), L(80, 0), L(92, 10), L(-73, 10)], C3(M_HI, k))
    polyline(img, pts, C3(M_HI, k), 3, closed=True)
    for j in range(3):
        p0, p1 = L(18 + j * 16, 50 - j * 4), L(30 + j * 16, 40 - j * 4)
        line(img, p0[0], p0[1], p1[0], p1[1], C3(M_LIGHT, k), 3)


def foot_icon(img, x, y, press, k=1.0):
    """small pedal + shoe (side view), pad at (x, y)."""
    ang = math.radians(-10 + 14 * press)
    pv = (x + 30, y - 150)
    px, py = pv[0] + 150 * math.sin(ang), pv[1] + 150 * math.cos(ang)
    line(img, pv[0], pv[1], px, py, C3(M_LIGHT, k), 12)
    circle(img, pv[0], pv[1], 12, C3(M_HI, k))
    rrect(img, px - 12, py - 40, px + 12, py + 40, 6, C3(M_HI, k))
    shoe(img, px - 14, py + 8, -ang, 0.62, k)


def stop_sign(img, x, y, r, k=1.0):
    pts = [(x + r * math.cos(math.radians(22.5 + 45 * i)), y + r * math.sin(math.radians(22.5 + 45 * i))) for i in range(8)]
    poly(img, pts, C3(RED, k))
    polyline(img, pts, C3(WHITE, k), 5, closed=True)
    blit(img, TXT_S['STOP'], x, y + 2, opacity=k, scale=r / 70)


def scene_intro(img, glow, t):
    road_side(img, ROAD_Y, t * 900)
    for j in range(7):
        yy = ROAD_Y - 34 - j * 24
        xx = 300 - ((t * 1100 + j * 173) % 420)
        line(img, xx, yy, xx + 110, yy, C3(M_MID, 0.8), 4)
    # STOP sign ahead
    if t >= STOP_S - 0.1:
        k = ease_out3((t - STOP_S + 0.1) / 0.25)
        line(img, 945, 940, 945, ROAD_Y, C3(M_LIGHT), 10)
        stop_sign(img, 945, 870, 74 * (0.6 + 0.4 * k), k)
    # 2-ton weight lands on the roof
    land = TON_S + 0.05
    sq = 12 * pop_k(t, land, 0.35)
    car_side(img, glow, CAR_X, ROAD_Y, 1.0, wang=-t * 9, body_dy=sq, brake=0.0)
    if t >= TON_S - 0.3:
        f = eramp(t, TON_S - 0.3, 0.35)
        roof = ROAD_Y - 62 - 152 + sq
        y = 560 + (roof - 50 - 560) * f
        weight_block(img, CAR_X - 12, y)
        if t >= land:
            circle(glow, CAR_X - 12, roof, 160, C3(WHITE, 0.4 * pop_k(t, land, 0.5)), s=0.5)
    # speed
    counter(img, 880, 620, 60, CYAN, 'MPH')
    # one foot on a pedal
    if t >= FOOT_S - 0.1:
        k = ease_out3((t - FOOT_S + 0.1) / 0.25)
        foot_icon(img, 250, 760, 0.5 + 0.5 * math.sin(t * 6), k)
        blit(img, TXT['1 FOOT'], 205, 880, opacity=k, scale=1.3 - 0.3 * k)
    if t >= CAR_A - 0.1:
        k = ease_out3((t - CAR_A + 0.1) / 0.3)
        blit(img, BIG['HOW?'], 540, 1335, opacity=k, scale=1.5 - 0.5 * k)


def scene_title(img, glow, t):
    k = ease_out3((t - PART_S + 0.1) / 0.3)
    blit(img, SPR_HEAD1, 540, 690, opacity=k, scale=2.0 - k)
    k2 = ease_out3((t - PART_S - 0.15) / 0.3)
    blit(img, SPR_HEAD2, 540, 850, opacity=k2, scale=2.0 - k2)
    brake_disc(img, glow, 520, 1110, 125, t * 3.0, heat=0.0, clamp=0.0)


# ------------------------------------------------------------------ 2 energy: 60 mph = lifting the car 12 stories
BLD_X0, BLD_X1, BLD_G, FLOOR_H = 120, 370, 1330, 56
BLD_TOP = BLD_G - 12 * FLOOR_H
LIFT_X = 600
LIFT_T0, LIFT_T1 = LIFT_S - 0.05, STORIES_S + 0.35
DISC_E = (880, 1215)


def lift_f(t):
    return eramp(t, LIFT_T0, LIFT_T1 - LIFT_T0)


def scene_energy(img, glow, t):
    line(img, 40, BLD_G, 1040, BLD_G, C3(M_MID), 4)
    rrect(img, BLD_X0, BLD_TOP, BLD_X1, BLD_G, 8, C3((30, 42, 64)))
    rrect_outline(img, BLD_X0, BLD_TOP, BLD_X1, BLD_G, 8, C3(M_MID), 3)
    f = lift_f(t)
    car_g = BLD_G - f * 12 * FLOOR_H
    for fl in range(12):
        y0 = BLD_G - (fl + 1) * FLOOR_H
        lit = f * 12 >= fl + 0.5
        for wx in range(3):
            x0 = BLD_X0 + 28 + wx * 72
            rrect(img, x0, y0 + 14, x0 + 50, y0 + FLOOR_H - 10, 4, C3(YEL if lit else (52, 66, 92)))
        if lit and fl == int(f * 12 - 0.5) and f < 1:
            circle(glow, (BLD_X0 + BLD_X1) / 2, y0 + FLOOR_H / 2, 90, C3(YEL, 0.35), s=0.5)
        if fl > 0:
            line(img, BLD_X0 + 6, y0 + FLOOR_H, BLD_X1 - 6, y0 + FLOOR_H, C3((22, 32, 50)), 3)
    # driving at 60 mph before the lift (streaks), then lifted
    if t < LIFT_T0:
        for j in range(5):
            yy = BLD_G - 20 - j * 18
            xx = LIFT_X - 160 - ((t * 900 + j * 151) % 260)
            line(img, xx, yy, xx + 80, yy, C3(M_MID, 0.8), 4)
    if 0.0 < f:
        dashed(img, LIFT_X, BLD_G - 4, LIFT_X, car_g + 6, C3(YEL, 0.7), 5)
    aura = ramp(t, ENERGY_S - 0.1, 0.3) * (1 - 0.7 * ramp(t, BRAKES_B, 1.5))
    wang = -min(t, LIFT_T0) * 8.0
    car_side(img, glow, LIFT_X, car_g, s=0.55, wang=wang, aura=aura)
    if 0.0 < f < 0.999:
        arrow(img, LIFT_X, car_g - 135, LIFT_X, car_g - 200, C3(YEL), 10, 26)
    if t >= ENERGY_S - 0.1 and t < BRAKES_B + 0.4:
        k = ramp(t, ENERGY_S - 0.1, 0.25) * (1 - ramp(t, BRAKES_B, 0.4))
        blit(img, TXT['ENERGY'], LIFT_X, car_g - 165 - (60 if 0 < f < 0.999 else 0), opacity=k)
    # right column: speed, stories, height
    if t >= SIXTY_S - 0.1:
        k = ramp(t, SIXTY_S - 0.1, 0.25)
        counter(img, 885, 660, 60, CYAN, 'MPH', k, pop_k(t, SIXTY_S, 0.5))
    if t >= LIFT_T0:
        k = ramp(t, LIFT_T0, 0.25)
        counter(img, 885, 900, min(12, int(f * 12 + 0.5)), YEL, 'STORIES', k, pop_k(t, TWELVE_S, 0.5))
    if t >= TWELVE_S - 0.05:
        k = ramp(t, TWELVE_S - 0.05, 0.25) * (1 - ramp(t, BRAKES_B, 0.3))
        blit(img, TXT_S['≈ 37 M · 120 FT'], 885, 1002, opacity=k)
    # the brakes must turn it all into heat
    if t >= BRAKES_B - 0.1:
        k = ramp(t, BRAKES_B - 0.1, 0.25)
        heat = eramp(t, HEAT_B - 0.1, 0.5)
        brake_disc(img, glow, DISC_E[0], DISC_E[1], 92, t * 4.0, heat=heat)
        blit(img, TXT['BRAKES'], DISC_E[0], DISC_E[1] - 150, opacity=k * (1 - ramp(t, HEAT_B - 0.1, 0.2)))
        # energy flows from the lifted car into the brake
        if t < HEAT_B + 0.6:
            src = (LIFT_X + 60, car_g + 10)
            pts = [src, (760, 900), (DISC_E[0] - 60, DISC_E[1] - 100)]
            for j in range(7):
                p = ((t - BRAKES_B) * 1.3 + j / 7) % 1.0
                q = path_point(pts, p)
                circle(img, q[0], q[1], 9, C3(YEL, k))
                circle(glow, q[0], q[1], 18, C3(YEL, 0.6 * k), s=0.5)
        if heat > 0.01:
            flames(img, glow, DISC_E[0], DISC_E[1] - 96, t, heat, n=3, sz=0.9)
            blit(img, TXT['HEAT'], DISC_E[0], DISC_E[1] - 215, opacity=heat, scale=1.25 - 0.25 * heat)


# ------------------------------------------------------------------ 3 pedal lever + booster
PV = (360, 670)
ARM = 470
ROD = ARM / 4.0
BST = (620, 860)               # booster x-range
LAB_CYCLE = None


def pedal_phi(t):
    return math.radians(-8 + 15 * eramp(t, MULT_S - 0.1, 0.9))


def pedal_pts(t):
    ph = pedal_phi(t)
    pad = (PV[0] + ARM * math.sin(ph), PV[1] + ARM * math.cos(ph))
    pin = (PV[0] + ROD * math.sin(ph), PV[1] + ROD * math.cos(ph))
    return ph, pad, pin


def scene_pedal(img, glow, t):
    ph, pad, pin = pedal_pts(t)
    lever_k = ramp(t, LEVER_S - 0.1, 0.25)
    # mounting bracket + pivot
    rrect(img, PV[0] - 60, PV[1] - 52, PV[0] + 60, PV[1] - 20, 8, C3(M_DARK))
    # pushrod -> booster
    assist = eramp(t, AGAIN_S - 0.15, 0.5)
    rod_end = BST[0] + 40
    rrect(img, pin[0], pin[1] - 9, rod_end, pin[1] + 9, 4, C3(M_LIGHT))
    # booster
    kb = ramp(t, BOOSTER_S - 0.15, 0.3)
    if kb > 0.01:
        y0, y1 = pin[1] - 130, pin[1] + 130
        rrect(img, BST[0], y0, BST[1], y1, 46, C3(mixc(DARK, M_MID, 0.75), kb))
        rrect_outline(img, BST[0], y0, BST[1], y1, 46, C3(ORANGE if t < T['D'] - 0.4 else M_HI, kb), 5)
        xd = (BST[0] + BST[1]) / 2 - 20 + 22 * assist
        line(img, xd, y0 + 18, xd, y1 - 18, C3(M_HI, kb), 6)
        if assist > 0.01:
            for dy in (-70, 0, 70):
                arrow(img, BST[0] + 30, pin[1] + dy, xd - 10, pin[1] + dy, C3(CYAN, assist * kb), 6, 16)
        out_x = BST[1] + 120 + 14 * assist
        rrect(img, BST[1], pin[1] - 9, out_x, pin[1] + 9, 4, C3(M_LIGHT, kb))
        blit(img, TXT['BOOSTER'], (BST[0] + BST[1]) / 2, y1 + 42, opacity=kb)
        if t >= AGAIN_S - 0.1:
            k = ramp(t, AGAIN_S - 0.1, 0.25)
            arrow(img, BST[1] + 20, pin[1] - 62, BST[1] + 190, pin[1] - 62, C3(ORANGE, k), 16, 34)
            blit(img, TXT['800 LB'], BST[1] + 100, pin[1] - 118, opacity=k, scale=1 + 0.3 * pop_k(t, AGAIN_S, 0.4))
    # pedal arm (lever): long arm yellow, short arm orange once "lever" is said
    line(img, PV[0], PV[1], pad[0], pad[1], C3(mixc(M_LIGHT, YEL, lever_k)), 16)
    line(img, PV[0], PV[1], pin[0], pin[1], C3(mixc(M_LIGHT, ORANGE, lever_k)), 20)
    circle(img, pin[0], pin[1], 11, C3(M_HI))
    circle(img, PV[0], PV[1], 18, C3(M_HI))
    circle(img, PV[0], PV[1], 7, C3(DARK))
    if lever_k > 0:
        circle(glow, PV[0], PV[1], 40, C3(YEL, 0.5 * lever_k * (0.6 + 0.4 * math.sin(t * 7))), s=0.5)
        mx, my = (PV[0] + pad[0]) / 2, (PV[1] + pad[1]) / 2
        blit(img, TXT['4'], mx - 62, my, opacity=lever_k)
        blit(img, TXT['1'], (PV[0] + pin[0]) / 2 + 48, (PV[1] + pin[1]) / 2 + 4, opacity=lever_k)
    # pad (face toward the driver) + foot
    dx, dy = math.sin(ph), math.cos(ph)
    nx, ny = dy, -dx
    pad_poly = [(pad[0] + dx * 58 + nx * 4, pad[1] + dy * 58 + ny * 4), (pad[0] - dx * 58 + nx * 4, pad[1] - dy * 58 + ny * 4),
                (pad[0] - dx * 58 - nx * 26, pad[1] - dy * 58 - ny * 26), (pad[0] + dx * 58 - nx * 26, pad[1] + dy * 58 - ny * 26)]
    poly(img, pad_poly, C3(M_HI))
    kf = ramp(t, T['C'] - 0.1, 0.3)
    shoe(img, pad[0] - 28 * math.cos(ph), pad[1] + 28 * math.sin(ph) + 10, -ph, 0.95, kf)
    # forces
    if t >= PUSH_S - 0.1:
        k = ramp(t, PUSH_S - 0.1, 0.25)
        arrow(img, pad[0] - 230, pad[1] + 118, pad[0] - 40, pad[1] + 118, C3(YEL, k), 10, 26)
        blit(img, TXT['50 LB'], pad[0] - 135, pad[1] + 172, opacity=k, scale=1 + 0.3 * pop_k(t, PUSH_S, 0.4))
    if t >= FOUR_S - 0.1:
        k = ramp(t, FOUR_S - 0.1, 0.25)
        arrow(img, pin[0] + 40, pin[1] + 62, pin[0] + 230, pin[1] + 62, C3(ORANGE, k), 16, 34)
        blit(img, TXT['200 LB'], pin[0] + 135, pin[1] + 116, opacity=k, scale=1 + 0.3 * pop_k(t, FOUR_S, 0.4))
    if t >= LEVER_S - 0.1:
        k1 = ramp(t, LEVER_S - 0.1, 0.25) * (1 - ramp(t, FOUR_S - 0.15, 0.15))
        blit(img, TXT['LEVER'], 640, 1080, opacity=k1, scale=1.2 - 0.2 * ramp(t, LEVER_S - 0.1, 0.25))
    if t >= FOUR_S - 0.1:
        k2 = ease_out3((t - FOUR_S + 0.1) / 0.25)
        blit(img, BIG['×4'], 640, 1080, opacity=k2, scale=(1.4 - 0.4 * k2) * 0.75)
        circle(glow, 640, 1080, 120, C3(YEL, 0.3 * k2 * (0.5 + 0.5 * pop_k(t, FOUR_S, 0.8))), s=0.5)


# ------------------------------------------------------------------ 4 hydraulics + two circuits (top view, front up)
CAR_O = (270, 690, 810, 1360)
WX_L, WX_R = 215, 865
WY_F, WY_R = 800, 1240
MC_X0, MC_X1, MC_Y0, MC_Y1 = 440, 640, 870, 930
RES = (480, 815, 600, 862)
CAL_L, CAL_R = 278, 802
PATHS = {'FL': [(620, 870), (620, WY_F), (CAL_L, WY_F)], 'FR': [(620, 870), (620, WY_F), (CAL_R, WY_F)],
         'RL': [(470, 930), (470, WY_R), (CAL_L, WY_R)], 'RR': [(470, 930), (470, WY_R), (CAL_R, WY_R)]}
FRONT_CIRC = ('FL', 'FR')
LEAK_P = (395, WY_F)


def hydro_circuit_col(name, t):
    if name in FRONT_CIRC:
        return BLUE
    return mixc(BLUE, GREEN, eramp(t, CIRCUITS_S - 0.1, 0.4))


def scene_hydro(img, glow, t):
    k_out = 0.45
    rrect_outline(img, *CAR_O, 80, C3(CYAN, k_out), 4)
    arrow(img, 540, 676, 540, 612, C3(CYAN, 0.8), 8, 22)
    leak = eramp(t, LEAK_S - 0.05, 0.6)
    arrive = EVERY_S + 0.3
    # wheels + calipers
    for name, (x, y) in (('FL', (WX_L, WY_F)), ('FR', (WX_R, WY_F)), ('RL', (WX_L, WY_R)), ('RR', (WX_R, WY_R))):
        front = name in FRONT_CIRC
        tire_top(img, x, y, 40, 92, 0.0, M_HI)
        cx_ = CAL_L - 12 if x < 540 else CAL_R + 12
        active = t >= arrive and not (front and leak > 0.5)
        col = RED if active else (90, 50, 54)
        rrect(img, cx_ - 12, y - 36, cx_ + 12, y + 36, 6, C3(col))
        if t >= arrive:
            g = pop_k(t, arrive, 0.7)
            if front:
                g *= (1 - leak)
            else:
                g = max(g, 0.6 * ramp(t, ALL_S - 0.1, 0.3) * (0.6 + 0.4 * math.sin(t * 8)))
            if g > 0.01:
                circle(glow, x, y, 110, C3(GREEN if (not front and t > CIRCUITS_S) else YEL, 0.5 * g), th=16, s=0.5)
    # lines: empty tubes, fill with fluid on "fluid"
    fill = eramp(t, FLUID_S - 0.1, 0.7)
    for name, pts in PATHS.items():
        polyline(img, pts, C3((26, 34, 52)), 18)
        polyline(img, pts, C3(M_DARK), 4)
    for name, pts in PATHS.items():
        if fill <= 0.001:
            continue
        col = hydro_circuit_col(name, t)
        if name in FRONT_CIRC and leak > 0:
            col = mixc(col, (70, 60, 70), leak)
        segs = [pts[0]]
        L_tot = sum(math.dist(pts[i], pts[i + 1]) for i in range(len(pts) - 1))
        n = 24
        for j in range(1, n + 1):
            segs.append(path_point(pts, fill * j / n))
        polyline(img, segs, C3(col), 10)
    # master cylinder + reservoir + pushrod
    push = eramp(t, PUSHES_S - 0.1, 0.4)
    rrect(img, RES[0], RES[1], RES[2], RES[3], 8, C3((40, 52, 74)))
    rrect(img, RES[0] + 6, RES[1] + 16, RES[2] - 6, RES[3] - 4, 5, C3(BLUE))
    rrect_outline(img, RES[0], RES[1], RES[2], RES[3], 8, C3(M_HI), 3)
    rrect(img, MC_X0, MC_Y0, MC_X1, MC_Y1, 14, C3(M_MID))
    rrect(img, MC_X0 + 40 + 26 * push, MC_Y0 + 10, MC_X1 - 10, MC_Y1 - 10, 8, C3(BLUE if fill > 0.05 else (40, 52, 74)))
    rrect(img, MC_X0 + 14 + 26 * push, MC_Y0 + 8, MC_X0 + 40 + 26 * push, MC_Y1 - 8, 5, C3(M_HI))
    rrect_outline(img, MC_X0, MC_Y0, MC_X1, MC_Y1, 14, C3(M_HI), 3)
    rrect(img, 300 + 26 * push, 892, MC_X0 + 14 + 26 * push, 908, 4, C3(M_LIGHT))
    if t >= PUSHES_S - 0.1:
        k = ramp(t, PUSHES_S - 0.1, 0.25) * (1 - ramp(t, T['E'] - 0.3, 0.3))
        arrow(img, 300, 960, 420, 960, C3(ORANGE, k), 14, 30)
        blit(img, TXT['800 LB'], 360, 1012, opacity=k)
    # pressure pulses to every wheel
    if PRESSURE_D - 0.1 <= t < arrive + 0.2:
        span = arrive - PRESSURE_D
        for name, pts in PATHS.items():
            for j in range(3):
                p = (t - PRESSURE_D) / span - j * 0.14
                if 0 <= p <= 1:
                    q = path_point(pts, p)
                    circle(img, q[0], q[1], 12, C3(YEL))
                    circle(glow, q[0], q[1], 24, C3(YEL, 0.8), s=0.5)
    if t >= BARELY_S - 0.1:
        k = ramp(t, BARELY_S - 0.1, 0.25) * (1 - ramp(t, T['E'] - 0.3, 0.3))
        blit(img, TXT['BARELY COMPRESSES'], 540, 1300, opacity=k, scale=0.85 * (1.15 - 0.15 * ramp(t, BARELY_S - 0.1, 0.25)))
    # two circuits
    if t >= CIRCUITS_S - 0.1:
        k = ramp(t, CIRCUITS_S - 0.1, 0.3)
        blit(img, TXT['CIRCUIT 1'], 400, 745, opacity=k)
        blit(img, TXT['CIRCUIT 2'], 660, 1298, opacity=k)
    if t >= LEAK_S - 0.1:
        k = ramp(t, LEAK_S - 0.1, 0.2)
        rng = np.random.default_rng(4)
        for j in range(9):
            ph0 = rng.random()
            f = ((t - LEAK_S) * 1.6 + ph0) % 1.0
            x = LEAK_P[0] + (rng.random() - 0.5) * 50
            y = LEAK_P[1] + 14 + 120 * f
            circle(img, x, y, 8 * (1 - 0.5 * f), C3(BLUE, k * (1 - f)))
        circle(glow, LEAK_P[0], LEAK_P[1], 40, C3(RED, 0.7 * k * (0.6 + 0.4 * math.sin(t * 12))), s=0.5)
        blit(img, TXT['LEAK!'], LEAK_P[0], LEAK_P[1] + 175, opacity=k, scale=1.2 - 0.2 * k)
    if t >= CANT_S - 0.05:
        k = ease_out3((t - CANT_S + 0.05) / 0.25)
        red_x(img, WX_L, WY_F, 34, k)
        red_x(img, WX_R, WY_F, 34, k)
    if t >= ALL_S - 0.1:
        k = ramp(t, ALL_S - 0.1, 0.25)
        check(img, WX_L, WY_R, 30, k)
        check(img, WX_R, WY_R, 30, k)
        blit(img, TXT['STILL BRAKES'], 680, 1110, opacity=k, scale=1.2 - 0.2 * k)


# ------------------------------------------------------------------ 5 wider piston = more force (Pascal)
NX0, NX1 = 160, 270            # master cylinder (narrow)
WX0, WX1 = 560, 810            # caliper piston (wide)
TOP_N, TOP_W, BOT, PIPE_Y0 = 760, 880, 1215, 1135


def scene_pascal(img, glow, t):
    push = eramp(t, SAME_S - 0.2, 0.9)
    yn = 830 + 60 * push               # narrow piston top
    yw = 975 - 12 * push               # wide piston top (moves 1/5 as far)
    fluid = BLUE
    wall = M_HI
    # fluid body
    poly(img, [(NX0, yn + 34), (NX1, yn + 34), (NX1, PIPE_Y0), (WX0, PIPE_Y0), (WX0, yw + 38), (WX1, yw + 38),
               (WX1, BOT), (NX0, BOT)], C3(mixc(DARK, fluid, 0.75)))
    # walls
    for xs, ytop in ((NX0, TOP_N), (NX1, TOP_N), (WX0, TOP_W), (WX1, TOP_W)):
        ybot = PIPE_Y0 if xs in (NX1, WX0) else BOT
        line(img, xs, ytop, xs, ybot, C3(wall), 8)
    line(img, NX1, PIPE_Y0, WX0, PIPE_Y0, C3(wall), 8)
    line(img, NX0 - 4, BOT, WX1 + 4, BOT, C3(wall), 8)
    # pistons
    rrect(img, NX0 + 6, yn, NX1 - 6, yn + 34, 6, C3(M_LIGHT))
    rrect(img, WX0 + 6, yw, WX1 - 6, yw + 38, 6, C3(RED))
    rrect(img, (NX0 + NX1) / 2 - 10, yn - 60, (NX0 + NX1) / 2 + 10, yn, 4, C3(M_LIGHT))
    # equal pressure arrows: 1 under the narrow piston, 5 under the wide one
    if t >= SAME_S - 0.1:
        k = ramp(t, SAME_S - 0.1, 0.25)
        xs_n = [(NX0 + NX1) / 2]
        xs_w = [WX0 + (WX1 - WX0) * (j + 0.5) / 5 for j in range(5)]
        for x in xs_n:
            arrow(img, x, yn + 110, x, yn + 46, C3(YEL, k), 8, 20)
        for x in xs_w:
            arrow(img, x, yw + 118, x, yw + 50, C3(YEL, k), 8, 20)
        rrect(img, 284, 1036, 546, 1090, 14, C3(DARK, k))
        blit(img, label_sprite('SAME PRESSURE', BLUE), 415, 1064, opacity=k, scale=0.82)
    # labels under the vessel
    k = ramp(t, CALIPER_F - 0.1, 0.25)
    blit(img, label_sprite('MASTER CYLINDER', WHITE), (NX0 + NX1) / 2 + 40, BOT + 50, opacity=max(0.6, k))
    blit(img, label_sprite('CALIPER PISTON', RED), (WX0 + WX1) / 2, BOT + 50, opacity=k)
    # width: much wider -> 5x the area
    if t >= WIDER_S - 0.1:
        k = ramp(t, WIDER_S - 0.1, 0.25)
        for x0, x1, y in ((NX0, NX1, TOP_N - 26), (WX0, WX1, TOP_W - 26)):
            line(img, x0 + 4, y, x1 - 4, y, C3(YEL, k), 4)
            line(img, x0 + 4, y - 14, x0 + 4, y + 14, C3(YEL, k), 4)
            line(img, x1 - 4, y - 14, x1 - 4, y + 14, C3(YEL, k), 4)
        kk = ease_out3((t - WIDER_S + 0.1) / 0.25)
        blit(img, BIG['×5'], 945, 880, opacity=kk, scale=(1.4 - 0.4 * kk) * 0.7)
        blit(img, SPR_AREA, 945, 965, opacity=kk)
    # forces: 800 lb in, 4,000 lb out
    k = ramp(t, T['F'], 0.3)
    xc = (NX0 + NX1) / 2
    arrow(img, xc, yn - 160, xc, yn - 64, C3(ORANGE, k), 16, 34)
    blit(img, TXT['800 LB'], xc + 150, yn - 112, opacity=k)
    if t >= MORE_S - 0.1:
        k = ramp(t, MORE_S - 0.1, 0.25)
        xw = (WX0 + WX1) / 2
        L = 150 + 20 * math.sin(t * 6) * 0.3
        arrow(img, xw, yw - 12, xw, yw - 12 - L, C3(RED, k), 30, 54)
        blit(img, TXT['4,000 LB'], xw, yw - 12 - L - 46, opacity=k, scale=1 + 0.3 * pop_k(t, MORE_S, 0.5))
        circle(glow, xw, yw - 60, 130, C3(RED, 0.4 * k * (0.5 + 0.5 * pop_k(t, MORE_S, 0.8))), s=0.5)
    if t >= TONS_S - 0.12:
        k = ease_out3((t - TONS_S + 0.12) / 0.3)
        blit(img, SPR_AHA, 540, 1345, opacity=k, scale=1.3 - 0.3 * k)
        circle(glow, 540, 1345, 150, C3(YEL, 0.16 * k * (0.4 + 0.6 * pop_k(t, TONS_S, 1.0))), s=0.5)


# ------------------------------------------------------------------ 6 caliper clamps the pads onto the spinning disc
DCX, DCY = 400, 930
RT_O, RT_I, RD = 300, 248, 205
BOX = (750, 700, 1035, 1160)
G_T0 = T['G'] - 0.3
G_T1, G_T2 = FRICTION_S, SLOWS_S + 0.45


def disc_angle(t):
    w0 = 5.0
    if t <= G_T1:
        return w0 * (t - G_T0)
    u = min(t, G_T2) - G_T1
    d = G_T2 - G_T1
    return w0 * (G_T1 - G_T0) + w0 * (u - u * u / (2 * d))


def speed_g(t):
    if t <= G_T1:
        return 60.0
    return 60.0 * max(0.0, 1 - (t - G_T1) / (G_T2 - G_T1))


def scene_disc(img, glow, t):
    a = disc_angle(t)
    heat = eramp(t, HEAT_G - 0.4, 0.7)
    clamp = eramp(t, CLAMPS_S - 0.1, 0.25)
    # tyre around the disc (spins with it)
    circle(img, DCX, DCY, RT_O, C3(TIRE))
    for j in range(36):
        aa = a + j * 2 * math.pi / 36
        line(img, DCX + (RT_O - 30) * math.cos(aa), DCY + (RT_O - 30) * math.sin(aa), DCX + (RT_O - 4) * math.cos(aa),
             DCY + (RT_O - 4) * math.sin(aa), C3((70, 78, 94)), 7)
    circle(img, DCX, DCY, RT_I, C3((22, 28, 42)))
    circle(img, DCX, DCY, RT_I, C3(M_MID), th=3)
    brake_disc(img, glow, DCX, DCY, RD, a, heat=heat, clamp=clamp)
    if t >= SPINS_S - 0.1 and t < FRICTION_S + 0.3:
        k = ramp(t, SPINS_S - 0.1, 0.25) * (1 - ramp(t, FRICTION_S, 0.3))
        a0 = -2.6 + (t - SPINS_S) * 2.0
        arc_arrow(img, DCX, DCY, RT_O + 34, a0, a0 + 1.3, C3(CYAN, k), 10, 28)
    # zoom: cross-section of the caliper
    kz = ramp(t, T['G'] - 0.1, 0.3)
    zx, zy = DCX + RD - 25, DCY
    circle(img, zx, zy, 118, C3(WHITE, 0.7 * kz), th=3)
    line(img, zx + 80, zy - 87, BOX[0], BOX[1] + 20, C3(WHITE, 0.5 * kz), 2)
    line(img, zx + 80, zy + 87, BOX[0], BOX[3] - 20, C3(WHITE, 0.5 * kz), 2)
    rrect(img, *BOX, 22, C3(DARK, kz))
    rrect_outline(img, *BOX, 22, C3(M_MID, kz), 3)
    dcol = heat_col(heat)
    gap = 12 * (1 - clamp)
    # disc slab (spinning -> stripes run down)
    rrect(img, 886, 905, 914, 1145, 10, C3(dcol, kz))
    o = (a * 40) % 30
    y = 905 + o
    while y < 1140:
        line(img, 889, y, 911, y, C3(mixc(dcol, DARK, 0.3), kz), 3)
        y += 30
    # caliper U around the disc edge
    rrect(img, 795, 838, 1005, 868, 8, C3(RED, kz))
    rrect(img, 795, 838, 852, 1045, 10, C3(RED, kz))
    rrect(img, 948, 838, 1005, 1045, 10, C3(RED, kz))
    rrect(img, 806, 925, 832 - 0, 1000, 5, C3(BLUE, kz))
    rrect(img, 830, 922, 868 - gap, 1003, 6, C3(M_HI, kz))
    # pads
    padc = mixc(PADC, ORANGE, 0.6 * heat)
    rrect(img, 868 - gap, 905, 884 - gap, 1020, 4, C3(padc, kz))
    rrect(img, 916 + gap, 905, 932 + gap, 1020, 4, C3(padc, kz))
    line(img, 866 - gap, 905, 866 - gap, 1020, C3(M_HI, kz), 4)
    line(img, 934 + gap, 905, 934 + gap, 1020, C3(M_HI, kz), 4)
    if t >= PADS_S - 0.1:
        k = ramp(t, PADS_S - 0.1, 0.25)
        blit(img, label_sprite('2 PADS', ORANGE), 900, 772, opacity=k, scale=1 + 0.2 * pop_k(t, PADS_S, 0.4))
    if t >= DISC_S - 0.1:
        k = ramp(t, DISC_S - 0.1, 0.25)
        blit(img, label_sprite('DISC', M_HI), 972, 1112, opacity=k)
    if clamp > 0.0 and t < FRICTION_S + 0.8:
        circle(glow, 900, 960, 60, C3(WHITE, 0.4 * pop_k(t, CLAMPS_S + 0.1, 0.5)), s=0.5)
    # friction: sparks + glow
    if t >= FRICTION_S - 0.1:
        sparks(img, glow, 900, 1030, t, FRICTION_S - 0.1, dur=G_T2 - FRICTION_S, seed=9, n=34)
        sparks(img, glow, DCX + RD - 10, DCY + 105, t, FRICTION_S - 0.1, dur=G_T2 - FRICTION_S, seed=10, n=26)
        k = ramp(t, FRICTION_S - 0.1, 0.3)
        circle(glow, 900, 960, 70, C3(ORANGE, 0.5 * k), s=0.5)
    # heat shimmer
    if heat > 0.02:
        for j in range(5):
            x0 = DCX - 120 + j * 60
            pts = [(x0 + 10 * math.sin(yy * 0.05 + t * 7 + j), yy) for yy in range(DCY - RT_O - 10, DCY - RT_O - 120, -8)]
            polyline(img, pts, C3(ORANGE, 0.6 * heat), 4)
        blit(img, TXT['HEAT'], DCX, 1292, opacity=heat, scale=1.25 - 0.25 * heat)
    counter(img, 892, 1288, speed_g(t), RED if t > FRICTION_S else CYAN, 'MPH', 1.0, pop_k(t, SLOWS_S, 0.5))


# ------------------------------------------------------------------ 7 weight shifts forward -> front brakes do ~70 %
FCX, FGY, FSC = 540, 1060, 1.25
H_T0, H_T1 = T['H'] - 0.15, STOP_H + 0.3


def road_off_h(t):
    v0 = 700.0
    d = H_T1 - H_T0
    u = min(max(t, H_T0), H_T1) - H_T0
    return v0 * (u - u * u / (2 * d))


def scene_front(img, glow, t):
    road_side(img, FGY, road_off_h(t))
    shift = eramp(t, SHIFTS_S - 0.1, 0.5)
    settle = eramp(t, STOP_H + 0.35, 0.5)
    pitch = math.radians(3.2) * shift * (1 - 0.6 * settle) + math.radians(0.6) * math.sin((t - STOP_H) * 9) * pop_k(t, STOP_H + 0.35, 0.8)
    wang = road_off_h(t) / (62 * FSC)
    big = 1 + 0.12 * pop_k(t, BIGGER_S, 0.6)
    hl_f = ramp(t, FRONT_H - 0.1, 0.3) * (0.7 + 0.3 * math.sin(t * 6)) if t < T['K'] else 0
    if t >= BIGGER_S - 0.1:
        hl_f = 1.0
    brake = 0.6 + 0.4 * pop_k(t, STOP_H, 0.8)
    car_side(img, glow, FCX, FGY, FSC, wang=wang, pitch=pitch, brake=brake, discs=(51 * big, 39), hl=(hl_f, 0.0))
    # centre of mass marker moves forward
    if t >= WEIGHT_S - 0.15:
        k = ramp(t, WEIGHT_S - 0.15, 0.25)
        mx, my = FCX - 10 + 70 * shift, FGY - 150 + 6 * shift
        r = 24
        circle(img, mx, my, r + 4, C3(DARK, k))
        for q in range(4):
            col = YEL if q % 2 == 0 else (20, 20, 20)
            cv2.ellipse(img, P(mx, my), (int(r * SC), int(r * SC)), 0, q * 90, q * 90 + 90, C3(col, k), -1, cv2.LINE_AA, SH)
        blit(img, TXT['WEIGHT'], FCX, 700, opacity=k)
        if shift > 0.02:
            arrow(img, FCX - 60, 758, FCX - 60 + 230 * shift, 758, C3(ORANGE, k), 14, 32)
    # 70 / 30 split bar
    if t >= SEVENTY_S - 0.1:
        k = ramp(t, SEVENTY_S - 0.1, 0.25)
        f = eramp(t, SEVENTY_S - 0.1, 0.6)
        x0, x1, y0, y1 = 140, 940, 1192, 1262
        xs = x0 + (x1 - x0) * 0.3
        rrect(img, x0, y0, x1, y1, 18, C3(DARK, k))
        rrect(img, x0, y0, x0 + (xs - x0) * f, y1, 18, C3(BLUE, k))
        rrect(img, xs + 6, y0, xs + 6 + (x1 - xs - 6) * f, y1, 18, C3(ORANGE, k))
        rrect_outline(img, x0, y0, x1, y1, 18, C3(M_HI, k), 3)
        if f > 0.6:
            kk = ramp(t, SEVENTY_S + 0.3, 0.25)
            blit(img, TXT_S['REAR 30%'], (x0 + xs) / 2, (y0 + y1) / 2 + 1, opacity=kk)
            blit(img, TXT_S['FRONT 70%'], (xs + x1) / 2, (y0 + y1) / 2 + 1, opacity=kk, scale=1 + 0.25 * pop_k(t, SEVENTY_S + 0.3, 0.5))
    if t >= BIGGER_S - 0.1:
        k = ramp(t, BIGGER_S - 0.1, 0.25)
        fx = FCX + 165 * FSC
        blit(img, TXT['BIGGER'], fx + 60, 660, opacity=k, scale=1.2 - 0.2 * k)
        line(img, fx + 40, 690, fx + 8, FGY - 62 * FSC - 60, C3(ORANGE, k), 4)
        circle(img, fx + 8, FGY - 62 * FSC - 60, 7, C3(ORANGE, k))


# ------------------------------------------------------------------ 8 teaser: steering (front wheels point differently)
AX_F, AX_R = 690, 1010
WIN_X, WOUT_X = 620, 900
SW = (250, 700)


def steer_s(t):
    s = eramp(t, WHEELS_K - 0.2, 0.6)
    if t > TURN_S + 0.8:
        u = t - (TURN_S + 0.8)
        s = 1 - 0.55 * (0.5 - 0.5 * math.cos(2 * math.pi * u / 2.2))
    return s


def scene_teaser(img, glow, t):
    s = steer_s(t)
    d_in = math.radians(34) * s
    if s > 0.01:
        xc = WIN_X - (AX_R - AX_F) / math.tan(d_in)
        d_out = math.atan((AX_R - AX_F) / (WOUT_X - xc))
    else:
        xc, d_out = -1e4, 0.0
    # chassis outline + rear axle
    rrect_outline(img, WIN_X - 60, AX_F - 120, WOUT_X + 60, AX_R + 110, 60, C3(CYAN, 0.35), 4)
    line(img, WIN_X, AX_F, WOUT_X, AX_F, C3(M_MID), 10)
    line(img, WIN_X, AX_R, WOUT_X, AX_R, C3(M_MID), 10)
    tire_top(img, WIN_X, AX_R, 34, 74, 0.0, M_HI)
    tire_top(img, WOUT_X, AX_R, 34, 74, 0.0, M_HI)
    kd = ramp(t, POINT_S, 0.3)
    if kd > 0.01 and s > 0.05:
        for x, d, col in ((WIN_X, d_in, BLUE), (WOUT_X, d_out, ORANGE)):
            dashed(img, x, AX_F, xc, AX_R, C3(col, kd), 4)
        dashed(img, WIN_X, AX_R, xc, AX_R, C3(M_LIGHT, kd), 4)
        circle(img, xc, AX_R, 10, C3(WHITE, kd))
    tire_rot(img, WIN_X, AX_F, 34, 74, -d_in, BLUE, phase=t * 0.6)
    tire_rot(img, WOUT_X, AX_F, 34, 74, -d_out, ORANGE, phase=t * 0.6)
    if t >= SAMEWAY_S - 0.1:
        k = ease_out3((t - SAMEWAY_S + 0.1) / 0.25)
        blit(img, BIG['≠'], (WIN_X + WOUT_X) / 2, AX_F - 130, opacity=k, scale=(1.4 - 0.4 * k) * 0.8)
    # steering wheel
    ksw = ramp(t, T['K'] - 0.1, 0.3)
    sa = -math.radians(70) * s
    circle(img, SW[0], SW[1], 105, C3(M_HI, ksw), th=18)
    circle(img, SW[0], SW[1], 26, C3(M_HI, ksw))
    for j in range(3):
        aa = sa + math.pi / 2 + j * 2 * math.pi / 3
        line(img, SW[0], SW[1], SW[0] + 96 * math.cos(aa), SW[1] + 96 * math.sin(aa), C3(M_HI, ksw), 14)
    circle(img, SW[0] + 96 * math.cos(sa - math.pi / 2), SW[1] + 96 * math.sin(sa - math.pi / 2), 10, C3(YEL, ksw))
    blit(img, SPR_PART6, W / 2, 1180)


SCENES = [(0.0, scene_intro), (PART_S - 0.15, scene_title), (T['B'] - 0.15, scene_energy),
          (T['C'] - 0.15, scene_pedal), (T['D'] - 0.15, scene_hydro), (T['F'] - 0.15, scene_pascal),
          (T['G'] - 0.15, scene_disc), (T['H'] - 0.15, scene_front), (T['K'] - 0.15, scene_teaser)]
FADE = 0.25
LABELS = [('BRAKE PEDAL', WHITE, 640, 1225, lambda t: (pedal_pts(t)[1][0] + 14, pedal_pts(t)[1][1] + 30), PEDAL_S, T['D'] - 0.4),
          ('MASTER CYLINDER', WHITE, 760, 1000, lambda t: (MC_X1 - 10, MC_Y1 - 4), MASTER_S, T['E'] - 0.3),
          ('BRAKE FLUID', BLUE, 300, 1110, lambda t: (470, 1080), FLUID_S, T['E'] - 0.3)]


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
            circle(glow, x, CH_Y, 130, C3(col, 0.45 * p * ca), th=20, s=0.5)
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
