"""How Cars Work - Part 9: Electric motor.  python3 render.py stills t... | range a b out.mp4"""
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
LAUNCH_S = ws('A', 'launch')
HARD_S = ws('A', 'hard')
STAND_S = ws('A', 'standstill')
PART_S = ws('A', 'part')
MAGNETS_B = ws('B', 'magnets')
OPP_S = ws('B', 'opposite')
ATTRACT_S = ws('B', 'attract')
LIKE_S = ws('B', 'like')
PUSH_S = ws('B', 'push')
CURRENT_C = ws('C', 'current')
COIL_C = ws('C', 'coil')
BECOMES_S = ws('C', 'becomes')
MAGNET_C = ws('C', 'magnet')
SWITCH_S = ws('C', 'switch')
OFF_S = ws('C', 'off')
GONE_S = ws('C', 'gone')
ELEC_D = ws('D', 'electric')
RING_S = ws('D', 'ring')
STATOR_S = ws('D', 'stator')
INSIDE_S = ws('D', 'inside')
SPINS_D = ws('D', 'spins')
ROTOR_D = ws('D', 'rotor')
STRONG_S = ws('D', 'strong')
MAGNETS_D = ws('D', 'magnets')
BATT_E = ws('E', 'battery')
DELIV_S = ws('E', 'delivers')
DIRECT_S = ws('E', 'direct')
INV_E = ws('E', 'inverter')
N3_S = ws('E', '3')
ALT_S = ws('E', 'alternating')
SWITCHING_S = ws('E', 'switching')
THOUS_S = ws('E', 'thousands')
FED_S = ws('F', 'fed')
ONE_F = ws('F', 'one')
COILS_F = ws('F', 'coils')
ROT_F = ws('F', 'rotating')
FIELD_F = ws('F', 'field')
ROTORS_F = ws('F', "rotor's")
CHASE_S = ws('F', 'chase')
WHEELS_F = ws('F', 'wheels')
TURN_S = ws('F', 'turn')
SPEED_G = ws('G', 'speed')
FASTER_S = ws('G', 'faster')
N20K_S = ws('G', '20000')
TRICK_S = ws('H', 'trick')
GAS_S = ws('H', 'gas')
REVS_S = ws('H', 'revs')
TORQUE_H = ws('H', 'torque')
ELEC_H = ws('H', 'electric')
FULL_S = ws('H', 'full')
ZERO_S = ws('H', '0')
SLOW_S = ws('I', 'slow')
DRIVE_S = ws('I', 'drive')
GEN_S = ws('I', 'generator')
RECH_S = ws('I', 'recharges')
BATT_I = ws('I', 'battery')
NEXT_S = ws('K', 'next')
BATT_K = ws('K', 'battery')
GIANT_S = ws('K', 'giant')
LITH_S = ws('K', 'lithium')
CELLS_S = ws('K', 'cells')
FLOOR_S = ws('K', 'floor')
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
SPR_TITLE = fit(text_sprite([('PART 9: ', WHITE), ('ELECTRIC MOTOR', YEL)], font(F_BLACK, 76)))


def badge(text, col=WHITE):
    return fit(text_sprite([(text, col)], font(F_XBOLD, 40), tracking=3))


BADGES = [(0.0, PART_S, badge('WHY DO EVs LAUNCH SO HARD?', YEL)),
          (PART_S, T['B'], badge('INSIDE THE ELECTRIC MOTOR')),
          (T['B'], T['C'], badge('STEP 1: MAGNETS', CYAN)),
          (T['C'], T['D'], badge('STEP 2: THE ELECTROMAGNET', ORANGE)),
          (T['D'], T['E'], badge('STEP 3: STATOR + ROTOR', YEL)),
          (T['E'], T['F'], badge('STEP 4: THE INVERTER', CYAN)),
          (T['F'], T['G'], badge('STEP 5: A ROTATING FIELD', GREEN)),
          (T['G'], T['H'], badge('MORE SPEED = FASTER FIELD', ORANGE)),
          (T['H'], T['I'], badge('THE ANSWER: TORQUE', GREEN)),
          (T['I'], T['K'], badge('BONUS: ENERGY COMES BACK', BLUE)),
          (T['K'], 1e9, badge('NEXT: THE EV BATTERY', CYAN))]
BIG = {k: fit(text_sprite([(k, c)], font(F_BLACK, 130), stroke=6, shadow=0.8), 980) for k, c in
       [('WHY?', YEL)]}
SPR_HEAD1 = fit(text_sprite([('THE', WHITE)], font(F_BLACK, 110), shadow=0.8))
SPR_HEAD2 = fit(text_sprite([('ELECTRIC MOTOR', YEL)], font(F_BLACK, 112), shadow=0.8))
SPR_PART10 = fit(text_sprite([('PART 10: ', WHITE), ('EV BATTERY', YEL)], font(F_BLACK, 74)))
SPR_FOLLOW = fit(text_sprite([('FOLLOW FOR PART 10', (10, 14, 24))], font(F_BLACK, 54), shadow=0), 560)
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


