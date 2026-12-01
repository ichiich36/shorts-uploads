"""How Your Body Works - Part 1: The Heart.  python3 render.py stills t... | range a b out.mp4"""
import math
import os
import subprocess
import sys

import cv2
import numpy as np
from PIL import Image

import script as S
from common import *
from organs import *

_tl = S.load_timeline('timeline.json')
TL = S.Timeline(_tl['words'], _tl['duration'])
DUR = TL.duration
N_FRAMES = int(math.ceil(DUR * FPS))


def ws(seg, key, nth=1):
    return TL.word(seg, key, nth)[0]


T = {s: TL.seg_start(s) for s, _ in S.SEGMENTS}
GREEN = (74, 222, 128)
BLUE = (96, 165, 250)
RED = (248, 72, 72)
DARK = (14, 22, 40)
BLUE_T = (130, 176, 255)
RED_T = (255, 122, 134)

# --- word times (every visual event is keyed to the spoken word)
DAY_A, WHAT_A, ONE_A, BEAT_A, PART_S = ws('A', 'day'), ws('A', 'what'), ws('A', 'one'), ws('A', 'beat'), ws('A', 'part')
MUSCLE_B, FIST_B, FOUR_B, CHAMB_B = ws('B', 'muscle'), ws('B', 'fist'), ws('B', 'four'), ws('B', 'chambers')
ATRIA_B, VENT_B = ws('B', 'atria'), ws('B', 'ventricles')
RIGHT_C, COMING_C, LOW_C, OXY_C = ws('C', 'right'), ws('C', 'coming'), ws('C', 'low'), ws('C', 'oxygen')
PUMPS_C, LUNGS_C = ws('C', 'pumps'), ws('C', 'lungs')
CARBON_D, PICKS_D, OXY_D, FLOWS_D, LEFT_D = ws('D', 'carbon'), ws('D', 'picks'), ws('D', 'oxygen'), ws('D', 'flows'), ws('D', 'left')
THICK_E, PUSH_E, AORTA_E, WHOLE_E = ws('E', 'thickest'), ws('E', 'push'), ws('E', 'aorta'), ws('E', 'whole')
VALVES_F, ONEWAY_F, DOORS_F, SNAP_F = ws('F', 'valves'), ws('F', 'one-way'), ws('F', 'doors'), ws('F', 'snap')
LUB_F, DUB_F = ws('F', 'lub'), ws('F', 'dub')
SIGNAL_G, SINO_G, PACE_G, ELEC_G, SPARK_G = ws('G', 'signal'), ws('G', 'sinoatrial'), ws('G', 'pacemaker'), ws('G', 'electrical'), ws('G', 'spark')
TOP_G, BOTTOM_G = ws('G', 'top'), ws('G', 'bottom')
FIVE_H, EVERY_H, MINUTE_H, ALL_H = ws('H', 'five'), ws('H', 'every'), ws('H', 'minute'), ws('H', 'all')
LUNGS_K, BREATHE_K, TWENTY_K, DAY_K, FOLLOW_S = ws('K', 'lungs'), ws('K', 'breathe'), ws('K', 'twenty'), ws('K', 'day'), ws('K', 'follow')


def ramp(t, t0, d=0.3):
    return min(1.0, max(0.0, (t - t0) / d))


def eramp(t, t0, d=0.3):
    return ease_io(ramp(t, t0, d))


def pop_k(t, t0, d=0.35):
    if t < t0:
        return 0.0
    return max(0.0, 1 - (t - t0) / d)


def bump(x, c, w):
    return math.exp(-((x - c) / w) ** 2)


exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '_parts.py')).read())

SPR_SERIES = text_sprite([('HOW YOUR BODY WORKS', ROSE)], font(F_XBOLD, 34), tracking=7, shadow=0.4)
SPR_TITLE = fit(text_sprite([('PART 1: ', WHITE), ('THE HEART', YEL)], font(F_BLACK, 76)))


def badge(text, col=WHITE):
    return fit(text_sprite([(text, col)], font(F_XBOLD, 40), tracking=3))


BADGES = [(0.0, PART_S, badge('100,000 BEATS EVERY DAY', YEL)),
          (PART_S, T['B'], badge('THE PUMP THAT NEVER STOPS')),
          (T['B'], T['C'], badge('1 MUSCLE · 4 CHAMBERS', ROSE)),
          (T['C'], T['D'], badge('RIGHT SIDE → LUNGS', BLUE_T)),
          (T['D'], T['E'], badge('IN THE LUNGS: CO₂ OUT · O₂ IN', O2C)),
          (T['E'], T['F'], badge('LEFT SIDE → WHOLE BODY', RED_T)),
          (T['F'], T['G'], badge('4 VALVES = ONE-WAY DOORS')),
          (T['G'], T['H'], badge('THE SPARK: YOUR PACEMAKER', YEL)),
          (T['H'], T['K'], badge('5 LITERS EVERY MINUTE', GREEN))]
TXT = {k: text_sprite([(k, c)], font(F_BLACK, 46), shadow=0.6) for k, c in
       [('MUSCLE', ROSE), ('FIST', SKIN), ('HEART', ROSE), ('4 CHAMBERS', YEL), ('FROM BODY', BLUE_T), ('TO LUNGS', BLUE_T),
        ('LOW O₂', BLUE_T), ('LUNGS', LUNG), ('CO₂ OUT', CO2C), ('O₂ IN', O2C), ('RICH IN O₂', RED_T),
        ('TO WHOLE BODY', RED_T), ('SIGNAL?', YEL), ('PACEMAKER', YEL), ('5 LITERS', RED_T), ('1 MIN', WHITE),
        ('≈ ALL YOUR BLOOD', RED_T), ('BREATHS A DAY', LUNG), ('BEATS A DAY', ROSE), ('≈', WHITE)]}
