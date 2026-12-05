"""How Your Body Works - Part 2: The Lungs.  python3 render.py stills t... | range a b out.mp4"""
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
RED = (248, 72, 72)
DARK = (14, 22, 40)
BLUE_T = (130, 176, 255)
RED_T = (255, 122, 134)

# --- word times (every visual event is keyed to the spoken word)
CANT_A, HOW_A, N20K_A, DAY_A, PART_S = ws('A', "can't"), ws('A', 'how'), ws('A', '20000'), ws('A', 'day'), ws('A', 'part')
DIA_B, DOME_B, MUSCLE_B = ws('B', 'diaphragm'), ws('B', 'dome-shaped'), ws('B', 'muscle')
TIGHT_C, FLAT_C, DOWN_C, RIBS_C, LIFT_C, OUT_C = ws('C', 'tightens'), ws('C', 'flattens'), ws('C', 'down'), ws('C', 'ribs'), ws('C', 'lift'), ws('C', 'out')
CHEST_C, BIGGER_C, PRESSURE_C, DROPS_C, AIR_C = ws('C', 'chest'), ws('C', 'bigger'), ws('C', 'pressure'), ws('C', 'drops'), ws('C', 'air')
RELAX_D, SPRING_D, PUSH_D, OUT2_D = ws('D', 'relaxes'), ws('D', 'spring'), ws('D', 'push'), ws('D', 'out', 2)
WINDPIPE_E, SPLITS_E, TWO_E, BRONCHI_E = ws('E', 'windpipe'), ws('E', 'splits'), ws('E', 'two'), ws('E', 'bronchi')
SMALLER_E, BRANCHES_E, UPSIDE_E, TREE_E = ws('E', 'smaller'), ws('E', 'branches'), ws('E', 'upside-down'), ws('E', 'tree')
N480_F, MILLION_F, ALV_F, WRAPPED_F, BLOOD_F = ws('F', '480'), ws('F', 'million'), ws('F', 'alveoli'), ws('F', 'wrapped'), ws('F', 'blood')
WALLS_F, CELL_F = ws('F', 'walls'), ws('F', 'cell')
OXY_G, CARBON_G, SLIPS2_G, LEAVE_G, BREATH_G = ws('G', 'oxygen'), ws('G', 'carbon'), ws('G', 'slips', 2), ws('G', 'leave'), ws('G', 'breath')
WHAT_H, MOSTLY_H, RISING_H, CARBON_H, NOT_H = ws('H', 'what'), ws('H', 'mostly'), ws('H', 'rising'), ws('H', 'carbon'), ws('H', 'not')
BRAINSTEM_H, SENSES_H, KEEPS_H, EVEN_H, SLEEP_H = ws('H', 'brainstem'), ws('H', 'senses'), ws('H', 'keeps'), ws('H', 'even'), ws('H', 'sleep')
NEXT_K, BRAIN_K, BOSS_K, ALL_K, FOLLOW_S = ws('K', 'next'), ws('K', 'brain'), ws('K', 'boss'), ws('K', 'all'), ws('K', 'follow')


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
SPR_TITLE = fit(text_sprite([('PART 2: ', WHITE), ('THE LUNGS', YEL)], font(F_BLACK, 76)))


def badge(text, col=WHITE):
    return fit(text_sprite([(text, col)], font(F_XBOLD, 40), tracking=3))


BADGES = [(0.0, PART_S, badge('20,000 BREATHS EVERY DAY', YEL)),
          (PART_S, T['B'], badge('BREATHING ON AUTOPILOT')),
          (T['B'], T['C'], badge('THE SECRET: YOUR DIAPHRAGM', ROSE)),
          (T['C'], T['D'], badge('BREATHE IN: THE CHEST GROWS', O2C)),
          (T['D'], T['E'], badge('BREATHE OUT: JUST RELAX', CO2C)),
          (T['E'], T['F'], badge('THE AIRWAY TREE', GREEN)),
          (T['F'], T['G'], badge('480 MILLION AIR SACS', YEL)),
          (T['G'], T['H'], badge('O₂ IN · CO₂ OUT', O2C)),
          (T['H'], T['K'], badge('THE TRIGGER: CO₂', YEL))]
TXT = {k: text_sprite([(k, c)], font(F_BLACK, 46), shadow=0.6) for k, c in
       [('BREATHS A DAY', LUNG), ("LUNGS CAN'T PULL AIR IN", WHITE), ('DOME-SHAPED MUSCLE', ROSE), ('TIGHTENS → MOVES DOWN', YEL),
        ('RIBS: UP & OUT', YEL), ('CHEST GETS BIGGER', WHITE), ('PRESSURE DROPS', BLUE_T), ('AIR RUSHES IN', O2C),
        ('BREATHING OUT', CO2C), ('JUST RELAXES', WHITE), ('SPRING BACK', ROSE), ('AIR OUT', CO2C), ('2 BRONCHI', YEL),
        ('SMALLER & SMALLER', WHITE), ('UPSIDE-DOWN TREE', GREEN), ('TINY AIR SACS', LUNG), ('WRAPPED IN BLOOD VESSELS', RED_T),
        ('1 CELL THICK', YEL), ('O₂ → INTO YOUR BLOOD', O2C), ('CO₂ → OUT', CO2C), ('OUT WITH YOUR NEXT BREATH', CO2C),
        ('WHAT MAKES YOU BREATHE?', YEL), ('MOSTLY: RISING CO₂', WHITE), ('BRAINSTEM SENSES IT', YEL),
        ('AUTOMATIC BREATHING', O2C), ('EVEN WHILE YOU SLEEP', M_HI), ('NEURONS', WHITE)]}
