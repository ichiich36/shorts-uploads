"""How Cars Work - Part 8: Turbocharger.  python3 render.py stills t... | range a b out.mp4"""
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
TINY_S = ws('A', 'tiny')
BIG_S = ws('A', 'big-engine')
POWER_A = ws('A', 'power')
PART_S = ws('A', 'part')
BURN_S = ws('B', 'burn')
FUEL_B = ws('B', 'fuel')
GRAM_S = ws('B', 'gram')
NEEDS_S = ws('B', 'needs')
N15_S = ws('B', '15')
AIR_B = ws('B', 'air')
MOREAIR_S = ws('B', 'more')
POWER_B = ws('B', 'power')
PISTONS_S = ws('C', 'pistons')
SUCK_S = ws('C', 'suck')
TURBO_C = ws('C', 'turbocharger')
FORCES_S = ws('C', 'forces')
WASTED_S = ws('C', 'wasted')
HOT_C = ws('C', 'hot')
SPINS_S = ws('D', 'spins')
TURBINE_D = ws('D', 'turbine')
NUM_S = ws('D', '100000')
SHAFT_S = ws('D', 'shaft')
LINKS_S = ws('D', 'links')
WHEEL_D = ws('D', 'wheel')
INTAKE_S = ws('D', 'intake')
COMP_D = ws('D', 'compressor')
SQUEEZE_S = ws('E', 'squeezes')
CYL_S = ws('E', 'cylinders')
BAR_S = ws('E', 'bar')
BOOST_E = ws('E', 'boost')
TWICE_S = ws('E', 'twice')
HEATS_S = ws('F', 'heats')
HOT_F = ws('F', 'hot')
THIN_S = ws('F', 'thin')
INTERC_S = ws('F', 'intercooler')
COOLS_S = ws('F', 'cools')
OXYGEN_S = ws('F', 'oxygen')
TOO_S = ws('G', 'too')
DAMAGE_S = ws('G', 'damage')
VALVE_S = ws('G', 'valve')
WGATE_S = ws('G', 'wastegate')
BYPASS_S = ws('G', 'bypass')
CATCH_S = ws('H', 'catch')
LAG_S = ws('H', 'lag')
LOW_S = ws('H', 'low')
LITTLE_S = ws('H', 'little')
SPOOL_S = ws('H', 'spool')
ONEL_S = ws('I', '1-liter')
TURBO_I = ws('I', 'turbo')
MATCH_S = ws('I', 'match')
L16_S = ws('I', '16-liter')
WITHOUT_S = ws('I', 'without')
ELECTRIC_S = ws('K', 'electric')
FULL_S = ws('K', 'full')
TORQUE_S = ws('K', 'torque')
STAND_S = ws('K', 'standstill')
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
SPR_TITLE = fit(text_sprite([('PART 8: ', WHITE), ('TURBOCHARGER', YEL)], font(F_BLACK, 76)))


def badge(text, col=WHITE):
    return fit(text_sprite([(text, col)], font(F_XBOLD, 40), tracking=3))


BADGES = [(0.0, PART_S, badge('SMALL ENGINE · BIG POWER?', YEL)),
          (PART_S, T['B'], badge('FROM EXHAUST TO EXTRA POWER')),
          (T['B'], T['C'], badge('AIR IS THE LIMIT', CYAN)),
          (T['C'], T['D'], badge('STEP 1: USE THE EXHAUST', YEL)),
          (T['D'], T['E'], badge('STEP 2: ONE SHAFT, TWO WHEELS', ORANGE)),
          (T['E'], T['F'], badge('STEP 3: SQUEEZE IN MORE AIR', CYAN)),
          (T['F'], T['G'], badge('STEP 4: COOL THE AIR', BLUE)),
          (T['G'], T['H'], badge('SAFETY VALVE: THE WASTEGATE', GREEN)),
          (T['H'], T['I'], badge('THE CATCH: TURBO LAG', RED)),
          (T['I'], T['K'], badge('SMALL ENGINE, BIG POWER', GREEN)),
          (T['K'], 1e9, badge('NEXT: ELECTRIC MOTOR', CYAN))]
BIG = {k: fit(text_sprite([(k, c)], font(F_BLACK, 130), stroke=6, shadow=0.8), 980) for k, c in
       [('HOW?', YEL)]}
SPR_HEAD1 = fit(text_sprite([('THE', WHITE)], font(F_BLACK, 110), shadow=0.8))
SPR_HEAD2 = fit(text_sprite([('TURBOCHARGER', YEL)], font(F_BLACK, 112), shadow=0.8))
SPR_PART9 = fit(text_sprite([('PART 9: ', WHITE), ('ELECTRIC MOTOR', YEL)], font(F_BLACK, 74)))
SPR_FOLLOW = fit(text_sprite([('FOLLOW FOR PART 9', (10, 14, 24))], font(F_BLACK, 54), shadow=0))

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


# ------------------------------------------------------------------ turbo spin (visual speed; the real shaft turns ~10,000 rad/s)
_LK = PchipInterpolator([CATCH_S - 0.3, LOW_S, SPOOL_S - 0.15, SPOOL_S + 0.8, ONEL_S], [0.0, 0.25, 1.35, 2.45, 3.0])


def lag_tau(t):
    """graph time (0..3) of the turbo-lag scene"""
    return float(_LK(min(max(t, CATCH_S - 0.3), ONEL_S)))


def boost_curve(tau):
    """boost (0..1) after the gas pedal goes down at tau = 0.2: lag, then the turbo spools up"""
    if tau < 1.45:
        return 0.06 + 0.035 * max(0.0, tau - 0.2)
    return 0.104 + 0.896 * ease_io(min(1.0, (tau - 1.45) / 0.8))


