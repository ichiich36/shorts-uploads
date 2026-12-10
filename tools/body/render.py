"""How Your Body Works - Part 6: The Stomach.  python3 render.py stills t... | range a b out.mp4"""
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
OUTRO = 0.4                                   # comment cards stay a moment after the last word
DUR = TL.duration + OUTRO
N_FRAMES = int(math.ceil(DUR * FPS))
LOOP = 0.6                                    # last 0.6 s blend into frame 0 -> seamless loop


def ws(seg, key, nth=1):
    return TL.word(seg, key, nth)[0]


T = {s: TL.seg_start(s) for s, _ in S.SEGMENTS}
GREEN = (74, 222, 128)
RED = (248, 72, 72)
DARK = (14, 22, 40)
BLUE_T = (130, 176, 255)
ORANGE = (251, 146, 60)
VIOLET = (167, 139, 250)
NEU = (167, 139, 250)
NEU_D = (96, 74, 178)
NEU_HI = (214, 202, 255)
MYEL = (236, 232, 248)
MYEL_D = (150, 140, 186)
PIE_BG = (36, 48, 74)

ACTIN = (252, 200, 140)
MYO = (196, 84, 120)
MYO_HI = (247, 166, 178)
TENDON = (236, 232, 248)
WOOD = (176, 116, 74)
WOOD_D = (112, 70, 42)
BRASS = (234, 190, 92)
FOOD = (198, 142, 80)

BONE = (236, 228, 208)
BONE_D = (178, 166, 142)
BONE_O = (150, 140, 120)
MARROW = (204, 58, 78)
CART = (130, 196, 230)


# --- word times (every visual event is keyed to the spoken word)
STOM_A, DIG_A, MEAT_A, MADE_A, MEAT2_A, WHY_A, ITSELF_A, PART_S = (ws('A', 'stomach'), ws('A', 'digests'), ws('A', 'meat'),
                                                                   ws('A', 'made'), ws('A', 'meat', 2), ws('A', 'why'),
                                                                   ws('A', 'itself'), ws('A', 'part'))
STRETCH_B, BAG_B, MUSC_B, EMPTY_B, CUP_B, AFTER_B, MEAL_B, N1_B, LITER_B = (ws('B', 'stretchy'), ws('B', 'bag'), ws('B', 'muscle'),
                                                                            ws('B', 'empty'), ws('B', 'cup'), ws('B', 'after'),
                                                                            ws('B', 'meal'), ws('B', '1'), ws('B', 'liter'))
WALL_C, SQZ_C, WAVES_C, N3_C, MIN_C, CHURN_C, FOOD_C, WASH_C = (ws('C', 'wall'), ws('C', 'squeezes'), ws('C', 'waves'), ws('C', '3'),
                                                                ws('C', 'minute'), ws('C', 'churning'), ws('C', 'food'),
                                                                ws('C', 'washing'))
LINING_D, MAKES_D, N15_D, LITERS_D, GASTRIC_D, DAY_D, HCL_D, ACIDW_D, PH_D, N2_D, KILLS_D, GERMS_D = (
    ws('D', 'lining'), ws('D', 'makes'), ws('D', '15'), ws('D', 'liters'), ws('D', 'gastric'), ws('D', 'day'),
    ws('D', 'hydrochloric'), ws('D', 'acid'), ws('D', 'ph'), ws('D', '2'), ws('D', 'kills'), ws('D', 'germs'))
PEPSIN_E, ENZYME_E, CUTS_E, PROT_E, APART_E, MEAL_E, BECOMES_E, THICK_E, SOUP_E, CHYME_E = (
    ws('E', 'pepsin'), ws('E', 'enzyme'), ws('E', 'cuts'), ws('E', 'proteins'), ws('E', 'apart'), ws('E', 'meal'),
    ws('E', 'becomes'), ws('E', 'thick'), ws('E', 'soup'), ws('E', 'chyme'))
SAFE_F, FIRST_F, PEPSIN_F, MADE_F, SWITCH_F, OFF_F, TURNS_F, ON_F, ACIDW_F, AWAY_F, CELLS_F = (
    ws('F', 'safe'), ws('F', 'first'), ws('F', 'pepsin'), ws('F', 'made'), ws('F', 'switched'), ws('F', 'off'), ws('F', 'turns'),
    ws('F', 'on'), ws('F', 'acid'), ws('F', 'away'), ws('F', 'cells'))
SECOND_G, THICK_G, MUCUS_G, COATS_G, WALL_G, CELLS_G, PUMP_G, BICARB_G, NEUT_G, ACIDW_G, SURF_G = (
    ws('G', 'second'), ws('G', 'thick'), ws('G', 'mucus'), ws('G', 'coats'), ws('G', 'wall'), ws('G', 'cells'), ws('G', 'pump'),
    ws('G', 'bicarbonate'), ws('G', 'neutralizing'), ws('G', 'acid'), ws('G', 'surface'))
THIRD_H, LINING_H, RENEW_H, SURF_H, CELLS_H, REPL_H, FEW_H, DAYS_H = (ws('H', 'third'), ws('H', 'lining'), ws('H', 'renewing'),
                                                                      ws('H', 'surface'), ws('H', 'cells'), ws('H', 'replaced'),
                                                                      ws('H', 'few'), ws('H', 'days'))
RING_I, MUSC_I, EXIT_I, OPENS_I, LITTLE_I, TIME_I, SQUIRT_I, CHYME_I, SMALL_I, INTEST_I = (
    ws('I', 'ring'), ws('I', 'muscle'), ws('I', 'exit'), ws('I', 'opens'), ws('I', 'little'), ws('I', 'time'), ws('I', 'squirting'),
    ws('I', 'chyme'), ws('I', 'small'), ws('I', 'intestine'))
NEXT_K, EYES_K, IMAGE_K, UPSIDE_K, DOWN_K, FOLLOW_S = (ws('K', 'next'), ws('K', 'eyes'), ws('K', 'image'), ws('K', 'upside'),
                                                       ws('K', 'down'), ws('K', 'follow'))
OPENS = [OPENS_I, LITTLE_I + 0.15, TIME_I + 0.05, SQUIRT_I + 0.25, CHYME_I + 0.45, INTEST_I + 0.35]

def ramp(t, t0, d=0.3):
    return min(1.0, max(0.0, (t - t0) / d))


def eramp(t, t0, d=0.3):
    return ease_io(ramp(t, t0, d))


def ramp_int(t, t0, d):
    """integral of ramp(): continuous phase when something speeds up"""
    if t <= t0:
        return 0.0
    if t <= t0 + d:
        return (t - t0) ** 2 / (2 * d)
    return d / 2 + (t - t0 - d)


def pop_k(t, t0, d=0.35):
    if t < t0:
        return 0.0
    return max(0.0, 1 - (t - t0) / d)


def bump(x, c, w):
    return math.exp(-((x - c) / w) ** 2)


def win(t, t0, t1, d=0.25):
    return ramp(t, t0 - 0.1, d) * (1 - ramp(t, t1 - 0.1, d))


exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '_parts.py')).read())

