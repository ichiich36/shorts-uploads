"""How Cars Work - Part 6: Steering.  python3 render.py stills t... | range a b out.mp4"""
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
OUTRO = 2.0                     # voice ends at 64.7 s -> short visual outro with the comment cards (> 62 s, TikTok pays > 1 min)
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
WOOD = (176, 120, 72)

# --- word times (every visual event is keyed to the spoken word)
TURN_A = ws('A', 'turn')
PART_S = ws('A', 'part')
STEERING_B = ws('B', 'steering')
SHAFT_S = ws('B', 'shaft')
PINION_B = ws('B', 'pinion')
TOOTHED_S = ws('B', 'toothed')
RACK_B = ws('B', 'rack')
TURN_C = ws('C', 'turn')
SPINS_S = ws('C', 'spins')
SLIDES_S = ws('C', 'slides')
TIE_S = ws('C', 'tie')
PUSH_S = ws('C', 'push')
PULL_S = ws('C', 'pull')
WHEELS_C = ws('C', 'wheels')
PIVOT_S = ws('C', 'pivot')
SLOW_S = ws('D', 'slow')
FIFTEEN_S = ws('D', 'fifteen')
ONE_D = ws('D', 'one')
SMALL_S = ws('D', 'small')
EASY_S = ws('D', 'easy')
PARKING_S = ws('E', 'parking')
FORCE_S = ws('E', 'force')
ELECTRIC_S = ws('E', 'electric')
SENSOR_S = ws('E', 'sensor')
TWIST_S = ws('E', 'twist')
MOTOR2_S = ws('E', 'motor', 2)
HELPS_S = ws('E', 'helps')
TRICK_S = ws('F', 'trick')
TURN_F = ws('F', 'turn')
CIRCLE_S = ws('F', 'circle')
CENTER_S = ws('F', 'center')
INNER_F = ws('F', 'inner')
SMALLER_S = ws('F', 'smaller')
MORE_S = ws('F', 'more')
T35_S = ws('G', 'thirty-five')
T27_S = ws('G', 'twenty-seven')
BOTH_S = ws('G', 'both')
SAME_G = ws('G', 'same')
SCRUB_S = ws('G', 'scrub')
ANGLED_S = ws('H', 'angled')
ARMS_S = ws('H', 'arms')
AUTO_S = ws('H', 'automatically')
ACKER_S = ws('H', 'ackermann')
HORSE_S = ws('H', 'horse')
E1818_S = ws('H', 'eighteen')
SUSP_S = ws('K', 'suspension')
SHOCK_S = ws('K', 'shock')
BOUNCE_S = ws('K', 'bouncing')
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
SPR_TITLE = fit(text_sprite([('PART 6: ', WHITE), ('STEERING', YEL)], font(F_BLACK, 76)))


def badge(text, col=WHITE):
    return fit(text_sprite([(text, col)], font(F_XBOLD, 40), tracking=3))


BADGES = [(0.0, PART_S, badge('SAME TURN · DIFFERENT ANGLES?', YEL)),
          (PART_S, T['B'], badge('FROM YOUR HANDS TO THE TIRES')),
          (T['B'], TURN_C, badge('STEP 1: RACK AND PINION', YEL)),
          (TURN_C, T['D'], badge('STEP 2: TIE RODS PIVOT THE WHEELS', CYAN)),
          (T['D'], T['E'], badge('STEP 3: GEARED SLOW ON PURPOSE', YEL)),
          (T['E'], T['F'], badge('STEP 4: AN ELECTRIC MOTOR HELPS', GREEN)),
          (T['F'], T['G'], badge('THE TRICK: ONE SHARED CENTER', ORANGE)),
          (T['G'], T['H'], badge('THE INNER WHEEL TURNS MORE', BLUE)),
          (T['H'], T['K'], badge('ACKERMANN STEERING', YEL)),
          (T['K'], 1e9, badge('NEXT: SUSPENSION', CYAN))]
TXT = {k: text_sprite([(k, c)], font(F_BLACK, 46), shadow=0.6) for k, c in
       [('SCRUB!', RED), ('ACKERMANN STEERING', YEL), ('HOW DO YOU STEER?', WHITE), ('ONE HAND', WHITE),
        ('BOTH HANDS', WHITE), ('PATENTED', M_LIGHT)]}
TXT_S = {k: text_sprite([(k, c)], font(F_BLACK, 36), shadow=0.6) for k, c in
         [('YOU', WHITE), ('MOTOR', (10, 14, 24)), ('CENTER', WHITE), ('COMMENT BELOW', M_LIGHT)]}
BIG = {k: fit(text_sprite([(k, c)], font(F_BLACK, 130), stroke=6, shadow=0.8), 980) for k, c in
       [('WHY?', YEL), ('≠', RED), ('15 : 1', YEL), ('1818', WHITE)]}
SPR_P = text_sprite([('P', WHITE)], font(F_BLACK, 80), shadow=0)
SPR_HEAD1 = fit(text_sprite([('THE', WHITE)], font(F_BLACK, 110), shadow=0.8))
SPR_HEAD2 = fit(text_sprite([('STEERING', YEL)], font(F_BLACK, 112), shadow=0.8))
SPR_PART7 = fit(text_sprite([('PART 7: ', WHITE), ('SUSPENSION', YEL)], font(F_BLACK, 74)))
SPR_FOLLOW = fit(text_sprite([('FOLLOW FOR PART 7', (10, 14, 24))], font(F_BLACK, 54), shadow=0))
UNIT = {k: text_sprite([(k, M_LIGHT)], font(F_XBOLD, 24), tracking=3, shadow=0.3) for k in
        ('INNER', 'OUTER', 'STEERING WHEEL', 'TIRES', 'BOUNCES', 'STEERING FORCE', 'TYPICAL CAR')}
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