SMALL = {k: text_sprite([(k, c)], font(F_XBOLD, 30), tracking=2, shadow=0.5) for k, c in
         [('PRESSURE', M_HI), ('CO₂', CO2C), ('O₂', O2C), ('O₂ ', (12, 40, 64)), ('CO₂ ', (40, 46, 58)), ('RISING', CO2C),
          ('NOT LOW O₂', RED_T), ('AIR', M_HI), ('BLOOD', RED_T), ('Z', M_HI)]}
BIG = {k: fit(text_sprite([(k, c)], font(F_BLACK, 120), stroke=6, shadow=0.8), 980) for k, c in
       [('HOW?', YEL), ('THE BOSS', YEL)]}
SPR_Q = text_sprite([('?', YEL)], font(F_BLACK, 70), stroke=4, shadow=0.6)
SPR_HEAD1 = fit(text_sprite([('THE', WHITE)], font(F_BLACK, 110), shadow=0.8))
SPR_HEAD2 = fit(text_sprite([('LUNGS', YEL)], font(F_BLACK, 150), shadow=0.8))
SPR_PART3 = fit(text_sprite([('PART 3: ', WHITE), ('THE BRAIN', YEL)], font(F_BLACK, 74)))
SPR_FOLLOW = fit(text_sprite([('FOLLOW FOR PART 3', (10, 14, 24))], font(F_BLACK, 54), shadow=0))
_num = {}


def num_sprite(v, col, size=110):
    key = (v, col, size)
    if key not in _num:
        _num[key] = text_sprite([(v if isinstance(v, str) else f'{v:,}', col)], font(F_BLACK, size), stroke=5, shadow=0.7)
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


def seq_text(img, t, items, x=540, y=520):
    for t0, t1, spr in items:
        if t0 - 0.1 <= t < t1 + 0.1:
            k = ramp(t, t0 - 0.1, 0.2) * (1 - ramp(t, t1 - 0.1, 0.2))
            blit(img, spr, x, y, opacity=k, scale=1.15 - 0.15 * ramp(t, t0 - 0.1, 0.25))


def breath_cycle(t, t0=0.0, P=2.4):
    return 0.5 - 0.5 * math.cos(2 * math.pi * (t - t0) / P)


def dia_y(x, flat):
    base, h, wd = 212 + 24 * flat, 58 - 42 * flat, 272
    return base - h * (1 - (x / wd) ** 2)


AIR_PATHS = [Path([(0, -345), (0, -122), (sd * 98, -32), (sd * 150, 70)]) for sd in (-1, 1)]


def chest_air(img, glow, X, vol, dv, k=1.0, gain=2.2, n=7):
    """air particles in the windpipe: move in while the lungs fill, out while they empty"""
    if k <= 0.01:
        return
    col = O2C if dv >= 0 else CO2C
    inten = min(1.0, 0.3 + 25 * abs(dv))
    for pi, P_ in enumerate(AIR_PATHS):
        u = ((np.arange(n) / n) + gain * vol + 0.5 * pi / n) % 1.0
        for (x, y), uu in zip(X(P_.at(u)), u):
            q = k * inten * min(1.0, 5 * uu, 5 * (1 - uu))
            if q > 0.12:                                          # fade = shrink (never darken: lungs are light)
                r = 10 * X.s * q
                circle(img, x, y, r + 2, C3(mixc(col, (10, 14, 24), 0.4)))
                circle(img, x, y, r, C3(col))
                circle(glow, x / 2, y / 2, r * 0.7, C3(col, 0.5 * q), s=1.0)


# ------------------------------------------------------------------ A: intro (lungs breathe, counter, "how?")
IX = Xf(540, 1020, 1.12)


def scene_intro(img, glow, t):
    b = breath_cycle(t, -0.6)
    draw_chest(img, glow, IX, breath=b, flat=b, lift=0.6 * b, dia_k=0.3, rib_k=0.8)
    chest_air(img, glow, IX, b, b - breath_cycle(t - 0.05, -0.6))
    kc = 1 - ramp(t, PART_S - 0.3, 0.3)
    v = int(round(1240 + 18760 * ease_out3(min(1.0, t / max(0.5, DAY_A + 0.05)))))
    v = int(round(v / 13.0) * 13) if v < 20000 else 20000
    blit(img, num_sprite(v, WHITE), 540, 525, opacity=kc, scale=1 + 0.12 * pop_k(t, DAY_A, 0.4))
    blit(img, TXT['BREATHS A DAY'], 540, 615, opacity=kc)
    k1 = ramp(t, CANT_A - 0.15, 0.2) * (1 - ramp(t, HOW_A - 0.15, 0.2))
    if k1 > 0.01:
        w = TXT["LUNGS CAN'T PULL AIR IN"].shape[1] / 2 - 10
        rrect(img, 540 - w - 60, 1295, 540 + w + 10, 1375, 26, C3(DARK, 0.9 * k1))
        rrect_outline(img, 540 - w - 60, 1295, 540 + w + 10, 1375, 26, C3(RED, k1), 4)
        red_x(img, 540 - w - 15, 1335, 16, k1)
        blit(img, TXT["LUNGS CAN'T PULL AIR IN"], 540 + 15, 1337, opacity=k1, scale=1 + 0.15 * pop_k(t, CANT_A - 0.15, 0.3))
    if t >= HOW_A - 0.15:
        k = ease_out3(ramp(t, HOW_A - 0.15, 0.3)) * kc
        blit(img, BIG['HOW?'], 540, 1335, opacity=k, scale=1.5 - 0.5 * k)
        x, y = IX.pt(0, 150)
        blit(img, SPR_Q, x, y, opacity=k, scale=1 + 0.15 * math.sin(t * 8))
        circle(glow, x / 2, y / 2, 40, C3(YEL, 0.5 * k), s=1.0)