# ------------------------------------------------------------------ 1 hook: EV vs gas car from a standstill (live MPH)
GY1, GY2, CSC = 860, 1200, 0.62
A_EV, A_GAS, PRE = 9.0, 4.0, 0.25          # m/s^2 (0-60 mph in ~3 s vs ~6.7 s); PRE: already rolling at frame 0


def race_x(t, a):
    u = t + PRE
    return 200 + 0.5 * a * u * u * 8.0      # 8 px per metre


def scene_intro(img, glow, t):
    lane(img, GY1)
    lane(img, GY2)
    for gy, a, body, col, name, cy_, tp in ((GY1, A_EV, CYAN, GREEN, 'EV', 630, LAUNCH_S),
                                             (GY2, A_GAS, mixc(ORANGE, M_MID, 0.45), ORANGE, 'GAS', 975, HARD_S)):
        x = race_x(t, a)
        v = a * (t + PRE)
        Rw = 62 * CSC
        L = min(240.0, v * 9)
        for j, dy in enumerate((38, 80, 122)):
            xt = x - 266 * CSC - 16 - 24 * j
            line(img, xt - L, gy - dy, xt, gy - dy, C3(M_LIGHT, 0.45), 4)
        if name == 'GAS':
            for j in range(4):
                age = (t * 2.4 + j / 4) % 1.0
                circle(img, x - 266 * CSC - 18 - 80 * age, gy - 26 - 26 * age, 9 + 22 * age, C3(GREY, 0.75 * (1 - age)))
        car_side(img, glow, x, gy, CSC, wang=(x - 200) / Rw, pitch=-0.035 * a / 9.0, body=body)
        if name == 'EV':
            bolt(img, x - 4, gy - Rw - 62 * CSC, 20, YEL)
            circle(glow, x - 4, gy - Rw - 62 * CSC, 34, C3(YEL, 0.5), s=0.5)
        counter(img, 900, cy_, v * 2.237, col, 'MPH', 1.0, pop=pop_k(t, tp, 0.4))
        chip(img, 115, gy - 200, txf(name, col, 40), col, 1.0, pop_k(t, tp, 0.4))
    if t >= STAND_S - 0.1:
        k = ease_out3((t - STAND_S + 0.1) / 0.3)
        blit(img, BIG['WHY?'], 540, 1335, opacity=k, scale=1.5 - 0.5 * k)


# ------------------------------------------------------------------ 2 title
def scene_title(img, glow, t):
    k = ease_out3((t - PART_S + 0.1) / 0.3)
    blit(img, SPR_HEAD1, 540, 640, opacity=k, scale=2.0 - k)
    k2 = ease_out3((t - PART_S - 0.15) / 0.3)
    blit(img, SPR_HEAD2, 540, 790, opacity=k2, scale=2.0 - k2)
    ra = 2.2 * t
    motor(img, glow, 540, 1095, 165, ra, coil_en(ra + math.pi / 4), letters=1.0)


# ------------------------------------------------------------------ 3 magnets: opposite poles attract, like poles push apart
def scene_magnets(img, glow, t):
    k = ease_out3(ramp(t, T['B'] - 0.1, 0.35))
    sc = 1 + 0.08 * pop_k(t, MAGNETS_B, 0.4)
    bob = 5 * math.sin(t * 2.6)
    u = ramp(t, ATTRACT_S - 0.32, 0.32)
    gap = 190 * (1 - u * u)
    y1 = 735 + bob
    ho = ramp(t, OPP_S - 0.1, 0.3)
    bar_magnet(img, glow, 540 - 130 * sc - gap / 2, y1, 'N', k, hl_r=ho, w=130 * sc)
    bar_magnet(img, glow, 540 + 130 * sc + gap / 2, y1, 'N', k, hl_l=ho, w=130 * sc)
    ka = ease_out3(ho) * (1 - ramp(t, ATTRACT_S - 0.1, 0.12))
    if ka > 0.01:
        arrow(img, 540 - 170, y1 - 88, 540 - 45, y1 - 88, C3(GREEN, ka), 9, 24)
        arrow(img, 540 + 170, y1 - 88, 540 + 45, y1 - 88, C3(GREEN, ka), 9, 24)
    if t >= ATTRACT_S:
        circle(glow, 540, y1, 120, C3(GREEN, 0.7 * pop_k(t, ATTRACT_S, 0.6)), th=26, s=0.5)
    chip(img, 540, 845, txf('OPPOSITE POLES ATTRACT', GREEN, 34), GREEN, ease_out3(ramp(t, ATTRACT_S - 0.05, 0.3)),
         pop_k(t, ATTRACT_S, 0.4))
    v = ease_out3(ramp(t, PUSH_S - 0.1, 0.45))
    gap2 = 34 + 230 * v
    y2 = 1060 - bob
    hl = ramp(t, LIKE_S - 0.1, 0.3)
    bar_magnet(img, glow, 540 - 130 * sc - gap2 / 2, y2, 'N', k, hl_r=hl, w=130 * sc)
    bar_magnet(img, glow, 540 + 130 * sc + gap2 / 2, y2, 'S', k, hl_l=hl, w=130 * sc)
    kr = ease_out3(hl)
    if kr > 0.01:
        d = 40 + 110 * v
        arrow(img, 540 - d, y2 - 88, 540 - d - 125, y2 - 88, C3(RED, kr), 9, 24)
        arrow(img, 540 + d, y2 - 88, 540 + d + 125, y2 - 88, C3(RED, kr), 9, 24)
    chip(img, 540, 1170, txf('LIKE POLES PUSH APART', RED, 34), RED, ease_out3(ramp(t, PUSH_S - 0.05, 0.3)),
         pop_k(t, PUSH_S, 0.4))