SPR_SERIES = text_sprite([('HOW YOUR BODY WORKS', ROSE)], font(F_XBOLD, 34), tracking=7, shadow=0.4)
SPR_TITLE = fit(text_sprite([('PART 6: ', WHITE), ('THE STOMACH', YEL)], font(F_BLACK, 76)))


def badge(text, col=WHITE):
    return fit(text_sprite([(text, col)], font(F_XBOLD, 40), tracking=3))


BADGES = [(0.0, PART_S, badge("WHY DOESN'T IT DIGEST ITSELF?", YEL)),
          (PART_S, T['B'], badge('YOUR ACID TANK', ACID)),
          (T['B'], T['C'], badge('A STRETCHY MUSCLE BAG', ROSE)),
          (T['C'], T['D'], badge('IT CHURNS YOUR FOOD', YEL)),
          (T['D'], T['E'], badge('GASTRIC JUICE', ACID)),
          (T['E'], T['F'], badge('PEPSIN CUTS PROTEIN', YEL)),
          (T['F'], T['G'], badge('DEFENSE #1: SWITCHED OFF', GREEN)),
          (T['G'], T['H'], badge('DEFENSE #2: MUCUS SHIELD', BLUE_T)),
          (T['H'], T['I'], badge('DEFENSE #3: NEW LINING', ROSE)),
          (T['I'], T['K'], badge('THE EXIT VALVE', YEL)),
          (T['K'], 1e9, badge('NEXT: YOUR EYES', ROSE))]

_tx2 = {}


def tx2(parts, size=52):
    key = (tuple(parts), size)
    if key not in _tx2:
        _tx2[key] = fit(text_sprite(list(parts), font(F_BLACK, size), shadow=0.6), 990)
    return _tx2[key]


SPR_HEAD1 = fit(text_sprite([('YOUR', WHITE)], font(F_BLACK, 110), shadow=0.8))
SPR_HEAD2 = fit(text_sprite([('STOMACH', YEL)], font(F_BLACK, 150), shadow=0.8))
SPR_PART7 = fit(text_sprite([('PART 7: ', WHITE), ('THE EYES', YEL)], font(F_BLACK, 74)))
SPR_FOLLOW = fit(text_sprite([('FOLLOW FOR PART 7', (10, 14, 24))], font(F_BLACK, 54), shadow=0))
TX_DIG = fit(text_sprite([('IT DIGESTS ', WHITE), ('MEAT', ROSE)], font(F_BLACK, 76), stroke=5, shadow=0.7), 990)
TX_MADE = fit(text_sprite([("IT'S MADE OF ", WHITE), ('MEAT!', ROSE)], font(F_BLACK, 76), stroke=5, shadow=0.7), 990)
BIG_WHY = fit(text_sprite([('WHY?', YEL)], font(F_BLACK, 130), stroke=6, shadow=0.8), 990)

_tx = {}


def tx(text, col=WHITE, size=46):
    key = (text, col, size)
    if key not in _tx:
        _tx[key] = text_sprite([(text, col)], font(F_BLACK, size), shadow=0.6)
    return _tx[key]


_sm = {}


def sm(text, col=M_HI, size=30):
    key = (text, col, size)
    if key not in _sm:
        _sm[key] = text_sprite([(text, col)], font(F_XBOLD, size), tracking=2, shadow=0.5)
    return _sm[key]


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


def seq_text(img, t, items, x=540, y=520):
    for t0, t1, spr in items:
        if t0 - 0.1 <= t < t1 + 0.1:
            k = ramp(t, t0 - 0.1, 0.2) * (1 - ramp(t, t1 - 0.1, 0.2))
            blit(img, spr, x, y, opacity=k, scale=1.15 - 0.15 * ramp(t, t0 - 0.1, 0.25))


def with_alpha(frame, a, fn):
    if a <= 0.01:
        return frame
    if a >= 0.999:
        fn(frame)
        return frame
    tmp = frame.copy()
    fn(tmp)
    return cv2.addWeighted(frame, 1 - a, tmp, a, 0)


def chip(img, x, y, spr, col, k=1.0, pop=0.0, h=34, pad=24):
    if k <= 0.01:
        return
    sc = 1 + 0.12 * pop
    w = ((spr.shape[1] - 60) / 2 + pad) * sc
    hh = h * sc
    rrect(img, x - w, y - hh, x + w, y + hh, 16, C3(DARK, k))
    rrect_outline(img, x - w, y - hh, x + w, y + hh, 16, C3(col, k), 4)
    blit(img, spr, x, y + 2, opacity=k, scale=sc)


def spark(img, glow, x, y, r=9, col=YEL, k=1.0):
    circle(glow, x / 2, y / 2, r * 1.6, C3(col, 0.9 * k), s=1.0)
    circle(img, x, y, r, C3(col, k))
    circle(img, x, y, r * 0.5, C3(WHITE, k))


def dots_along(img, glow, P_, t, speed, n, col, k=1.0, r=9, phase=0.0, glow_k=0.6):
    if k <= 0.01:
        return
    u = ((np.arange(n) / n) + t * speed / max(P_.L, 1) + phase) % 1.0
    for (x, y), uu in zip(P_.at(u), u):
        q = k * min(1.0, 6 * uu, 6 * (1 - uu))
        if q > 0.08:
            circle(img, x, y, r * q + 1, C3(col))
            circle(glow, x / 2, y / 2, r * 0.8 * q, C3(col, glow_k * q), s=1.0)


def counter_box(img, x, y, txt, col, unit, k=1.0, pop=0.0, hw=150):
    if k <= 0.01:
        return
    rrect(img, x - hw, y - 62, x + hw, y + 62, 20, C3(DARK, k))
    rrect_outline(img, x - hw, y - 62, x + hw, y + 62, 20, C3(col, k), 4)
    blit(img, fit(num_sprite(txt, col, 72), 2 * hw - 30), x, y - 12, opacity=k, scale=1 + 0.3 * pop)
    blit(img, sm(unit, M_HI, 24), x, y + 38, opacity=k)




def blend_draw(img, a, fn):
    if a <= 0.01:
        return
    if a >= 0.999:
        fn(img)
        return
    tmp = img.copy()
    fn(tmp)
    img[:] = cv2.addWeighted(img, 1 - a, tmp, a, 0)


def liq_y(Cv, level):
    y0, y1 = Cv[:, 1].min(), Cv[:, 1].max()
    return y1 - (y1 - y0) * level


_rb = np.random.default_rng(21)
BUB = _rb.uniform(0, 1, (18, 3))


def bubbles(img, Cv, t, col, k=1.0, rate=1.0, top=None):
    """little bubbles rising through the liquid inside the cavity Cv (frame coords)"""
    if k <= 0.01:
        return
    x0, x1, y0, y1 = Cv[:, 0].min(), Cv[:, 0].max(), Cv[:, 1].min(), Cv[:, 1].max()
    cvf = Cv.astype(np.float32)
    for fx, ph, sz in BUB:
        age = (t * 0.55 * rate + ph) % 1.0
        x = x0 + (x1 - x0) * (0.1 + 0.8 * fx) + 6 * math.sin(t * 3 + ph * 9)
        y = y1 - (y1 - y0) * age * 0.95
        if (top is not None and y < top + 6) or cv2.pointPolygonTest(cvf, (float(x), float(y)), True) < 10:
            continue
        circle(img, x, y, 4 + 6 * sz, C3(mixc(col, WHITE, 0.6), k), th=2)