def tg_omega(t):
    if t < T['C']:
        return 9.0
    if t < T['D'] - 0.15:
        return 9.0 * ease_io(ramp(t, TURBO_C, 1.2))
    if t < T['E']:
        return 9.0 + 9.0 * ease_io(ramp(t, SPINS_S - 0.2, NUM_S - SPINS_S + 0.4))
    if t < T['H'] - 0.15:
        return 15.0 + 7.0 * ramp(t, TOO_S, DAMAGE_S - TOO_S + 0.3) - 7.0 * ramp(t, BYPASS_S - 0.2, 0.6)
    if t < ONEL_S - 0.3:
        return 2.0 + 15.0 * boost_curve(lag_tau(t))
    return 12.0


_TG = np.arange(0.0, DUR + 1.0, 0.01)
_ANG = np.concatenate([[0.0], np.cumsum([tg_omega(x) * 0.01 for x in _TG[:-1]])])


def tang(t):
    return float(np.interp(t, _TG, _ANG))


def blur_of(t):
    return min(1.0, max(0.0, (tg_omega(t) - 8.0) / 8.0))


def boost_val(t):
    """boost pressure (bar) in the system view"""
    b = ease_io(ramp(t, SQUEEZE_S, BAR_S - SQUEEZE_S + 0.1))
    b += 0.6 * ease_io(ramp(t, TOO_S, DAMAGE_S - TOO_S + 0.2))
    return b - 0.6 * ease_io(ramp(t, BYPASS_S - 0.3, 0.7))


def temp_comp(t):
    """air temperature after the compressor (deg F): 77 -> 245 (118 C)"""
    return 77 + 168 * ease_io(ramp(t, HEATS_S - 0.1, HOT_F - HEATS_S + 0.2))


def temp_eng(t):
    """air temperature going into the engine (after the intercooler): 245 -> 115 F"""
    return temp_comp(t) - 130 * ease_io(ramp(t, COOLS_S - 0.1, 0.8))


def hotk(f):
    return min(1.0, max(0.0, (f - 77) / 168))


def eng_air(t):
    a = 0.35 + 0.4 * eramp(t, TWICE_S - 0.1, 0.4)
    a *= 1 - 0.35 * hotk(temp_eng(t))
    return a + 0.2 * eramp(t, OXYGEN_S - 0.2, 0.5)


# ------------------------------------------------------------------ parts: pipes, particles, engine, turbo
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


def pipes(img, lst, w=46):
    """lst = [(points, k)]; outer walls first, then the hollow insides, so joints merge"""
    for wd, col in ((w, M_MID), (w - 14, CAVITY)):
        for pts, k in lst:
            if k <= 0.01:
                continue
            polyline(img, pts, C3(col, k), wd)
            for p in pts:
                circle(img, p[0], p[1], wd / 2, C3(col, k))


def wheel_blades(img, x, y, R, ang, col, n=11, th=9, k=1.0, blur=0.0):
    for j in range(n):
        a0 = ang + j * 2 * math.pi / n
        bp = [(x + R * (0.22 + 0.76 * u) * math.cos(a0 - 0.6 * u * u), y + R * (0.22 + 0.76 * u) * math.sin(a0 - 0.6 * u * u))
              for u in (0.0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1.0)]
        polyline(img, bp, C3(col, k * (1 - 0.4 * blur)), th)
    if blur > 0.05:
        for rr in (0.5, 0.72, 0.92):
            circle(img, x, y, R * rr, C3(col, 0.3 * blur * k), th=th * 1.4)
    circle(img, x, y, R * 0.24, C3(M_LIGHT, k))
    circle(img, x, y, R * 0.1, C3(DARK, k))


RH, RW = 118, 88                      # housing / wheel radius at scale 1


def turbo_unit(img, glow, cx, cy, s, ang, heat=0.0, hl_t=0.0, hl_s=0.0, hl_c=0.0, k=1.0, blur=0.0, pop=0.0):
    """compressor (left, cold side) and turbine (right, hot side) on one shaft"""
    if k <= 0.01:
        return
    s = s * (1 + 0.12 * pop)
    rh, rw, dx = RH * s, RW * s, 160 * s
    xc, xt = cx - dx, cx + dx
    rrect(img, xc + rh * 0.6, cy - 34 * s, xt - rh * 0.6, cy + 34 * s, 12 * s, C3(M_DARK, k))
    rrect_outline(img, xc + rh * 0.6, cy - 34 * s, xt - rh * 0.6, cy + 34 * s, 12 * s, C3(M_MID, k), 3)
    for x, rim, blade, hl, gc in ((xc, mixc(M_MID, CYAN, 0.3 + 0.7 * hl_c), mixc(M_HI, CYAN, 0.45), hl_c, CYAN),
                                  (xt, mixc(M_MID, ORANGE, 0.3 + 0.7 * max(hl_t, heat)), mixc(M_HI, ORANGE, 0.3 + 0.5 * heat), hl_t, ORANGE)):
        circle(img, x, cy, rh, C3(M_DARK, k))
        circle(img, x, cy, rw + 9 * s, C3(CAVITY, k))
        circle(img, x, cy, rh, C3(rim, k), th=10 * s)
        wheel_blades(img, x, cy, rw, ang, blade, 11, 9 * s, k, blur)
        if hl > 0.01:
            circle(glow, x, cy, rh + 14 * s, C3(gc, 0.55 * hl * k), th=18 * s, s=0.5)
    if heat > 0.01:
        circle(glow, xt, cy, rh * 0.9, C3(ORANGE, 0.3 * heat * k), th=28 * s, s=0.5)
    line(img, xc, cy, xt, cy, C3(mixc(M_HI, YEL, hl_s), k), 12 * s)
    if hl_s > 0.01:
        line(glow, xc, cy, xt, cy, C3(YEL, 0.6 * hl_s * k), 26 * s, s=0.5)
    for x in (xc, xt):
        circle(img, x, cy, rw * 0.24, C3(M_LIGHT, k))
        circle(img, x, cy, rw * 0.1, C3(DARK, k))