SMALL = {k: text_sprite([(k, c)], font(F_XBOLD, 30), tracking=2, shadow=0.5) for k, c in
         [('YOUR RIGHT', M_LIGHT), ('YOUR LEFT', M_LIGHT), ('ATRIA', YEL), ('VENTRICLES', YEL), ('CO₂', (40, 46, 58)),
          ('O₂', (12, 40, 64))]}
BIG = {k: fit(text_sprite([(k, c)], font(F_BLACK, 130), stroke=6, shadow=0.8), 980) for k, c in
       [('1 BEAT?', YEL), ('LUB', WHITE), ('DUB', WHITE)]}
SPR_HEAD1 = fit(text_sprite([('THE', WHITE)], font(F_BLACK, 110), shadow=0.8))
SPR_HEAD2 = fit(text_sprite([('HEART', YEL)], font(F_BLACK, 150), shadow=0.8))
SPR_PART2 = fit(text_sprite([('PART 2: ', WHITE), ('THE LUNGS', YEL)], font(F_BLACK, 74)))
SPR_FOLLOW = fit(text_sprite([('FOLLOW FOR PART 2', (10, 14, 24))], font(F_BLACK, 54), shadow=0))
JUG_LBL = {i: text_sprite([(f'{i} L', WHITE)], font(F_XBOLD, 30), shadow=0.4) for i in range(1, 6)}
_num = {}


def num_sprite(v, col, size=110):
    key = (v, col, size)
    if key not in _num:
        _num[key] = text_sprite([(f'{v:,}', col)], font(F_BLACK, size), stroke=5, shadow=0.7)
    return _num[key]


# ------------------------------------------------------------------ helpers
def arrow(img, x0, y0, x1, y1, col, th=10, head=26):
    L = math.hypot(x1 - x0, y1 - y0)
    if L < 2:
        return
    ux, uy = (x1 - x0) / L, (y1 - y0) / L
    head = min(head, L * 0.6)
    bx, by = x1 - ux * head, y1 - uy * head
    line(img, x0, y0, bx, by, col, th)
    poly(img, [(x1, y1), (bx - uy * head * 0.62, by + ux * head * 0.62), (bx + uy * head * 0.62, by - ux * head * 0.62)], col)


def red_x(img, cx, cy, r, k=1.0):
    line(img, cx - r, cy - r, cx + r, cy + r, C3(RED, k), 12)
    line(img, cx - r, cy + r, cx + r, cy - r, C3(RED, k), 12)


def check(img, cx, cy, r, k=1.0):
    polyline(img, [(cx - r, cy), (cx - r * 0.3, cy + r * 0.7), (cx + r, cy - r * 0.7)], C3(GREEN, k), 12)


HB_T = 0.8
HB_T0 = BEAT_A - 0.27 * HB_T - 7 * HB_T          # an R-peak lands exactly on "beat"


def hb_phase(t):
    return ((t - HB_T0) / HB_T) % 1.0


def beat_sa(ph):
    return bump(ph, 0.17, 0.05)


def beat_sv(ph):
    return bump(ph, 0.36, 0.08)


# ------------------------------------------------------------------ intro: beating heart, counter, monitor
MON_Y, MON_X0, MON_X1, MON_PER = 1335, 90, 990, 2.4


def draw_monitor(img, glow, t, k=1.0):
    head = (t % MON_PER) / MON_PER
    xs = np.linspace(MON_X0, MON_X1, 300)
    fr = (xs - MON_X0) / (MON_X1 - MON_X0)
    age = (head - fr) % 1.0
    tau = t - age * MON_PER
    ys = MON_Y - 72 * ecg_wave(((tau - HB_T0) / HB_T) % 1.0)
    pts = np.stack([xs, ys], 1)
    line(img, MON_X0, MON_Y, MON_X1, MON_Y, C3(M_DARK, k), 2)
    cur = fr <= head
    old = fr > head + 0.05
    if cur.sum() > 1:
        fline(img, pts[cur], C3(ROSE, k), 5)
        fline(glow, pts[cur] / 2, C3(ROSE, 0.5 * k), 4)
    if old.sum() > 1:
        fline(img, pts[old], C3(mixc(ROSE, DARK, 0.6), k), 4)
    hi = int(np.argmin(np.abs(fr - head)))
    circle(img, pts[hi, 0], pts[hi, 1], 9, C3(WHITE, k))
    circle(glow, pts[hi, 0] / 2, pts[hi, 1] / 2, 14, C3(ROSE, 0.9 * k), s=1.0)


U_SVC_RA = P_SVC.cum[2] / P_SVC.L
U_PV_LA = P_PV.cum[1] / P_PV.L
U_PV_AO = P_PV.cum[9] / P_PV.L