# ------------------------------------------------------------------ steering helpers
def steering_wheel(img, glow, x, y, R, ang, k=1.0, hl=0.0):
    """Face-on steering wheel; ang in rad, + = counter-clockwise on screen (= steering left)."""
    a = -ang
    circle(img, x, y, R, C3(M_HI, k), th=R * 0.17)
    for off in (0.0, math.pi, math.pi / 2):
        aa = a + off
        line(img, x + R * 0.22 * math.cos(aa), y + R * 0.22 * math.sin(aa), x + R * 0.92 * math.cos(aa),
             y + R * 0.92 * math.sin(aa), C3(M_HI, k), R * 0.14)
    circle(img, x, y, R * 0.27, C3(M_MID, k))
    circle(img, x, y, R * 0.27, C3(M_HI, k), th=max(3, R * 0.04))
    circle(img, x + R * math.cos(a - math.pi / 2), y + R * math.sin(a - math.pi / 2), R * 0.1, C3(YEL, k))
    if hl > 0.01:
        circle(glow, x, y, R + 14, C3(YEL, 0.45 * hl), th=18, s=0.5)


def wedge(img, x, y, r, a0, a1, col, k=1.0):
    """pie slice between screen angles a0..a1 (rad)."""
    if abs(a1 - a0) < 1e-4 or k <= 0.01:
        return
    n = max(3, int(abs(a1 - a0) / 0.05))
    pts = [(x, y)] + [(x + r * math.cos(a0 + (a1 - a0) * i / n), y + r * math.sin(a0 + (a1 - a0) * i / n))
                      for i in range(n + 1)]
    poly(img, pts, C3(mixc(DARK, col, 0.4), k))
    polyline(img, pts, C3(col, k), 3, closed=True)


def dashed_arc(img, cx, cy, r, th0, th1, col, th=5, phase=0.0):
    """arc around (cx, cy) from math angle th0 to th1 (counter-clockwise = up from +x); dashes move with phase."""
    L = abs(th1 - th0) * r
    if L < 2:
        return
    sg = 1 if th1 > th0 else -1
    step, on = 34.0, 20.0
    d = -(phase % step)
    while d < L:
        a, b = max(0.0, d), min(L, d + on)
        if b > a:
            ta, tb = th0 + sg * a / r, th0 + sg * b / r
            pts = [(cx + r * math.cos(ta + (tb - ta) * i / 4), cy - r * math.sin(ta + (tb - ta) * i / 4)) for i in range(5)]
            polyline(img, pts, col, th)
        d += step


def deg_box(img, x, y, v, col, unit, k=1.0, pop=0.0, hw=92):
    if k <= 0.01:
        return
    rrect(img, x - hw, y - 54, x + hw, y + 54, 18, C3(DARK, k))
    rrect_outline(img, x - hw, y - 54, x + hw, y + 54, 18, C3(col, k), 4)
    blit(img, num_sprite(f'{int(round(abs(v)))}°', col), x, y - 10, opacity=k, scale=1 + 0.3 * pop)
    blit(img, UNIT[unit], x, y + 33, opacity=k)


def rack_bar(img, glow, x0, x1, y, k=1.0, hl=0.0):
    rrect(img, x0, y - 16, x1, y + 16, 8, C3(M_LIGHT, k))
    xx = x0 + 12
    while xx < x1 - 10:
        poly(img, [(xx - 6, y - 15), (xx + 6, y - 15), (xx + 2, y - 28), (xx - 2, y - 28)], C3(M_LIGHT, k))
        xx += 16
    if hl > 0.01:
        line(glow, x0, y, x1, y, C3(M_HI, 0.5 * min(1.0, hl)), 30, s=0.5)


def faded(img, k, fn):
    if k <= 0.01:
        return
    img[:] = with_alpha(img, k, fn)


# ------------------------------------------------------------------ chain: hands -> tyres (persistent progress row)
CHAIN = [('STEERING', 'TWIST', WHITE), ('PINION', 'SPINS', YEL), ('RACK', 'SLIDES', M_HI),
         ('TIE RODS', 'PUSH', CYAN), ('WHEELS', 'PIVOT', ORANGE)]
CH_T = [STEERING_B, PINION_B, RACK_B, TIE_S, WHEELS_C]
CH_V = [TURN_C, SPINS_S, SLIDES_S, PUSH_S, PIVOT_S]
CH_X = [120, 330, 540, 750, 960]
CH_Y = 522
CH_SPR = [(text_sprite([(a, M_LIGHT)], font(F_XBOLD, 22), tracking=2, shadow=0.3),
           fit(text_sprite([(b, c)], font(F_BLACK, 38), shadow=0.5), 170)) for a, b, c in CHAIN]
CH_T0, CH_T1 = T['B'] - 0.15, T['D'] - 0.15


def chain_alpha(t):
    if t < CH_T0 or t > CH_T1 + 0.3:
        return 0.0
    return min(1.0, (t - CH_T0) / 0.3) * (1.0 if t < CH_T1 else max(0.0, 1 - (t - CH_T1) / 0.3))