def scene_title(img, glow, t):
    k = ease_out3((t - PART_S + 0.1) / 0.3)
    blit(img, SPR_HEAD1, 540, 640, opacity=k, scale=2.0 - k)
    k2 = ease_out3((t - PART_S - 0.15) / 0.3)
    blit(img, SPR_HEAD2, 540, 800, opacity=k2, scale=2.0 - k2)
    b = breath_cycle(t)
    X = Xf(540, 1175, 0.6)
    draw_chest(img, glow, X, breath=b, flat=b, lift=0.6 * b, dia_k=0.3, rib_k=0.8)
    chest_air(img, glow, X, b, b - breath_cycle(t - 0.05))


# ------------------------------------------------------------------ B-D: diaphragm, ribs, pressure, air in/out
CX = Xf(540, 1000, 1.38)


def chest_state(t):
    idle = 0.2 * breath_cycle(t) * ((1 - ramp(t, TIGHT_C - 0.4, 0.3)) + ramp(t, OUT2_D + 0.4, 0.4))
    fl = eramp(t, TIGHT_C - 0.1, DOWN_C - TIGHT_C + 0.4)
    li = eramp(t, LIFT_C - 0.15, OUT_C - LIFT_C + 0.45)
    ai = eramp(t, AIR_C - 0.15, 0.8)
    rel = eramp(t, RELAX_D - 0.15, 0.6)
    defl = 0.35 * eramp(t, RELAX_D - 0.1, 0.6) + 0.65 * eramp(t, SPRING_D - 0.15, OUT2_D + 0.35 - SPRING_D)
    infl = (0.45 * fl + 0.2 * li + 0.35 * ai) * (1 - defl)
    if t > SPRING_D:
        infl += 0.06 * math.sin(2 * math.pi * (t - SPRING_D) / 0.4) * math.exp(-(t - SPRING_D) / 0.35)
    return max(0.0, infl) + idle, fl * (1 - rel) + idle, li * (1 - eramp(t, RELAX_D, 0.7)) + 0.5 * idle


def pressure(t):
    return (0.5 - 0.38 * eramp(t, DROPS_C - 0.05, 0.35) + 0.38 * eramp(t, AIR_C + 0.35, 0.7)
            + 0.3 * bump(t, PUSH_D + 0.1, 0.55) + 0.015 * math.sin(t * 9))


CHEST_TXT = [(DOME_B, TIGHT_C, TXT['DOME-SHAPED MUSCLE']), (TIGHT_C, LIFT_C, TXT['TIGHTENS → MOVES DOWN']),
             (LIFT_C, CHEST_C, TXT['RIBS: UP & OUT']), (CHEST_C, DROPS_C, TXT['CHEST GETS BIGGER']),
             (DROPS_C, AIR_C, TXT['PRESSURE DROPS']), (AIR_C, T['D'], TXT['AIR RUSHES IN']),
             (T['D'], RELAX_D, TXT['BREATHING OUT']), (RELAX_D, SPRING_D, TXT['JUST RELAXES']),
             (SPRING_D, PUSH_D, TXT['SPRING BACK']), (PUSH_D, T['E'], TXT['AIR OUT'])]