def engine_block(img, glow, cx, top, w, n, phase, air=0.0, fire=0.0, k=1.0, hl=0.0, hlc=YEL, pop=0.0):
    """cut-away engine block: n cylinders, moving pistons, air charge (blue dots), combustion flash"""
    if k <= 0.01:
        return
    w = w * (1 + 0.08 * pop)
    h = w * 0.5
    x0, x1 = cx - w / 2, cx + w / 2
    rrect(img, x0, top, x1, top + h, 22, C3(mixc(DARK, M_MID, 0.45), k))
    rrect_outline(img, x0, top, x1, top + h, 22, C3(mixc(M_MID, hlc, hl), k), 4)
    rrect(img, x0 + 10, top + 8, x1 - 10, top + 28, 8, C3(M_MID, k))
    pitch = (w - 40) / n
    bw = pitch - 22
    y0b, y1b = top + 38, top + h - 16
    for i in range(n):
        bx = x0 + 20 + pitch * (i + 0.5)
        rrect(img, bx - bw / 2, y0b, bx + bw / 2, y1b, 6, C3(CAVITY, k))
        ph = phase + i * 2 * math.pi / n
        py = y0b + 6 + (y1b - y0b - 40) * 0.5 * (1 - math.cos(ph))
        for q in range(int(round(air * 10))):
            hx, hy = (q * 0.618 + i * 0.31) % 1.0, (q * 0.382 + i * 0.17) % 1.0
            circle(img, bx - bw / 2 + 9 + (bw - 18) * hx, y0b + 7 + max(0.0, py - y0b - 14) * hy, 5, C3(BLUE, k))
        f = fire * max(0.0, math.cos(ph)) ** 8
        if f > 0.02:
            rrect(img, bx - bw / 2 + 3, y0b + 2, bx + bw / 2 - 3, max(y0b + 12, py - 2), 4, C3(mixc(ORANGE, YEL, 0.35), k * f))
            circle(glow, bx, y0b + 16, bw * 0.6, C3(ORANGE, 0.6 * f * k), s=0.5)
        rrect(img, bx - bw / 2 + 2, py, bx + bw / 2 - 2, py + 28, 5, C3(M_LIGHT, k))
        line(img, bx, py + 28, bx, y1b, C3(M_MID, k), 8)
    if hl > 0.01:
        circle(glow, cx, top + h / 2, w * 0.55, C3(hlc, 0.4 * hl * k), th=26, s=0.5)


# ------------------------------------------------------------------ chain: exhaust -> engine (persistent progress row)
CHAIN = ['EXHAUST', 'TURBINE', 'SHAFT', 'COMPRESSOR', 'ENGINE']
CH_COL = [ORANGE, ORANGE, YEL, CYAN, WHITE]
CH_LBL_T = [WASTED_S, SPINS_S, SHAFT_S, COMP_D, PISTONS_S]
CH_VALS = [[(WASTED_S, 'WASTED', RED), (HOT_C, 'HOT', ORANGE), (BYPASS_S, 'BYPASS', GREEN)],
           [(SPINS_S, 'SPINS', ORANGE), (NUM_S, '100K RPM', YEL)],
           [(LINKS_S, 'LINKED', YEL)],
           [(COMP_D, 'PUMPS AIR', CYAN), (BAR_S, '1 BAR', CYAN), (DAMAGE_S, 'TOO HIGH', RED), (BYPASS_S, '1 BAR', GREEN)],
           [(SUCK_S, '1× AIR', WHITE), (TWICE_S, '2× AIR', GREEN), (THIN_S, 'THIN AIR', ORANGE), (OXYGEN_S, '+ OXYGEN', GREEN)]]
CH_X = [120, 330, 540, 750, 960]
CH_Y = 522
CH_LSPR = [text_sprite([(a, M_LIGHT)], font(F_XBOLD, 22), tracking=2, shadow=0.3) for a in CHAIN]
CH_T0, CH_T1 = T['C'] - 0.15, T['H'] - 0.15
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


# ------------------------------------------------------------------ 1 hook + 9 payoff: tiny 1.0 L engine vs big 1.6 L engine
LX, RX = 270, 790


def two_engines(img, glow, t, hl_l=0.0, hl_r=0.0, pl=0.0, pr=0.0, tk=1.0, tpop=0.0, thl=0.0):
    ph = t * 2 * math.pi * 1.6
    pipes(img, [([(LX - 64, 880), (LX - 64, 934)], tk), ([(LX + 64, 880), (LX + 64, 934)], tk)], w=22)
    engine_block(img, glow, LX, 930, 270, 3, ph, fire=1.0, hl=hl_l, pop=pl)
    turbo_unit(img, glow, LX, 850, 0.4, tang(t), heat=0.6, k=tk, pop=tpop, hl_t=thl, hl_c=thl, blur=0.4)
    engine_block(img, glow, RX, 890, 400, 4, ph * 0.85 + 0.7, fire=1.0, hl=hl_r, pop=pr)