def draw_chain(img, t):
    glow_list = []
    for i, ((lbl, val), x, tc, tv) in enumerate(zip(CH_SPR, CH_X, CH_T, CH_V)):
        col = CHAIN[i][2]
        k = ramp(t, tc - 0.1, 0.25)
        kv = ramp(t, tv - 0.1, 0.25)
        rrect(img, x - 96, CH_Y - 46, x + 96, CH_Y + 46, 16, C3(DARK))
        rrect_outline(img, x - 96, CH_Y - 46, x + 96, CH_Y + 46, 16, C3(mixc(M_DARK, col, max(0.5 * k, kv))), 3 + 2 * kv)
        if i > 0:
            cx_ = x - 105
            poly(img, [(cx_ - 6, CH_Y - 11), (cx_ + 7, CH_Y), (cx_ - 6, CH_Y + 11)], C3(mixc(M_DARK, col, kv)))
        if k > 0.01:
            blit(img, lbl, x, CH_Y - 21 * ease_io(kv), opacity=k)
        if kv > 0.01:
            pop = pop_k(t, tv, 0.45)
            blit(img, val, x, CH_Y + 16, opacity=kv, scale=1 + 0.25 * pop)
            if pop > 0.01:
                glow_list.append((x, col, pop))
    return glow_list


# ------------------------------------------------------------------ top view car (typical car: wheelbase 2.7 m, pivot track 1.5 m)
PXM = 118
WB, TRK = 2.7 * PXM, 1.5 * PXM
KXI, KXO = 606.0, 606.0 + 1.5 * PXM      # inner (left) / outer (right) front pivot in a left turn
AYF, AYR = 861.0, 861.0 + 2.7 * PXM
CXM = (KXI + KXO) / 2
THW, THH = 17, 42
ARM_L = 92.0
ARM_A = math.atan((CXM - KXI) / WB)       # steering arms point at the middle of the rear axle (classic rule)
BOX_I, BOX_O, BOX_Y = 620, 900, 545
D35 = math.radians(35)


def ack_out(di):
    return math.atan(1.0 / (1.0 / math.tan(di) + TRK / WB)) if di > 1e-4 else di


def center_x(di):
    return KXI - WB / math.tan(max(di, 1e-3))


def arm_tip(left, d):
    if left:
        return KXI + ARM_L * math.sin(ARM_A + d), AYF + ARM_L * math.cos(ARM_A + d)
    return KXO + ARM_L * math.sin(d - ARM_A), AYF + ARM_L * math.cos(d - ARM_A)


_L0 = (KXO - KXI) - 2 * ARM_L * math.sin(ARM_A)


def link_out(di):
    """outer wheel angle produced by the trapezoid linkage (tie rod length fixed)."""
    px, py = arm_tip(True, di)
    lo, hi = -0.3, max(di, 0.0) + 0.3
    for _ in range(36):
        m = (lo + hi) / 2
        qx, qy = arm_tip(False, m)
        if math.hypot(qx - px, qy - py) < _L0:
            lo = m
        else:
            hi = m
    return (lo + hi) / 2


def car_top(img, glow, t, di, do, hl_i=0.0, hl_o=0.0, shake=0.0, arms=0.0, wedges=(0.0, 0.0, 0.0)):
    bx0, bx1 = CXM - 0.9 * PXM, CXM + 0.9 * PXM
    by0, by1 = AYF - 0.95 * PXM, AYR + 0.9 * PXM
    rrect(img, bx0, by0, bx1, by1, 64, C3(mixc(DARK, CYAN, 0.14)))
    rrect_outline(img, bx0, by0, bx1, by1, 64, C3(CYAN, 0.7), 4)
    glass = C3(mixc(DARK, CYAN, 0.32))
    poly(img, [(bx0 + 20, AYF + 62), (bx1 - 20, AYF + 62), (bx1 - 30, AYF + 122), (bx0 + 30, AYF + 122)], glass)
    poly(img, [(bx0 + 30, AYR - 58), (bx1 - 30, AYR - 58), (bx1 - 20, AYR - 14), (bx0 + 20, AYR - 14)], glass)
    line(img, KXI, AYF, KXO, AYF, C3(M_MID), 8)
    line(img, KXI, AYR, KXO, AYR, C3(M_MID), 8)
    ki, ko, bad = wedges
    for x, d, col, k in ((KXI, di, BLUE, ki), (KXO, do, mixc(ORANGE, RED, bad), ko)):
        if k > 0.01:
            dashed(img, x, AYF, x, AYF - 125, C3(M_LIGHT, k), 3, 10, 8)
            wedge(img, x, AYF, 115, -math.pi / 2 - d, -math.pi / 2, col, k)
    ph = -t * 0.9
    tire_rot(img, KXI, AYR, THW, THH, 0.0, M_HI, phase=ph)
    tire_rot(img, KXO, AYR, THW, THH, 0.0, M_HI, phase=ph)
    tire_rot(img, KXI, AYF, THW, THH, -di, BLUE, phase=ph)
    tire_rot(img, KXO + shake, AYF, THW, THH, -do, mixc(ORANGE, RED, bad), phase=ph)
    if arms > 0.01:
        pl, pr = arm_tip(True, di), arm_tip(False, do)
        line(img, KXI, AYF, pl[0], pl[1], C3(M_HI, arms), 10)
        line(img, KXO, AYF, pr[0], pr[1], C3(M_HI, arms), 10)
        line(img, pl[0], pl[1], pr[0], pr[1], C3(CYAN, arms), 8)
        for p in (pl, pr, (KXI, AYF), (KXO, AYF)):
            circle(img, p[0], p[1], 8, C3(YEL, arms))
    for x, h, col in ((KXI, hl_i, BLUE), (KXO, hl_o, ORANGE)):
        if h > 0.01:
            circle(glow, x, AYF, 64, C3(col, 0.6 * h), th=14, s=0.5)