def scene_intro(img, glow, t):
    ph = hb_phase(t)
    big = 1 + 1.3 * pop_k(t, BEAT_A - 0.05, 0.7)
    X = Xf(540, 1040, 0.70)
    st = heart_state(cut=0.0, sa=beat_sa(ph), sv=beat_sv(ph) * big, outline_glow=0.55 * bump(ph, 0.3, 0.06) * big)
    draw_heart(img, glow, X, st)
    circle(glow, 270, 520, 170, C3(RED_B, 0.3 * bump(ph, 0.32, 0.09) * big), s=1.0)
    # blood in the visible vessels
    blood(img, glow, X, P_SVC, t, 190, 26, BLUE_B, u_hi=U_SVC_RA, fade_end=True)
    for p in (P_TO_LL, P_TO_RL):
        blood(img, glow, X, p, t, 190, 6, BLUE_B, u_lo=0.05)
    blood(img, glow, X, P_PV, t, 190, 40, RED_B, u_lo=U_PV_AO, fade_end=True)
    blood(img, glow, X, P_PV, t, 190, 40, RED_B, u_hi=U_PV_LA, fade_end=True)
    draw_monitor(img, glow, t)
    # counter: 0 -> 100,000 beats a day
    kc = 1 - ramp(t, WHAT_A, 0.3)
    if kc > 0.01:
        v = int(round(7214 + 92786 * ease_out3(min(1.0, t / max(0.5, DAY_A + 0.05)))))
        v = int(round(v / 37.0) * 37) if v < 100000 else 100000
        blit(img, num_sprite(v, WHITE), 540, 548, opacity=kc, scale=1 + 0.12 * pop_k(t, DAY_A, 0.4))
        blit(img, TXT['BEATS A DAY'], 540, 640, opacity=kc)
    if t >= ONE_A - 0.1:
        k = ease_out3((t - ONE_A + 0.1) / 0.3)
        blit(img, BIG['1 BEAT?'], 540, 585, opacity=k, scale=1.5 - 0.5 * k)


def scene_title(img, glow, t):
    k = ease_out3((t - PART_S + 0.1) / 0.3)
    blit(img, SPR_HEAD1, 540, 640, opacity=k, scale=2.0 - k)
    k2 = ease_out3((t - PART_S - 0.15) / 0.3)
    blit(img, SPR_HEAD2, 540, 800, opacity=k2, scale=2.0 - k2)
    ph = hb_phase(t)
    X = Xf(540, 1150, 0.42)
    draw_heart(img, glow, X, heart_state(cut=0.0, sa=beat_sa(ph), sv=beat_sv(ph), outline_glow=0.5 * bump(ph, 0.3, 0.06)))
    circle(glow, 270, 575, 120, C3(RED_B, 0.3 * bump(ph, 0.32, 0.09)), s=1.0)


# ------------------------------------------------------------------ main heart scene (B .. G)
KEYS = [(0.0, (370, 1010, 0.58)), (FOUR_B - 0.05, (370, 1010, 0.58)), (FOUR_B + 0.55, (540, 1010, 0.82)),
        (T['C'] - 0.35, (540, 1010, 0.82)), (T['C'] + 0.3, (540, 1045, 0.72)),
        (T['F'] - 0.35, (540, 1045, 0.72)), (T['F'] + 0.3, (540, 1075, 0.76)),
        (T['G'] - 0.35, (540, 1075, 0.76)), (T['G'] + 0.3, (540, 990, 0.78))]


def heart_xf(t):
    for (t0, a), (t1, b) in zip(KEYS, KEYS[1:]):
        if t < t1:
            f = ease_io((t - t0) / max(1e-6, t1 - t0)) if t >= t0 else 0.0
            return Xf(*(a[i] + (b[i] - a[i]) * f for i in range(3)))
    return Xf(*KEYS[-1][1])


def HPt(t, x, y):
    return heart_xf(t).pt(x, y)


LUNG_S = 0.84
LL_C, RL_C = (215, 872), (865, 872)


def lungs_k(t):
    return eramp(t, LUNGS_C - 0.25, 0.35) * (1 - eramp(t, T['F'] - 0.35, 0.3))


def valve_state(t):
    av, sl = 1.0, 0.85                       # flow scenes: everything open enough for the particles
    if t >= T['F'] - 0.3:
        av, sl = 1.0, 0.0                    # filling phase
        if t >= SNAP_F - 0.05:
            av = 1 - ramp(t, SNAP_F - 0.05, 0.1)
        if t >= SNAP_F + 0.6:
            av = ramp(t, SNAP_F + 0.6, 0.25)
        if t >= LUB_F - 0.06:
            av = 1 - ramp(t, LUB_F - 0.06, 0.08)
            sl = ramp(t, LUB_F + 0.12, 0.2)
        if t >= DUB_F - 0.06:
            sl = 1 - ramp(t, DUB_F - 0.06, 0.08)
            av = ramp(t, DUB_F + 0.25, 0.3)
    return dict(tri=av, mit=av, pul=sl, aor=sl)


def side_k(t):
    kr = 1 - 0.55 * eramp(t, FLOWS_D - 0.1, 0.4) * (1 - eramp(t, T['F'] - 0.3, 0.4))
    kl = 1 - 0.55 * eramp(t, RIGHT_C - 0.1, 0.3) * (1 - eramp(t, FLOWS_D - 0.1, 0.4))
    return kr, kl


def lung_loop(c, side):
    cx, cy = c
    s = LUNG_S
    return Path([(cx - side * 10, cy - 4), (cx + side * 40 * s, cy - 60 * s), (cx + side * 75 * s, cy - 115 * s),
                 (cx + side * 95 * s, cy), (cx + side * 75 * s, cy + 110 * s), (cx + side * 35 * s, cy + 70 * s),
                 (cx - side * 10, cy + 10)])


LOOP_L, LOOP_R = lung_loop(LL_C, -1), lung_loop(RL_C, 1)