# ------------------------------------------------------------------ 4 electromagnet: current through a coil -> magnet; off -> gone
CX0, CX1, CYC = 330, 750, 830
LOOPS = [372 + i * 42 for i in range(9)]
WIRE = [(708, 896), (790, 896), (790, 1130), (290, 1130), (290, 896), (372, 896)]
WIRE_A = [(708, 896), (790, 896), (790, 1130), (722, 1130)]
WIRE_B = [(640, 1130), (290, 1130), (290, 896), (372, 896)]
NAILS = [470, 540, 610]


def cur_on(t):
    return ramp(t, CURRENT_C - 0.03, 0.1) * (1 - ramp(t, OFF_S + 0.02, 0.08))


def mag_c(t):
    return eramp(t, BECOMES_S - 0.1, 0.45) * (1 - eramp(t, OFF_S, 0.25))


def nail_y(t, i):
    up0 = MAGNET_C - 0.25 + 0.06 * i
    dn0 = OFF_S + 0.04 + 0.04 * i
    rest, stuck = 1000, 932
    if t < up0:
        return rest
    if t < dn0:
        u = min(1.0, (t - up0) / 0.18)
        return rest + (stuck - rest) * u * u
    u = (t - dn0) / 0.24
    if u < 1:
        return stuck + (rest - stuck) * u * u
    return rest - 14 * max(0.0, math.sin(min(1.0, (u - 1) * 0.24 / 0.16) * math.pi))


def scene_coil(img, glow, t):
    k = ease_out3(ramp(t, T['C'] - 0.15, 0.35))
    e = cur_on(t)
    mg = mag_c(t)
    if mg > 0.01:                                    # field lines leave N, loop around, enter S
        for j, (rx, ry) in enumerate(((300, 135), (355, 175), (410, 215))):
            pts = [(540 + rx * math.cos(a), CYC + ry * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 64)]
            polyline(img, pts, C3(CYAN, 0.55 * mg * k), 3, closed=True)
            for q in range(4):
                a = math.pi + (t * 0.9 + q / 4 + j * 0.13) % 1.0 * 2 * math.pi
                for sgn in (1, -1):
                    circle(img, 540 + rx * math.cos(a), CYC + sgn * ry * math.sin(a), 7, C3(CYAN, mg * k))
    line(img, 430, 1026, 650, 1026, C3(M_MID, k), 4)
    for i, x in enumerate(NAILS):
        y = nail_y(t, i)
        rrect(img, x - 7, y - 24, x + 7, y + 26, 4, C3(M_LIGHT, k))
        rrect(img, x - 15, y - 30, x + 15, y - 21, 3, C3(M_HI, k))
    polyline(img, WIRE_A, C3(M_LIGHT, k), 7)
    polyline(img, WIRE_B, C3(M_LIGHT, k), 7)
    flow(img, glow, WIRE, t, 16 * e, 300, YEL, r=6, k=k * e, seed=2, spread=0.0, gk=0.6)
    ang = -0.7 * (1 - ramp(t, CURRENT_C - 0.15, 0.12)) - 0.7 * ramp(t, OFF_S - 0.08, 0.12)
    circle(img, 640, 1130, 11, C3(M_HI, k))
    circle(img, 722, 1130, 11, C3(M_HI, k))
    line(img, 640, 1130, 640 + 84 * math.cos(ang), 1130 + 84 * math.sin(ang), C3(WHITE, k), 9)
    battery_icon(img, glow, 448, 1078, 520, 1182, 0.8, k)
    rrect(img, CX0, CYC - 34, CX1, CYC + 34, 10, C3(M_MID, k))
    rrect_outline(img, CX0, CYC - 34, CX1, CYC + 34, 10, C3(M_HI, k), 3)
    ccol = mixc(COPPER, YEL, 0.8 * e)
    for x in LOOPS:
        pts = [(x + 20 * math.cos(a), CYC + 64 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 28)]
        polyline(img, pts, C3(ccol, k), 12, closed=True)
    if e > 0.02:
        for x in LOOPS[::2]:
            circle(glow, x, CYC, 70, C3(YEL, 0.35 * e * k), s=0.5)
    if mg > 0.01:
        for p, col, x in (('N', RED, CX0 - 40), ('S', BLUE, CX1 + 40)):
            circle(img, x, CYC, 36, C3(col, mg * k))
            circle(glow, x, CYC, 60, C3(col, 0.7 * mg * k), s=0.5)
            blit(img, LET[p], x, CYC + 2, opacity=mg * k)
    on = CURRENT_C - 0.05 <= t < OFF_S
    rc = GREEN if on else (RED if t >= OFF_S else GREY)
    readout(img, 540, 598, 'ON' if on else 'OFF', rc, 'CURRENT', k, pop_k(t, CURRENT_C, 0.45) + pop_k(t, OFF_S, 0.45))
    if t >= GONE_S - 0.1:
        chip(img, 540, 1250, txf('NO CURRENT = NO MAGNET', RED, 34), RED, ease_out3(ramp(t, GONE_S - 0.1, 0.3)), pop_k(t, GONE_S, 0.4))
    else:
        chip(img, 540, 1250, txf('CURRENT = MAGNET', YEL, 34), YEL, ease_out3(ramp(t, MAGNET_C - 0.1, 0.3)) * (1 - ramp(t, OFF_S, 0.2)),
             pop_k(t, MAGNET_C, 0.4))