def wheel_paths(img, glow, t, di, k=1.0, sweep=1.0, hl=0.0):
    if k <= 0.01 or sweep <= 0.01:
        return
    cx, cy = center_x(di), AYR
    span = 0.42 * sweep
    for x, y, col, w in ((KXI, AYR, M_LIGHT, 4), (KXO, AYR, M_LIGHT, 4), (KXO, AYF, ORANGE, 5), (KXI, AYF, BLUE, 5 + 4 * hl)):
        r = math.hypot(x - cx, y - cy)
        th0 = math.atan2(cy - y, x - cx)
        dashed_arc(img, cx, cy, r, th0, th0 + span, C3(col, k), w, phase=t * 120)
    if hl > 0.01:
        r = math.hypot(KXI - cx, AYF - cy)
        th0 = math.atan2(cy - AYF, KXI - cx)
        pts = [(cx + r * math.cos(th0 + span * i / 16), cy - r * math.sin(th0 + span * i / 16)) for i in range(17)]
        polyline(glow, pts, C3(BLUE, 0.6 * hl * k), 18, s=0.5)


def axle_lines(img, t, di, do, k=1.0, bad=0.0, ok=0.0, lbl=0.0):
    if k <= 0.01 or di < 0.08:
        return
    cx = center_x(di)
    dashed(img, KXI - 22, AYR, cx, AYR, C3(M_LIGHT, k), 4)
    dashed(img, KXI, AYF, cx, AYR, C3(BLUE, k), 4)
    xo = KXO - WB / math.tan(max(do, 1e-3))
    dashed(img, KXO, AYF, xo, AYR, C3(mixc(ORANGE, RED, bad), k), 4)
    circle(img, cx, AYR, 12, C3(WHITE, k))
    circle(img, cx, AYR, 24 + 6 * math.sin(t * 6), C3(WHITE, 0.5 * k), th=3)
    if lbl > 0.01:
        blit(img, TXT_S['CENTER'], cx + 8, AYR + 58, opacity=lbl * k)
    if bad > 0.3 and abs(xo - cx) > 20:
        circle(img, xo, AYR, 10, C3(RED, k))
        red_x(img, xo, AYR - 46, 18, min(1.0, (bad - 0.3) / 0.5))
    if ok > 0.01:
        check(img, cx, AYR - 62, 26, ok * k)


def curb(img, t, k=1.0):
    cx, cy = center_x(D35), AYR
    for j in range(14):
        th = (j * 0.16 - t * 0.45) % 2.24 - 0.3
        if -0.25 < th < 1.7:
            a, b = th, th + 0.07
            line(img, cx + 330 * math.cos(a), cy - 330 * math.sin(a), cx + 330 * math.cos(b), cy - 330 * math.sin(b),
                 C3(M_MID, k), 6)


def angle_boxes(img, t, di, do, k, bad=0.0, ne=0.0):
    deg_box(img, BOX_I, BOX_Y, math.degrees(di), BLUE, 'INNER', k, pop_k(t, T35_S, 0.45))
    deg_box(img, BOX_O, BOX_Y, math.degrees(do), mixc(ORANGE, RED, bad), 'OUTER', k, pop_k(t, T27_S, 0.45))
    if ne > 0.01:
        blit(img, BIG['≠'], (BOX_I + BOX_O) / 2, BOX_Y - 4, opacity=ne, scale=0.55)


# ------------------------------------------------------------------ 1 intro: car in a turn, front wheels at different angles
def scene_intro(img, glow, t):
    do = ack_out(D35)
    curb(img, t)
    wheel_paths(img, glow, t, D35, 1.0, 1.0)
    car_top(img, glow, t, D35, do, wedges=(1.0, 1.0, 0.0))
    angle_boxes(img, t, D35, do, 1.0, ne=1.0)
    if t >= TURN_A - 0.1:
        k = ease_out3((t - TURN_A + 0.1) / 0.3)
        blit(img, BIG['WHY?'], 330, 1335, opacity=k, scale=1.5 - 0.5 * k)


def scene_title(img, glow, t):
    k = ease_out3((t - PART_S + 0.1) / 0.3)
    blit(img, SPR_HEAD1, 540, 690, opacity=k, scale=2.0 - k)
    k2 = ease_out3((t - PART_S - 0.15) / 0.3)
    blit(img, SPR_HEAD2, 540, 850, opacity=k2, scale=2.0 - k2)
    steering_wheel(img, glow, 540, 1110, 125, math.radians(50) * math.sin((t - PART_S) * 2.4))


# ------------------------------------------------------------------ 2+3 rack and pinion, tie rods (side view gear, top view wheels)
SWX, SWY, SWR = 540, 714, 112
PNX, PNY, PNR = 540, 1062, 44
PN_PITCH = 36.0
RKY = 1132
RK0, RK1 = 330, 750
WLX, WRX, WTY = 175, 905, 960
RARM, RARM_A = 150.0, math.radians(18)


def sa_c(t):
    a = math.radians(5) * math.sin(2 * math.pi * (t - STEERING_B) / 2.2) * ramp(t, STEERING_B, 0.4) * (1 - ramp(t, TURN_C - 0.5, 0.4))
    if t > TURN_C - 0.1:
        a = math.radians(110) * eramp(t, TURN_C - 0.1, SLIDES_S + 0.5 - TURN_C)
    if t > PUSH_S - 0.15:
        a = math.radians(110) * (1 - 2 * eramp(t, PUSH_S - 0.15, PIVOT_S + 0.45 - PUSH_S))
    return a


def rack_u(t):
    return PN_PITCH * sa_c(t)


def wheel_angles_c(u):
    s = math.sin(RARM_A)
    dl = math.asin(max(-1.0, min(1.0, s + u / RARM))) - RARM_A
    dr = math.asin(max(-1.0, min(1.0, u / RARM - s))) + RARM_A
    return dl, dr


def tips_c(u):
    dl, dr = wheel_angles_c(u)
    return ((WLX + RARM * math.sin(RARM_A + dl), WTY + RARM * math.cos(RARM_A + dl)),
            (WRX + RARM * math.sin(dr - RARM_A), WTY + RARM * math.cos(dr - RARM_A)), dl, dr)