def lung_blood(img, glow, t, path, k):
    if k <= 0.01:
        return
    n = 9
    u = ((np.arange(n) / n) + t * 160 / path.L) % 1.0
    pts = path.at(u)
    ex = eramp(t, CARBON_D, 1.2)                 # gas exchange turns the blood red
    for (x, y), uu in zip(pts, u):
        f = ex * min(1.0, max(0.0, (uu - 0.3) / 0.35))
        col = mixc(BLUE_B, RED_B, f)
        circle(img, x, y, 9.5, C3(mixc(col, (10, 14, 24), 0.35), k))
        circle(img, x, y, 8, C3(col, k))


def gas_bubbles(img, glow, t):
    for c, side in ((LL_C, -1), (RL_C, 1)):
        cx, cy = c
        if t >= CARBON_D - 0.1:                   # CO2 leaves (up and out)
            k = ramp(t, CARBON_D - 0.1, 0.3) * (1 - ramp(t, T['E'] + 0.4, 0.4))
            for j in range(4):
                f = ((t - CARBON_D) * 0.55 + j / 4) % 1.0
                x = cx + side * (30 + 50 * math.sin(j * 2.1 + f * 3))
                y = cy - 40 - 230 * f
                q = k * min(1.0, 3 * (1 - f))
                if q > 0.05:
                    circle(img, x, y, 26 * q, C3(CO2C))
                    blit(img, SMALL['CO₂'], x, y + 1, opacity=q, scale=0.75 * q)
        if t >= OXY_D - 0.25:                     # O2 comes in (down into the lung)
            k = ramp(t, OXY_D - 0.25, 0.3) * (1 - ramp(t, T['E'] + 0.4, 0.4))
            for j in range(4):
                f = ((t - OXY_D) * 0.55 + j / 4) % 1.0
                x = cx + side * (55 + 40 * math.cos(j * 1.7 + f * 2))
                y = cy - 270 + 230 * f
                q = k * min(1.0, 3 * (1 - f), 4 * f)
                if q > 0.05:
                    circle(img, x, y, 24 * q, C3(O2C))
                    blit(img, SMALL['O₂'], x, y + 1, opacity=q, scale=0.75 * q)


def door_inset(img, glow, t):
    k = ramp(t, ONEWAY_F - 0.2, 0.25) * (1 - ramp(t, SNAP_F + 0.7, 0.3))
    if k <= 0.01:
        return
    cx, cy = 540, 600
    rrect(img, cx - 250, cy - 72, cx + 250, cy + 72, 30, C3(DARK, k))
    rrect_outline(img, cx - 250, cy - 72, cx + 250, cy + 72, 30, C3(M_LIGHT, k), 4)
    rrect(img, cx - 228, cy - 46, cx + 228, cy + 46, 20, C3(mixc(DARK, RED_B, 0.3), k))
    back = t >= DOORS_F + 0.35
    op = 0.0 if back else ease_io(ramp(t, ONEWAY_F - 0.1, 0.25))
    a = math.radians(75) * op
    for hy, sg in ((cy - 46, 1), (cy + 46, -1)):
        tx, ty = cx + 44 * math.sin(a), hy + sg * 44 * math.cos(a)
        line(img, cx, hy, tx, ty, C3(VALVE, k), 10)
        circle(img, cx, hy, 7, C3(VALVE, k))
    if not back:
        for j in range(5):
            f = ((t - ONEWAY_F) * 0.9 + j / 5) % 1.0
            circle(img, cx - 210 + 420 * f, cy, 11, C3(RED_B, k * min(1, 4 * f) * min(1, 4 * (1 - f))))
        arrow(img, cx - 200, cy - 100, cx + 200, cy - 100, C3(GREEN, k), 8, 22)
        check(img, cx + 230, cy - 100, 18, k)
    else:
        kb = ramp(t, DOORS_F + 0.35, 0.2)
        arrow(img, cx + 200, cy - 100, cx + 30, cy - 100, C3(RED, k * kb), 8, 22)
        red_x(img, cx, cy - 100, 18, k * kb)
        for j in range(3):
            f = ((t - DOORS_F) * 0.8 + j / 3) % 1.0
            circle(img, cx + 200 - 150 * f, cy, 11, C3(RED_B, k * kb * min(1, 4 * f)))


def ecg_g(tau):
    tau = np.asarray(tau, np.float64)
    g = lambda c, w: np.exp(-((tau - c) / w) ** 2)
    p_t, r_t = TOP_G + 0.35, BOTTOM_G + 0.05
    return 0.24 * g(p_t, 0.12) - 0.12 * g(r_t - 0.045, 0.02) + 1.0 * g(r_t, 0.03) - 0.26 * g(r_t + 0.05, 0.025) + 0.3 * g(r_t + 0.55, 0.13)


G_T0, G_T1, ECG_Y, ECG_X0, ECG_X1 = ELEC_G - 0.2, T['H'] - 0.25, 1338, 150, 930


def ecg_x(tau):
    return ECG_X0 + (tau - G_T0) / (G_T1 - G_T0) * (ECG_X1 - ECG_X0)