def scene_chest(img, glow, t):
    b, fl, li = chest_state(t)
    b0, _, _ = chest_state(t - 0.05)
    dg = ramp(t, DIA_B - 0.1, 0.25) * (1 - ramp(t, DOWN_C + 0.6, 0.4)) * (0.65 + 0.35 * math.sin(t * 7))
    dg = max(dg, 0.8 * ramp(t, RELAX_D - 0.1, 0.2) * (1 - ramp(t, RELAX_D + 0.7, 0.3)))
    rg = ramp(t, RIBS_C - 0.15, 0.25) * (1 - ramp(t, OUT_C + 0.6, 0.4)) * (0.65 + 0.35 * math.sin(t * 7))
    lg = 0.7 * ramp(t, AIR_C - 0.1, 0.2) * (1 - ramp(t, AIR_C + 0.9, 0.4))
    draw_chest(img, glow, CX, breath=b, flat=fl, lift=li, dia_k=0.3 + 0.7 * ramp(t, DIA_B - 0.2, 0.3), rib_k=1.0,
               dia_glow=dg, rib_glow=rg, lung_glow=lg)
    chest_air(img, glow, CX, b, b - b0, gain=2.6)
    seq_text(img, t, CHEST_TXT)
    # diaphragm moves down / back up
    k = ramp(t, TIGHT_C - 0.1, 0.2) * (1 - ramp(t, DOWN_C + 0.6, 0.3))
    if k > 0.01:
        x0, y0 = CX.pt(0, 40)
        arrow(img, x0, y0, x0, y0 + 95 + 20 * math.sin(t * 6), C3(YEL, k), 12, 32)
    k = ramp(t, RELAX_D - 0.1, 0.2) * (1 - ramp(t, SPRING_D - 0.1, 0.3))
    if k > 0.01:
        x0, y0 = CX.pt(0, 150)
        arrow(img, x0, y0, x0, y0 - 95 - 20 * math.sin(t * 6), C3(WHITE, k), 12, 32)
    # ribs lift up and out
    k = ramp(t, LIFT_C - 0.1, 0.2) * (1 - ramp(t, OUT_C + 0.7, 0.3))
    if k > 0.01:
        for sd in (-1, 1):
            x0, y0 = CX.pt(sd * 292, 40)
            x1, y1 = CX.pt(sd * 335, -25)
            arrow(img, x0, y0, x1, y1, C3(YEL, k), 10, 26)
    # chest gets bigger
    k = ramp(t, CHEST_C - 0.1, 0.2) * (1 - ramp(t, BIGGER_C + 0.8, 0.3))
    if k > 0.01:
        e = 10 * math.sin(t * 7)
        for sd in (-1, 1):
            x0, y0 = CX.pt(sd * 288, 125)
            arrow(img, x0, y0, x0 + sd * (48 + e), y0, C3(WHITE, k), 10, 24)
        x0, y0 = CX.pt(0, 262)
        arrow(img, x0, y0 - 6, x0, y0 + 34 + e * 0.5, C3(WHITE, k), 10, 22)
    # lungs spring back
    k = ramp(t, SPRING_D - 0.1, 0.2) * (1 - ramp(t, OUT2_D + 0.4, 0.3))
    if k > 0.01:
        e = 8 * math.sin(t * 9)
        for sd in (-1, 1):
            x0, y0 = CX.pt(sd * 335, 60)
            arrow(img, x0, y0, x0 - sd * (52 + e), y0, C3(ROSE, k), 10, 24)
    # pressure gauge
    kg = ramp(t, PRESSURE_C - 0.25, 0.25) * (1 - ramp(t, T['E'] - 0.45, 0.3))
    if kg > 0.01:
        p = pressure(t)
        draw_gauge(img, glow, 175, 645, 62, p, kg)
        blit(img, SMALL['PRESSURE'], 175, 742, opacity=kg)
        if t >= DROPS_C - 0.1:
            kd = ramp(t, DROPS_C - 0.1, 0.2) * (1 - ramp(t, AIR_C + 0.6, 0.3))
            if kd > 0.02:
                arrow(img, 270, 600, 270, 690, C3(BLUE_T, kd * kg), 10, 24)
                circle(glow, 175 / 2, 645 / 2, 45, C3(BLUE_B, 0.6 * kd * kg), th=10, s=1.0)


# ------------------------------------------------------------------ E: windpipe -> bronchi -> branches
TXF = Xf(540, 990, 1.05)
_leaves = [i for i, sg in enumerate(AIRTREE) if not sg['kids'] and sg['g'] >= 6]
LEAF = max(_leaves, key=lambda i: AIRTREE[i]['p1'][1] - 0.3 * AIRTREE[i]['p1'][0])     # low on the right
FOCUS = TXF.pt(*AIRTREE[LEAF]['p1'])
_rng = np.random.default_rng(3)
FLOW_LEAVES = list(_rng.choice(_leaves, 16, replace=False))
GEN1 = [i for i, sg in enumerate(AIRTREE) if sg['g'] == 1]
BRONCHIOLE_T = max((i for i, sg in enumerate(AIRTREE) if sg['g'] == 5),
                   key=lambda i: -AIRTREE[i]['p1'][0] + 0.5 * AIRTREE[i]['p1'][1])          # low on the left
TREE_TXT = [(TWO_E, SMALLER_E, TXT['2 BRONCHI']), (SMALLER_E, UPSIDE_E, TXT['SMALLER & SMALLER'])]


def tree_xf(t):
    z = 1 + 2.5 * eramp(t, T['F'] - 0.45, 0.6)
    fx, fy = FOCUS
    return Xf(fx + (TXF.cx - fx) * z, fy + (TXF.cy - fy) * z, TXF.s * z)


def scene_tree(img, glow, t):
    X = tree_xf(t)
    kl = ramp(t, T['E'] - 0.15, 0.3)
    for p in TREE_LUNGS:
        fpoly(img, X(p), C3(mixc(LUNG, DARK, 0.82), kl))
        fline(img, X(p), C3(mixc(LUNG_D, DARK, 0.4), kl), 4, closed=True)

    def gf(g):
        if g == 0:
            return 1.0
        if g == 1:
            return eramp(t, SPLITS_E - 0.1, 0.35)
        t0 = SMALLER_E - 0.15 + (g - 2) * (BRANCHES_E + 0.45 - SMALLER_E) / 7
        return eramp(t, t0, 0.28)
    hl = {0: ramp(t, WINDPIPE_E - 0.1, 0.2) * (1 - ramp(t, SPLITS_E, 0.3)),
          1: ramp(t, TWO_E - 0.1, 0.2) * (1 - ramp(t, SMALLER_E, 0.3))}
    tg = 0.6 * bump(t, TREE_E + 0.1, 0.35)
    if tg > 0.01:
        hl = {g: max(hl.get(g, 0), tg) for g in range(9)}
    draw_airtree(img, glow, X, gf, hl=hl)
    # air flowing down the tree
    grown = t >= BRANCHES_E + 0.5
    ends = FLOW_LEAVES if grown else GEN1
    for j, li in enumerate(ends):
        P_ = Path(tree_path(li))
        u = (j / len(ends) + (t - T['E']) * 260 / P_.L) % 1.0
        x, y = X.pt(*P_.at(u)[0])
        q = min(1.0, 6 * u, 6 * (1 - u))
        if q > 0.12:
            circle(img, x, y, 8 * X.s * q + 2, C3(mixc(O2C, DARK, 0.4)))
            circle(img, x, y, 8 * X.s * q, C3(O2C))
    seq_text(img, t, TREE_TXT)
    if t >= UPSIDE_E - 0.15:
        k = ramp(t, UPSIDE_E - 0.15, 0.25)
        seq_text(img, t, [(UPSIDE_E, T['F'] + 0.5, TXT['UPSIDE-DOWN TREE'])], x=440)
        draw_tree_icon(img, 875, 525, 0.9, math.pi * eramp(t, UPSIDE_E, 0.6), k)