def scene_rack(img, glow, t):
    sa = sa_c(t)
    u = PN_PITCH * sa
    tl, tr, dl, dr = tips_c(u)
    k_sw = ease_out3(ramp(t, STEERING_B - 0.1, 0.3))
    k_sh = eramp(t, SHAFT_S - 0.1, 0.45)
    k_pn = ease_out3(ramp(t, PINION_B - 0.1, 0.3))
    k_rk = ease_out3(ramp(t, TOOTHED_S - 0.1, 0.3))
    k_wh = ramp(t, TURN_C - 0.15, 0.3)
    hl_tie = ramp(t, TIE_S - 0.1, 0.25) * (1 - ramp(t, PIVOT_S + 0.4, 0.4))
    if k_sh > 0.01:
        y1 = SWY + (PNY - SWY) * k_sh
        line(img, SWX, SWY, SWX, y1, C3(M_MID), 18)
        line(img, SWX - 4, SWY, SWX - 4, y1, C3(M_LIGHT), 4)
        if k_sh > 0.7:
            circle(img, SWX, 925, 15, C3(M_LIGHT))
    if k_rk > 0.01:
        rrect_outline(img, 400, RKY - 34, 680, RKY + 34, 14, C3(M_MID, k_rk), 3)
        rack_bar(img, glow, RK0 + u, RK1 + u, RKY, k_rk, hl=pop_k(t, SLIDES_S, 0.9) + pop_k(t, RACK_B, 0.6))

    def wheels(f):
        for (px, py), (qx, qy), x, d, col in ((tl, (RK0 + u, RKY), WLX, dl, BLUE), (tr, (RK1 + u, RKY), WRX, dr, ORANGE)):
            line(f, qx, qy, px, py, C3(CYAN), 9 + 4 * hl_tie)
            if hl_tie > 0.01:
                line(glow, qx, qy, px, py, C3(CYAN, 0.6 * hl_tie), 26, s=0.5)
            tire_rot(f, x, WTY, 28, 66, -d, col, phase=0.0)
            line(f, x, WTY, px, py, C3(M_HI), 12)
            circle(f, x, WTY, 9, C3(YEL))
            circle(f, px, py, 8, C3(YEL))
    faded(img, k_wh, wheels)
    if k_pn > 0.01:
        gp = max(pop_k(t, PINION_B, 0.6), pop_k(t, SPINS_S, 0.9))
        gear(img, glow, PNX, PNY, PNR * (0.6 + 0.4 * k_pn), 12, -sa, YEL, glow_k=0.6 * gp)
    steering_wheel(img, glow, SWX, SWY, SWR * (0.7 + 0.3 * k_sw), sa, k_sw, hl=pop_k(t, TURN_C, 0.9))
    # rack direction arrow
    for t0, t1, sg in ((SLIDES_S - 0.1, TIE_S - 0.2, 1), (PUSH_S - 0.1, PIVOT_S + 0.3, -1)):
        if t0 <= t < t1 + 0.25:
            k = ramp(t, t0, 0.2) * (1 - ramp(t, t1, 0.25))
            arrow(img, 540 - 70 * sg, RKY + 70, 540 + 70 * sg, RKY + 70, C3(YEL, k), 10, 28)
    if PIVOT_S - 0.25 <= t < PIVOT_S + 0.9:
        k = ramp(t, PIVOT_S - 0.25, 0.2) * (1 - ramp(t, PIVOT_S + 0.65, 0.25))
        for x in (WLX, WRX):
            arc_arrow(img, x, WTY, 98, -2.35, -0.8, C3(ORANGE, k), 7, 22)


# ------------------------------------------------------------------ 4 geared slow on purpose: 15 deg at the wheel = 1 deg at the tyres
SWD = (290, 800, 126)
TRD = (790, 800)


def sw_d(t):
    a = 0.0
    t0, t1 = SLOW_S - 0.25, FIFTEEN_S - 0.4
    if t0 < t < t1:
        a = 180 * math.sin(math.pi * (t - t0) / (t1 - t0)) ** 2
    if t >= FIFTEEN_S - 0.1:
        a = 15 * eramp(t, FIFTEEN_S - 0.1, 0.45)
    if t >= SMALL_S - 0.05:
        a = 15 * math.cos(2 * math.pi * (t - SMALL_S + 0.05) / 1.3)
    return a


def scene_ratio(img, glow, t):
    a = sw_d(t)
    ta = a / 15.0
    x, y, R = SWD
    kw = ramp(t, SLOW_S - 0.3, 0.3)
    wedge(img, x, y, R + 44, -math.pi / 2 - math.radians(a), -math.pi / 2, YEL, kw)
    steering_wheel(img, glow, x, y, R, math.radians(a), hl=pop_k(t, FIFTEEN_S, 0.9))
    tx, ty = TRD
    tr = math.radians(ta)
    dashed(img, tx, ty - 290, tx, ty + 130, C3(M_MID), 3)
    wedge(img, tx, ty, 290, -math.pi / 2 - tr, -math.pi / 2, ORANGE, kw)
    line(img, tx, ty, tx - 290 * math.sin(tr), ty - 290 * math.cos(tr), C3(ORANGE), 4)
    tire_rot(img, tx, ty, 44, 110, -tr, ORANGE, phase=0.0)
    if abs(ta) > 0.05:
        circle(glow, tx, ty, 120, C3(ORANGE, 0.3 * pop_k(t, ONE_D, 0.9)), th=20, s=0.5)
    k = ramp(t, T['D'] - 0.15, 0.3)
    deg_box(img, x, 1085, a, YEL, 'STEERING WHEEL', k, pop_k(t, FIFTEEN_S, 0.45), hw=150)
    deg_box(img, tx, 1085, ta, ORANGE, 'TIRES', k, pop_k(t, ONE_D, 0.45), hw=110)
    if t >= ONE_D:
        k2 = ease_out3((t - ONE_D) / 0.3)
        blit(img, BIG['15 : 1'], 540, 1245, opacity=k2, scale=(1.4 - 0.4 * k2) * 0.75)
        blit(img, UNIT['TYPICAL CAR'], 540, 1320, opacity=k2)
    if t >= EASY_S - 0.15:
        check(img, 760, 1245, 28, ease_out3((t - EASY_S + 0.15) / 0.3))