def draw_ecg_g(img, glow, t, k):
    line(img, ECG_X0, ECG_Y, ECG_X1, ECG_Y, C3(M_DARK, k), 2)
    if t < G_T0:
        return
    th = min(t, G_T1)
    taus = np.linspace(G_T0, th, max(2, int(500 * (th - G_T0) / (G_T1 - G_T0))))
    pts = np.stack([ecg_x(taus), ECG_Y - 82 * ecg_g(taus)], 1)
    fline(img, pts, C3(ROSE, k), 5)
    fline(glow, pts / 2, C3(ROSE, 0.5 * k), 4)
    circle(img, pts[-1, 0], pts[-1, 1], 9, C3(WHITE, k))
    circle(glow, pts[-1, 0] / 2, pts[-1, 1] / 2, 14, C3(ROSE, 0.9 * k), s=1.0)
    p_t, r_t = TOP_G + 0.35, BOTTOM_G + 0.05
    if t >= p_t:
        blit(img, SMALL['ATRIA'], ecg_x(p_t), ECG_Y - 52, opacity=k * ramp(t, p_t, 0.2))
    if t >= r_t:
        blit(img, SMALL['VENTRICLES'], ecg_x(r_t) - 20, ECG_Y - 118, opacity=k * ramp(t, r_t, 0.2))


SIG_A = Path([SA_NODE, (-110, -60), (-40, -95), (40, -110), (120, -100), (190, -80)])
SIG_B = Path([SA_NODE, (-120, -60), (-60, -25), AV_NODE])