def ion(img, x, y, col, sign, k=1.0, r=17):
    if k < 0.12:
        return
    r = r * min(1.0, k)
    k = 1.0
    circle(img, x, y, r, C3(col, k))
    line(img, x - r * 0.5, y, x + r * 0.5, y, C3(DARK, k), 4)
    if sign > 0:
        line(img, x, y - r * 0.5, x, y + r * 0.5, C3(DARK, k), 4)


def num_badge(img, glow, x, y, n, col, k=1.0, pop=0.0):
    if k <= 0.01:
        return
    r = 46 * (1 + 0.15 * pop)
    circle(img, x, y, r, C3(DARK, k))
    circle(img, x, y, r, C3(col, k), th=6)
    circle(glow, x / 2, y / 2, r * 0.6, C3(col, 0.5 * k * (0.4 + pop)), s=1.0)
    blit(img, num_sprite(str(n), col, 64), x, y - 4, opacity=k)


def beaker(img, glow, cx, cy, vol, k=1.0, col=ACID, vmax=1.5, h=300, w=180):
    if k <= 0.01:
        return
    x0, x1, y0, y1 = cx - w / 2, cx + w / 2, cy - h / 2, cy + h / 2
    rrect(img, x0 - 8, y0 - 8, x1 + 8, y1 + 8, 26, C3((22, 32, 54), k))
    if vol > 0.004:
        ly = y1 - (h - 24) * min(vol, vmax) / vmax
        rrect(img, x0 + 6, ly, x1 - 6, y1 - 6, 18, C3(col, k))
        poly(img, [(x0 + 8, ly), (x1 - 8, ly), (x1 - 8, ly + 12), (x0 + 8, ly + 12)], C3(mixc(col, WHITE, 0.3), k))
        circle(glow, cx / 2, (ly + y1) / 4, 50, C3(col, 0.2 * k), s=1.0)
    rrect_outline(img, x0, y0, x1, y1, 24, C3(M_HI, k), 6)
    for v in (0.5, 1.0, 1.5):
        yy = y1 - (h - 24) * v / vmax
        line(img, x0 + 12, yy, x0 + 44, yy, C3(WHITE, k), 4)
        blit(img, sm(f'{v:g} L', M_HI, 24), x0 + 92, yy, opacity=k)


# ------------------------------------------------------------------ A: hook - acid churns a steak; the stomach is meat too
MEAT_C = (176, 60, 64)
FAT_C = (246, 226, 214)
STEAK = chaikin([(-62, -28), (-14, -46), (46, -38), (68, -6), (54, 30), (2, 44), (-48, 36), (-70, 6)], 3)
FAT1 = smooth_open([(-44, -8), (-10, 2), (30, -10), (50, 6)], 2)
FAT2 = smooth_open([(-30, 22), (0, 14), (26, 24)], 2)


def steak(img, x, y, s, ang, k=1.0, bite=0.0):
    ca, sa = math.cos(ang), math.sin(ang)
    sc = s * (1 - 0.4 * bite)

    def R(arr):
        a = np.asarray(arr, np.float64)
        return np.stack([x + (a[:, 0] * ca - a[:, 1] * sa) * sc, y + (a[:, 0] * sa + a[:, 1] * ca) * sc], 1)
    st = STEAK * (1 + 0.08 * bite * np.sin(np.arange(len(STEAK)) * 2.3 + bite * 9))[:, None]
    fpoly(img, R(st * 1.08), C3(mixc(MEAT_C, (0, 0, 0), 0.4), k))
    fpoly(img, R(st), C3(MEAT_C, k))
    fline(img, R(FAT1), C3(FAT_C, k), max(2, 6 * sc))
    fline(img, R(FAT2), C3(FAT_C, 0.8 * k), max(2, 4 * sc))


def scene_hook(img, glow, t):
    X = Xf(500 + 5 * math.sin(t * 1.3), 900, 1.15)
    bite = ease_io(min(1.0, t / 6.5))

    kw = pop_k(t, MADE_A, 1.2) + 0.5 * ramp(t, MADE_A, 0.3) * (1 - ramp(t, WHY_A, 0.4))
    O, Cv = draw_stomach(img, glow, X, t, 1.0, 0.8, 0.0, 1.0, kw, ACID, 0.55, 0.6, 0.78)
    bubbles(img, Cv, t, ACID, 1.0, 1.0, liq_y(Cv, 0.55))
    cx, cy = X.pt(75 + 12 * math.sin(t * 1.3), 20 + 8 * math.sin(t * 2.1))
    for j in range(9):
        age = (t * 0.7 + j / 9) % 1.0
        a = j * 0.7 + 0.4
        rr = (55 + 70 * age) * X.s
        circle(img, cx + rr * math.cos(a), cy + rr * math.sin(a) * 0.7, (8 - 5 * age) * X.s, C3(MEAT_C, 1 - age))
    steak(img, cx, cy, X.s * 1.5, 0.3 * math.sin(t * 1.1), 1.0, bite)
    circle(glow, cx / 2, cy / 2, 50, C3(ACID, 0.35), s=1.0)
    ph = 7.0 - 5.0 * ease_io(min(1.0, t / 1.8))
    counter_box(img, 220, 600, f'{ph:.1f}', ACID, 'ACID  pH', 1.0, pop_k(t, 1.8, 0.4), hw=120)
    seq_text(img, t, [(-1.0, MADE_A, TX_DIG), (MADE_A, WHY_A, TX_MADE), (WHY_A, 99.0, BIG_WHY)], 540, 1300)


def scene_title(img, glow, t):
    k = ease_out3((t - PART_S + 0.1) / 0.3)
    blit(img, SPR_HEAD1, 540, 600, opacity=k, scale=2.0 - k)
    k2 = ease_out3((t - PART_S - 0.15) / 0.3)
    blit(img, SPR_HEAD2, 540, 760, opacity=k2, scale=2.0 - k2)
    X = Xf(560, 1090, 0.55 + 0.03 * math.sin(t * 3))
    O, Cv = draw_stomach(img, glow, X, t, 1.0, 0.9, 0.0, 1.0, 0.3, ACID, 0.5, 0.7, 0.8, eso_top=-330)
    bubbles(img, Cv, t, ACID, 1.0, 1.4, liq_y(Cv, 0.5))


# ------------------------------------------------------------------ B: stretchy muscle bag, empty (< 1 cup) -> full (1 litre)
DROPS_B = [(-20, 0.0, FOOD), (30, 0.18, (120, 190, 90)), (-5, 0.36, (230, 120, 70)), (25, 0.54, FOOD)]


def food_ball(img, x, y, r, col, k=1.0):
    circle(img, x, y, r + 3, C3(mixc(col, (0, 0, 0), 0.4), k))
    circle(img, x, y, r, C3(col, k))
    circle(img, x - r * 0.3, y - r * 0.3, r * 0.3, C3(mixc(col, WHITE, 0.4), k))