# ------------------------------------------------------------------ 5 electric power steering: sensor + motor help
PSX, PSY, PSR = 380, 722, 104
SENS_Y = 866
MOT = (470, 925, 660, 1005)
FBAR = (832, 640, 988, 1200)
PNY_E, RKY_E = 1122, 1192


def sa_e(t):
    return math.radians(55) * math.sin(2 * math.pi * (t - T['E'] + 0.3) / 2.6)


def scene_power(img, glow, t):
    sa = sa_e(t)
    rate = abs(math.cos(2 * math.pi * (t - T['E'] + 0.3) / 2.6))
    hk = eramp(t, HELPS_S - 0.25, 0.6)
    if t >= PARKING_S - 0.1:
        k = ease_out3((t - PARKING_S + 0.1) / 0.25)
        s = 50 * (0.6 + 0.4 * k)
        rrect(img, 160 - s, 640 - s, 160 + s, 640 + s, 14, C3(BLUE, k))
        rrect_outline(img, 160 - s, 640 - s, 160 + s, 640 + s, 14, C3(WHITE, k), 4)
        blit(img, SPR_P, 160, 642, opacity=k, scale=s / 50)
    u = PN_PITCH * sa
    rack_bar(img, glow, 170 + u, 590 + u, RKY_E)
    line(img, PSX, PSY, PSX, PNY_E - 40, C3(M_MID), 18)
    line(img, PSX - 4, PSY, PSX - 4, PNY_E - 40, C3(M_LIGHT), 4)
    gear(img, glow, PSX, PNY_E, 44, 12, -sa, YEL)
    km = ease_out3(ramp(t, ELECTRIC_S - 0.1, 0.35))
    spin = t * (2.0 + 9.0 * hk)
    if km > 0.01:
        gear(img, glow, PSX, 965, 34 * km, 10, -sa, M_LIGHT)
        gear(img, glow, PSX + 52, 965, 28 * km, 8, sa * 1.25, M_LIGHT)
        x0, y0, x1, y1 = MOT
        rrect(img, x0, y0, x1, y1, 18, C3(DARK, km))
        stripes(img, x0 + 10, y0 + 8, x1 - 10, y1 - 8, spin * 40, mixc(DARK, CYAN, 0.55 * km), gap=24)
        rrect_outline(img, x0, y0, x1, y1, 18, C3(CYAN, km), 5)
        if hk > 0.01:
            circle(glow, (x0 + x1) / 2, (y0 + y1) / 2, 110, C3(CYAN, 0.45 * hk), th=24, s=0.5)
    ks = ramp(t, SENSOR_S - 0.1, 0.3)
    if ks > 0.01:
        sens = ks * (0.4 + 0.6 * rate)
        rrect(img, PSX - 28, SENS_Y - 17, PSX + 28, SENS_Y + 17, 8, C3(mixc(M_MID, YEL, sens)))
        circle(glow, PSX, SENS_Y, 44, C3(YEL, 0.5 * sens), s=0.5)
        if t > TWIST_S - 0.1:
            kk = ramp(t, TWIST_S - 0.1, 0.3)
            dashed(img, PSX + 30, SENS_Y, MOT[0], 945, C3(YEL, kk), 4, 12, 9)
            f = ((t - TWIST_S) * 1.6) % 1.0
            circle(img, PSX + 30 + (MOT[0] - PSX - 30) * f, SENS_Y + (945 - SENS_Y) * f, 9, C3(YEL, kk))
    steering_wheel(img, glow, PSX, PSY, PSR, sa, hl=0.6 * ramp(t, TWIST_S - 0.1, 0.2) * (1 - ramp(t, TWIST_S + 0.8, 0.3)))
    if TWIST_S - 0.15 <= t < TWIST_S + 1.2:
        k = ramp(t, TWIST_S - 0.15, 0.2) * (1 - ramp(t, TWIST_S + 0.9, 0.3))
        arc_arrow(img, PSX, PSY, PSR + 34, -2.6, -1.5, C3(YEL, k), 8, 24)
        arc_arrow(img, PSX, PSY, PSR + 34, -0.54, -1.64, C3(YEL, k), 8, 24)
    # force bar: what the steering needs while parking, and who provides it
    kb = ramp(t, FORCE_S - 0.3, 0.3)
    if kb > 0.01:
        x0, yt, x1, yb = FBAR
        blit(img, UNIT['STEERING FORCE'], (x0 + x1) / 2 - 40, yt - 40, opacity=kb)
        rrect(img, x0, yt, x1, yb, 16, C3(DARK, kb))
        full = eramp(t, FORCE_S - 0.2, 0.7)
        you = full * (1 - 0.75 * hk)
        hy = (yb - yt - 8) * you
        hm = (yb - yt - 8) * full * 0.75 * hk
        if hy > 2:
            rrect(img, x0 + 4, yb - 4 - hy, x1 - 4, yb - 4, 12, C3(mixc(ORANGE, RED, 0.3 * (1 - hk)), kb))
            blit(img, TXT_S['YOU'], (x0 + x1) / 2, yb - 4 - hy / 2 if hy > 60 else yb - 34, opacity=kb)
        if hm > 2:
            rrect(img, x0 + 4, yb - 4 - hy - hm, x1 - 4, yb - 4 - hy, 12, C3(CYAN, kb))
            blit(img, TXT_S['MOTOR'], (x0 + x1) / 2, yb - 4 - hy - hm / 2, opacity=kb * min(1.0, hm / 80))
        rrect_outline(img, x0, yt, x1, yb, 16, C3(M_LIGHT, kb), 3)