# ------------------------------------------------------------------ F-G: air sacs, capillaries, gas exchange
def alv_xf(t):
    e = eramp(t, T['F'] - 0.15, 0.6)
    fx, fy = FOCUS
    return Xf(fx + (540 - fx) * e, fy + (1065 - fy) * e, 0.12 + 0.88 * e)


SAC_ANG = [2.4, 2.0, 1.2, 0.8, 3.0, 2.2, 1.6, 0.6, 2.6, 1.8, 1.0]


def cap_blood(img, X, t, ox, k=1.0, n=16):
    u = ((np.arange(n) / n) + t * 170 / P_CAP.L) % 1.0
    loc = P_CAP.at(u)
    for (lx, ly), (x, y) in zip(loc, X(loc)):
        col = mixc(BLUE_B, RED_B, oxy_at(lx, ox))
        r = 11 * X.s
        circle(img, x, y, r + 1.5, C3(mixc(col, (10, 14, 24), 0.35), k))
        circle(img, x, y, r, C3(col, k))


def gas(img, X, t, spr, col, x, y, q):
    if q > 0.05:
        circle(img, x, y, 19 * X.s * q, C3(col))
        blit(img, spr, x, y + 1, opacity=q, scale=0.62 * q * X.s)


def wall_inset(img, glow, t, k):
    cx, cy, r = 830, 700, 125
    x0, y0, x1, y1 = cx - r - 4, cy - r - 4, cx + r + 4, cy + r + 4
    sx, sy = alv_xf(t).pt(229, -158)
    line(img, sx, sy, cx - r * 0.55, cy + r * 0.83, C3(M_HI, k), 4)
    circle(img, sx, sy, 8, C3(M_HI, k))
    before = img[y0:y1, x0:x1].copy()
    rrect(img, x0 + 3, y0 + 3, cx - 16, y1 - 3, 0, C3(mixc(LUNG, DARK, 0.72)))    # inside the air sac
    rrect(img, cx + 16, y0 + 3, x1 - 3, y1 - 3, 0, C3((92, 18, 34)))               # inside the capillary
    for j in range(4):                                                         # two single-cell layers
        yy = y0 + 4 + j * 64
        for xa, col in ((cx - 16, (236, 150, 170)), (cx + 2, (224, 120, 132))):
            rrect(img, xa, yy + 3, xa + 14, yy + 61, 7, C3(col))
            circle(img, xa + 7, yy + 32, 6, C3(mixc(col, (90, 30, 60), 0.6)))
    f = ((t - WALLS_F) * 0.45) % 1.0                                           # red blood cell drifting by
    by = y0 + 30 + (y1 - y0 - 60) * f
    cv2.ellipse(img, P(cx + 70, by), (int(34 * SC), int(24 * SC)), 0, 0, 360, C3(RED_B), -1, cv2.LINE_AA, SH)
    cv2.ellipse(img, P(cx + 70, by), (int(16 * SC), int(10 * SC)), 0, 0, 360, C3(mixc(RED_B, DARK, 0.35)), -1, cv2.LINE_AA, SH)
    for j in range(2):                                                         # O2 crosses in, CO2 crosses out
        fo = ((t - WALLS_F) * 0.7 + j * 0.5) % 1.0
        q = min(1.0, 5 * fo, 5 * (1 - fo))
        oy = cy - 70 + 90 * j
        circle(img, cx - 95 + 190 * fo, oy, 14 * q + 1, C3(O2C))
        fc = ((t - WALLS_F) * 0.6 + j * 0.5 + 0.25) % 1.0
        qc = min(1.0, 5 * fc, 5 * (1 - fc))
        circle(img, cx + 95 - 190 * fc, oy + 45, 13 * qc + 1, C3(CO2C))
    blit(img, SMALL['AIR'], cx - 60, cy + 50, scale=0.7)
    blit(img, SMALL['BLOOD'], cx + 62, cy + 50, scale=0.7)
    after = img[y0:y1, x0:x1].astype(np.float32)
    mask = np.zeros((y1 - y0, x1 - x0), np.uint8)
    cv2.circle(mask, P(cx - x0, cy - y0), r * SC, 255, -1, cv2.LINE_AA, SH)
    m = (mask.astype(np.float32) / 255.0)[..., None] * k
    img[y0:y1, x0:x1] = (before.astype(np.float32) * (1 - m) + after * m).astype(np.uint8)
    circle(img, cx, cy, r, C3(M_HI, k), th=6)