# ------------------------------------------------------------------ 5 motor: ring of coils = stator, magnet rotor inside
MDX, MDY, MDR = 540, 900, 230


def d_rot(t):
    u = max(0.0, t - SPINS_D + 0.1)
    return 1.8 * (u - 0.4 * (1 - math.exp(-u / 0.4)))


def scene_motor(img, glow, t):
    kr = ease_out3(ramp(t, ELEC_D - 0.15, 0.35))
    ck = [ease_out3(ramp(t, RING_S - 0.05 + 0.13 * j, 0.2)) for j in range(6)]
    rk = ease_out3(ramp(t, INSIDE_S - 0.1, 0.4))
    ra = d_rot(t)
    en = coil_en(ra + math.pi / 4, 0.75 * ramp(t, SPINS_D - 0.1, 0.4))
    for j in range(6):
        en[j] += pop_k(t, RING_S - 0.05 + 0.13 * j + 0.1, 0.4)
    motor(img, glow, MDX, MDY, MDR, ra, en, k=kr, coil_k=ck, rotor_k=rk, mag_hl=pop_k(t, STRONG_S, 1.0),
          ring_hl=pop_k(t, STATOR_S, 0.9), letters=ramp(t, MAGNETS_D - 0.15, 0.3))


# ------------------------------------------------------------------ 6 inverter: battery DC -> 3 alternating currents
BX0, BY0, BX1, BY1 = 75, 690, 225, 930
IVX, IVY = 485, 810
EMX, EMY, EMR = 862, 810, 122
PH_COL = [CYAN, GREEN, ORANGE]
PH_Y = [IVY - 44, IVY, IVY + 44]


def sw_count(t):
    return max(0.0, t - SWITCHING_S) * 10000