# ------------------------------------------------------------------ 6-8 shared centre, 35 vs 27 deg, scrub, angled arms (top view)
def di_turn(t):
    d = 35 * eramp(t, TURN_F - 0.1, 0.7)
    if t > ANGLED_S - 0.25:
        d = 35 * (1 - eramp(t, ANGLED_S - 0.25, 0.6))
    if t > AUTO_S - 0.15:
        d = 35 * eramp(t, AUTO_S - 0.15, 0.9)
    return math.radians(d)


def smoke(img, x, y, t, k):
    if k <= 0.01:
        return
    for j in range(8):
        age = ((t - SCRUB_S) * 1.5 + j / 8) % 1.0
        r = 12 + 44 * age
        px = x + 36 + 80 * age + 12 * math.sin(j * 2.1)
        py = y + 30 * ((j % 3) - 1) - 30 * age
        circle(img, px, py, r, C3(mixc(DARK, M_LIGHT, 0.6 * (1 - age)), k))


def carriage(img, x, y, k=1.0, t=0.0):
    wood, dark = C3(WOOD, k), C3(mixc(WOOD, (0, 0, 0), 0.35), k)
    line(img, x + 60, y + 4, x + 175, y - 22, wood, 7)
    rrect(img, x - 86, y - 92, x + 74, y - 78, 6, dark)
    rrect(img, x - 76, y - 80, x + 64, y + 14, 12, wood)
    rrect(img, x - 58, y - 64, x - 8, y - 22, 6, C3(DARK, k))
    rrect(img, x + 6, y - 64, x + 48, y - 22, 6, C3(DARK, k))
    for wx, wr in ((x - 46, 46), (x + 50, 34)):
        wy = y + 70 - wr
        circle(img, wx, wy, wr, wood, th=7)
        for j in range(8):
            a = -t * 2.0 * 46 / wr + j * math.pi / 4
            line(img, wx, wy, wx + (wr - 3) * math.cos(a), wy + (wr - 3) * math.sin(a), wood, 3)
        circle(img, wx, wy, 6, wood)
    line(img, x - 140, y + 72, x + 190, y + 72, C3(M_MID, k), 3)


def scene_turn(img, glow, t):
    di = di_turn(t)
    arms = ramp(t, ARMS_S - 0.35, 0.3)
    base = ack_out(di) + (link_out(di) - ack_out(di)) * arms
    sk = eramp(t, SAME_G - 0.3, 0.45) * (1 - eramp(t, T['H'] - 0.3, 0.5))
    do = base + (di - base) * sk
    kp = ramp(t, CIRCLE_S - 0.25, 0.3) * (1 - ramp(t, BOTH_S - 0.2, 0.4))
    hl = ramp(t, INNER_F - 0.1, 0.3) * (1 - ramp(t, MORE_S + 0.5, 0.4))
    wheel_paths(img, glow, t, di, kp, eramp(t, CIRCLE_S - 0.25, 0.9), hl)
    ka = min(1.0, ramp(t, CENTER_S - 0.15, 0.3) * (1 - ramp(t, ANGLED_S - 0.35, 0.3)) + ramp(t, AUTO_S + 0.55, 0.35))
    axle_lines(img, t, di, do, ka, sk, ramp(t, AUTO_S + 0.85, 0.3), lbl=1 - ramp(t, T['G'], 0.4))
    kw_i = ramp(t, MORE_S - 0.2, 0.3)
    kw_o = ramp(t, T27_S - 0.15, 0.3)
    scrub = ramp(t, SCRUB_S - 0.1, 0.2) * sk
    car_top(img, glow, t, di, do, hl_i=max(hl, pop_k(t, T35_S, 0.8)), hl_o=pop_k(t, T27_S, 0.8),
            shake=4 * math.sin(t * 70) * scrub, arms=arms, wedges=(kw_i, kw_o, sk))
    smoke(img, KXO + 10, AYF, t, scrub)
    kx = arms * (1 - ramp(t, AUTO_S + 0.1, 0.4))
    if kx > 0.01:
        for px in (KXI, KXO):
            dashed(img, px, AYF, CXM, AYR, C3(YEL, kx), 5)
        circle(img, CXM, AYR, 11, C3(YEL, kx))
    if scrub > 0.01:
        blit(img, TXT['SCRUB!'], 930, 760, opacity=scrub, scale=1 + 0.3 * pop_k(t, SCRUB_S, 0.4))
    kb = ramp(t, MORE_S - 0.2, 0.3)
    angle_boxes(img, t, di, do, kb, sk, kb * (1 - ramp(t, ANGLED_S - 0.3, 0.3)) * (1 - sk) * (di > 0.3))
    if t >= ACKER_S - 0.1:
        k = ease_out3((t - ACKER_S + 0.1) / 0.3)
        blit(img, TXT['ACKERMANN STEERING'], 330, 1335, opacity=k, scale=1.3 - 0.3 * k)
    if t >= HORSE_S - 0.15:
        k = ease_out3((t - HORSE_S + 0.15) / 0.3)
        carriage(img, 290, 690, k, t)
    if t >= E1818_S - 0.1:
        k = ease_out3((t - E1818_S + 0.1) / 0.25)
        blit(img, TXT['PATENTED'], 300, 815, opacity=k)
        blit(img, BIG['1818'], 300, 900, opacity=k, scale=(1.6 - 0.6 * k) * 0.7)