ALV_TXT = [(WRAPPED_F, WALLS_F, TXT['WRAPPED IN BLOOD VESSELS']), (WALLS_F, T['G'], TXT['1 CELL THICK']),
           (OXY_G, CARBON_G, TXT['O₂ → INTO YOUR BLOOD']), (CARBON_G, LEAVE_G, TXT['CO₂ → OUT']),
           (LEAVE_G, T['H'], TXT['OUT WITH YOUR NEXT BREATH'])]


def scene_alveoli(img, glow, t):
    X = alv_xf(t)
    cap_k = eramp(t, WRAPPED_F - 0.1, 0.8)
    ox = 0.12 * cap_k + 0.88 * eramp(t, OXY_G - 0.1, 2.0)
    br = breath_cycle(t, 0.0, 2.6)
    draw_sacs(img, glow, X, t, ox=ox, cap_k=cap_k, breath=br)
    if cap_k > 0.01:
        cap_blood(img, X, t, ox, cap_k)
    if t >= ALV_F - 0.1:
        g = ramp(t, ALV_F - 0.1, 0.25) * (1 - ramp(t, WRAPPED_F, 0.4))
        for cx, cy, r in SACS:
            x, y = X.pt(cx, cy)
            circle(glow, x / 2, y / 2, r * X.s / 2, C3(YEL, 0.5 * g), th=6, s=1.0)
    # gas exchange
    ko = ramp(t, OXY_G - 0.2, 0.3) * (1 - ramp(t, T['H'] - 0.4, 0.3))
    kc = ramp(t, CARBON_G - 0.2, 0.3) * (1 - ramp(t, T['H'] - 0.4, 0.3))
    for i, (cx, cy, r) in enumerate(SACS):
        a = SAC_ANG[i]
        if ko > 0.01:
            f = ((t - OXY_G) * 0.75 + i / 11) % 1.0
            x, y = X.pt(cx + math.cos(a) * r * (0.1 + 0.95 * f), cy + math.sin(a) * r * (0.1 + 0.95 * f))
            gas(img, X, t, SMALL['O₂ '], O2C, x, y, ko * min(1.0, 4 * f, 4 * (1 - f)))
        if kc > 0.01 and i % 2 == 0:
            f = ((t - CARBON_G) * 0.7 + i / 11) % 1.0
            x, y = X.pt(cx - math.cos(a) * r * (1.05 - 0.95 * f), cy - math.sin(a) * r * (1.05 - 0.95 * f))
            gas(img, X, t, SMALL['CO₂ '], CO2C, x, y, kc * min(1.0, 4 * f, 4 * (1 - f)))
    kl = ramp(t, LEAVE_G - 0.2, 0.3) * (1 - ramp(t, T['H'] - 0.4, 0.3))
    if kl > 0.01:
        for j in range(5):
            f = ((t - LEAVE_G) * 0.8 + j / 5) % 1.0
            x, y = X.pt(0, -150 - 330 * f)
            gas(img, X, t, SMALL['CO₂ '], CO2C, x, y, kl * min(1.0, 4 * f, 4 * (1 - f)))
    # counter: 480 million air sacs
    k = ramp(t, N480_F - 0.35, 0.25) * (1 - ramp(t, ALV_F + 0.9, 0.3))
    if k > 0.01:
        f = ease_out3(ramp(t, N480_F - 0.35, MILLION_F + 0.25 - N480_F))
        v = int(round(480 * f)) * 1000000
        blit(img, num_sprite(v, WHITE), 540, 515, opacity=k, scale=1 + 0.1 * pop_k(t, MILLION_F + 0.2, 0.4))
        blit(img, TXT['TINY AIR SACS'], 540, 600, opacity=k)
    seq_text(img, t, ALV_TXT)
    ki = ramp(t, WALLS_F - 0.25, 0.3) * (1 - ramp(t, T['H'] - 0.45, 0.3))
    if ki > 0.01:
        wall_inset(img, glow, t, ki)


# ------------------------------------------------------------------ H: what makes you breathe? (CO2 -> brainstem -> diaphragm)
HB = Xf(330, 740, 0.6)
HC = Xf(330, 1140, 0.5)
CORD_TOP = HB.pt(108, 275)
NERVES = [Path([CORD_TOP, (CORD_TOP[0], 1030), HC.pt(sd * 140, 172)]) for sd in (-1, 1)]
BR_H = 1.7
MX1, MX2 = 725, 945


def h_breath(t):
    """small idle breaths, a pause while CO2 builds up, then automatic breaths triggered by nerve signals"""
    idle = 0.25 * breath_cycle(t, 0.0, 2.2) * (1 - ramp(t, RISING_H - 0.3, 0.4))
    t0 = KEEPS_H - 0.2
    auto = 0.9 * breath_cycle(t, t0, BR_H) if t >= t0 else 0.0
    return idle + auto


def co2_level(t):
    v = 0.35 + 0.5 * eramp(t, RISING_H - 0.1, 1.2)
    if t >= KEEPS_H - 0.2:
        v -= 0.32 * eramp(t, KEEPS_H - 0.2, 1.0) * (0.75 + 0.25 * math.cos(2 * math.pi * (t - KEEPS_H + 0.2) / BR_H))
    return v