def scene_system(img, glow, t):
    kb = ease_out3(ramp(t, BATT_E - 0.1, 0.3))
    ki = ease_out3(ramp(t, INV_E - 0.1, 0.3))
    km = ease_out3(ramp(t, T['E'] - 0.1, 0.4))
    fd = eramp(t, DELIV_S - 0.1, 0.5)
    act = ramp(t, SWITCHING_S - 0.1, 0.2)
    if fd > 0.01:
        x1 = BX1 + (IVX - 105 - BX1) * fd
        line(img, BX1, IVY, x1, IVY, C3(M_LIGHT), 9)
        flow(img, glow, [(BX1, IVY), (IVX - 105, IVY)], t, 4 * fd, 140, YEL, r=7, k=1.0, seed=1, spread=0.0, gk=0.5)
    for i in range(3):
        f = eramp(t, N3_S - 0.1 + 0.12 * i, 0.35)
        if f > 0.01:
            br = 0.55 + 0.45 * math.sin(7.0 * t - 2 * math.pi * i / 3)
            x0, x1 = IVX + 105, EMX - EMR - 26
            line(img, x0, PH_Y[i], x0 + (x1 - x0) * f, PH_Y[i], C3(mixc(M_MID, PH_COL[i], br)), 8)
            if br > 0.6:
                circle(glow, (x0 + x1) / 2, PH_Y[i], 40, C3(PH_COL[i], 0.5 * (br - 0.6) / 0.4 * f), s=0.5)
    battery_icon(img, glow, BX0, BY0, BX1, BY1, 0.85, kb, GREEN, hl=pop_k(t, BATT_E, 0.8), pop=pop_k(t, BATT_E, 0.4))
    inverter_box(img, glow, IVX, IVY, t, ki, act, pop_k(t, INV_E, 0.4))
    chip(img, IVX, 935, txf('INVERTER', CYAN, 32), CYAN, ki, pop_k(t, INV_E, 0.4))
    kac = ramp(t, N3_S - 0.1, 0.4)
    en = [kac * (0.5 + 0.5 * math.sin(7.0 * t - 2 * math.pi * (j % 3) / 3)) for j in range(6)]
    motor(img, glow, EMX, EMY, EMR, 0.0, en, k=km, letters=0.0)
    # wave panel: flat DC in, three shifted AC waves out
    kp = ease_out3(ramp(t, DIRECT_S - 0.2, 0.3))
    if kp > 0.01:
        rrect(img, 75, 995, 405, 1190, 18, C3(DARK, kp))
        rrect_outline(img, 75, 995, 405, 1190, 18, C3(YEL, kp), 3)
        blit(img, txf('DC', YEL, 40), 240, 1036, opacity=kp, scale=1 + 0.3 * pop_k(t, DIRECT_S, 0.45))
        line(img, 105, 1150, 375, 1150, C3(M_MID, kp), 2)
        fl = eramp(t, DIRECT_S - 0.1, 0.5)
        line(img, 105, 1100, 105 + 270 * fl, 1100, C3(YEL, kp), 7)
    ka = ease_out3(ramp(t, N3_S - 0.2, 0.3))
    if ka > 0.01:
        arrow(img, 415, 1092, 462, 1092, C3(M_LIGHT, ka), 6, 18)
        rrect(img, 472, 995, 1005, 1190, 18, C3(DARK, ka))
        rrect_outline(img, 472, 995, 1005, 1190, 18, C3(CYAN, ka), 3)
        blit(img, txf('3 × AC', CYAN, 40), 738, 1036, opacity=ka, scale=1 + 0.3 * pop_k(t, ALT_S, 0.45))
        for i in range(3):
            fr = eramp(t, N3_S - 0.1 + 0.12 * i, 0.5)
            wave(img, 500, 980, 1118, 42, 2.0, -6.0 * t + 2 * math.pi * i / 3, PH_COL[i], ka, fr, 5)
    ks = ease_out3(ramp(t, SWITCHING_S - 0.15, 0.3))
    readout(img, 540, 1290, f'{int(sw_count(t)):,}', YEL, 'SWITCHES', ks, pop_k(t, THOUS_S, 0.45), hw=150)


# ------------------------------------------------------------------ 7+8 rotating field: coils fire one after another, the rotor chases it
SPX, SPY, SPR = 420, 880, 205
WHX, WHYC, WHR = 862, 880, 122
_TT = np.arange(0.0, DUR + 1.0, 0.01)


def fa_disc(t):
    return int(max(0.0, t - ONE_F) / 0.4) * math.pi / 3


def w_field(x):
    if x < ROT_F:
        return 0.0
    return 2.62 + 10.4 * ease_io((x - FASTER_S + 0.2) / 1.9)


_FA = np.concatenate([[0.0], np.cumsum([w_field(x) * 0.01 for x in _TT[:-1]])])
FA_ROT = fa_disc(ROT_F)


def field_ang(t):
    if t < ROT_F:
        return fa_disc(t)
    return FA_ROT + float(np.interp(t, _TT, _FA))


D0 = (field_ang(CHASE_S) - math.pi / 4) % math.pi


def rotor_spin(t):
    if t < CHASE_S:
        return 0.0
    return field_ang(t) - math.pi / 4 - field_ang(CHASE_S) + math.pi / 4 + D0 * (1 - math.exp(-(t - CHASE_S) / 0.5))


def rpm_val(t):
    if t < CHASE_S:
        return 0.0
    v = 3000 * ease_io((t - CHASE_S) / (TURN_S + 0.3 - CHASE_S))
    return v + 17000 * ease_io((t - FASTER_S + 0.2) / (N20K_S - FASTER_S + 0.2))


def scene_spin(img, glow, t):
    kw = ease_out3(ramp(t, FED_S - 0.1, 0.4))
    fk = ramp(t, ONE_F - 0.08, 0.12)
    fa = field_ang(t)
    ra = rotor_spin(t)
    w = w_field(t)
    blur = min(1.0, max(0.0, (w - 6.0) / 6.0))
    line(img, SPX, SPY, WHX, WHYC, C3(M_MID, kw), 30)
    line(img, SPX, SPY - 8, WHX, WHYC - 8, C3(M_HI, kw * 0.6), 4)
    wheel_icon(img, WHX, WHYC, WHR, ra / 2.4, M_HI if t < TURN_S - 0.1 else GREEN)
    if t >= TURN_S - 0.1:
        circle(glow, WHX, WHYC, WHR + 10, C3(GREEN, 0.6 * pop_k(t, TURN_S, 0.8)), th=20, s=0.5)
    motor(img, glow, SPX, SPY, SPR, ra, coil_en(fa, fk), mag_hl=pop_k(t, CHASE_S, 0.8), blur=blur, letters=1.0,
          fpole=(fa, fk * ease_out3(ramp(t, ROT_F - 0.15, 0.3)), pop_k(t, FIELD_F, 0.5)))
    kr = ease_out3(ramp(t, CHASE_S - 0.2, 0.3))
    rpm = rpm_val(t)
    readout(img, WHX, 690, f'{int(rpm / 10) * 10:,}', YEL if rpm >= 19990 else WHITE, 'RPM', kr, pop_k(t, N20K_S, 0.5), hw=130)
    if t >= N20K_S - 0.05:
        circle(glow, WHX, 690, 150, C3(YEL, 0.5 * pop_k(t, N20K_S, 0.9)), th=24, s=0.5)