def scene_intro(img, glow, t):
    two_engines(img, glow, t, pop_k(t, TINY_S, 0.8), pop_k(t, BIG_S, 0.8), pop_k(t, TINY_S, 0.4), pop_k(t, BIG_S, 0.4))
    counter(img, LX, 690, 30 + 90 * ease_io(min(1.0, (t + 0.2) / 2.6)), ORANGE, 'HP', 1.0, pop=pop_k(t, TINY_S, 0.4))
    counter(img, RX, 690, 45 + 75 * ease_io(min(1.0, (t + 0.4) / 2.0)), CYAN, 'HP', 1.0, pop=pop_k(t, BIG_S, 0.4))
    chip(img, LX, 1140, txf('1.0 L', WHITE, 44), CYAN, 1.0, pop_k(t, TINY_S, 0.4))
    chip(img, RX, 1150, txf('1.6 L', WHITE, 44), M_LIGHT, 1.0, pop_k(t, BIG_S, 0.4))
    if t >= POWER_A - 0.1:
        k = ease_out3((t - POWER_A + 0.1) / 0.3)
        blit(img, BIG['HOW?'], 540, 1290, opacity=k, scale=1.5 - 0.5 * k)


def scene_aha(img, glow, t):
    kt = ease_out3(ramp(t, TURBO_I - 0.1, 0.3))
    km = ease_out3(ramp(t, MATCH_S - 0.1, 0.3))
    two_engines(img, glow, t, pop_k(t, ONEL_S, 0.8) + 0.6 * km, pop_k(t, L16_S, 0.8) + 0.6 * km, pop_k(t, ONEL_S, 0.4),
                pop_k(t, L16_S, 0.4), tk=kt, tpop=pop_k(t, TURBO_I, 0.45), thl=pop_k(t, TURBO_I, 1.0))
    for x, c in ((LX, ORANGE), (RX, CYAN)):
        counter(img, x, 690, 120, mixc(c, GREEN, km), 'HP', 1.0, pop=pop_k(t, MATCH_S, 0.45))
    chip(img, LX, 1140, txf('1.0 L', WHITE, 44), CYAN, ease_out3(ramp(t, ONEL_S - 0.15, 0.3)), pop_k(t, ONEL_S, 0.4))
    chip(img, LX, 1225, txf('+ TURBO', ORANGE, 40), ORANGE, kt, pop_k(t, TURBO_I, 0.4))
    chip(img, RX, 1150, txf('1.6 L', WHITE, 44), M_LIGHT, ease_out3(ramp(t, L16_S - 0.15, 0.3)), pop_k(t, L16_S, 0.4))
    chip(img, RX, 1235, txf('NO TURBO', M_LIGHT, 40), GREY, ease_out3(ramp(t, WITHOUT_S - 0.1, 0.3)), pop_k(t, WITHOUT_S, 0.4))
    if km > 0.01:
        sc = 1 + 0.3 * pop_k(t, MATCH_S, 0.45)
        for yy in (968, 1004):
            rrect(img, 497 - 32 * sc, yy - 9 * sc, 497 + 32 * sc, yy + 9 * sc, 6, C3(GREEN, km))
        circle(glow, 497, 986, 70, C3(GREEN, 0.5 * km), th=20, s=0.5)


# ------------------------------------------------------------------ 2 title
def scene_title(img, glow, t):
    k = ease_out3((t - PART_S + 0.1) / 0.3)
    blit(img, SPR_HEAD1, 540, 690, opacity=k, scale=2.0 - k)
    k2 = ease_out3((t - PART_S - 0.15) / 0.3)
    blit(img, SPR_HEAD2, 540, 850, opacity=k2, scale=2.0 - k2)
    turbo_unit(img, glow, 540, 1150, 0.85, tang(t), heat=0.7, blur=0.3, hl_t=0.5, hl_c=0.5)


# ------------------------------------------------------------------ 3 air is the limit: 1 g of fuel needs ~15 g of air
AIRPOP = [N15_S - 0.9 + i * 0.06 for i in range(15)]


def fuel_drop(img, x, y, sc, k):
    poly(img, [(x - 40 * sc, y + 10 * sc), (x, y - 66 * sc), (x + 40 * sc, y + 10 * sc)], C3(OILC, k))
    circle(img, x, y + 18 * sc, 44 * sc, C3(OILC, k))
    circle(img, x - 15 * sc, y + 8 * sc, 10 * sc, C3(mixc(OILC, WHITE, 0.6), k))