H_TXT = [(WHAT_H, MOSTLY_H, TXT['WHAT MAKES YOU BREATHE?']), (MOSTLY_H, BRAINSTEM_H, TXT['MOSTLY: RISING CO₂']),
         (BRAINSTEM_H, KEEPS_H, TXT['BRAINSTEM SENSES IT']), (KEEPS_H, EVEN_H, TXT['AUTOMATIC BREATHING']),
         (EVEN_H, T['K'] + 0.3, TXT['EVEN WHILE YOU SLEEP'])]


def scene_control(img, glow, t):
    sg = ramp(t, BRAINSTEM_H - 0.1, 0.25) * (0.6 + 0.4 * math.sin(t * 8))
    draw_brain(img, glow, HB, stem_glow=sg)
    for P_ in NERVES:
        fline(img, P_.p, C3(mixc(YEL, DARK, 0.55)), 6)
    b = h_breath(t)
    b0 = h_breath(t - 0.05)
    draw_chest(img, glow, HC, breath=b, flat=b, lift=0.6 * b, rib_k=0.9)
    chest_air(img, glow, HC, b, b - b0, gain=1.6, n=5)
    if t >= SENSES_H - 0.1:                                       # brainstem senses the CO2
        x, y = HB.pt(100, 190)
        for j in range(2):
            f = ((t - SENSES_H) * 1.2 + j * 0.5) % 1.0
            circle(img, x, y, 20 + 70 * f, C3(YEL, (1 - f) * ramp(t, SENSES_H - 0.1, 0.2)), th=4)
    if t >= KEEPS_H - 0.2 - 0.45:                                 # nerve signals, one per breath
        for n in range(-1, 8):
            ts = KEEPS_H - 0.2 + n * BR_H - 0.45
            f = (t - ts) / 0.45
            if 0 <= f <= 1:
                for P_ in NERVES:
                    x, y = P_.at(f)[0]
                    circle(img, x, y, 11, C3(WHITE))
                    circle(glow, x / 2, y / 2, 16, C3(YEL, 0.9), s=1.0)
        for n in range(0, 8):
            g = bump(t, KEEPS_H - 0.2 + n * BR_H, 0.25)
            if g > 0.02:
                fline(glow, HC(dia_curve(b)) / 2, C3(YEL, 0.7 * g), 10)
    # meters: CO2 rises, O2 stays high
    km = ramp(t, T['H'] - 0.2, 0.3)
    co2 = co2_level(t)
    draw_meter(img, glow, MX1, 680, 1120, 80, co2, CO2C, km, thr=0.7)
    draw_meter(img, glow, MX2, 680, 1120, 80, 0.9 + 0.02 * math.sin(t * 3), O2C, km)
    blit(img, SMALL['CO₂'], MX1, 640, opacity=km)
    blit(img, SMALL['O₂'], MX2, 640, opacity=km)
    if co2 > 0.7:
        rrect_outline(glow, MX1 - 52, 668, MX1 + 52, 1132, 22, C3(YEL, 0.8 * min(1.0, (co2 - 0.7) * 8)), 8, s=0.5)
    if t >= RISING_H - 0.1:
        k = ramp(t, RISING_H - 0.1, 0.25)
        arrow(img, MX1, 1215, MX1, 1150 - 8 * math.sin(t * 7), C3(CO2C, k), 10, 24)
        blit(img, SMALL['RISING'], MX1, 1250, opacity=k)
    if t >= CARBON_H - 0.1:
        check(img, MX1, 1305, 24, ramp(t, CARBON_H - 0.1, 0.25))
    if t >= NOT_H - 0.1:
        k = ramp(t, NOT_H - 0.1, 0.25)
        red_x(img, MX2, 1190, 26, k)
        blit(img, SMALL['NOT LOW O₂'], MX2, 1250, opacity=k, scale=1 + 0.2 * pop_k(t, NOT_H, 0.3))
    seq_text(img, t, H_TXT)
    if t >= EVEN_H - 0.1:                                        # night: dim the scene, moon + Zzz
        kn = ramp(t, EVEN_H - 0.1, 0.4)
        night = np.array((8, 12, 40), np.float32)
        img[440:1400] = (img[440:1400].astype(np.float32) * (1 - 0.3 * kn) + night * 0.3 * kn).astype(np.uint8)
        draw_moon(img, glow, 585, 610, 38, kn)
        for j in range(3):
            f = ((t - EVEN_H) * 0.6 + j / 3) % 1.0
            blit(img, SMALL['Z'], 500 + 70 * f + 12 * j, 650 - 110 * f, opacity=kn * min(1.0, 4 * (1 - f), 6 * f),
                 scale=0.8 + 0.6 * f)


# ------------------------------------------------------------------ K: teaser brain
KB = Xf(540, 845, 1.0)
_r2 = np.random.default_rng(9)
SYN_PH = _r2.uniform(0, 1, len(SYN))
SYN_PER = _r2.uniform(0.9, 1.6, len(SYN))
STEM_END = KB.pt(108, 275)
LINKS = [Path([STEM_END, (STEM_END[0] - 120, 1085), (235, 1050)]), Path([STEM_END, (STEM_END[0] + 70, 1090), (812, 1040)])]