# ------------------------------------------------------------------ 9 the answer: torque vs rpm (gas needs revs, electric full at 0)
GX0, GY0, GX1, GY1 = 170, 1150, 960, 640
_GAS = PchipInterpolator([0.08, 0.25, 0.5, 0.7, 0.88], [0.28, 0.52, 0.70, 0.66, 0.52])


def gpt(x, y):
    return (GX0 + (GX1 - GX0) * x, GY0 - (GY0 - GY1) * y)


def ev_tq(x):
    return 0.92 if x <= 0.45 else 0.92 * (0.45 / x) ** 0.6      # schematic: flat from 0 rpm, then tapers (stays above the gas curve)


def scene_torque(img, glow, t):
    ka = ease_out3(ramp(t, T['H'] - 0.1, 0.35))
    arrow(img, GX0, GY0 + 3, GX0, GY1 - 50, C3(M_LIGHT, ka), 6, 22)
    arrow(img, GX0 - 3, GY0, GX1 + 50, GY0, C3(M_LIGHT, ka), 6, 22)
    blit(img, txf('TORQUE', M_LIGHT, 32), GX0 + 92, GY1 - 52, opacity=ka)
    blit(img, txf('RPM', M_LIGHT, 32), GX1 - 4, GY0 + 40, opacity=ka)
    blit(img, txf('0', M_LIGHT, 32), GX0, GY0 + 40, opacity=ka, scale=1 + 0.5 * pop_k(t, ZERO_S, 0.5))
    fg = ease_io(ramp(t, REVS_S - 0.15, TORQUE_H + 0.4 - REVS_S))
    if fg > 0.01:
        xs = np.linspace(0.08, 0.08 + 0.8 * fg, 40)
        pts = [gpt(x, float(_GAS(x))) for x in xs]
        polyline(img, pts, C3(ORANGE), 9)
        circle(img, pts[-1][0], pts[-1][1], 14, C3(ORANGE))
        circle(glow, pts[-1][0], pts[-1][1], 34, C3(ORANGE, 0.6), s=0.5)
        x0, y0 = pts[0]
        circle(img, x0, y0, 10, C3(ORANGE))
    chip(img, 745, 1045, txf('GAS ENGINE', ORANGE, 34), ORANGE, ease_out3(ramp(t, GAS_S - 0.1, 0.3)), pop_k(t, GAS_S, 0.4))
    fe = ease_out3(ramp(t, FULL_S - 0.12, 0.45))
    if fe > 0.01:
        xs = np.linspace(0.0, fe, 50)
        pts = [gpt(x, ev_tq(x)) for x in xs]
        polyline(img, pts, C3(GREEN), 10)
        circle(glow, (pts[0][0] + pts[-1][0]) / 2, pts[0][1], 80, C3(GREEN, 0.35 * pop_k(t, FULL_S, 0.8)), s=0.5)
    chip(img, 560, 598, txf('ELECTRIC MOTOR', GREEN, 34), GREEN, ease_out3(ramp(t, ELEC_H - 0.1, 0.3)), pop_k(t, ELEC_H, 0.4))
    kz = ease_out3(ramp(t, ZERO_S - 0.1, 0.3))
    if kz > 0.01:
        px, py = gpt(0.0, 0.92)
        pz = pop_k(t, ZERO_S, 0.6)
        circle(img, px, py, 16 * (1 + 0.6 * pz), C3(GREEN, kz))
        circle(glow, px, py, 70, C3(GREEN, 0.8 * kz * (0.4 + pz)), th=18, s=0.5)
        dashed(img, px, py, px, GY0, C3(GREEN, kz), 4)
        chip(img, 540, 1250, txf('FULL TORQUE AT 0 RPM', GREEN, 36), GREEN, kz, pz)


# ------------------------------------------------------------------ 10 regen: wheels drive the motor -> generator -> battery
RBX0, RBY0, RBX1, RBY1 = 60, 740, 200, 990
RMX, RMY, RMR = 470, 860, 150
RWX, RWY, RWR = 870, 860, 118
FLOW_Y = 1130
_WI = np.concatenate([[0.0], np.cumsum([(60 - 35 * ease_io((x - SLOW_S + 0.2) / 4.2)) * 0.01 * 0.11 for x in _TT[:-1]])])


def mph_i(t):
    return 60 - 35 * ease_io((t - SLOW_S + 0.2) / 4.2)