def scene_bag(img, glow, t):
    e = eramp(t, STRETCH_B - 0.05, 0.3) * (1 - eramp(t, BAG_B + 0.15, 0.4))
    grow = eramp(t, AFTER_B + 0.2, LITER_B - AFTER_B)
    fill = 1.0 - eramp(t, EMPTY_B - 0.1, 0.6) + grow
    folds = eramp(t, EMPTY_B, 0.5) * (1 - grow)
    X = Xf(470, 910, 1.0 + 0.12 * e)
    lvl = 0.45 * (1 - eramp(t, EMPTY_B - 0.1, 0.5)) + 0.6 * grow

    def inside(im, gl, Cv):
        for j, (dx, d0, col) in enumerate(DROPS_B):
            t0 = AFTER_B + d0
            if t < t0:
                continue
            f = min(1.0, (t - t0) / 0.7)
            x = 84 + (40 + dx - 84) * f
            y = -360 + (20 + 30 * j + 360) * f * f + (3 * math.sin(t * 3 + j) if f >= 1 else 0)
            px, py = X.pt(x, y)
            food_ball(im, px, py, 26 * X.s, col)
    kw = pop_k(t, MUSC_B, 1.0) + 0.4 * win(t, BAG_B, EMPTY_B)
    O, Cv = draw_stomach(img, glow, X, t, fill, 0.0, folds, 1.0, kw, mixc(ACID, CHYME, 0.5 * grow), lvl, 0.3, 0.8, inside=inside)
    if e > 0.01:
        for (ax, ay, bx, by) in ((-305, 40, -350, 40), (240, -40, 310, -40), (20, 225, 20, 295), (150, -285, 180, -345)):
            p, q = X.pt(ax, ay), X.pt(bx, by)
            arrow(img, p[0], p[1], q[0], q[1], C3(YEL, e), 9, 26)
    kb = ramp(t, EMPTY_B - 0.2, 0.3)
    vol = 0.06 + 0.94 * eramp(t, MEAL_B, LITER_B - MEAL_B + 0.1)
    beaker(img, glow, 850, 900, vol * kb, kb, mixc(ACID, CHYME, 0.5))
    chip(img, 850, 1130, tx('< 1 CUP', ROSE, 40), ROSE, ramp(t, CUP_B - 0.1, 0.25) * (1 - ramp(t, N1_B - 0.15, 0.2)), pop_k(t, CUP_B))
    chip(img, 850, 1130, tx('ABOUT 1 LITER', YEL, 40), YEL, ramp(t, N1_B - 0.1, 0.25), pop_k(t, N1_B))


# ------------------------------------------------------------------ C: peristaltic waves churn the food
FOODS_C = [(26, FOOD, 0.0), (22, (120, 190, 90), 1.05), (24, (230, 120, 70), 2.1), (20, FOOD, 3.15), (22, (230, 200, 120), 4.2),
           (18, (120, 190, 90), 5.25)]


def washer(img, glow, cx, cy, s, ang, k=1.0, pop=0.0):
    if k <= 0.01:
        return
    s = s * (1 + 0.12 * pop)
    rrect(img, cx - 82 * s, cy - 98 * s, cx + 82 * s, cy + 98 * s, 18 * s, C3(M_HI, k))
    rrect(img, cx - 82 * s, cy - 98 * s, cx + 82 * s, cy - 62 * s, 18 * s, C3(M_LIGHT, k))
    circle(img, cx + 52 * s, cy - 80 * s, 8 * s, C3(DARK, k))
    circle(img, cx, cy + 14 * s, 60 * s, C3(DARK, k))
    circle(img, cx, cy + 14 * s, 60 * s, C3(M_MID, k), th=9 * s)
    for j in range(6):
        a = ang + j * math.pi / 3
        circle(img, cx + 32 * s * math.cos(a), cy + 14 * s + 32 * s * math.sin(a), 11 * s, C3(CHYME if j % 2 else ACID, k))


def scene_churn(img, glow, t):
    X = Xf(520, 900, 1.15)
    wv = 0.5 + 0.9 * eramp(t, SQZ_C - 0.1, 0.5)
    ph_ = t * 1.1 + 2.0 * ramp_int(t, CHURN_C - 0.1, 0.4)

    def inside(im, gl, Cv):
        cvf = Cv.astype(np.float32)
        for (r, col, p) in FOODS_C:
            a = ph_ + p
            px, py = X.pt(112 + 50 * math.cos(a), 25 + 62 * math.sin(a))
            if cv2.pointPolygonTest(cvf, (float(px), float(py)), True) > r * X.s:
                food_ball(im, px, py, r * X.s, col)
    O, Cv = draw_stomach(img, glow, X, t, 1.0, wv, 0.0, 1.0, pop_k(t, WALL_C, 1.0), mixc(ACID, CHYME, 0.45), 0.62, 0.9, 0.8,
                         inside=inside)
    a_ = float(st_wave(np.array([0.8]), t, wv)[0]) / 0.35
    ka = min(1.0, a_) * ramp(t, SQZ_C - 0.2, 0.3)
    if ka > 0.05:
        for (ax, ay, bx, by) in ((-185, 240, -180, 175), (-200, -80, -196, -22)):
            p, q = X.pt(ax, ay), X.pt(bx, by)
            arrow(img, p[0], p[1], q[0], q[1], C3(ROSE, ka), 9, 26)
    kc = ramp(t, CHURN_C - 0.15, 0.3)
    if kc > 0.01:
        pts = np.array([X.pt(112 + 95 * math.cos(ph_ * 1.4 + a), 25 + 105 * math.sin(ph_ * 1.4 + a)) for a in np.linspace(0, 4.2, 28)])
        fline(img, pts, C3(WHITE, 0.7 * kc), 6)
        arrow(img, pts[-3][0], pts[-3][1], pts[-1][0], pts[-1][1], C3(WHITE, 0.7 * kc), 6, 24)
    k3 = ramp(t, N3_C - 0.1, 0.25)
    chip(img, 300, 560, tx('3 WAVES A MINUTE', YEL, 38), YEL, k3, pop_k(t, N3_C))
    if k3 > 0.01:
        blit(img, sm('(SHOWN SPED UP)', M_LIGHT, 24), 300, 622, opacity=k3)
    washer(img, glow, 900, 650, 1.0, ph_ * 3, ramp(t, WASH_C - 0.15, 0.25), pop_k(t, WASH_C))


# ------------------------------------------------------------------ D: the lining makes 1.5 L of gastric juice a day (acid, pH 2, kills germs)
PITS = [160, 345, 540, 735, 920]
SURF_D = 1080
_rg = np.random.default_rng(5)
DROPS_D = _rg.uniform(0, 1, (40, 3))
GERMS = [(510, 0.0), (600, 0.25), (690, 0.5)]