def scene_heart(img, glow, t):
    X = heart_xf(t)
    kr, kl = side_k(t)
    ph = hb_phase(t)
    amp = 0.45
    sa, sv = amp * beat_sa(ph), amp * beat_sv(ph)
    if t >= T['F'] - 0.3:
        sa = 0.0
        sv = 0.9 * bump(t, LUB_F + 0.25, 0.2)
    if t >= T['G'] - 0.3:
        sa = 1.2 * bump(t, TOP_G + 0.45, 0.28)
        sv = 1.2 * bump(t, BOTTOM_G + 0.25, 0.28)
    if PUMPS_C - 0.1 <= t < T['F'] - 0.3:
        sv += 0.9 * bump(t, PUMPS_C + 0.15, 0.18) + 0.9 * bump(t, PUSH_E + 0.15, 0.18)
    cut = eramp(t, CHAMB_B - 0.05, 0.6)
    vg = {}
    if VALVES_F - 0.1 <= t < SNAP_F + 0.4:
        g = ramp(t, VALVES_F - 0.1, 0.2) * (0.6 + 0.4 * math.sin(t * 9))
        vg = dict(tri=g, mit=g, pul=g, aor=g)
    vg = {n: max(vg.get(n, 0), pop_k(t, SNAP_F, 0.6)) for n in ('tri', 'mit', 'pul', 'aor')} if t >= SNAP_F else vg
    if t >= LUB_F - 0.05:
        for n in ('tri', 'mit'):
            vg[n] = max(vg.get(n, 0), pop_k(t, LUB_F - 0.02, 0.6))
    if t >= DUB_F - 0.05:
        for n in ('pul', 'aor'):
            vg[n] = max(vg.get(n, 0), pop_k(t, DUB_F - 0.02, 0.6))
    wall = ramp(t, THICK_E - 0.1, 0.3) * (1 - ramp(t, PUSH_E + 0.3, 0.4)) * (0.7 + 0.3 * math.sin(t * 8))
    og = 0.8 * pop_k(t, MUSCLE_B, 0.9)
    lk = lungs_k(t)
    if lk > 0.01:                                  # lungs + their connections
        br = 0.5 - 0.5 * math.cos((t - LUNGS_C) * 2 * math.pi / 2.2)
        tint = eramp(t, CARBON_D, 1.2)
        for c, side, end in ((LL_C, -1, P_TO_LL.p[-1]), (RL_C, 1, P_TO_RL.p[-1])):
            e = X.pt(*end)
            tube(img, [e, (c[0] - side * 6, c[1] - 4)], 40 * X.s, BLUE_V, lk)
            draw_lung(img, glow, c[0], c[1], LUNG_S, side, breath=br, k=lk, tint=tint)
        for pv in PV_R:
            a = X.pt(*pv[0])
            tube(img, [(RL_C[0] - 6, RL_C[1] + 8), a], 30 * X.s, RED_V, lk * max(0.5, kl))
    st = heart_state(cut=cut, sa=sa, sv=sv, kr=kr, kl=kl, valves=valve_state(t), vglow=vg, wall=wall, outline_glow=og)
    draw_heart(img, glow, X, st)
    # chamber highlights in B
    if T['B'] <= t < T['C'] + 0.2:
        ke = 1 - ramp(t, T['C'] - 0.3, 0.4)
        for t0, pts, col in ((ATRIA_B, ((-150, -85), (160, -92)), YEL), (VENT_B, ((-100, 130), (135, 120)), YEL)):
            g = ramp(t, t0 - 0.1, 0.25) * (0.5 + 0.5 * pop_k(t, t0, 0.8)) * ke
            if g > 0:
                for p in pts:
                    x, y = X.pt(*p)
                    circle(glow, x / 2, y / 2, 70 * X.s, C3(col, 0.45 * g), th=10, s=1.0)
    # blood flow
    fk = 1 - ramp(t, T['F'] - 0.4, 0.3)
    if fk > 0.01 and t >= COMING_C - 0.2:
        kb = ramp(t, COMING_C - 0.2, 0.3) * fk
        blood(img, glow, X, P_SVC, t, 175, 17, BLUE_B, k=kb, u_hi=1.0, r=11)
        blood(img, glow, X, P_IVC, t, 175, 17, BLUE_B, k=kb, u_hi=1.0, phase=0.5, r=11)
        ko = ramp(t, PUMPS_C - 0.2, 0.3) * fk
        blood(img, glow, X, P_TO_LL, t, 175, 4, BLUE_B, k=ko, r=11)
        blood(img, glow, X, P_TO_RL, t, 175, 4, BLUE_B, k=ko, phase=0.3, r=11)
        lung_blood(img, glow, t, LOOP_L, ramp(t, LUNGS_C - 0.1, 0.3) * fk)
        lung_blood(img, glow, t, LOOP_R, ramp(t, LUNGS_C - 0.1, 0.3) * fk)
        kp = ramp(t, FLOWS_D - 0.2, 0.3) * fk
        blood(img, glow, X, P_PV, t, 175, 24, RED_B, k=kp, u_hi=U_PV_AO, r=11)
        ka = ramp(t, PUSH_E - 0.1, 0.3) * fk
        blood(img, glow, X, P_PV, t, 175, 24, RED_B, k=ka, u_lo=U_PV_AO, fade_end=True, r=11)
        for j, pb in enumerate(P_BR):
            blood(img, glow, X, pb, t, 175, 4, RED_B, k=ka, u_lo=0.55, phase=0.33 * j, fade_end=True)
    # --- B: muscle, fist, chambers
    if T['B'] - 0.2 <= t < CHAMB_B + 0.4:
        k = ramp(t, MUSCLE_B - 0.1, 0.25) * (1 - ramp(t, FOUR_B, 0.3))
        blit(img, TXT['MUSCLE'], 370, 690, opacity=k, scale=1.2 - 0.2 * ramp(t, MUSCLE_B - 0.1, 0.25))
        kf = ease_out3(ramp(t, FIST_B - 0.15, 0.3)) * (1 - ramp(t, FOUR_B + 0.05, 0.3))
        if kf > 0.01:
            draw_fist(img, 790, 1000, 1.0 * (1.3 - 0.3 * kf), kf)
            blit(img, TXT['FIST'], 790, 1240, opacity=kf)
            blit(img, TXT['HEART'], 370, 1240, opacity=kf)
            blit(img, TXT['≈'], 585, 1010, opacity=kf, scale=1.6)
    if CHAMB_B - 0.1 <= t < T['C'] - 0.1:
        k = ramp(t, CHAMB_B - 0.1, 0.25) * (1 - ramp(t, T['C'] - 0.4, 0.3))
        blit(img, TXT['4 CHAMBERS'], 540, 560, opacity=k, scale=1.2 - 0.2 * ramp(t, CHAMB_B - 0.1, 0.25))
    if ATRIA_B - 0.1 <= t < T['F'] - 0.1:
        k = ramp(t, ATRIA_B - 0.1, 0.3) * (1 - ramp(t, T['F'] - 0.4, 0.3))
        blit(img, SMALL['YOUR RIGHT'], 200, 478, opacity=k)
        blit(img, SMALL['YOUR LEFT'], 880, 478, opacity=k)
    # --- C: right side -> lungs
    if T['C'] - 0.2 <= t < T['D'] + 0.3:
        ke = 1 - ramp(t, T['D'], 0.3)
        k = ramp(t, COMING_C - 0.2, 0.25) * ke
        x, y = X.pt(-182, -440)
        blit(img, TXT['FROM BODY'], x, y - 50, opacity=k)
        if k > 0.01:
            xi, yi = X.pt(-272, 330)
            arrow(img, xi - 60, yi + 70, xi - 8, yi + 10, C3(BLUE_T, k), 8, 22)
        kl_ = ramp(t, LOW_C - 0.1, 0.25) * ke
        if kl_ > 0.01:
            x, y = X.pt(-150, -85)
            rrect(img, x - 100, y - 34, x + 100, y + 34, 18, C3(DARK, 0.85 * kl_))
            blit(img, TXT['LOW O₂'], x, y, opacity=kl_, scale=1 + 0.25 * pop_k(t, LOW_C, 0.3))
        kt = ramp(t, PUMPS_C - 0.1, 0.25) * ke
        if kt > 0.01:
            blit(img, TXT['TO LUNGS'], 540, 590, opacity=kt)
            arrow(img, 410, 590, 300, 640, C3(BLUE_T, kt), 8, 22)
            arrow(img, 670, 590, 780, 640, C3(BLUE_T, kt), 8, 22)
    if LUNGS_C - 0.2 <= t < T['F'] - 0.1:
        k = lk
        blit(img, TXT['LUNGS'], LL_C[0], 1100, opacity=k)
        blit(img, TXT['LUNGS'], RL_C[0], 1100, opacity=k)
    # --- D: gas exchange, back to the left side
    if T['D'] - 0.2 <= t < T['E'] + 0.9:
        gas_bubbles(img, glow, t)
        ke = 1 - ramp(t, T['E'] - 0.2, 0.3)
        k1 = ramp(t, CARBON_D - 0.1, 0.25) * (1 - ramp(t, PICKS_D - 0.1, 0.25))
        blit(img, TXT['CO₂ OUT'], 540, 590, opacity=k1, scale=1.2 - 0.2 * ramp(t, CARBON_D - 0.1, 0.25))
        k2 = ramp(t, PICKS_D - 0.1, 0.25) * (1 - ramp(t, FLOWS_D - 0.1, 0.25))
        blit(img, TXT['O₂ IN'], 540, 590, opacity=k2, scale=1.2 - 0.2 * ramp(t, PICKS_D - 0.1, 0.25))
        k3 = ramp(t, FLOWS_D - 0.1, 0.25) * ke
        blit(img, TXT['RICH IN O₂'], 540, 590, opacity=k3, scale=1.2 - 0.2 * ramp(t, FLOWS_D - 0.1, 0.25))
        if t >= LEFT_D - 0.1:
            g = ramp(t, LEFT_D - 0.1, 0.25) * ke
            for p in ((160, -92), (135, 120)):
                x, y = X.pt(*p)
                circle(glow, x / 2, y / 2, 70 * X.s, C3(RED_B, 0.5 * g), th=10, s=1.0)
    if T['C'] - 0.1 <= t < T['D']:
        g = ramp(t, RIGHT_C - 0.1, 0.25) * (1 - ramp(t, T['D'] - 0.3, 0.3))
        for p in ((-150, -85), (-100, 130)):
            x, y = X.pt(*p)
            circle(glow, x / 2, y / 2, 70 * X.s, C3(BLUE_B, 0.5 * g), th=10, s=1.0)
    # --- E: thickest wall, aorta, whole body
    if WHOLE_E - 0.1 <= t < T['F'] + 0.1:
        k = ramp(t, WHOLE_E - 0.1, 0.25) * (1 - ramp(t, T['F'] - 0.3, 0.3))
        blit(img, TXT['TO WHOLE BODY'], 540, 560, opacity=k, scale=1.2 - 0.2 * ramp(t, WHOLE_E - 0.1, 0.25))
        for a, b in AO_BR:
            x0, y0 = X.pt(*b)
            arrow(img, x0, y0 - 6, x0 + (x0 - 650) * 0.15, y0 - 60, C3(RED_T, k), 8, 20)
        x0, y0 = X.pt(255, -60)
        arrow(img, x0 + 70, y0 - 40, x0 + 110, y0 + 90, C3(RED_T, k), 8, 22)
    # --- F: valves
    door_inset(img, glow, t)
    for spr, t0, x in ((BIG['LUB'], LUB_F, 330), (BIG['DUB'], DUB_F, 750)):
        if t0 - 0.05 <= t < T['G'] + 0.1:
            k = ease_out3(ramp(t, t0 - 0.05, 0.2)) * (1 - ramp(t, T['G'] - 0.3, 0.3))
            blit(img, spr, x, 600, opacity=k, scale=1.5 - 0.5 * k)
            circle(glow, x / 2, 300, 70, C3(ROSE, 0.3 * pop_k(t, t0, 0.5)), s=1.0)
    # --- G: the electrical signal
    if T['G'] - 0.3 <= t < T['H'] + 0.2:
        kg = ramp(t, T['G'] - 0.3, 0.3)
        k = ramp(t, SIGNAL_G - 0.1, 0.25) * (1 - ramp(t, SINO_G - 0.1, 0.3))
        blit(img, TXT['SIGNAL?'], 540, 600, opacity=k, scale=1.2 - 0.2 * ramp(t, SIGNAL_G - 0.1, 0.25))
        if t >= SINO_G - 0.15:
            kn = ramp(t, SINO_G - 0.15, 0.25)
            x, y = X.pt(*SA_NODE)
            pulse = 0.5 + 0.5 * math.sin(t * 7)
            circle(img, x, y, 15, C3(YEL, kn))
            circle(img, x, y, 15 + 10 * pulse, C3(YEL, kn * (1 - pulse)), th=3)
            circle(glow, x / 2, y / 2, 20 + 6 * pulse, C3(YEL, 0.8 * kn), s=1.0)
        if t >= PACE_G - 0.1:
            k = ramp(t, PACE_G - 0.1, 0.25)
            blit(img, TXT['PACEMAKER'], 760, 600, opacity=k, scale=1.2 - 0.2 * k)
        if t >= SPARK_G - 0.1:
            f = eramp(t, SPARK_G - 0.1, 0.9)
            for pth in (SIG_A, SIG_B):
                n = max(2, int(40 * f))
                pts = X(pth.at(np.linspace(0, f, n)))
                fline(img, pts, C3(YEL), 6)
                fline(glow, pts / 2, C3(YEL, 0.8), 6)
                hx, hy = pts[-1]
                circle(img, hx, hy, 10, C3(WHITE))
            ga = bump(t, TOP_G + 0.45, 0.35)
            for p in ((-150, -85), (160, -92)):
                x, y = X.pt(*p)
                circle(glow, x / 2, y / 2, 62 * X.s, C3(YEL, 0.55 * ga), th=12, s=1.0)
        if t >= BOTTOM_G - 0.6:
            f = eramp(t, BOTTOM_G - 0.6, 0.6)
            for pth in BUNDLE:
                pp = Path(pth)
                n = max(2, int(40 * f))
                pts = X(pp.at(np.linspace(0, f, n)))
                fline(img, pts, C3(YEL), 6)
                fline(glow, pts / 2, C3(YEL, 0.8), 6)
            gv = bump(t, BOTTOM_G + 0.25, 0.35)
            for p in ((-100, 130), (135, 120)):
                x, y = X.pt(*p)
                circle(glow, x / 2, y / 2, 75 * X.s, C3(YEL, 0.55 * gv), th=12, s=1.0)
        draw_ecg_g(img, glow, t, kg)