def scene_regen(img, glow, t):
    k = ease_out3(ramp(t, T['I'] - 0.15, 0.35))
    wa = float(np.interp(t, _TT, _WI))
    ra = wa * 2.4
    kd = ease_out3(ramp(t, DRIVE_S - 0.1, 0.3))
    kg = ease_out3(ramp(t, GEN_S - 0.1, 0.3))
    kc = ease_out3(ramp(t, RECH_S - 0.1, 0.3))
    for x, y in ((130, RBY1), (RMX, RMY + RMR + 30), (RWX, RWY + RWR)):
        line(img, x, y, x, FLOW_Y, C3(M_MID, k), 6)
    line(img, 130, FLOW_Y, RWX, FLOW_Y, C3(M_MID, k), 6)
    kf = 1 - ramp(t, SLOW_S - 0.1, 0.3)
    flow(img, glow, [(130, FLOW_Y), (RWX, FLOW_Y)], t, 9 * kf, 260, YEL, r=8, k=k * kf, seed=3, spread=0.0, gk=0.5)
    flow(img, glow, [(RWX, FLOW_Y), (RMX, FLOW_Y)], t, 6 * kd, 260, BLUE, r=8, k=k * kd, seed=4, spread=0.0, gk=0.6)
    flow(img, glow, [(RMX, FLOW_Y), (130, FLOW_Y)], t, 6 * kc, 260, GREEN, r=8, k=k * kc, seed=5, spread=0.0, gk=0.6)
    line(img, RMX, RMY, RWX, RWY, C3(M_MID, k), 26)
    wheel_icon(img, RWX, RWY, RWR, wa, BLUE if t >= DRIVE_S - 0.1 else M_HI)
    if kd > 0.01:
        circle(glow, RWX, RWY, RWR + 10, C3(BLUE, 0.6 * pop_k(t, DRIVE_S, 0.9)), th=20, s=0.5)
    motor(img, glow, RMX, RMY, RMR, ra, coil_en(ra + math.pi / 4, 0.4 + 0.6 * kg), k=k, ecol=mixc(YEL, GREEN, kg),
          mag_hl=pop_k(t, GEN_S, 0.8), letters=1.0)
    lvl = 0.62 + 0.08 * eramp(t, RECH_S, 1.4)
    battery_icon(img, glow, RBX0, RBY0, RBX1, RBY1, lvl, k, GREEN, hl=kc * (0.5 + 0.5 * math.sin(t * 8)), pop=pop_k(t, BATT_I, 0.4))
    blit(img, txf(f'{int(round(lvl * 100))}%', GREEN if kc > 0.5 else WHITE, 40), 130, 688, opacity=k,
         scale=1 + 0.3 * pop_k(t, BATT_I, 0.45))
    if t < GEN_S - 0.1:
        chip(img, RMX, 638, txf('MOTOR', YEL, 34), YEL, k)
    else:
        chip(img, RMX, 638, txf('GENERATOR', GREEN, 34), GREEN, k, pop_k(t, GEN_S, 0.45))
    readout(img, RWX, 680, f'{int(mph_i(t))}', WHITE, 'MPH', k, pop_k(t, SLOW_S, 0.45))


# ------------------------------------------------------------------ 11 teaser: next part, the battery pack under the floor
TCX, TGY, TCS = 540, 1050, 1.5


def scene_teaser(img, glow, t):
    off = 140 * (t - T['K'])
    lane(img, TGY, 1.0, off)
    car_side(img, glow, TCX, TGY, TCS, wang=off / (62 * TCS), body=CYAN)
    kp = ease_out3(ramp(t, BATT_K - 0.15, 0.35))
    if kp > 0.01:
        wy = TGY - 62 * TCS
        sc = 1 + 0.06 * pop_k(t, GIANT_S, 0.5)
        hw, y0, y1 = 94 * TCS * sc, wy - 46 * TCS, wy - 12 * TCS
        rrect(img, TCX - hw - 8, y0 - 8, TCX + hw + 8, y1 + 8, 10, C3(DARK, kp))
        hl = pop_k(t, FLOOR_S, 1.0)
        rrect_outline(img, TCX - hw - 8, y0 - 8, TCX + hw + 8, y1 + 8, 10, C3(mixc(GREEN, WHITE, 0.5 * hl), kp), 4)
        cols, rows = 12, 2
        cw, ch = 2 * hw / cols, (y1 - y0) / rows
        for r in range(rows):
            for i in range(cols):
                tl = LITH_S - 0.1 + (i + r * cols) * (CELLS_S + 0.35 - LITH_S) / (cols * rows)
                lit = ramp(t, tl, 0.12)
                x = TCX - hw + i * cw
                y = y0 + r * ch
                rrect(img, x + 3, y + 3, x + cw - 3, y + ch - 3, 4, C3(mixc(M_DARK, GREEN, lit), kp))
        circle(glow, TCX, (y0 + y1) / 2, 125, C3(GREEN, kp * (0.22 + 0.45 * hl)), s=0.5)
    if t >= NEXT_S - 0.1:
        blit(img, SPR_PART10, W / 2, 1185, opacity=ease_out3((t - NEXT_S + 0.1) / 0.3))
    kc = ease_out3(ramp(t, FOLLOW_S - 0.45, 0.35))
    if kc > 0.01:
        blit(img, txf('HAVE YOU DRIVEN AN EV?', WHITE, 46, 980), 540, 512, opacity=kc)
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