def lining_strip(img, glow, t, k=1.0, act=0.0):
    rrect(img, 40, SURF_D, 1040, 1255, 30, C3(mixc(MUCOSA, MUSCLE, 0.55), k))
    for x in range(40, 1040, 42):
        rrect(img, x + 3, SURF_D, x + 39, SURF_D + 52, 10, C3(MUCOSA, k))
        circle(img, x + 21, SURF_D + 36, 7, C3(mixc(MUSCLE_D, VIOLET, 0.4), k))
    for px in PITS:
        pit = smooth_open([(px - 34, SURF_D - 2), (px - 30, SURF_D + 90), (px - 18, SURF_D + 145), (px, SURF_D + 155),
                           (px + 18, SURF_D + 145), (px + 30, SURF_D + 90), (px + 34, SURF_D - 2)], 2)
        fpoly(img, pit, C3((30, 44, 26), k))
        for j, u in enumerate(np.linspace(0.12, 0.88, 7)):
            i = int(u * (len(pit) - 1))
            q = act * (0.5 + 0.5 * math.sin(t * 8 + j + px))
            circle(img, pit[i][0], pit[i][1], 12, C3(mixc(MUCOSA, ACID, 0.6 * q), k))
        fline(img, pit, C3(MUCOSA, k), 4)


def scene_juice(img, glow, t):
    act = eramp(t, MAKES_D - 0.2, 0.4)
    lvl = SURF_D - 300 * eramp(t, MAKES_D, LITERS_D + 1.2 - MAKES_D)
    poly_ = np.array([(40, 470), (1040, 470), (1040, SURF_D + 4), (40, SURF_D + 4)], np.float64)
    fill_below(img, poly_, ACID, lambda x: lvl + 7 * np.sin(x * 0.02 + t * 3), 0.3)
    lining_strip(img, glow, t, 1.0, act)
    if act > 0.01:
        for fx, ph, sz in DROPS_D:
            age = (t * 0.8 + ph) % 1.0
            px = PITS[int(fx * 5) % 5] + 50 * (fx * 5 % 1 - 0.5) * age
            y = SURF_D - 10 - 250 * age
            q = act * (1 - age)
            circle(img, px, y, (7 + 8 * sz) * (1 - 0.4 * age), C3(mixc(ACID, WHITE, 0.25), q))
            circle(glow, px / 2, y / 2, 6 + 4 * sz, C3(ACID, 0.5 * q), s=1.0)
    kz = 1 - ramp(t, PH_D - 0.4, 0.3)
    Xs = Xf(170, 605, 0.26)
    rx, ry = Xs.pt(80, 200)

    def icon(im):
        draw_stomach(im, glow, Xs, t, 1.0, 0.6, 0.0, 1.0, 0.0, ACID, 0.5, 0.4, 0.8, eso_top=-340)
        circle(im, rx, ry, 22, C3(YEL), th=5)
    blend_draw(img, kz, icon)
    blit(img, sm('STOMACH LINING, ZOOMED IN', M_LIGHT, 26), 540, 1295, opacity=ramp(t, LINING_D - 0.1, 0.3))
    kb = ramp(t, N15_D - 0.15, 0.25) * (1 - ramp(t, HCL_D - 0.1, 0.3))
    beaker(img, glow, 860, 615, 1.5 * eramp(t, N15_D - 0.1, LITERS_D - N15_D + 0.4) * (kb > 0), kb, ACID, h=280, w=170)
    chip(img, 860, 815, tx('PER DAY', YEL, 36), YEL, ramp(t, DAY_D - 0.1, 0.25) * (1 - ramp(t, HCL_D - 0.1, 0.3)), pop_k(t, DAY_D))
    kp = ramp(t, PH_D - 0.15, 0.25)
    counter_box(img, 860, 615, '2', ACID, 'ACID  pH', kp, pop_k(t, N2_D, 0.45), hw=130)
    for gx, d0 in GERMS:
        t0 = N2_D - 0.6
        if t < t0:
            continue
        f = min(1.0, (t - t0) / (KILLS_D + 0.1 + d0 - t0))
        gy = 560 + (lvl + 40 - 560) * ease_io(f)
        tk = KILLS_D + d0
        kg = ramp(t, t0, 0.3)
        if t < tk:
            circle(img, gx, gy, 30, C3(VIOLET, kg))
            for j in range(8):
                a = j * math.pi / 4 + t
                line(img, gx + 30 * math.cos(a), gy + 30 * math.sin(a), gx + 44 * math.cos(a), gy + 44 * math.sin(a), C3(VIOLET, kg), 6)
            circle(img, gx - 9, gy - 6, 5, C3(DARK, kg))
            circle(img, gx + 9, gy - 6, 5, C3(DARK, kg))
        else:
            q = min(1.0, (t - tk) / 0.45)
            circle(img, gx, gy, 30 + 50 * q, C3(ACID, 1 - q), th=6)
            for j in range(6):
                a = j * math.pi / 3 + 0.4
                circle(img, gx + 60 * q * math.cos(a), gy + 60 * q * math.sin(a), 8 * (1 - q), C3(VIOLET, 1 - q))
            if q < 1:
                spark(img, glow, gx, gy, 14 * (1 - q), YEL, 1 - q)


# ------------------------------------------------------------------ E: pepsin cuts proteins; the meal becomes chyme
BEADS = [(110 + 57.3 * i, 845 + 32 * math.sin(i * 0.95)) for i in range(16)]
BEAD_C = [ROSE, ORANGE, BLUE_T, GREEN, YEL, VIOLET]
CUTS = [4, 9, 13]                     # bond i -> i+1 is cut


def pepsin_shape(img, glow, x, y, r, mouth, col, k=1.0, face=math.pi / 2):
    m = max(0.02, mouth)
    a = np.linspace(face + m, face + 2 * math.pi - m, 30)
    pts = [(x, y)] + [(x + r * math.cos(v), y + r * math.sin(v)) for v in a]
    poly(img, pts, C3(mixc(col, (0, 0, 0), 0.35), k))
    poly(img, [(x, y)] + [(x + (r - 4) * math.cos(v), y + (r - 4) * math.sin(v)) for v in a], C3(col, k))
    ex, ey = x + r * 0.45 * math.cos(face - 1.6), y + r * 0.45 * math.sin(face - 1.6)
    circle(img, ex, ey, r * 0.13, C3(DARK, k))


def chain_pos(i, t):
    g = sum(1 for c in CUTS if i > c)            # which piece the bead belongs to
    sp = eramp(t, APART_E - 0.25, 0.6)
    return BEADS[i][0] + (g - 1.5) * 34 * sp, BEADS[i][1] + (22 if g % 2 else -22) * sp


def phase_chain(img, glow, t):
    kc = ramp(t, T['E'] - 0.1, 0.3)
    for i in range(15):
        cut_t = CUTS_E + 0.12 * CUTS.index(i) if i in CUTS else None
        if cut_t is not None and t >= cut_t:
            continue
        a, b = chain_pos(i, t), chain_pos(i + 1, t)
        line(img, a[0], a[1], b[0], b[1], C3(M_HI, kc), 7)
    for i in range(16):
        x, y = chain_pos(i, t)
        circle(img, x, y, 24, C3(mixc(BEAD_C[i % 6], (0, 0, 0), 0.35), kc))
        circle(img, x, y, 20, C3(BEAD_C[i % 6], kc))
    for j, c in enumerate(CUTS):
        t0 = PEPSIN_E - 0.1 + 0.15 * j
        if t < t0:
            continue
        cx = (BEADS[c][0] + BEADS[c + 1][0]) / 2
        cy = (BEADS[c][1] + BEADS[c + 1][1]) / 2
        f = eramp(t, t0, CUTS_E - t0 - 0.05)
        y = 620 + (cy - 52 - 620) * f
        tc = CUTS_E + 0.12 * j
        chomp = abs(math.sin((t - tc) * 14)) if tc - 0.3 < t < tc + 0.3 else 0.35
        y -= 50 * eramp(t, tc + 0.2, 0.4)
        pepsin_shape(img, glow, cx, y, 40, 0.15 + 0.5 * chomp, YEL, ramp(t, t0, 0.25))
        if tc <= t < tc + 0.4:
            spark(img, glow, cx, cy, 16 * (1 - (t - tc) / 0.4), WHITE, 1 - (t - tc) / 0.4)
    chip(img, 540, 520, tx('PEPSIN', YEL, 40), YEL, ramp(t, PEPSIN_E - 0.1, 0.25), pop_k(t, PEPSIN_E))
    blit(img, sm('AN ENZYME', M_LIGHT, 26), 540, 572, opacity=ramp(t, ENZYME_E - 0.1, 0.25))
    chip(img, 540, 1010, tx('PROTEIN', ROSE, 40), ROSE, ramp(t, PROT_E - 0.1, 0.25), pop_k(t, PROT_E))