LABELS = [('RIGHT ATRIUM', BLUE_T, 205, 760, lambda t: HPt(t, -175, -95), ATRIA_B, T['C'] - 0.4),
          ('LEFT ATRIUM', RED_T, 875, 760, lambda t: HPt(t, 190, -100), ATRIA_B + 0.1, T['C'] - 0.4),
          ('RIGHT VENTRICLE', BLUE_T, 290, 1325, lambda t: HPt(t, -110, 140), VENT_B, T['C'] - 0.4),
          ('LEFT VENTRICLE', RED_T, 790, 1325, lambda t: HPt(t, 140, 130), VENT_B + 0.1, T['C'] - 0.4),
          ('THICKEST WALL', YEL, 860, 1255, lambda t: HPt(t, 240, 110), THICK_E - 0.05, T['F'] - 0.4),
          ('AORTA', RED_T, 890, 655, lambda t: HPt(t, 215, -370), ws('E', 'aorta') - 0.05, T['F'] - 0.4),
          ('SINOATRIAL (SA) NODE', YEL, 300, 560, lambda t: HPt(t, *SA_NODE), SINO_G - 0.05, T['H'] - 0.4)]


# ------------------------------------------------------------------ H: five liters a minute
BX = Xf(290, 985, 0.78)
P_ART = [Path(p) for p in BODY_ART]
P_VEN = [Path([(x + 14, y + 6) for x, y in reversed(p)]) for p in BODY_ART]