def scene_teaser(img, glow, t):
    act = 0.35 + 0.65 * ramp(t, BOSS_K - 0.1, 0.3)
    kb = ramp(t, BOSS_K - 0.1, 0.2)
    draw_brain(img, glow, KB, glow_k=0.4 + 0.5 * kb * (0.6 + 0.4 * math.sin(t * 6)), stem_glow=0.5 * ramp(t, ALL_K - 0.2, 0.3))
    for e, (i, j) in enumerate(SYN):                              # neurons firing: bright dot + short trail
        f = ((t * act) / SYN_PER[e] + SYN_PH[e]) % 1.0
        if f < 0.22:
            q = f / 0.22
            a, b = np.asarray(KB.pt(*NEURONS[i])), np.asarray(KB.pt(*NEURONS[j]))
            p = a + (b - a) * q
            tail = a + (b - a) * max(0.0, q - 0.3)
            line(img, tail[0], tail[1], p[0], p[1], C3(YEL), 4)
            circle(img, p[0], p[1], 6, C3(WHITE))
            circle(glow, p[0] / 2, p[1] / 2, 9, C3(YEL, 0.9), s=1.0)
    for x, y in KB(NEURONS):
        circle(img, x, y, 6, C3(mixc(BRAIN_D, WHITE, 0.3)))
    # links to the heart (part 1) and the lungs (part 2)
    kl = ramp(t, ALL_K - 0.3, 0.3)
    if kl > 0.01:
        gr = eramp(t, ALL_K - 0.3, 0.5)
        for P_ in LINKS:
            n = max(2, int(30 * gr))
            fline(img, P_.at(np.linspace(0, gr, n)), C3(YEL, kl), 5)
            f = ((t - ALL_K) * 1.5) % 1.0
            x, y = P_.at(f)[0]
            circle(glow, x / 2, y / 2, 12, C3(YEL, kl), s=1.0)
        mini_heart(img, glow, 190, 1045, 44, RED_B, kl, beat=bump((t * 1.25) % 1.0, 0.3, 0.08))
        bl = breath_cycle(t, 0.0, 1.8)
        draw_lung(img, glow, 872 - 52, 1040, 0.4, -1, breath=bl, k=kl)
        draw_lung(img, glow, 872 + 52, 1040, 0.4, 1, breath=bl, k=kl)
    # counter: ~86 billion neurons, then "the boss"
    kc = ramp(t, NEXT_K - 0.2, 0.25) * (1 - ramp(t, BOSS_K - 0.15, 0.2))
    if kc > 0.01:
        f = ease_out3(ramp(t, NEXT_K - 0.2, BRAIN_K + 0.6 - NEXT_K))
        v = int(round(86 * f))
        blit(img, num_sprite(f'≈{v} BILLION' if v >= 86 else f'{v} BILLION', WHITE, 96), 540, 478, opacity=kc)
        blit(img, TXT['NEURONS'], 540, 562, opacity=kc)
    if t >= BOSS_K - 0.15:
        k = ease_out3(ramp(t, BOSS_K - 0.15, 0.3))
        blit(img, BIG['THE BOSS'], 540, 515, opacity=k, scale=1.5 - 0.5 * k)
    blit(img, SPR_PART3, W / 2, 1180)


LABELS = [('DIAPHRAGM', YEL, 190, 1345, lambda t: CX.pt(-200, dia_y(-200, chest_state(t)[1])), DIA_B - 0.05, RIBS_C - 0.3),
          ('RIBS', YEL, 905, 640, lambda t: CX.pt(*rib_pts(1, 1, chest_state(t)[2])[22]), RIBS_C - 0.05, T['D'] - 0.3),
          ('WINDPIPE', WHITE, 270, 640, lambda t: tree_xf(t).pt(0, -300), WINDPIPE_E - 0.05, T['F'] - 0.45),
          ('BRONCHI', YEL, 830, 700, lambda t: tree_xf(t).pt(75, -25), BRONCHI_E - 0.05, T['F'] - 0.45),
          ('BRONCHIOLES', LUNG, 250, 1345, lambda t: tree_xf(t).pt(*AIRTREE[BRONCHIOLE_T]['p1']), SMALLER_E + 0.4, T['F'] - 0.45),
          ('ALVEOLI', YEL, 205, 760, lambda t: alv_xf(t).pt(-240, -150), ALV_F - 0.05, T['G'] - 0.3),
          ('CAPILLARIES', RED_T, 540, 1368, lambda t: alv_xf(t).pt(-20, 191), BLOOD_F - 0.05, T['G'] - 0.3),
          ('BRAINSTEM', YEL, 185, 935, lambda t: HB.pt(100, 200), BRAINSTEM_H - 0.05, T['K'] - 0.4)]

SCENES = [(0.0, scene_intro), (PART_S - 0.15, scene_title), (T['B'] - 0.15, scene_chest), (T['E'] - 0.15, scene_tree),
          (T['F'] - 0.15, scene_alveoli), (T['H'] - 0.15, scene_control), (T['K'] - 0.15, scene_teaser)]
FADE = 0.25
LOOP = 0.6
_F0 = []


def render_frame(t, loop=True):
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
    if loop and t > DUR - LOOP:                                   # loop: the last frames blend into frame 0
        if not _F0:
            _F0.append(render_frame(0.0, loop=False))
        a = ease_io((t - (DUR - LOOP)) / LOOP)
        frame = cv2.addWeighted(frame, 1 - a, _F0[0], a, 0)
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