def phase_chyme(img, glow, t):
    X = Xf(530, 900, 1.12)
    d = eramp(t, BECOMES_E - 0.1, 1.2)

    def inside(im, gl, Cv):
        for (r, col, p) in FOODS_C:
            a = t * 1.2 + p
            px, py = X.pt(112 + 50 * math.cos(a), 25 + 62 * math.sin(a))
            if r * (1 - d) > 2:
                food_ball(im, px, py, r * (1 - d) * X.s, col)
    O, Cv = draw_stomach(img, glow, X, t, 1.0, 0.7, 0.0, 1.0, 0.0, mixc(mixc(ACID, CHYME, 0.45), CHYME, d), 0.62 + 0.1 * d,
                         0.5 + 0.4 * pop_k(t, THICK_E, 1.0), 0.8 + 0.15 * d, inside=inside)
    bubbles(img, Cv, t, CHYME, 0.6 * d, 0.6, liq_y(Cv, 0.62 + 0.1 * d))


def scene_pepsin(img, glow, t):
    k2 = ramp(t, MEAL_E - 0.35, 0.3)
    blend_draw(img, 1 - k2, lambda im: phase_chain(im, glow, t))
    blend_draw(img, k2, lambda im: phase_chyme(im, glow, t))


# ------------------------------------------------------------------ F: defense 1 - pepsin is made switched off, turns on only in the acid
def shield(img, glow, cx, cy, s, k=1.0):
    pts = [(cx, cy - 120 * s), (cx + 100 * s, cy - 80 * s), (cx + 90 * s, cy + 30 * s), (cx, cy + 125 * s), (cx - 90 * s, cy + 30 * s),
           (cx - 100 * s, cy - 80 * s)]
    sp = chaikin(pts, 2)
    fpoly(img, sp, C3(mixc(GREEN, DARK, 0.65), k))
    fline(img, sp, C3(GREEN, k), 10 * s, closed=True)
    fline(img, [(cx - 45 * s, cy), (cx - 10 * s, cy + 38 * s), (cx + 50 * s, cy - 40 * s)], C3(GREEN, k), 16 * s)
    circle(glow, cx / 2, cy / 2, 70 * s, C3(GREEN, 0.5 * k), s=1.0)


PEP_F = [(-120, -20), (-50, 15), (20, -25), (90, 10), (150, -15)]


def power_icon(img, x, y, r, col, k=1.0):
    fline(img, arc(x, y, r, -math.pi / 2 + 0.7, 1.5 * math.pi - 0.7, 16), C3(col, k), 4)
    line(img, x, y - r - 2, x, y - 2, C3(col, k), 4)


def phase_safe(img, glow, t):
    X = Xf(540, 860, 0.95)
    draw_stomach(img, glow, X, t, 1.0, 0.6, 0.0, 1.0, 0.0, mixc(ACID, CHYME, 0.6), 0.6, 0.5, 0.8)
    ks = ramp(t, SAFE_F - 0.15, 0.3)
    if ks > 0.01:
        shield(img, glow, 600, 900, 1.0 + 0.15 * pop_k(t, SAFE_F, 0.5), ks)
    for j in range(3):
        num_badge(img, glow, 380 + 160 * j, 1260, j + 1, GREEN if j == 0 and t > FIRST_F - 0.1 else M_LIGHT,
                  ramp(t, SAFE_F + 0.1 + 0.12 * j, 0.25), pop_k(t, SAFE_F + 0.1 + 0.12 * j))


def phase_cell(img, glow, t):
    fill_below(img, np.array([(40, 470), (1040, 470), (1040, 880), (40, 880)], np.float64), ACID, lambda x: 470 + 0 * x, 0.28)
    blit(img, sm('ACID', ACID, 30), 330, 520, opacity=1.0)
    rrect(img, 40, 880, 1040, 950, 20, C3(mixc(MUCOSA, MUSCLE, 0.55)))
    rrect(img, 470, 860, 610, 960, 30, C3((30, 44, 26)))
    cg = pop_k(t, CELLS_F, 1.0) + 0.6 * ramp(t, CELLS_F - 0.1, 0.3)
    cell = ell(540, 1090, 240, 140)
    fpoly(img, cell, C3(MUCOSA))
    fline(img, cell, C3(mixc(MUSCLE_D, GREEN, min(1.0, cg))), 8, closed=True)
    if cg > 0.01:
        fline(glow, cell / 2, C3(GREEN, 0.6 * min(1.0, cg)), 8, closed=True)
    fpoly(img, ell(540, 1150, 60, 40), C3(mixc(VIOLET, MUSCLE_D, 0.4)))
    blit(img, sm('CELL', MUSCLE_D, 26), 540, 1210, opacity=1.0)
    for j, (dx, dy) in enumerate(PEP_F):
        t0 = MADE_F - 0.1 + 0.1 * j
        if t < t0:
            continue
        tr = TURNS_F - 0.1 + 0.16 * j
        f = eramp(t, tr, 0.9)
        x = 540 + dx * (1 - 0.6 * f) + 260 * f * (j - 2) * 0.55
        y = 1070 + dy - (1070 + dy - 700 - 25 * (j % 2)) * f
        on = ramp(t, tr + 0.55, 0.2)
        kk = ramp(t, t0, 0.25)
        if on < 0.5:
            pepsin_shape(img, glow, x, y, 30, 0.02, M_LIGHT, kk)
            if t > SWITCH_F - 0.1:
                power_icon(img, x - 2, y + 4, 11, DARK, kk * ramp(t, SWITCH_F - 0.1, 0.2))
        else:
            pepsin_shape(img, glow, x, y, 32, 0.15 + 0.4 * abs(math.sin(t * 9 + j)), YEL, 1.0, face=math.pi / 2 + 0.3 * math.sin(t * 2 + j))
        if tr + 0.55 <= t < tr + 0.9:
            spark(img, glow, x, y, 18 * (1 - (t - tr - 0.55) / 0.35), YEL, 1 - (t - tr - 0.55) / 0.35)
    chip(img, 860, 1010, tx('OFF', M_LIGHT, 40), M_LIGHT, ramp(t, OFF_F - 0.15, 0.25) * (1 - ramp(t, ON_F + 0.6, 0.3)), pop_k(t, OFF_F))
    chip(img, 860, 600, tx('ON', YEL, 40), YEL, ramp(t, ON_F - 0.05, 0.25), pop_k(t, ON_F + 0.1))
    ka = ramp(t, AWAY_F - 0.1, 0.25)
    if ka > 0.01:
        arrow(img, 150, 820, 150, 715, C3(GREEN, ka), 8, 24)
        arrow(img, 150, 840, 150, 1000, C3(GREEN, ka), 8, 24)
        blit(img, sm('FAR FROM', GREEN, 24), 150, 1040, opacity=ka)
        blit(img, sm('THE CELLS', GREEN, 24), 150, 1072, opacity=ka)
    num_badge(img, glow, 120, 560, 1, GREEN, ramp(t, FIRST_F - 0.1, 0.25) * (1 - ramp(t, AWAY_F - 0.4, 0.3)), pop_k(t, FIRST_F))