def scene_liters(img, glow, t):
    fill = eramp(t, ALL_H - 0.1, 0.6)
    draw_body(img, glow, BX, 1.0, fill)
    for p in P_VEN:
        fline(img, BX(p.p), C3(BLUE_V), 9)
    for p in P_ART:
        fline(img, BX(p.p), C3(RED_V), 9)
    for p in P_ART:
        blood(img, glow, BX, p, t, 220, max(3, int(p.L / 55)), RED_B, r=7)
    for p in P_VEN:
        blood(img, glow, BX, p, t, 220, max(3, int(p.L / 55)), BLUE_B, r=7)
    ph = hb_phase(t)
    hx, hy = BX.pt(22, -130)
    mini_heart(img, glow, hx, hy, 26, RED_B, beat=bump(ph, 0.32, 0.08))
    if t >= ALL_H - 0.1:
        k = ramp(t, ALL_H - 0.1, 0.25)
        blit(img, TXT['≈ ALL YOUR BLOOD'], 300, 548, opacity=k, scale=1.2 - 0.2 * k)
    level = 0.0
    if t >= FIVE_H - 0.2:
        level = eramp(t, FIVE_H - 0.2, MINUTE_H + 0.5 - FIVE_H)
    kj = ramp(t, T['H'] - 0.15, 0.3)
    draw_jug(img, glow, 790, 1010, level, kj, JUG_LBL)
    if level > 0.01 and level < 0.999:                     # stream into the jug
        line(img, 790, 760, 790, 1190 - 350 * level, C3(RED_B), 16)
    frac = eramp(t, EVERY_H - 0.1, MINUTE_H + 0.5 - EVERY_H)
    stopwatch(img, glow, 790, 655, 62, frac, kj)
    if t >= MINUTE_H - 0.1:
        blit(img, TXT['1 MIN'], 628, 655, opacity=ramp(t, MINUTE_H - 0.1, 0.25))
    if t >= FIVE_H - 0.1:
        k = ramp(t, FIVE_H - 0.1, 0.25)
        blit(img, TXT['5 LITERS'], 790, 1285, opacity=k, scale=1.2 - 0.2 * k)


# ------------------------------------------------------------------ K: teaser lungs
KLC = 540, 905


def scene_teaser(img, glow, t):
    br = 0.5 - 0.5 * math.cos((t - T['K']) * 2 * math.pi / 1.7)
    s = 1.02
    draw_trachea(img, KLC[0], KLC[1], s)
    draw_lung(img, glow, KLC[0] - 122, KLC[1], s, -1, breath=br)
    draw_lung(img, glow, KLC[0] + 122, KLC[1], s, 1, breath=br)
    inhale = math.sin((t - T['K']) * 2 * math.pi / 1.7) > 0
    for j in range(6):
        f = ((t * 0.9) + j / 6) % 1.0
        y = KLC[1] - 265 * s + 150 * s * (f if inhale else 1 - f)
        circle(img, KLC[0], y, 8, C3(O2C if inhale else CO2C, 0.9))
    if t >= TWENTY_K - 0.1:
        k = ramp(t, TWENTY_K - 0.1, 0.25)
        v = int(round(20000 * ease_out3(ramp(t, TWENTY_K - 0.1, DAY_K - TWENTY_K + 0.1))))
        v = int(round(v / 13.0) * 13) if v < 20000 else 20000
        blit(img, num_sprite(v, WHITE, 100), 540, 510, opacity=k)
        blit(img, TXT['BREATHS A DAY'], 540, 595, opacity=k)
    blit(img, SPR_PART2, W / 2, 1180)


SCENES = [(0.0, scene_intro), (PART_S - 0.15, scene_title), (T['B'] - 0.15, scene_heart),
          (T['H'] - 0.15, scene_liters), (T['K'] - 0.15, scene_teaser)]
FADE = 0.25


def render_frame(t):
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
    prog = min(1.0, t / max(DUR - 0.5, 1))
    rrect(frame, 140, 300, 940, 310, 5, C3(M_DARK))
    rrect(frame, 140, 300, 140 + max(12, 800 * prog), 310, 5, C3(ROSE))
    for b0, b1, spr in BADGES:
        if b0 <= t < b1:
            first = b0 <= 0.0
            blit(frame, spr, W / 2, 395, opacity=1.0 if first else min(1.0, (t - b0 + 0.05) / 0.25),
                 scale=1.0 if first else 0.9 + 0.1 * ease_out3((t - b0) / 0.25))
    draw_caption(frame, t)
    return frame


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