def scene_air(img, glow, t):
    kf = ease_out3(ramp(t, FUEL_B - 0.1, 0.3))
    if kf > 0.01:
        fuel_drop(img, 230, 700, 1 + 0.25 * pop_k(t, FUEL_B, 0.4), kf)
    blit(img, txf('1 g FUEL', OILC, 44), 230, 830, opacity=ease_out3(ramp(t, GRAM_S - 0.1, 0.3)), scale=1 + 0.2 * pop_k(t, GRAM_S, 0.4))
    kn = ease_out3(ramp(t, NEEDS_S - 0.1, 0.3))
    if kn > 0.01:
        arrow(img, 325, 720, 325 + 135 * kn, 720, C3(M_LIGHT, kn), 8, 24)
        blit(img, txf('NEEDS', M_LIGHT, 30), 392, 676, opacity=kn)
    n = 0
    for i, a in enumerate(AIRPOP):
        if a > t:
            continue
        n += 1
        x, y, r = 590 + (i % 5) * 80, 650 + (i // 5) * 70, 27 * (1 + 0.4 * pop_k(t, a, 0.25))
        circle(img, x, y, r, C3(BLUE))
        circle(img, x, y, r, C3(mixc(BLUE, WHITE, 0.5)), th=3)
        if t - a < 0.3:
            circle(glow, x, y, 40, C3(BLUE, 0.6 * pop_k(t, a, 0.3)), s=0.5)
    if n:
        blit(img, txf(f'{n} g AIR', BLUE, 44), 750, 860, scale=1 + 0.2 * pop_k(t, N15_S, 0.4))
    km = ease_out3(ramp(t, MOREAIR_S - 0.1, 0.3))
    kp = ease_out3(ramp(t, POWER_B - 0.1, 0.3))
    engine_block(img, glow, 540, 935, 400, 3, t * 2 * math.pi * 1.5, air=0.35 + 0.5 * km,
                 fire=eramp(t, BURN_S - 0.15, 0.3) * (0.55 + 0.45 * kp), hl=max(pop_k(t, BURN_S, 0.6), 0.7 * kp), hlc=GREEN if kp > 0 else ORANGE)
    chip(img, 300, 1220, txf('MORE AIR', BLUE, 44), BLUE, km, pop_k(t, MOREAIR_S, 0.4))
    if km > 0.01:
        arrow(img, 455, 1220, 455 + 115 * kp, 1220, C3(M_LIGHT, kp), 8, 24)
    chip(img, 760, 1220, txf('MORE POWER', GREEN, 44), GREEN, kp, pop_k(t, POWER_B, 0.4))


# ------------------------------------------------------------------ 4-7 system view: engine, pipes, turbo, intercooler, wastegate
CPX, TBX, TY = 380, 700, 790          # compressor / turbine centres
EX, ETOP, EW = 540, 1130, 420         # engine block (3 cylinders)
IC_Y0, IC_Y1, IC_HW = 945, 1045, 80   # intercooler on the intake pipe
WG_Y, BP_X, WV_X = 1030, 900, 800     # wastegate bypass + valve
AIR_PRE = [(40, TY), (CPX, TY), (CPX, ETOP + 24)]
EXH_PRE = [(TBX, ETOP + 24), (TBX, TY), (1060, TY)]
AIR_IN = [(40, TY), (CPX - RH + 10, TY)]
AIR_A = [(CPX, TY + RH - 10), (CPX, IC_Y0 + 50)]
AIR_B = [(CPX, IC_Y0 + 50), (CPX, ETOP + 24)]
EXH_IN = [(TBX, ETOP + 24), (TBX, TY + RH - 10)]
EXH_OUT = [(TBX + RH - 10, TY), (1060, TY)]
BYPASS = [(TBX, WG_Y), (BP_X, WG_Y), (BP_X, TY), (1060, TY)]


def intercooler(img, glow, k, pop, cool):
    if k <= 0.01:
        return
    sc = 1 + 0.15 * pop
    hw, ym = IC_HW * sc, (IC_Y0 + IC_Y1) / 2
    y0, y1 = ym - 50 * sc, ym + 50 * sc
    rrect(img, CPX - hw, y0, CPX + hw, y1, 10, C3((22, 40, 70), k))
    for j in range(1, 12):
        x = CPX - hw + 2 * hw * j / 12
        line(img, x, y0 + 6, x, y1 - 6, C3(mixc(M_MID, BLUE, 0.5), k), 3)
    rrect_outline(img, CPX - hw, y0, CPX + hw, y1, 10, C3(BLUE, k), 4)
    if cool > 0.01:
        circle(glow, CPX, ym, hw + 20, C3(BLUE, 0.45 * cool * k), th=22, s=0.5)


def scene_system(img, glow, t):
    kt = ease_out3(ramp(t, TURBO_C - 0.1, 0.3))
    hot = eramp(t, HOT_C - 0.1, 0.4)
    boost = boost_val(t)
    tc, te = temp_comp(t), temp_eng(t)
    kwg = ease_out3(ramp(t, VALVE_S - 0.1, 0.35))
    wg = eramp(t, WGATE_S + 0.2, 0.5)
    pl = [(AIR_PRE, 1.0), (EXH_PRE, 1.0)]
    if kwg > 0.01:
        pl.append((BYPASS[:3], kwg))
    pipes(img, pl)
    intercooler(img, glow, ease_out3(ramp(t, INTERC_S - 0.1, 0.35)), pop_k(t, INTERC_S, 0.4), eramp(t, COOLS_S - 0.1, 0.5))
    # air: sucked in slowly, then forced in by the compressor (denser, hot until the intercooler cools it)
    if t < TURBO_C:
        flow(img, glow, AIR_PRE, t, 7, 110, BLUE, seed=1)
    else:
        dens = 8 + 6 * eramp(t, FORCES_S - 0.1, 0.5) + 10 * min(1.0, boost)
        flow(img, glow, AIR_IN, t, 9 + 5 * min(1.0, boost), 170, BLUE, seed=2)
        flow(img, glow, AIR_A, t, dens * (1 - 0.35 * hotk(tc)), 200, mixc(BLUE, ORANGE, hotk(tc)), seed=3, gk=0.25 * hotk(tc))
        flow(img, glow, AIR_B, t, dens * (1 - 0.35 * hotk(te)) + 6 * eramp(t, OXYGEN_S - 0.2, 0.5), 200,
             mixc(BLUE, ORANGE, hotk(te)), seed=4, gk=0.25 * hotk(te))
    # exhaust: wasted out of the tail pipe, then through the turbine (and the bypass once the wastegate opens)
    ec = mixc(EXH, ORANGE, hot)
    if t < TURBO_C:
        flow(img, glow, EXH_PRE, t, 12, 240, ec, r=8, seed=5, gk=0.3 * hot)
    else:
        flow(img, glow, EXH_IN, t, 10 * (1 - 0.35 * wg), 240, ec, r=8, seed=6, gk=0.3 * hot)
        flow(img, glow, EXH_OUT, t, 9 * (1 - 0.3 * wg), 240, ec, r=8, seed=7, gk=0.3 * hot)
        flow(img, glow, BYPASS, t, 9 * wg, 240, ec, r=8, seed=8, gk=0.3 * hot)
    kw = pop_k(t, WASTED_S, 1.0)
    if kw > 0.01:
        circle(glow, 1000, TY, 80, C3(RED, 0.6 * kw), th=26, s=0.5)
    if kwg > 0.01:                                   # wastegate flap: closed across the pipe -> swings open
        a = math.radians(90 - 80 * wg)
        px, py = WV_X, WG_Y - 17
        line(img, px, py, px + 34 * math.cos(a), py + 34 * math.sin(a), C3(mixc(M_HI, GREEN, wg), kwg), 9)
        circle(img, px, py, 7, C3(M_HI, kwg))
        if wg > 0.01:
            circle(glow, WV_X, WG_Y, 60, C3(GREEN, 0.5 * pop_k(t, WGATE_S + 0.2, 1.0)), th=18, s=0.5)
    turbo_unit(img, glow, 540, TY, 1.0, tang(t), heat=hot, k=kt, pop=pop_k(t, TURBO_C, 0.45), blur=blur_of(t),
               hl_t=pop_k(t, TURBO_C, 1.0), hl_c=max(pop_k(t, TURBO_C, 1.0), pop_k(t, SQUEEZE_S, 1.0)))
    danger = eramp(t, DAMAGE_S - 0.15, 0.2) * (1 - eramp(t, BYPASS_S, 0.4))
    if danger > 0.01:
        hl, hlc = danger * (0.65 + 0.35 * math.sin(t * 16)), RED
    elif t < T['E']:
        hl, hlc = pop_k(t, PISTONS_S, 0.8), YEL
    else:
        hl, hlc = max(pop_k(t, CYL_S, 0.8), pop_k(t, TWICE_S, 0.8), pop_k(t, OXYGEN_S, 0.8)), GREEN
    engine_block(img, glow, EX, ETOP, EW, 3, t * 2 * math.pi * 1.5, air=eng_air(t), fire=1.0, hl=hl, hlc=hlc)
    blit(img, txf('AIR →', BLUE, 30), 130, TY - 54)
    blit(img, txf('EXHAUST →', mixc(EXH, ORANGE, hot), 30), 948, TY - 54)
    kb = ease_out3(ramp(t, SQUEEZE_S - 0.2, 0.3))
    if kb > 0.01:
        bc = RED if boost > 1.25 else (GREEN if t > BYPASS_S else CYAN)
        readout(img, 920, 1270, f'{boost:.1f}', bc, 'BAR BOOST', kb, max(pop_k(t, BAR_S, 0.45), pop_k(t, DAMAGE_S, 0.45)))
    ktp = ease_out3(ramp(t, HEATS_S - 0.2, 0.3))
    if ktp > 0.01:
        readout(img, 160, 1270, f'{int(round(te))}°F', mixc(BLUE, ORANGE, hotk(te)), 'AIR TEMP', ktp,
                max(pop_k(t, HOT_F, 0.45), pop_k(t, COOLS_S + 0.8, 0.45)))


# ------------------------------------------------------------------ 5 close-up: turbine, shaft, compressor
ZS, ZX, ZY = 1.45, 540, 870


def scene_turbo(img, glow, t):
    xc, xt, rh = ZX - 160 * ZS, ZX + 160 * ZS, RH * ZS
    pipes(img, [([(xt, 1330), (xt, ZY), (1080, ZY)], 1.0), ([(0, ZY), (xc, ZY), (xc, 1330)], 1.0)], w=64)
    flow(img, glow, [(xt, 1330), (xt, ZY + rh - 12)], t, 9, 260, ORANGE, r=10, seed=1, spread=13, gk=0.35)
    flow(img, glow, [(xt + rh - 12, ZY), (1080, ZY)], t, 5, 260, mixc(EXH, ORANGE, 0.6), r=10, seed=2, spread=13)
    kin = eramp(t, INTAKE_S - 0.1, 0.4)
    flow(img, glow, [(0, ZY), (xc - rh + 12, ZY)], t, 6, 200, BLUE, r=10, seed=3, spread=13, gk=0.35 * kin)
    flow(img, glow, [(xc, ZY + rh - 12), (xc, 1330)], t, 6 + 8 * eramp(t, COMP_D, 0.6), 220, BLUE, r=10, seed=4, spread=13, gk=0.35 * kin)
    hl_s = eramp(t, SHAFT_S - 0.1, 0.25) * (1 - eramp(t, WHEEL_D + 0.3, 0.4))
    turbo_unit(img, glow, ZX, ZY, ZS, tang(t), heat=1.0, hl_t=pop_k(t, TURBINE_D - 0.1, 1.6), hl_s=hl_s,
               hl_c=eramp(t, WHEEL_D - 0.1, 0.3), blur=blur_of(t))
    kr = ease_out3(ramp(t, SPINS_S - 0.3, 0.3))
    if kr > 0.01:
        if t >= NUM_S - 0.05:
            readout(img, 540, 1250, '100,000+', YEL, 'RPM', kr, pop_k(t, NUM_S, 0.45), hw=150)
        else:
            v = 100000 * ease_io(ramp(t, SPINS_S - 0.2, NUM_S - SPINS_S + 0.25))
            readout(img, 540, 1250, f'{int(v / 1000) * 1000:,}', WHITE, 'RPM', kr, hw=150)


# ------------------------------------------------------------------ 8 turbo lag: boost over time after the gas pedal goes down
GX0, GX1, GY0, GY1 = 200, 900, 660, 990


def gx(tau):
    return GX0 + (GX1 - GX0) * tau / 3.0


def gy(b):
    return GY1 - (GY1 - GY0) * b


def scene_lag(img, glow, t):
    k = ease_out3(ramp(t, T['H'] - 0.15, 0.4))
    tau = lag_tau(t)
    b = boost_curve(tau) if tau >= 0.2 else 0.06
    if tau > 0.21:
        us = np.linspace(0.2, tau, 40)
        poly(img, [(gx(u), gy(1.0)) for u in us] + [(gx(u), gy(boost_curve(u))) for u in us[::-1]], C3(mixc(DARK, RED, 0.38), k))
    line(img, GX0, GY1, GX1 + 30, GY1, C3(M_LIGHT, k), 4)
    line(img, GX0, GY1, GX0, GY0 - 40, C3(M_LIGHT, k), 4)
    blit(img, txf('BOOST', M_LIGHT, 30), GX0 + 55, GY0 - 64, opacity=k)
    blit(img, txf('TIME →', M_LIGHT, 30), GX1 - 40, GY1 + 38, opacity=k)
    dashed(img, GX0, gy(1.0), GX1 + 20, gy(1.0), C3(GREEN, k), 3)
    blit(img, txf('FULL BOOST', GREEN, 28), GX1 - 75, gy(1.0) - 30, opacity=k)
    kp = k * min(1.0, max(0.0, (tau - 0.15) / 0.08))
    if kp > 0.01:
        dashed(img, gx(0.2), GY1, gx(0.2), GY0 - 20, C3(WHITE, kp), 3)
        blit(img, txf('GAS PEDAL DOWN', WHITE, 26), gx(0.2) + 20, GY1 + 38, opacity=kp)
    pts = [(gx(u), gy(boost_curve(u) if u >= 0.2 else 0.06)) for u in np.linspace(0, tau, max(2, int(tau * 40)))]
    polyline(img, pts, C3(YEL, k), 8)
    circle(img, pts[-1][0], pts[-1][1], 12, C3(YEL, k))
    circle(glow, pts[-1][0], pts[-1][1], 40, C3(YEL, 0.6 * k), s=0.5)
    kl = ease_out3(ramp(t, LAG_S - 0.1, 0.3))
    if kl > 0.01:
        blit(img, txf('TURBO LAG', RED, 54), gx(0.85), gy(0.55), opacity=kl, scale=1 + 0.25 * pop_k(t, LAG_S, 0.45))
    # turbo below: little exhaust at low revs -> slow wheel, then it spools up
    tx_ = 540 + 160 * 0.6
    pipes(img, [([(tx_, 1360), (tx_, 1200)], k)], w=36)
    flow(img, glow, [(tx_, 1360), (tx_, 1262)], t, 2 + 12 * b, 200, ORANGE, r=7, k=k, seed=3, spread=6, gk=0.3)
    turbo_unit(img, glow, 540, 1200, 0.6, tang(t), heat=0.3 + 0.7 * b, k=k, blur=blur_of(t), hl_t=pop_k(t, SPOOL_S, 1.0))
    klx = ease_out3(ramp(t, LITTLE_S - 0.1, 0.3)) * (1 - eramp(t, SPOOL_S, 0.4))
    if klx > 0.01:
        blit(img, txf('LITTLE EXHAUST', ORANGE, 28), 790, 1335, opacity=klx)
    kr = ease_out3(ramp(t, LOW_S - 0.2, 0.3))
    if kr > 0.01:
        rpm = 1500 + 600 * min(1.0, max(0.0, (tau - 0.2) / 1.25)) + 1600 * max(0.0, (b - 0.1) / 0.9)
        readout(img, 165, 1200, f'{int(rpm / 50) * 50:,}', WHITE, 'ENGINE RPM', kr, pop_k(t, LOW_S, 0.45))
    readout(img, 915, 1200, f'{b:.1f}', GREEN if b > 0.9 else (RED if tau > 0.2 else M_LIGHT), 'BAR BOOST', k, pop_k(t, SPOOL_S + 0.8, 0.45))


# ------------------------------------------------------------------ 10 teaser: electric motor, full torque at 0 rpm
MX, MY, MR = 540, 915, 160


def rotor_ang(t):
    u = t - STAND_S - 0.35
    if u <= 0:
        return 0.0
    return 4.5 * min(u, 1.2) ** 2 + 10.8 * max(0.0, u - 1.2)


def scene_teaser(img, glow, t):
    ke = ease_out3(ramp(t, T['K'] - 0.1, 0.4))
    kq = ease_out3(ramp(t, TORQUE_S - 0.1, 0.25))
    ra = rotor_ang(t)
    fa = ra + math.pi / 4                             # the magnetic field runs ahead of the rotor and pulls it
    circle(img, MX, MY, MR + 30, C3(M_DARK, ke))
    circle(img, MX, MY, MR + 30, C3(M_MID, ke), th=8)
    circle(img, MX, MY, MR - 4, C3(CAVITY, ke))
    for j in range(6):
        a = j * math.pi / 3
        e = kq * max(0.0, math.cos(a - fa)) ** 4
        ca, sa = math.cos(a), math.sin(a)
        pts = [(MX + ca * r - sa * d, MY + sa * r + ca * d) for r, d in ((MR - 40, -34), (MR + 4, -34), (MR + 4, 34), (MR - 40, 34))]
        poly(img, pts, C3(mixc(COPPER, YEL, e), ke))
        for q in range(4):
            r = MR - 34 + q * 11
            line(img, MX + ca * r - sa * 34, MY + sa * r + ca * 34, MX + ca * r + sa * 34, MY + sa * r - ca * 34, C3(mixc(COPPER, DARK, 0.45), ke), 3)
        if e > 0.05:
            circle(glow, MX + ca * (MR - 18), MY + sa * (MR - 18), 46, C3(YEL, 0.6 * e * ke), s=0.5)
    rr = MR * 0.66
    for q in range(4):
        a0 = ra + q * math.pi / 2
        arc = [(MX + rr * math.cos(a0 + math.pi / 2 * i / 10), MY + rr * math.sin(a0 + math.pi / 2 * i / 10)) for i in range(11)]
        poly(img, [(MX, MY)] + arc, C3(RED if q % 2 == 0 else BLUE, ke))
    circle(img, MX, MY, rr, C3(M_HI, ke), th=4)
    circle(img, MX, MY, MR * 0.16, C3(M_LIGHT, ke))
    circle(img, MX, MY, MR * 0.07, C3(DARK, ke))
    # torque bar (left) + rpm (right): full torque while the rotor still stands
    bx, by0, by1 = 160, 775, 1045
    rrect(img, bx - 40, by0, bx + 40, by1, 12, C3(DARK, ke))
    if kq > 0.01:
        rrect(img, bx - 32, by1 - 8 - (by1 - by0 - 16) * kq, bx + 32, by1 - 8, 8, C3(GREEN, ke))
        circle(glow, bx, (by0 + by1) / 2, 120, C3(GREEN, 0.4 * pop_k(t, TORQUE_S, 0.8)), th=20, s=0.5)
        blit(img, txf('MAX', GREEN, 34), bx, by0 - 36, opacity=kq, scale=1 + 0.3 * pop_k(t, TORQUE_S, 0.45))
    rrect_outline(img, bx - 40, by0, bx + 40, by1, 12, C3(GREEN if kq > 0.5 else M_MID, ke), 4)
    blit(img, UNIT['TORQUE'], bx, by1 + 34, opacity=ke)
    ks = ease_out3(ramp(t, FULL_S - 0.3, 0.3))
    if ks > 0.01:
        rpm = 3000 * min(1.0, max(0.0, (t - STAND_S - 0.35) / 1.2))
        readout(img, 915, 915, f'{int(rpm / 10) * 10:,}', YEL if rpm < 1 else WHITE, 'RPM', ks, pop_k(t, STAND_S, 0.45))
    if t >= ELECTRIC_S - 0.1:
        blit(img, SPR_PART9, W / 2, 1185, opacity=ease_out3((t - ELECTRIC_S + 0.1) / 0.3))
    kc = ease_out3(ramp(t, FOLLOW_S - 0.45, 0.35))
    if kc > 0.01:
        blit(img, txf('DOES YOUR CAR HAVE A TURBO?', WHITE, 46, 980), 540, 512, opacity=kc)
        for x, key, col, yes in ((298, 'YES, TURBO', ORANGE, True), (782, 'NO TURBO', BLUE, False)):
            rrect(img, x - 228, 560, x + 228, 650, 22, C3(DARK, kc))
            rrect_outline(img, x - 228, 560, x + 228, 650, 22, C3(col, kc), 4)
            wheel_blades(img, x - 176, 605, 30, tang(t) if yes else 0.4, col, 9, 4, kc)
            if not yes:
                line(img, x - 204, 633, x - 148, 577, C3(RED, kc), 6)
            blit(img, txf(key, WHITE, 46, 320), x + 30, 607, opacity=kc)
        blit(img, txf('COMMENT BELOW', M_LIGHT, 36), 540, 690, opacity=kc)


SCENES = [(0.0, scene_intro), (PART_S - 0.15, scene_title), (T['B'] - 0.15, scene_air),
          (T['C'] - 0.15, scene_system), (T['D'] - 0.15, scene_turbo), (T['E'] - 0.15, scene_system),
          (T['H'] - 0.15, scene_lag), (ONEL_S - 0.3, scene_aha), (T['K'] - 0.15, scene_teaser)]
FADE = 0.25


LABELS = [('TURBOCHARGER', YEL, 540, 620, lambda t: (540, TY - 30), TURBO_C, T['D'] - 0.45),
          ('COMPRESSOR', CYAN, 270, 625, lambda t: (ZX - 160 * ZS - 30, ZY - RH * ZS + 12), COMP_D, T['E'] - 0.45),
          ('TURBINE', ORANGE, 810, 625, lambda t: (ZX + 160 * ZS + 30, ZY - RH * ZS + 12), TURBINE_D, T['E'] - 0.45),
          ('SHAFT', YEL, 540, 1110, lambda t: (540, ZY + 8), SHAFT_S, T['E'] - 0.45),
          ('INTERCOOLER', BLUE, 190, 1092, lambda t: (CPX - IC_HW, (IC_Y0 + IC_Y1) / 2), INTERC_S, T['G'] - 0.45),
          ('WASTEGATE', GREEN, 895, 1140, lambda t: (WV_X, WG_Y + 6), WGATE_S, T['H'] - 0.45)]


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