def scene_off(img, glow, t):
    k2 = ramp(t, FIRST_F + 0.25, 0.3)
    blend_draw(img, 1 - k2, lambda im: phase_safe(im, glow, t))
    blend_draw(img, k2, lambda im: phase_cell(im, glow, t))


# ------------------------------------------------------------------ G: defense 2 - mucus + bicarbonate neutralize the acid at the wall
CELL_Y = 1120


def cell_row(img, t, k=1.0, shift=0.0, new_k=0.0):
    for i in range(10):
        p = (i * 112 + shift) % 1120
        x = p - 72
        age = p / 1120
        lift = min(1.0, max(0.0, (x - 860) / 75)) * new_k
        if lift > 0.01:
            def old_cell(im, x=x, lift=lift, col=col):
                y0 = CELL_Y - 70 * lift
                rrect(im, x + 4, y0, x + 108, y0 + 130, 18, C3(col))
                rrect_outline(im, x + 4, y0, x + 108, y0 + 130, 18, C3(MUSCLE_D), 3)
                circle(im, x + 56, y0 + 88, 17, C3(mixc(VIOLET, MUSCLE_D, 0.4)))
            blend_draw(img, k * (1 - lift), old_cell)
            continue
        col = mixc(mixc(MUCOSA, WHITE, 0.3), mixc(MUCOSA, M_MID, 0.55), age * new_k)
        kk = k * (1 - lift) * min(1.0, max(0.0, (x - 40) / 50 + 1) if new_k > 0 else (1.0 if 40 <= x <= 940 else 0.0))
        if kk <= 0.01:
            continue
        y0 = CELL_Y - 70 * lift
        rrect(img, x + 4, y0, x + 108, y0 + 130, 18, C3(col, kk))
        rrect_outline(img, x + 4, y0, x + 108, y0 + 130, 18, C3(MUSCLE_D, kk), 3)
        circle(img, x + 56, y0 + 88, 17, C3(mixc(VIOLET, MUSCLE_D, 0.4), kk))


ACID_IONS = _rg.uniform(0, 1, (14, 2))


def acid_zone(img, glow, t, ytop_mucus, neut, bic):
    fill_below(img, np.array([(40, 470), (1040, 470), (1040, CELL_Y), (40, CELL_Y)], np.float64), ACID, lambda x: 470 + 0 * x, 0.22)
    fill_below(img, np.array([(40, 600), (1040, 600), (1040, CELL_Y + 6), (40, CELL_Y + 6)], np.float64), MUCUS,
               lambda x: ytop_mucus + 10 * np.sin(x * 0.015 + t * 1.5), 0.6)
    for fx, ph in ACID_IONS:
        per = 2.2
        age = ((t + ph * per) % per) / per
        x = 80 + 920 * fx
        y_meet = ytop_mucus + 40 + 30 * fx
        y = 500 + (y_meet - 500) * age
        q = 1.0 if y < ytop_mucus else max(0.0, 1 - (y - ytop_mucus) / 40)
        if neut < 0.5:
            ion(img, x, y, (248, 110, 90), +1, q)
        else:
            if age < 0.97:
                ion(img, x, y, (248, 110, 90), +1, 1.0)
            if bic > 0.01:
                yb = CELL_Y - 10 - (CELL_Y - 10 - y_meet) * age
                if age < 0.97:
                    ion(img, x + 8, yb, (110, 170, 255), -1, bic)
            if age > 0.93:
                spark(img, glow, x, y_meet, 9, WHITE, 1.0)
    if bic > 0.01 and neut < 0.5:
        for fx, ph in ACID_IONS[:9]:
            age = ((t * 0.7 + ph) % 1.0)
            x = 100 + 880 * ph
            yb = CELL_Y - 10 - (CELL_Y - 10 - ytop_mucus - 60) * age
            ion(img, x, yb, (110, 170, 255), -1, bic * (1 - 0.6 * age))


def scene_mucus(img, glow, t):
    ym = CELL_Y - 230 * eramp(t, THICK_G - 0.1, COATS_G - THICK_G + 0.5) - 4
    neut = ramp(t, NEUT_G - 0.1, 0.2)
    bic = ramp(t, PUMP_G - 0.1, 0.3)
    acid_zone(img, glow, t, ym, neut, bic)
    cell_row(img, t, 1.0, 0.0, 0.0)
    num_badge(img, glow, 120, 560, 2, BLUE_T, ramp(t, T['G'] - 0.1, 0.25), pop_k(t, SECOND_G))
    chip(img, 200, 1010, tx('MUCUS', MUCUS, 38), MUCUS, ramp(t, MUCUS_G - 0.1, 0.25), pop_k(t, MUCUS_G))
    chip(img, 540, 1310, tx('BICARBONATE', BLUE_T, 40), BLUE_T, ramp(t, BICARB_G - 0.1, 0.25), pop_k(t, BICARB_G))
    chip(img, 880, 600, tx('pH 2', ACID, 40), ACID, ramp(t, ACIDW_G - 0.6, 0.25), pop_k(t, ACIDW_G - 0.5))
    chip(img, 860, 1010, tx('NEUTRAL', BLUE_T, 38), BLUE_T, ramp(t, SURF_G - 0.15, 0.25), pop_k(t, SURF_G))


# ------------------------------------------------------------------ H: defense 3 - the lining renews itself every few days
def scene_renew(img, glow, t):
    acid_zone(img, glow, t, CELL_Y - 230, 0.0, 0.0)
    v = 95 * eramp(t, T['H'] - 0.3, 0.6)
    shift = ramp_int(t, T['H'] - 0.3, 0.6) * 95 * 1.0
    cell_row(img, t, 1.0, shift, ramp(t, RENEW_H - 0.3, 0.3))
    num_badge(img, glow, 120, 560, 3, ROSE, ramp(t, T['H'] - 0.1, 0.25), pop_k(t, THIRD_H))
    day = 1 + int(2.999 * ramp(t, REPL_H - 0.2, DAYS_H - REPL_H + 0.1))
    kd = ramp(t, CELLS_H - 0.2, 0.3)
    counter_box(img, 540, 640, str(day), ROSE, 'DAYS', kd, pop_k(t, REPL_H) + pop_k(t, FEW_H) + pop_k(t, DAYS_H), hw=110)
    chip(img, 540, 800, tx('ALL NEW!', GREEN, 40), GREEN, ramp(t, DAYS_H - 0.05, 0.25), pop_k(t, DAYS_H + 0.1))