# ------------------------------------------------------------------ 9 teaser: suspension (a car without shock absorbers keeps bouncing)
GY_K, CXK = 1000, 540
V_K = 650.0
T_HIT = BOUNCE_S - 0.35
F_B = 1.4


def bump_h(x, t):
    xb = (CXK + 165) - V_K * (t - T_HIT)
    d = abs(x - xb)
    return 26 * math.cos(math.pi * d / 110) ** 2 if d < 55 else 0.0


def scene_teaser(img, glow, t):
    road_side(img, GY_K, t * V_K)
    xb = (CXK + 165) - V_K * (t - T_HIT)
    if -80 < xb < W + 80:
        pts = [(xb + dx, GY_K - bump_h(xb + dx, t)) for dx in range(-56, 57, 4)]
        poly(img, pts + [(xb + 56, GY_K + 2), (xb - 56, GY_K + 2)], C3(M_DARK))
        polyline(img, pts, C3(M_MID), 4)
    u = t - T_HIT
    dy = -18 * math.sin(2 * math.pi * F_B * u) if u > 0 else 0.0
    pitch = 0.035 * math.sin(2 * math.pi * F_B * u - 0.9) if u > 0 else 0.0
    R = 62
    wy = GY_K - R
    ca, sa = math.cos(pitch), math.sin(pitch)

    def Q(uu, v):
        return (CXK + uu * ca + v * sa, wy + dy + uu * sa - v * ca)
    poly(img, [Q(a, b) for a, b in CAR_BODY], C3(CYAN))
    poly(img, [Q(a, b) for a, b in CAR_WIN1], C3(DARK))
    poly(img, [Q(a, b) for a, b in CAR_WIN2], C3(DARK))
    hx, hy = Q(256, 64)
    circle(img, hx, hy, 9, C3(YEL))
    ksp = 0.55 + 0.45 * ramp(t, SUSP_S - 0.1, 0.3)
    for uu in (165, -165):
        x = CXK + uu
        y = wy - bump_h(x, t)
        mx, my = Q(uu, 128)
        pts = [(x + (0 if j in (0, 10) else (15 if j % 2 else -15)), y + (my - y) * j / 10) for j in range(11)]
        polyline(img, pts, C3(YEL, ksp), 6)
        wheel_icon(img, x, y, R, -t * V_K / R, M_HI)
    if t >= SHOCK_S - 0.1:
        k = ease_out3((t - SHOCK_S + 0.1) / 0.3)
        rrect(img, 912, 905, 948, 975, 8, C3(M_MID, k))
        line(img, 930, 855, 930, 905, C3(M_LIGHT, k), 8)
        rrect(img, 905, 846, 955, 858, 4, C3(M_LIGHT, k))
        red_x(img, 930, 912, 44, k)
    if u > 0:
        n = int(F_B * u) + 1
        k = ramp(t, T_HIT, 0.2)
        counter(img, 930, 760, n, ORANGE, 'BOUNCES', k, pop=pop_k(t, T_HIT + (n - 1) / F_B, 0.3))
    if t >= SUSP_S - 0.1:
        blit(img, SPR_PART7, W / 2, 1185, opacity=ease_out3((t - SUSP_S + 0.1) / 0.3))
    kc = ease_out3(ramp(t, FOLLOW_S - 0.45, 0.35))
    if kc > 0.01:
        blit(img, TXT['HOW DO YOU STEER?'], 540, 512, opacity=kc)
        for x, key, col, hands in ((298, 'ONE HAND', BLUE, (-0.45,)), (782, 'BOTH HANDS', ORANGE, (-1.57, 1.57))):
            rrect(img, x - 228, 560, x + 228, 650, 22, C3(DARK, kc))
            rrect_outline(img, x - 228, 560, x + 228, 650, 22, C3(col, kc), 4)
            steering_wheel(img, glow, x - 180, 605, 30, 0.0, kc)
            for a in hands:
                circle(img, x - 180 + 30 * math.sin(a), 605 - 30 * math.cos(a), 9, C3(YEL, kc))
            blit(img, TXT[key], x + 38, 607, opacity=kc)
        blit(img, TXT_S['COMMENT BELOW'], 540, 690, opacity=kc)


SCENES = [(0.0, scene_intro), (PART_S - 0.15, scene_title), (T['B'] - 0.15, scene_rack),
          (T['D'] - 0.15, scene_ratio), (T['E'] - 0.15, scene_power), (T['F'] - 0.15, scene_turn),
          (T['K'] - 0.15, scene_teaser)]
FADE = 0.25


def _tie_mid(t):
    u = rack_u(t)
    (px, py) = tips_c(u)[1]
    return ((px + RK1 + u) / 2, (py + RKY) / 2)


LABELS = [('SHAFT', WHITE, 790, 905, lambda t: (SWX + 10, 905), SHAFT_S, T['D'] - 0.4),
          ('PINION', YEL, 800, 1014, lambda t: (PNX + 40, PNY - 14), PINION_B, T['D'] - 0.4),
          ('RACK', M_HI, 320, 1250, lambda t: (RK0 + rack_u(t) + 160, RKY + 16), RACK_B, T['D'] - 0.4),
          ('TIE ROD', CYAN, 880, 1250, _tie_mid, TIE_S, T['D'] - 0.4),
          ('TORQUE SENSOR', YEL, 160, 965, lambda t: (PSX - 30, SENS_Y + 6), SENSOR_S, T['F'] - 0.4),
          ('ELECTRIC MOTOR', CYAN, 600, 1085, lambda t: (565, 1006), ELECTRIC_S, T['F'] - 0.4),
          ('STEERING ARMS', WHITE, 370, 1000, lambda t: arm_tip(True, di_turn(t)), ARMS_S, T['K'] - 0.4)]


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