SCENES = [(0.0, scene_intro), (PART_S - 0.15, scene_title), (T['B'] - 0.15, scene_magnets),
          (T['C'] - 0.15, scene_coil), (T['D'] - 0.15, scene_motor), (T['E'] - 0.15, scene_system),
          (T['F'] - 0.15, scene_spin), (T['H'] - 0.15, scene_torque), (T['I'] - 0.15, scene_regen),
          (T['K'] - 0.15, scene_teaser)]
FADE = 0.25


LABELS = [('STATOR', ORANGE, 205, 612, lambda t: (MDX + (MDR - 25) * math.cos(4 * math.pi / 3), MDY + (MDR - 25) * math.sin(4 * math.pi / 3)),
           STATOR_S, T['E'] - 0.45),
          ('ROTOR', RED, 875, 1235, lambda t: (MDX + MDR * 0.42, MDY + MDR * 0.42), ROTOR_D, T['E'] - 0.45)]


# ------------------------------------------------------------------ progress line: battery -> inverter -> stator -> rotor -> wheels
CHAIN = ['BATTERY', 'INVERTER', 'STATOR', 'ROTOR', 'WHEELS']
CH_COL = [GREEN, CYAN, ORANGE, RED, WHITE]
CH_LBL_T = [BATT_E, INV_E, COILS_F, ROTORS_F, WHEELS_F]
CH_VALS = [[(DIRECT_S, 'DC', YEL), (RECH_S, 'CHARGING', GREEN)],
           [(ALT_S, '3× AC', CYAN), (FASTER_S, 'FASTER', ORANGE), (GEN_S + 0.3, 'AC TO DC', GREEN)],
           [(ROT_F, 'ROTATING', CYAN)],
           [(CHASE_S, 'CHASES', YEL), (N20K_S, '20K RPM', YEL), (SLOW_S, 'SLOWING', BLUE), (GEN_S, 'GENERATOR', GREEN)],
           [(TURN_S, 'TURN', GREEN), (DRIVE_S, 'DRIVE', BLUE)]]
CH_X = [120, 330, 540, 750, 960]
CH_Y = 522
CH_LSPR = [text_sprite([(a, M_LIGHT)], font(F_XBOLD, 22), tracking=2, shadow=0.3) for a in CHAIN]
CH_WIN = [(T['E'] - 0.15, T['H'] - 0.15), (T['I'] - 0.15, T['K'] - 0.15)]
_chv = {}


def ch_val(text, col):
    if (text, col) not in _chv:
        _chv[(text, col)] = fit(text_sprite([(text, col)], font(F_BLACK, 38), shadow=0.5), 170)
    return _chv[(text, col)]


def chain_alpha(t):
    a = 0.0
    for t0, t1 in CH_WIN:
        if t0 <= t <= t1 + 0.3:
            a = max(a, min(1.0, (t - t0) / 0.3) * (1.0 if t < t1 else max(0.0, 1 - (t - t1) / 0.3)))
    return a


def draw_chain(img, t):
    glow_list = []
    back = ramp(t, DRIVE_S - 0.1, 0.3)                 # energy flows backwards while braking
    for i, x in enumerate(CH_X):
        k = ramp(t, CH_LBL_T[i] - 0.1, 0.25)
        vals = [v for v in CH_VALS[i] if v[0] - 0.1 <= t]
        kv = ramp(t, CH_VALS[i][0][0] - 0.1, 0.25) if vals else 0.0
        col = vals[-1][2] if vals else CH_COL[i]
        rrect(img, x - 96, CH_Y - 46, x + 96, CH_Y + 46, 16, C3(DARK))
        rrect_outline(img, x - 96, CH_Y - 46, x + 96, CH_Y + 46, 16, C3(mixc(M_DARK, col, max(0.5 * k, kv))), 3 + 2 * kv)
        if i > 0:
            cx_ = x - 105
            ac = mixc(mixc(M_DARK, col, max(0.6 * k, kv)), BLUE, back)
            d = 1 - 2 * back
            poly(img, [(cx_ - 6 * d, CH_Y - 11), (cx_ + 7 * d, CH_Y), (cx_ - 6 * d, CH_Y + 11)], C3(ac))
        if k > 0.01:
            blit(img, CH_LSPR[i], x, CH_Y - 21 * ease_io(kv), opacity=k)
        if kv > 0.01:
            tv, txt, c = vals[-1]
            pop = pop_k(t, tv, 0.45)
            blit(img, ch_val(txt, c), x, CH_Y + 16, opacity=kv, scale=1 + 0.25 * pop)
            if pop > 0.01:
                glow_list.append((x, c, pop))
    return glow_list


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