# ------------------------------------------------------------------ I: the pylorus squirts chyme into the small intestine
XI = Xf(620, 790, 1.0)


def scene_exit(img, glow, t):
    po = sum(math.exp(-((t - (o + 0.18)) / 0.17) ** 2) for o in OPENS)
    kg = ramp(t, RING_I - 0.1, 0.25)
    draw_stomach(img, glow, XI, t, 1.0, 0.8, 0.0, 1.0, 0.0, CHYME, 0.62, 0.5, 0.85, pyl_open=min(1.0, po),
                 pyl_glow=kg * (0.6 + 0.4 * math.sin(t * 6)), intestine=True)
    for o in OPENS:
        u = (t - o - 0.1) / 2.6
        if 0 <= u <= 1:
            for d in (0.0, 0.015, 0.03):
                x, y = XI(SI_PATH.at(max(0.0, u - d)))[0]
                circle(img, x, y, 15 - 3 * d / 0.015, C3(CHYME, 1.0))
    ke = win(t, EXIT_I, OPENS_I + 0.6)
    if ke > 0.01:
        p, q = XI.pt(-140, 40), XI.pt(-255, 28)
        arrow(img, p[0], p[1], q[0], q[1], C3(WHITE, ke), 9, 26)


# ------------------------------------------------------------------ K: teaser eyes + comment cards
EYE_C, EYE_R = (630, 860), 140
LENS = (EYE_C[0] - EYE_R + 48, EYE_C[1])


def draw_eye(img, glow, k=1.0):
    cx, cy, R = EYE_C[0], EYE_C[1], EYE_R
    tube(img, [(cx + R - 20, cy + 10), (cx + R + 40, cy + 34), (cx + R + 95, cy + 26)], 30, (240, 200, 120), k)
    circle(img, cx, cy, R + 6, C3((150, 160, 178), k))
    circle(img, cx, cy, R, C3((236, 240, 246), k))
    fline(img, arc(cx, cy, R - 12, -1.15, 1.15, 30), C3(ROSE, k), 10)
    cv2.ellipse(img, P(cx - R + 8, cy), (int(36 * SC), int(74 * SC)), 0, 90, 270, C3((190, 226, 250), k), 6, cv2.LINE_AA, SH)
    line(img, cx - R + 30, cy - 66, cx - R + 30, cy - 22, C3((80, 130, 200), k), 14)
    line(img, cx - R + 30, cy + 22, cx - R + 30, cy + 66, C3((80, 130, 200), k), 14)
    cv2.ellipse(img, P(*LENS), (int(20 * SC), int(48 * SC)), 0, 0, 360, C3((170, 210, 240), k), -1, cv2.LINE_AA, SH)


def scene_teaser(img, glow, t):
    ke = ease_out3(ramp(t, NEXT_K - 0.1, 0.35))
    if ke > 0.01:
        draw_eye(img, glow, ke)
        draw_tree_icon(img, 200, EYE_C[1], 1.0, 0.0, ke)
        kr = ramp(t, IMAGE_K - 0.1, 0.3)
        if kr > 0.01:
            for (sx, sy) in ((200, EYE_C[1] - 82), (200, EYE_C[1] + 78)):
                lam = (EYE_C[0] + EYE_R - 22 - sx) / (LENS[0] - sx)
                ex, ey = sx + (LENS[0] - sx) * lam, sy + (LENS[1] - sy) * lam
                line(img, sx, sy, sx + (ex - sx) * kr, sy + (ey - sy) * kr, C3(YEL, 0.8 * ke), 4)
            draw_tree_icon(img, EYE_C[0] + EYE_R - 52, EYE_C[1], 0.42, math.pi, kr)
            if t > UPSIDE_K - 0.1:
                circle(glow, (EYE_C[0] + EYE_R - 52) / 2, EYE_C[1] / 2, 40, C3(YEL, 0.6 * pop_k(t, UPSIDE_K, 1.0)), s=1.0)
        chip(img, EYE_C[0] - 60, EYE_C[1] + EYE_R + 70, tx('UPSIDE DOWN!', YEL, 40), YEL, ramp(t, UPSIDE_K - 0.1, 0.25) * ke,
             pop_k(t, UPSIDE_K))
    if t >= NEXT_K - 0.1:
        blit(img, SPR_PART7, W / 2, 1180, opacity=ease_out3((t - NEXT_K + 0.1) / 0.3))
    kc = ease_out3(ramp(t, FOLLOW_S - 0.45, 0.35))
    if kc > 0.01:
        blit(img, tx('IS YOUR STOMACH GROWLING NOW?', WHITE, 44), 540, 512, opacity=kc)
        for x, key, col in ((298, 'YES', ROSE), (782, 'NOT YET', GREEN)):
            rrect(img, x - 228, 560, x + 228, 650, 22, C3(DARK, kc))
            rrect_outline(img, x - 228, 560, x + 228, 650, 22, C3(col, kc), 4)
            blit(img, tx(key, WHITE, 46), x, 607, opacity=kc)
        blit(img, sm('COMMENT BELOW', M_LIGHT, 32), 540, 690, opacity=kc)


LABELS = [('MUSCLE WALL', ROSE, 850, 1165, lambda t: (690, 1072), MADE_A - 0.05, PART_S - 0.3),
          ('MUSCLE', ROSE, 230, 1225, lambda t: (460, 1118), MUSC_B - 0.05, EMPTY_B - 0.1),
          ('HYDROCHLORIC ACID', ACID, 300, 700, lambda t: (330, 960), HCL_D - 0.05, T['E'] - 0.3),
          ('CHYME', CHYME, 860, 1160, lambda t: (640, 990), CHYME_E - 0.1, T['F'] - 0.3),
          ('NEW CELLS', GREEN, 190, 990, lambda t: (90, 1150), RENEW_H - 0.1, T['I'] - 0.3),
          ('OLD CELLS', M_LIGHT, 870, 990, lambda t: (990, 1110), SURF_H - 0.1, T['I'] - 0.3),
          ('PYLORUS', YEL, 260, 640, lambda t: XI.pt(-300, 24), RING_I - 0.05, T['K'] - 0.3),
          ('SMALL INTESTINE', SI_COL, 800, 1290, lambda t: XI.pt(20, 385), SMALL_I - 0.05, T['K'] - 0.2)]

SCENES = [(0.0, scene_hook), (PART_S - 0.15, scene_title), (T['B'] - 0.15, scene_bag), (T['C'] - 0.15, scene_churn),
          (T['D'] - 0.15, scene_juice), (T['E'] - 0.15, scene_pepsin), (T['F'] - 0.15, scene_off), (T['G'] - 0.15, scene_mucus),
          (T['H'] - 0.15, scene_renew), (T['I'] - 0.15, scene_exit), (T['K'] - 0.15, scene_teaser)]

FADE = 0.25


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
    rrect(frame, 140, 300, 140 + max(12, 800 * prog), 310, 5, C3(ROSE))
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

