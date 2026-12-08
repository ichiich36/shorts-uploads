"""How Your Body Works - Part 4: The Muscles.  python3 render.py stills t... | range a b out.mp4"""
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
OUTRO = 0.9                                   # comment cards stay a moment after the last word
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

# --- word times (every visual event is keyed to the spoken word)
N600_A, MUSCLES_A, NOT_A, PUSH_A = ws('A', '600'), ws('A', 'muscles'), ws('A', 'not'), ws('A', 'push')
THEY_A, PULL_A, SO_A, PUSH2_A = ws('A', 'they'), ws('A', 'pull'), ws('A', 'so'), ws('A', 'push', 2)
DOOR_A, OPEN_A, PART_S = ws('A', 'door'), ws('A', 'open'), ws('A', 'part')
MUSCLE_B, BUNDLE_B, LONG_B, FIBERS_B, INSIDE_B = ws('B', 'muscle'), ws('B', 'bundle'), ws('B', 'long'), ws('B', 'fibers'), ws('B', 'inside')
TINY_B, THREADS_B, LIE_B, SIDE_B, SIDE2_B = ws('B', 'tiny'), ws('B', 'threads'), ws('B', 'lie'), ws('B', 'side'), ws('B', 'side', 2)
BRAIN_C, SIGNAL_C, NERVE_C, THICK_C, GRAB_C, THIN_C = (ws('C', 'brain'), ws('C', 'signal'), ws('C', 'nerve'), ws('C', 'thick'),
                                                       ws('C', 'grab'), ws('C', 'thin'))
PULL_C, AGAIN_C, AGAIN2_C, TEAM_C, ROPE_C = ws('C', 'pull'), ws('C', 'again'), ws('C', 'again', 2), ws('C', 'team'), ws('C', 'rope')
FIBER_D, SHORTER_D, PULLS_D, BONE_W = ws('D', 'fiber'), ws('D', 'shorter'), ws('D', 'pulls'), ws('D', 'bone')
PAIRS_E, BICEPS_E, PULLS_E, BEND_E, ELBOW_E = ws('E', 'pairs'), ws('E', 'biceps'), ws('E', 'pulls'), ws('E', 'bend'), ws('E', 'elbow')
STRAIGHT_E, TRICEPS_E, PULLS2_E, WAY_E = ws('E', 'straighten'), ws('E', 'triceps'), ws('E', 'pulls', 2), ws('E', 'way')
PUSH_F, PULL_F, OTHER_F, JOINT_F = ws('F', 'push'), ws('F', 'pull'), ws('F', 'other'), ws('F', 'joint')
STRENGTH_G, TEAMWORK_G, LIFT_G, PENCIL_G, FEW_G, FIRE_G = (ws('G', 'strength'), ws('G', 'teamwork'), ws('G', 'lift'), ws('G', 'pencil'),
                                                          ws('G', 'few'), ws('G', 'fire'))
HEAVY_G, BAG_G, THOUS_G, JOIN_G = ws('G', 'heavy'), ws('G', 'bag'), ws('G', 'thousands'), ws('G', 'join')
PULL_H, HEAT_H, COLD_H, SHIVER_H, WARM_H = ws('H', 'pull'), ws('H', 'heat'), ws('H', 'cold'), ws('H', 'shiver'), ws('H', 'warm')
NEVER_I, WAIT_I, ORDERS_I, HEART_I, BEATS_I = ws('I', 'never'), ws('I', 'wait'), ws('I', 'orders'), ws('I', 'heart'), ws('I', 'beats')
GUT_I, FOOD_I, MOVING_I = ws('I', 'gut'), ws('I', 'food'), ws('I', 'moving')
NEXT_K, BONES_K, SKEL_K, ALIVE_K, FOLLOW_S = ws('K', 'next'), ws('K', 'bones'), ws('K', 'skeleton'), ws('K', 'alive'), ws('K', 'follow')
STROKES = [PULL_C, AGAIN_C, AGAIN2_C, AGAIN2_C + 0.6, TEAM_C + 0.2, ROPE_C]   # "pull, again and again" (power strokes)
TXT_Y = 545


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
SPR_TITLE = fit(text_sprite([('PART 4: ', WHITE), ('THE MUSCLES', YEL)], font(F_BLACK, 76)))


def badge(text, col=WHITE):
    return fit(text_sprite([(text, col)], font(F_XBOLD, 40), tracking=3))


BADGES = [(0.0, PART_S, badge('THEY PULL · THEY NEVER PUSH', YEL)),
          (PART_S, T['B'], badge('THE MOTORS OF YOUR BODY')),
          (T['B'], T['C'], badge('INSIDE A MUSCLE', ROSE)),
          (T['C'], T['D'], badge('THREADS THAT GRAB AND PULL', YEL)),
          (T['D'], T['E'], badge('SHORTER FIBER, MOVING BONE', GREEN)),
          (T['E'], T['F'], badge('MUSCLES WORK IN PAIRS', ROSE)),
          (T['F'], T['G'], badge('THE PUSH, SOLVED', YEL)),
          (T['G'], T['H'], badge('STRENGTH = TEAMWORK', GREEN)),
          (T['H'], T['I'], badge('MUSCLES MAKE HEAT', ORANGE)),
          (T['I'], T['K'], badge('MUSCLES ON AUTOPILOT', O2C)),
          (T['K'], 1e9, badge('NEXT: YOUR BONES', ROSE))]
_tx2 = {}


def tx2(parts, size=52):
    key = (tuple(parts), size)
    if key not in _tx2:
        _tx2[key] = fit(text_sprite(list(parts), font(F_BLACK, size), shadow=0.6), 990)
    return _tx2[key]


SPR_HEAD1 = fit(text_sprite([('THE', WHITE)], font(F_BLACK, 110), shadow=0.8))
SPR_HEAD2 = fit(text_sprite([('MUSCLES', YEL)], font(F_BLACK, 150), shadow=0.8))
SPR_PART5 = fit(text_sprite([('PART 5: ', WHITE), ('THE BONES', YEL)], font(F_BLACK, 74)))
SPR_FOLLOW = fit(text_sprite([('FOLLOW FOR PART 5', (10, 14, 24))], font(F_BLACK, 54), shadow=0))
SPR_QM = text_sprite([('?', WHITE)], font(F_BLACK, 84), stroke=5, shadow=0.6)
BIG_HOW = fit(text_sprite([('HOW DO YOU PUSH?', YEL)], font(F_BLACK, 104), stroke=6, shadow=0.8), 990)
TX_NOPUSH = fit(text_sprite([('NOT ONE CAN ', WHITE), ('PUSH', RED)], font(F_BLACK, 70), stroke=5, shadow=0.7), 990)
TX_PULL = fit(text_sprite([('THEY ONLY ', WHITE), ('PULL', GREEN)], font(F_BLACK, 70), stroke=5, shadow=0.7), 990)
TX_C = [tx2((('BRAIN → NERVE → ', WHITE), ('MUSCLE', ROSE))), tx2((('THICK THREADS ', WHITE), ('GRAB', YEL), (' THIN ONES', WHITE))),
        tx2((('PULL… ', YEL), ('AGAIN… AND AGAIN', WHITE))), tx2((('LIKE A TEAM ', WHITE), ('HAULING A ROPE', YEL)))]
TX_D = [tx2((('THE FIBER GETS ', WHITE), ('SHORTER', YEL)), 54), tx2((('…AND ', WHITE), ('PULLS ON THE BONE', YEL)), 54)]
TX_E = [tx2((('MUSCLES WORK IN ', WHITE), ('PAIRS', ROSE)), 56), tx2((('BICEPS', ROSE), (' PULLS → ', WHITE), ('ELBOW BENDS', YEL)), 50),
        tx2((('TRICEPS', VIOLET), (' PULLS → ', WHITE), ('ARM STRAIGHTENS', YEL)), 50)]
TX_F = [tx2((("THAT'S YOUR ", WHITE), ('PUSH!', YEL)), 60), tx2((('A ', WHITE), ('PULL', GREEN), (' ON THE OTHER SIDE', WHITE)), 52)]
TX_G = [tx2((('STRENGTH = ', WHITE), ('TEAMWORK', YEL)), 56), tx2((('PENCIL: ', WHITE), ('A FEW FIBERS', YEL)), 54),
        tx2((('HEAVY BAG: ', WHITE), ('THOUSANDS', YEL)), 54)]
TX_H = [tx2((('EVERY PULL MAKES ', WHITE), ('HEAT', ORANGE)), 54), tx2((('COLD? ', BLUE_T), ('YOUR MUSCLES SHIVER', WHITE)), 52),
        tx2((('SHIVERING ', WHITE), ('WARMS YOU UP', ORANGE)), 54)]
TX_I = [tx2((('NO ORDERS ', WHITE), ('NEEDED', YEL)), 56), tx2((('HEART: ', WHITE), ('BEATS ON ITS OWN', ROSE)), 52),
        tx2((('GUT: ', WHITE), ('KEEPS FOOD MOVING', ORANGE)), 52)]
TX_K = tx2((('YOUR SKELETON IS ', WHITE), ('ALIVE?!', YEL)), 56)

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


_r2 = np.random.default_rng(9)
SYN_PH = _r2.uniform(0, 1, len(SYN))
SYN_PER = _r2.uniform(0.9, 1.6, len(SYN))


def brain_sparks(img, glow, X, tau, k=1.0):
    """neurons firing inside the side-view brain (tau = phase time, speeds up smoothly)"""
    for e, (i, j) in enumerate(SYN):
        f = (tau / SYN_PER[e] + SYN_PH[e]) % 1.0
        if f < 0.22:
            q = f / 0.22
            a, b = np.asarray(X.pt(*NEURONS[i])), np.asarray(X.pt(*NEURONS[j]))
            p = a + (b - a) * q
            tail = a + (b - a) * max(0.0, q - 0.3)
            line(img, tail[0], tail[1], p[0], p[1], C3(YEL, k), max(2, 4 * X.s))
            circle(img, p[0], p[1], 6 * max(0.6, X.s), C3(WHITE, k))
            circle(glow, p[0] / 2, p[1] / 2, 9 * max(0.6, X.s), C3(YEL, 0.9 * k), s=1.0)
    for x, y in X(NEURONS):
        circle(img, x, y, 5 * max(0.6, X.s), C3(mixc(BRAIN_D, WHITE, 0.3), k))


def pulse_dot(img, glow, x, y, s, k=1.0, r=17):
    circle(glow, x / 2, y / 2, r * 1.8 * s, C3(YEL, k), s=1.0)
    circle(img, x, y, r * s, C3(YEL, k))
    circle(img, x, y, r * 0.5 * s, C3(WHITE, k))


# ------------------------------------------------------------------ arm in x-ray side view: bones, biceps (front), triceps (back)
def arm_geo(S, a1, flex, L1, L2, sc=1.0):
    r1, r2 = math.radians(a1), math.radians(a1 - flex)
    u1, u2 = np.array([math.cos(r1), math.sin(r1)]), np.array([math.cos(r2), math.sin(r2)])
    n1, n2 = np.array([u1[1], -u1[0]]), np.array([u2[1], -u2[0]])     # front side of upper arm / forearm
    S = np.asarray(S, np.float64)
    E = S + L1 * u1
    g = dict(S=S, E=E, H=E + L2 * u2, u1=u1, u2=u2, n1=n1, n2=n2, sc=sc, L1=L1, L2=L2)
    g['Ob'], g['Ib'] = S + 0.10 * L1 * u1 + 26 * sc * n1, E + 0.17 * L2 * u2 + 10 * sc * n2
    g['Ot'], g['It'] = S + 0.08 * L1 * u1 - 28 * sc * n1, E - 0.09 * L2 * u2 - 14 * sc * n2
    return g


def arm(S, a1, flex, L1, L2, sc=1.0):
    g, g0 = arm_geo(S, a1, flex, L1, L2, sc), arm_geo(S, a1, 0.0, L1, L2, sc)
    lb, lt = np.linalg.norm(g['Ib'] - g['Ob']), np.linalg.norm(g['It'] - g['Ot'])
    rb, rt = np.linalg.norm(g0['Ib'] - g0['Ob']), np.linalg.norm(g0['It'] - g0['Ot'])
    g['wb'] = 30 * sc * min(1.8, max(0.8, (rb / lb) ** 1.5))          # a shorter muscle gets thicker
    g['wt'] = 30 * sc * min(1.6, max(0.8, (rt / lt) ** 1.5))
    return g


BIC = (0.05, 0.80, 1)
TRI = (0.03, 0.86, -1)


def belly(O, I, spec, w, n=26):
    a0, a1_, side = spec
    d = I - O
    L = max(np.linalg.norm(d), 1e-6)
    p = np.array([d[1], -d[0]]) / L * side
    u = np.linspace(0, 1, n)
    A, B = O + d * a0, O + d * a1_
    C = A[None, :] + (B - A)[None, :] * u[:, None]
    h = w * np.sin(np.pi * u) ** 0.75
    s = 0.35 * w * np.sin(np.pi * u)
    out, inn = C + p[None, :] * (s + h)[:, None], C + p[None, :] * (s - h)[:, None]
    return np.concatenate([out, inn[::-1]]), A, B, p, C, h, s


def belly_pt(O, I, spec, w, f=1.35):
    a0, a1_, side = spec
    d = I - O
    p = np.array([d[1], -d[0]]) / max(np.linalg.norm(d), 1e-6) * side
    return tuple(O + d * (a0 + a1_) / 2 + p * f * w)


def bic_top(g):
    return belly_pt(g['Ob'], g['Ib'], BIC, g['wb'])


def tri_bot(g):
    return belly_pt(g['Ot'], g['It'], TRI, g['wt'])


def tendon_pt(g):
    return tuple(g['Ob'] + (g['Ib'] - g['Ob']) * 0.9)


def forearm_pt(g):
    return tuple(g['E'] + 0.55 * g['L2'] * g['u2'])


def draw_muscle(img, glow, O, I, spec, w, act=0.0, k=1.0, gcol=ROSE, sc=1.0, stripes=9):
    pts, A, B, p, C, h, s = belly(O, I, spec, w)
    for a, b in ((O, A), (B, I)):
        line(img, a[0], a[1], b[0], b[1], C3(TENDON, k), max(3, 8 * sc))
    fpoly(img, pts, C3(mixc(MUSCLE, (255, 236, 240), 0.25 * min(1.0, act)), k))
    for j in range(stripes):                              # striations crowd together when the muscle shortens
        i = int(round((j + 0.5) / stripes * (len(C) - 1)))
        c0, c1 = C[i] + p * (s[i] - 0.78 * h[i]), C[i] + p * (s[i] + 0.78 * h[i])
        line(img, c0[0], c0[1], c1[0], c1[1], C3(MUSCLE_D, k), max(2, 3 * sc))
    hi = C + p[None, :] * (s + 0.5 * h)[:, None]
    fline(img, hi[5:-5], C3(MUSCLE_HI, k), max(3, 6 * sc))
    fline(img, pts, C3(MUSCLE_D, k), max(2, 4 * sc), closed=True)
    if act > 0.01:
        fline(glow, pts / 2, C3(gcol, min(1.0, act) * k), 9, closed=True)
    return pts


def draw_bones(img, glow, g, k=1.0, glow_k=0.0):
    S, E, u1, u2, n2, sc, L2 = g['S'], g['E'], g['u1'], g['u2'], g['n2'], g['sc'], g['L2']
    hum = np.array([S + 8 * sc * u1, E - 6 * sc * u1])
    fline(img, hum, C3(BONE_D, k), 30 * sc)
    fline(img, hum, C3(BONE, k), 23 * sc)
    for off in (-8.0, 8.0):
        fa = np.array([E + 6 * sc * u2 + off * sc * n2, E + 0.86 * L2 * u2 + off * 0.8 * sc * n2])
        fline(img, fa, C3(BONE_D, k), 16 * sc)
        fline(img, fa, C3(BONE, k), 10 * sc)
    ol = E - 0.08 * L2 * u2 - 8 * sc * n2
    for q, r in ((ol, 13), (E, 19), (S, 23)):
        circle(img, q[0], q[1], (r + 3) * sc, C3(BONE_D, k))
        circle(img, q[0], q[1], r * sc, C3(BONE, k))
    if glow_k > 0.01:
        fline(glow, np.array([E, E + 0.86 * L2 * u2]) / 2, C3(YEL, glow_k * k), 9)


def draw_skin(img, g, k=1.0):
    sc, S, E, Hd = g['sc'], g['S'], g['E'], g['H']
    for extra, col in ((10.0, BODY_E), (0.0, BODYC)):
        fline(img, np.array([S, E]), C3(col, k), (146 + extra) * sc)
        fline(img, np.array([E, Hd]), C3(col, k), (118 + extra) * sc)
        for q, r in ((S, 78), (E, 62)):
            circle(img, q[0], q[1], (r + extra / 2) * sc, C3(col, k))


def draw_arm(img, glow, g, bic=0.0, tri=0.0, k=1.0, tendon_g=0.0, bone_g=0.0):
    draw_skin(img, g, k)
    draw_bones(img, glow, g, k, bone_g)
    draw_muscle(img, glow, g['Ot'], g['It'], TRI, g['wt'], tri, k, VIOLET, g['sc'])
    draw_muscle(img, glow, g['Ob'], g['Ib'], BIC, g['wb'], bic, k, ROSE, g['sc'])
    if tendon_g > 0.01:
        B = g['Ob'] + (g['Ib'] - g['Ob']) * BIC[1]
        line(img, B[0], B[1], g['Ib'][0], g['Ib'][1], C3(mixc(TENDON, YEL, tendon_g), k), max(3, 9 * g['sc']))
        fline(glow, np.array([B, g['Ib']]) / 2, C3(YEL, tendon_g * k), 7)
    Hd, sc = g['H'], g['sc']
    circle(img, Hd[0], Hd[1], 50 * sc, C3(SKIN_D, k))
    circle(img, Hd[0], Hd[1], 45 * sc, C3(SKIN, k))


def muscle_arrows(img, O, I, spec, w, col, k, inward=True, sc=1.0):
    """arrows along a muscle: inward = it pulls (shortens), outward = it would push"""
    if k <= 0.01:
        return
    a0, a1_, side = spec
    d = I - O
    L = max(np.linalg.norm(d), 1e-6)
    e, p = d / L, np.array([d[1], -d[0]]) / L * side
    A, B = O + d * a0, O + d * a1_
    M = (A + B) / 2 + p * (1.35 * w + 36 * sc)
    half = np.linalg.norm(B - A) / 2
    for sg in (-1, 1):
        far, near = M + sg * e * half * 0.92, M + sg * e * half * 0.2
        a, b = (far, near) if inward else (near, far)
        arrow(img, a[0], a[1], b[0], b[1], C3(col, k), 9, 26)


def elbow_ring(img, glow, g, k, t0, t):
    if k > 0.01:
        E_ = g['E']
        circle(img, E_[0], E_[1], 40 + 10 * pop_k(t, t0, 0.4), C3(YEL, k), th=5)
        circle(glow, E_[0] / 2, E_[1] / 2, 22, C3(YEL, 0.7 * k), th=5, s=1.0)


# ------------------------------------------------------------------ person (side view) pushing a door
P_S, P_A1, P_L1, P_L2 = (214.0, 1000.0), 4.0, 262.0, 244.0
DX0, DX1, DY0, DY1 = 768.0, 972.0, 730.0, 1330.0
P_TORSO = chaikin([(122, 952), (300, 952), (314, 1120), (298, 1380), (130, 1380), (112, 1120)], 3)


def draw_person(img, k=1.0):
    fpoly(img, P_TORSO, C3(BODY_E, k))
    fpoly(img, squeeze(P_TORSO, (212, 1160), 0.97), C3(BODYC, k))
    rrect(img, 188, 880, 244, 965, 16, C3(BODYC, k))
    circle(img, 220, 828, 84, C3(BODY_E, k))
    circle(img, 220, 828, 79, C3(BODYC, k))
    circle(img, 268, 812, 8, C3(M_LIGHT, k))                        # eye: the person faces right


def door_q(xf, d, s, v):
    yt, yb = DY0 + d * (1 - s), DY1 - d * (1 - s)
    return (xf + (DX1 - xf) * s, yt + (yb - yt) * v)


def draw_door(img, glow, op, k=1.0):
    """front view; hinge on the right, the door swings away from us"""
    if k <= 0.01:
        return
    th = op * math.radians(74)
    rrect(img, DX0 - 22, DY0 - 22, DX1 + 22, DY1 + 6, 10, C3(M_DARK, k))
    rrect(img, DX0, DY0, DX1, DY1, 4, C3(mixc((8, 12, 24), (255, 206, 140), 0.62 * op), k))
    if op > 0.01:
        circle(glow, (DX0 + DX1) / 4 + 10, (DY0 + DY1) / 4, 70, C3((255, 196, 120), 0.28 * op * k), s=1.0)
    xf = DX1 - (DX1 - DX0) * math.cos(th)
    d = 0.08 * (DY1 - DY0) * math.sin(th)
    quad = np.array([door_q(xf, d, 0, 0), door_q(xf, d, 1, 0), door_q(xf, d, 1, 1), door_q(xf, d, 0, 1)])
    fpoly(img, quad, C3(mixc(WOOD, WOOD_D, 0.35 * op), k))
    for v0, v1 in ((0.07, 0.44), (0.54, 0.93)):
        pn = np.array([door_q(xf, d, 0.2, v0), door_q(xf, d, 0.82, v0), door_q(xf, d, 0.82, v1), door_q(xf, d, 0.2, v1)])
        fline(img, pn, C3(WOOD_D, k), 5, closed=True)
    fline(img, quad, C3(WOOD_D, k), 5, closed=True)
    kx, ky = door_q(xf, d, 0.1, 0.52)
    circle(img, kx, ky, 12 * (1 - 0.3 * op), C3(BRASS, k))


# ------------------------------------------------------------------ A: hook (600+ muscles, they only pull - so how do you push a door?)
def hook_flex(t):
    f = 60 - 44 * math.cos(2 * math.pi * t / 1.25)
    f += (50 - f) * eramp(t, PUSH_A - 0.55, 0.4)
    f += 3 * math.sin(t * 19) * win(t, PUSH_A - 0.1, PULL_A - 0.3)            # strains, but cannot push
    f += 75 * eramp(t, PULL_A - 0.2, 0.35)
    f -= 125 * eramp(t, PUSH2_A - 0.45, 0.6)
    return f


def scene_hook(img, glow, t):
    g = arm(P_S, P_A1, hook_flex(t), P_L1, P_L2)
    draw_door(img, glow, eramp(t, OPEN_A - 0.1, 0.55), ease_out3(ramp(t, SO_A - 0.2, 0.35)))
    draw_person(img)
    curl = 0.45 + 0.55 * max(0.0, math.sin(2 * math.pi * t / 1.25))
    bic = (curl * (1 - ramp(t, PUSH_A - 0.55, 0.4)) + (0.55 + 0.2 * math.sin(t * 12)) * win(t, PUSH_A - 0.3, PULL_A - 0.2)
           + win(t, PULL_A - 0.25, PUSH2_A - 0.4))
    draw_arm(img, glow, g, bic=min(1.0, bic))
    kp = win(t, PUSH_A - 0.05, PULL_A - 0.3)
    muscle_arrows(img, g['Ob'], g['Ib'], BIC, g['wb'], RED, kp, inward=False)
    if kp > 0.01:
        cx_, cy_ = belly_pt(g['Ob'], g['Ib'], BIC, g['wb'], 1.35 + 36 / g['wb'])
        red_x(img, cx_, cy_, 26 + 8 * pop_k(t, PUSH_A, 0.4), kp)
    muscle_arrows(img, g['Ob'], g['Ib'], BIC, g['wb'], GREEN, win(t, PULL_A - 0.1, PUSH2_A - 0.5), inward=True)
    kc = 1 - ramp(t, NOT_A - 0.2, 0.2)
    if kc > 0.01:
        v = int(round(600 * ease_out3(ramp(t, 0.0, N600_A + 0.15)) / 10.0)) * 10
        txt = f'{v}+' if t >= N600_A + 0.15 else f'{v}'
        blit(img, num_sprite(txt, YEL, 150), 540, 560, opacity=kc, scale=1 + 0.25 * pop_k(t, N600_A + 0.15, 0.4))
        blit(img, sm('MUSCLES IN YOUR BODY', ROSE, 30), 540, 664, opacity=kc)
    seq_text(img, t, [(NOT_A - 0.05, THEY_A - 0.1, TX_NOPUSH), (THEY_A - 0.1, SO_A - 0.15, TX_PULL)], y=560)
    if t >= SO_A - 0.15:
        k = ease_out3(ramp(t, SO_A - 0.15, 0.3)) * (1 - ramp(t, PART_S - 0.3, 0.25))
        blit(img, BIG_HOW, 540, 560, opacity=k, scale=1.4 - 0.4 * k + 0.04 * math.sin(t * 9))
    kq = ramp(t, OPEN_A + 0.15, 0.25)
    if kq > 0.01:
        E_ = g['E']
        blit(img, SPR_QM, E_[0], E_[1] - 150, opacity=kq, scale=1 + 0.08 * math.sin(t * 8) + 0.3 * pop_k(t, OPEN_A + 0.15, 0.4))


def scene_title(img, glow, t):
    k = ease_out3((t - PART_S + 0.1) / 0.3)
    blit(img, SPR_HEAD1, 540, 610, opacity=k, scale=2.0 - k)
    k2 = ease_out3((t - PART_S - 0.15) / 0.3)
    blit(img, SPR_HEAD2, 540, 770, opacity=k2, scale=2.0 - k2)
    ph = 2 * math.pi * (t - PART_S) / 1.1
    g = arm((330.0, 1170.0), 4.0, 65 - 45 * math.cos(ph), 230.0, 210.0, 0.85)
    draw_arm(img, glow, g, bic=0.5 + 0.5 * max(0.0, math.sin(ph)))


# ------------------------------------------------------------------ B: muscle -> bundle of long fibers -> threads side by side
MB_Y, FB_Y, TB_Y = 640.0, 935.0, 1225.0


def spindle(cx, cy, hl, hw, n=48):
    u = np.linspace(-1, 1, n)
    w = hw * (1 - u ** 2) ** 0.8
    x = cx + hl * u
    return np.concatenate([np.stack([x, cy - w], 1), np.stack([x[::-1], cy + w[::-1]], 1)])


def fib_len(t):
    return 230 + 310 * eramp(t, LONG_B - 0.1, 0.45)


def scene_inside(img, glow, t):
    pk = pop_k(t, MUSCLE_B, 0.45)
    hw = 78 * (1 + 0.12 * pk) * (1 + 0.03 * math.sin(t * 4))
    for x0, x1 in ((300, 362), (838, 900)):
        line(img, x0, MB_Y, x1, MB_Y, C3(TENDON), 16)
    sp = spindle(600, MB_Y, 250, hw)
    fpoly(img, sp, C3(MUSCLE))
    uu = np.linspace(-0.92, 0.92, 30)
    for f in (-0.55, -0.2, 0.2, 0.55):                                # the fibers run along the muscle
        fline(img, np.stack([600 + 250 * uu, MB_Y + f * hw * (1 - uu ** 2) ** 0.8], 1), C3(MUSCLE_D), 3)
    uh = np.linspace(-0.7, 0.7, 20)
    fline(img, np.stack([600 + 250 * uh, MB_Y - 0.62 * hw * (1 - uh ** 2) ** 0.8], 1), C3(MUSCLE_HI), 6)
    fline(img, sp, C3(MUSCLE_D), 4, closed=True)
    if pk > 0.01:
        fline(glow, sp / 2, C3(ROSE, pk), 9, closed=True)
    kz = ramp(t, BUNDLE_B - 0.15, 0.25)
    if kz > 0.01:                                                       # zoom window 1
        rrect_outline(img, 560, MB_Y - 96, 640, MB_Y + 96, 10, C3(YEL, kz), 4)
        for xa, xb in ((560, 318), (640, 882)):
            line(img, xa, MB_Y + 96, xb, FB_Y - 150, C3(M_MID, kz), 2)
    kb = ease_out3(ramp(t, BUNDLE_B - 0.1, 0.35))
    if kb > 0.01:
        Lf = fib_len(t)
        gap = 31 + 7 * eramp(t, FIBERS_B - 0.05, 0.35)
        x0, x1 = 600 - Lf / 2, 600 + Lf / 2
        for j in range(7):
            y = FB_Y + (j - 3) * gap
            rrect(img, x0, y - 14, x1, y + 14, 14, C3(mixc(MUSCLE, MUSCLE_HI, 0.18 * (j % 2)), kb))
            for xs in np.arange(x0 + 16, x1 - 10, 18):
                line(img, xs, y - 9, xs, y + 9, C3(MUSCLE_D, kb), 2)
            gx = x0 + 14 + ((t * 260 + j * 97) % max(Lf - 28, 1))     # a glint runs along each fiber
            circle(img, gx, y - 5, 4, C3(WHITE, 0.8 * kb))
            rrect_outline(img, x0, y - 14, x1, y + 14, 14, C3(MUSCLE_D, kb), 3)
        sel = ramp(t, INSIDE_B - 0.15, 0.3)
        if sel > 0.01:                                                  # zoom window 2: one fiber
            rrect_outline(img, 520, FB_Y - 21, 680, FB_Y + 21, 12, C3(YEL, sel), 4)
            for xa, xb in ((520, 302), (680, 898)):
                line(img, xa, FB_Y + 21, xb, TB_Y - 90, C3(M_MID, sel), 2)
    k3 = ease_out3(ramp(t, INSIDE_B - 0.05, 0.35))
    if k3 > 0.01:
        rrect(img, 300, TB_Y - 85, 900, TB_Y + 85, 60, C3(mixc(DARK, MUSCLE_D, 0.55), k3))
        kt = ramp(t, TINY_B - 0.1, 0.3) * k3
        sl = 1 - eramp(t, LIE_B - 0.25, 0.7)                            # the threads slide into place, side by side
        if kt > 0.01:
            for r in range(7):
                y = TB_Y - 60 + r * 20
                thick = r % 2 == 1
                dx = (30 if thick else -30) * sl + 2.5 * math.sin(t * 3 + r)
                kr = kt * (1 - 0.5 * sl)
                if thick:
                    for cx_ in (450, 600, 750):
                        xa, xb = cx_ - 52 + dx, cx_ + 52 + dx
                        for xh in np.arange(xa + 6, xb, 12):
                            circle(img, xh, y - 7, 3, C3(MYO_HI, kr))
                            circle(img, xh, y + 7, 3, C3(MYO_HI, kr))
                        rrect(img, xa, y - 5, xb, y + 5, 5, C3(MYO, kr))
                else:
                    for zx in (375, 525, 675, 825):
                        line(img, zx - 60 + dx, y, zx + 60 + dx, y, C3(ACTIN, kr), 4)
            for zx in (375, 525, 675, 825):
                line(img, zx, TB_Y - 72, zx, TB_Y + 72, C3(BONE, kt * (1 - sl)), 4)
        rrect_outline(img, 300, TB_Y - 85, 900, TB_Y + 85, 60, C3(MUSCLE, k3), 5)


# ------------------------------------------------------------------ C: brain -> nerve -> thick threads grab thin ones and pull
SAR_C = (540.0, 1015.0)
THICK_Y = (-118.0, 0.0, 118.0)
THIN_Y = (-177.0, -59.0, 59.0, 177.0)
THICK_HALF, THIN_LEN, Z_HALF, LZ0 = 170.0, 222.0, 214.0, 330.0
STROKE_D, STEP = 0.42, 16.5
MB_C = Xf(190, 652, 0.26)
NERVE = Path(smooth_open([MB_C.pt(105, 272), (300, 750), (450, 744), (540, 756)], 2))


def sar_off(t):
    return sum(STEP * ease_io((t - s) / (0.45 * STROKE_D)) for s in STROKES)


def head_state(t):
    """myosin heads: angle (deg, + = leaning outward), attached 0..1, pulling 0..1"""
    for s in STROKES:
        u = (t - s) / STROKE_D
        if 0 <= u < 1:
            if u < 0.45:
                return 40 - 55 * ease_io(u / 0.45), 1.0, 1.0
            v = (u - 0.45) / 0.55
            return -15 + 55 * ease_io(v), ramp(v, 0.75, 0.25), 0.0
    return 40.0, eramp(t, GRAB_C - 0.1, 0.3), 0.0


def scene_sarcomere(img, glow, t):
    cx, cy = SAR_C
    Lz = LZ0 - sar_off(t)
    flash = pop_k(t, NERVE_C + 0.3, 0.7)
    rrect(img, 110, cy - 262, 970, cy + 262, 48, C3(mixc(DARK, MUSCLE_D, 0.45 + 0.25 * flash)))
    rrect_outline(img, 110, cy - 262, 970, cy + 262, 48, C3(mixc(MUSCLE_D, YEL, flash)), 4)
    if flash > 0.01:
        rrect_outline(glow, 55, (cy - 262) / 2, 485, (cy + 262) / 2, 24, C3(YEL, 0.7 * flash), 8)
    draw_brain(img, glow, MB_C, glow_k=0.35 + 0.65 * win(t, BRAIN_C - 0.1, NERVE_C + 0.4))
    brain_sparks(img, glow, MB_C, t * 1.3)
    sig = win(t, SIGNAL_C - 0.1, NERVE_C + 0.5)
    fline(img, NERVE.p, C3(mixc(DARK, YEL, 0.5 + 0.4 * sig)), 6)
    circle(img, 540, 756, 12, C3(YEL, 0.6 + 0.4 * flash))
    if SIGNAL_C - 0.1 <= t < NERVE_C + 0.3:
        x, y = NERVE.at(ramp(t, SIGNAL_C - 0.1, NERVE_C + 0.4 - SIGNAL_C))[0]
        pulse_dot(img, glow, x, y, 1.0, 1.0, 15)
    hl_thick = win(t, THICK_C - 0.1, GRAB_C + 0.5)
    hl_thin = win(t, THIN_C - 0.1, PULL_C)
    tcol = mixc(ACTIN, WHITE, 0.35 * hl_thin)
    for y in THIN_Y:                                                    # thin threads, anchored in the Z-lines
        for sd in (-1, 1):
            x0 = cx + sd * Lz
            x1 = x0 - sd * THIN_LEN
            line(img, x0, cy + y, x1, cy + y, C3(tcol), 9)
            for b in range(12):
                circle(img, x0 - sd * (10 + 18 * b), cy + y, 5.5, C3(tcol))
            if hl_thin > 0.01:
                line(glow, x0 / 2, (cy + y) / 2, x1 / 2, (cy + y) / 2, C3(ACTIN, 0.7 * hl_thin), 6)
    for sd in (-1, 1):
        line(img, cx + sd * Lz, cy - Z_HALF, cx + sd * Lz, cy + Z_HALF, C3(BONE), 14)
    phi, att, pull = head_state(t)
    tip = mixc(MYO_HI, YEL, min(1.0, 0.45 * att + 0.55 * pull))
    for y in THICK_Y:                                                   # thick threads with their grabbing heads
        yy = cy + y
        for sd in (-1, 1):
            for j in range(6):
                bx = cx + sd * (42 + 24 * j)
                r = math.radians(phi + 5 * math.sin(j * 1.7 + y * 0.05))
                Lh = 28 + 13 * att
                for ev in (-1, 1):
                    hx, hy = bx + sd * Lh * math.sin(r), yy + ev * (9 + Lh * math.cos(r))
                    line(img, bx, yy + ev * 6, hx, hy, C3(MYO_HI), 6)
                    circle(img, hx, hy, 8, C3(tip))
                    if pull > 0.01:
                        circle(glow, hx / 2, hy / 2, 6, C3(YEL, 0.8 * pull), s=1.0)
        rrect(img, cx - THICK_HALF, yy - 11, cx + THICK_HALF, yy + 11, 11, C3(mixc(MYO, WHITE, 0.3 * hl_thick)))
        if hl_thick > 0.01:
            rrect_outline(glow, (cx - THICK_HALF) / 2, (yy - 11) / 2, (cx + THICK_HALF) / 2, (yy + 11) / 2, 6,
                          C3(MYO_HI, 0.8 * hl_thick), 5)
    ka = win(t, PULL_C - 0.1, T['D'] - 0.1)
    if ka > 0.01:                                                       # the thin threads slide toward the middle
        for sd in (-1, 1):
            x = cx + sd * Lz
            for yy in (cy - Z_HALF - 22, cy + Z_HALF + 22):
                arrow(img, x + sd * 58, yy, x - sd * 14, yy, C3(GREEN, ka), 8, 22)
    seq_text(img, t, [(BRAIN_C - 0.25, THICK_C - 0.1, TX_C[0]), (THICK_C - 0.1, PULL_C - 0.15, TX_C[1]),
                      (PULL_C - 0.15, TEAM_C - 0.15, TX_C[2]), (TEAM_C - 0.15, T['D'], TX_C[3])], y=TXT_Y)


# ------------------------------------------------------------------ D + E: the fiber shortens and pulls the bone; biceps vs triceps
DE_S, DE_A1, DE_L1, DE_L2 = (205.0, 965.0), 5.0, 330.0, 300.0


def de_flex(t):
    f = 10.0 + 35 * eramp(t, SHORTER_D - 0.1, 0.45) + 50 * eramp(t, PULLS_D - 0.1, 0.6)
    f -= 80 * eramp(t, T['E'] + 0.1, 0.7)
    f += 100 * eramp(t, PULLS_E - 0.1, 0.75)
    f -= 103 * eramp(t, PULLS2_E - 0.1, 0.7)
    return f


def de_geo(t):
    return arm(DE_S, DE_A1, de_flex(t), DE_L1, DE_L2)


def draw_stub(img, S, k=1.0):
    rrect(img, -140, S[1] - 100, S[0] + 22, S[1] + 300, 70, C3(BODY_E, k))
    rrect(img, -140, S[1] - 95, S[0] + 17, S[1] + 295, 66, C3(BODYC, k))


def scene_arm(img, glow, t):
    g = de_geo(t)
    draw_stub(img, g['S'])
    wob = 0.8 + 0.2 * math.sin(t * 9)
    bic = max(win(t, FIBER_D - 0.1, T['E'] + 0.3) * wob, 0.9 * pop_k(t, PAIRS_E, 1.0), win(t, BICEPS_E - 0.1, STRAIGHT_E - 0.1) * wob)
    tri = max(0.9 * pop_k(t, PAIRS_E + 0.3, 1.0), win(t, TRICEPS_E - 0.1, T['F'] + 0.3) * wob)
    draw_arm(img, glow, g, bic=bic, tri=tri, tendon_g=win(t, PULLS_D - 0.1, T['E'] + 0.2), bone_g=win(t, BONE_W - 0.15, T['E'] + 0.2))
    muscle_arrows(img, g['Ob'], g['Ib'], BIC, g['wb'], GREEN,
                  max(win(t, SHORTER_D - 0.1, T['E'] - 0.05), win(t, PULLS_E - 0.1, STRAIGHT_E - 0.15)))
    muscle_arrows(img, g['Ot'], g['It'], TRI, g['wt'], GREEN, win(t, PULLS2_E - 0.1, T['F'] + 0.1))
    elbow_ring(img, glow, g, win(t, ELBOW_E - 0.1, STRAIGHT_E - 0.1), ELBOW_E, t)
    seq_text(img, t, [(FIBER_D - 0.2, PULLS_D - 0.1, TX_D[0]), (PULLS_D - 0.1, T['E'] - 0.1, TX_D[1]),
                      (T['E'] - 0.1, BICEPS_E - 0.15, TX_E[0]), (BICEPS_E - 0.15, STRAIGHT_E - 0.15, TX_E[1]),
                      (STRAIGHT_E - 0.15, T['F'], TX_E[2])], y=TXT_Y)


# ------------------------------------------------------------------ F: the push is a pull on the other side of the joint
def f_geo(t):
    return arm(P_S, P_A1, 82 - 82 * eramp(t, PUSH_F - 0.25, 0.55), P_L1, P_L2)


def scene_push(img, glow, t):
    g = f_geo(t)
    draw_door(img, glow, eramp(t, PUSH_F + 0.05, 0.6))
    draw_person(img)
    draw_arm(img, glow, g, bic=0.0, tri=win(t, PUSH_F - 0.35, T['G'] + 0.3) * (0.8 + 0.2 * math.sin(t * 9)))
    muscle_arrows(img, g['Ot'], g['It'], TRI, g['wt'], GREEN, win(t, PULL_F - 0.1, T['G'] + 0.1))
    elbow_ring(img, glow, g, win(t, OTHER_F - 0.15, T['G'] + 0.1), OTHER_F, t)
    seq_text(img, t, [(PUSH_F - 0.15, PULL_F - 0.15, TX_F[0]), (PULL_F - 0.15, T['G'], TX_F[1])], y=TXT_Y)


# ------------------------------------------------------------------ G: a few fibers for a pencil, thousands for a heavy bag
XS_C, XS_R = (540.0, 880.0), 250.0


def build_fibers(sp=30.0, seed=21):
    pts = []
    rows = int(XS_R // (sp * 0.866)) + 1
    for r in range(-rows, rows + 1):
        y = r * sp * 0.866
        for c in range(-10, 11):
            x = c * sp + (sp / 2 if r % 2 else 0.0)
            if math.hypot(x, y) < XS_R - 22:
                pts.append((x, y))
    pts = np.asarray(pts)
    rng = np.random.default_rng(seed)
    return pts, rng.permutation(len(pts)) / len(pts), rng.uniform(0, 2 * math.pi, len(pts))


FIB_P, FIB_RANK, FIB_PH = build_fibers()


def fire_frac(t):
    return 0.06 * eramp(t, FEW_G - 0.1, 0.3) + 0.90 * ease_io(ramp(t, THOUS_G - 0.1, JOIN_G + 0.5 - THOUS_G))


def draw_pencil(img, cx, cy, k=1.0):
    x0, x1, hh = cx - 100, cx + 100, 15
    rrect(img, x0, cy - hh, x0 + 26, cy + hh, 8, C3(ROSE, k))
    rrect(img, x0 + 22, cy - hh, x0 + 38, cy + hh, 3, C3(M_LIGHT, k))
    poly(img, [(x0 + 38, cy - hh), (x1 - 40, cy - hh), (x1 - 40, cy + hh), (x0 + 38, cy + hh)], C3(YEL, k))
    line(img, x0 + 40, cy - 5, x1 - 42, cy - 5, C3(mixc(YEL, WHITE, 0.45), k), 4)
    poly(img, [(x1 - 40, cy - hh), (x1, cy), (x1 - 40, cy + hh)], C3(SKIN, k))
    poly(img, [(x1 - 14, cy - 5), (x1, cy), (x1 - 14, cy + 5)], C3(M_DARK, k))


def draw_bag(img, cx, cy, k=1.0):
    for j, col in enumerate((GREEN, ORANGE, ROSE)):
        circle(img, cx - 46 + 46 * j, cy - 70, 24, C3(col, k))
    body = [(cx - 82, cy - 64), (cx + 82, cy - 64), (cx + 98, cy + 88), (cx - 98, cy + 88)]
    poly(img, body, C3(WOOD, k))
    fline(img, np.array(body), C3(WOOD_D, k), 4, closed=True)
    fline(img, arc(cx, cy - 64, 46, math.pi, 2 * math.pi, 20), C3(M_LIGHT, k), 9)


def scene_team(img, glow, t):
    cx, cy = XS_C
    circle(img, cx, cy, XS_R + 12, C3(TENDON))
    circle(img, cx, cy, XS_R + 6, C3(MUSCLE_D))
    circle(img, cx, cy, XS_R, C3(mixc(DARK, MUSCLE_D, 0.55)))
    frac = fire_frac(t)
    ks = win(t, TEAMWORK_G - 0.15, TEAMWORK_G + 0.85)
    xs = -XS_R + 2 * XS_R * ramp(t, TEAMWORK_G - 0.15, 0.9)
    for (x, y), rk, ph in zip(FIB_P, FIB_RANK, FIB_PH):
        e = (0.8 + 0.2 * math.sin(t * 17 + ph)) if rk < frac else 0.0
        if ks > 0.01:
            e = max(e, 0.7 * ks * math.exp(-((x - xs) / 50) ** 2))
        X_, Y_ = cx + x, cy + y
        circle(img, X_, Y_, 13, C3(mixc(MUSCLE, YEL, e)))
        circle(img, X_ - 3, Y_ - 4, 4, C3(mixc(MUSCLE_HI, WHITE, e)))
        if e > 0.05:
            circle(glow, X_ / 2, Y_ / 2, 9, C3(YEL, 0.75 * e), s=1.0)
    blit(img, sm('EACH DOT = ONE FIBER', M_LIGHT, 26), 540, 1166)
    kp = ease_out3(ramp(t, LIFT_G - 0.15, 0.3))
    if kp > 0.01:
        draw_pencil(img, 260, 1262 - 40 * eramp(t, PENCIL_G - 0.05, 0.35), kp)
        blit(img, sm('PENCIL', M_HI, 28), 260, 1372, opacity=kp)
    kb = ease_out3(ramp(t, HEAVY_G - 0.15, 0.3))
    if kb > 0.01:
        lift = 30 * ease_io(ramp(t, THOUS_G, 1.4)) + 2.5 * math.sin(t * 23) * win(t, THOUS_G, JOIN_G + 0.6)
        draw_bag(img, 820, 1252 - lift, kb)
        blit(img, sm('HEAVY BAG', M_HI, 28), 820, 1372, opacity=kb)
    seq_text(img, t, [(STRENGTH_G - 0.2, LIFT_G - 0.15, TX_G[0]), (LIFT_G - 0.15, HEAVY_G - 0.15, TX_G[1]),
                      (HEAVY_G - 0.15, THOUS_G - 0.2, tx2((('HEAVY BAG: ', WHITE), ('?', YEL)), 54)), (THOUS_G - 0.2, T['H'], TX_G[2])], y=TXT_Y)


# ------------------------------------------------------------------ H: every pull makes heat; shivering warms you up
LIMBS = (((-126, -200), (-176, 70)), ((126, -200), (176, 70)), ((-56, 130), (-64, 440)), ((56, 130), (64, 440)))
_r6 = np.random.default_rng(6)
SNOW = np.stack([_r6.uniform(150, 930, 26), _r6.uniform(0, 1, 26), _r6.uniform(0.7, 1.3, 26)], 1)


def temp_v(t):
    return 0.62 + 0.13 * eramp(t, HEAT_H - 0.1, 0.6) - 0.45 * eramp(t, COLD_H - 0.1, 0.5) + 0.40 * eramp(t, SHIVER_H + 0.2, 0.9)


def scene_heat(img, glow, t):
    ksh = win(t, SHIVER_H - 0.1, WARM_H + 0.6)
    X = Xf(540 + 7 * ksh * math.sin(t * 2 * math.pi * 16), 975, 0.80)
    cold = win(t, COLD_H - 0.15, WARM_H + 0.3)
    if cold > 0.01:
        circle(glow, X.cx / 2, 975 / 2, 150, C3(BLUE_T, 0.22 * cold), s=1.0)
    draw_body(img, glow, X)
    act = max(win(t, PULL_H - 0.15, COLD_H - 0.2) * (0.75 + 0.25 * math.sin(t * 9)), ksh * (0.6 + 0.4 * abs(math.sin(t * 50))))
    mc = mixc(MUSCLE_D, MUSCLE, 0.35 + 0.65 * act)
    for a, b in LIMBS:
        p = X([a, b])
        fline(img, p, C3(mc), 30 * X.s)
        if act > 0.01:
            fline(glow, p / 2, C3(ROSE, 0.6 * act), 10)
    for sx in (-1, 1):
        fpoly(img, ell(*X.pt(sx * 52, -150), 44 * X.s, 34 * X.s, 30), C3(mc))
    heat = max(win(t, HEAT_H - 0.25, COLD_H - 0.1), ramp(t, SHIVER_H + 0.3, 0.5))
    if heat > 0.01:
        ys = np.linspace(1120, 740, 40)
        for j, x0 in enumerate((300, 352, 728, 780)):
            xs = x0 + 10 * np.sin(ys / 38 + t * 7 + j)
            fline(img, np.stack([xs, ys], 1), C3(ORANGE, 0.85 * heat), 5)
            fline(glow, np.stack([xs, ys], 1) / 2, C3(ORANGE, 0.5 * heat), 5)
    if cold > 0.01:
        for x, y0, spd in SNOW:
            y = 600 + ((y0 * 760 + (t - COLD_H) * 140 * spd) % 760)
            for a in (0.0, 1.047, 2.094):
                line(img, x - 9 * math.cos(a), y - 9 * math.sin(a), x + 9 * math.cos(a), y + 9 * math.sin(a), C3(WHITE, 0.9 * cold), 3)
    if ksh > 0.01:
        for sx in (-1, 1):
            for j in range(3):
                x = X.cx + sx * (215 + 18 * j)
                polyline(img, [(x + 6 * (2 * (i % 2) - 1), 770 + i * 18) for i in range(6)], C3(BLUE_T, ksh), 4)
    v = temp_v(t)
    col = mixc(BLUE_B, ORANGE, min(1.0, max(0.0, (v - 0.3) / 0.45)))
    draw_meter(img, glow, 912, 760, 1150, 34, v, col)
    circle(img, 912, 1188, 36, C3(M_HI))
    circle(img, 912, 1188, 30, C3(col))
    blit(img, sm('WARMTH', M_HI, 26), 912, 1262)
    seq_text(img, t, [(PULL_H - 0.25, COLD_H - 0.2, TX_H[0]), (COLD_H - 0.2, WARM_H - 0.15, TX_H[1]),
                      (WARM_H - 0.15, T['I'], TX_H[2])], y=TXT_Y)


# ------------------------------------------------------------------ I: heart and gut never wait for orders
MB_I = Xf(540, 690, 0.22)
HEART_P = (295.0, 1010.0)
GUT = Path(smooth_open([(650, 822), (900, 845), (905, 930), (660, 950), (650, 1040), (900, 1060), (905, 1150), (660, 1170),
                        (655, 1250), (880, 1272)], 3))
GUT_U = np.linspace(0, 1, 150)
GUT_P = GUT.at(GUT_U)


def dashed(img, a, b, col, th, k, off):
    a, b = np.asarray(a, np.float64), np.asarray(b, np.float64)
    L = np.linalg.norm(b - a)
    e = (b - a) / max(L, 1e-6)
    s = -(off % 28.0)
    while s < L:
        s0, s1 = max(0.0, s), min(L, s + 16)
        if s1 > s0:
            line(img, *(a + e * s0), *(a + e * s1), C3(col, k), th)
        s += 28


def beat(t, t0, per=0.833):
    if t < t0:
        return 0.0
    ph = (t - t0) % per
    return math.exp(-ph / 0.1) + (0.6 * math.exp(-(ph - 0.2) / 0.08) if ph >= 0.2 else 0.0)


def draw_gut(img, glow, t, k=1.0, move=0.0):
    ub = 0.06 + 0.19 * max(0.0, t - (GUT_I - 0.2))                       # the food is pushed along
    sq = ub - 0.06
    r = 30 - 12 * move * np.exp(-((GUT_U - sq) / 0.025) ** 2) + 6 * np.exp(-((GUT_U - ub) / 0.03) ** 2)
    for (x, y), rr in zip(GUT_P, r):
        circle(img, x, y, rr + 4, C3(MUSCLE_D, k))
    for (x, y), rr in zip(GUT_P, r):
        circle(img, x, y, rr, C3(MUSCLE, k))
    fline(img, GUT_P + np.array([-6.0, -9.0]), C3(MUSCLE_HI, 0.7 * k), 5)
    bx, by = GUT.at(ub)[0]
    circle(img, bx, by, 19, C3(mixc(FOOD, (0, 0, 0), 0.3), k))
    circle(img, bx, by, 16, C3(FOOD, k))
    circle(img, bx - 5, by - 6, 5, C3(mixc(FOOD, WHITE, 0.5), k))
    if move > 0.01:
        sx, sy = GUT.at(max(0.0, sq))[0]
        circle(glow, sx / 2, sy / 2, 22, C3(ROSE, 0.7 * move * k), s=1.0)


def scene_auto(img, glow, t):
    kb = 1 - 0.55 * ramp(t, HEART_I - 0.3, 0.4)
    draw_brain(img, glow, MB_I, k=kb, glow_k=0.3 * kb)
    brain_sparks(img, glow, MB_I, t * 1.2, k=kb)
    ko = ramp(t, NEVER_I - 0.4, 0.3) * (1 - ramp(t, HEART_I - 0.3, 0.4))
    if ko > 0.01:
        for a, b in (((500, 748), (350, 905)), ((585, 748), (690, 815))):
            dashed(img, a, b, YEL, 5, ko, t * 70)
            kx = ko * ramp(t, WAIT_I - 0.05, 0.2)
            if kx > 0.01:
                red_x(img, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 20 + 6 * pop_k(t, WAIT_I, 0.4), kx)
    kh = 0.45 + 0.55 * ramp(t, HEART_I - 0.2, 0.3)
    hb = max(0.35 * beat(t, T['I'] - 0.15), beat(t, BEATS_I - 0.05))
    mini_heart(img, glow, HEART_P[0], HEART_P[1], 92, RED_B, kh, beat=hb)
    ke = ramp(t, BEATS_I - 0.1, 0.3)
    if ke > 0.01:
        xs = np.linspace(150, 440, 90)
        ph = (((t - (BEATS_I - 0.05)) / 0.833 + 0.27) - (440 - xs) / 290 * 1.6) % 1.0
        fline(img, np.stack([xs, 1190 - 70 * ecg_wave(ph)], 1), C3(GREEN, ke), 4)
    draw_gut(img, glow, t, 0.45 + 0.55 * ramp(t, GUT_I - 0.2, 0.3), move=ramp(t, GUT_I - 0.2, 0.3))
    blit(img, sm('HEART', ROSE, 30), HEART_P[0], 1345, opacity=kh)
    blit(img, sm('GUT', ORANGE, 30), 780, 1345, opacity=0.45 + 0.55 * ramp(t, GUT_I - 0.2, 0.3))
    seq_text(img, t, [(NEVER_I - 0.2, HEART_I - 0.2, TX_I[0]), (HEART_I - 0.2, GUT_I - 0.25, TX_I[1]),
                      (GUT_I - 0.25, T['K'], TX_I[2])], y=TXT_Y)


# ------------------------------------------------------------------ K: teaser bones + comment cards
def draw_bone(img, glow, cx, cy, s, ang, k=1.0, inside=0.0, alive=0.0, t=0.0):
    ca, sa = math.cos(ang), math.sin(ang)

    def R(x, y):
        return (cx + s * (x * ca - y * sa), cy + s * (x * sa + y * ca))
    ends = [R(sx * 236, sy * 38) for sx in (-1, 1) for sy in (-1, 1)]
    a, b = R(-220, 0), R(220, 0)
    for extra, col in ((7, BONE_D), (0, BONE)):
        line(img, a[0], a[1], b[0], b[1], C3(col, k), (72 + extra) * s)
        for q in ends:
            circle(img, q[0], q[1], (54 + extra / 2) * s, C3(col, k))
    if inside > 0.01:
        m0, m1 = R(-178, 0), R(178, 0)
        line(img, m0[0], m0[1], m1[0], m1[1], C3(mixc(BONE, (190, 40, 60), 0.85 * inside), k), 34 * s)
        for sx in (-1, 1):
            for j in range(10):
                q = R(sx * (226 + 24 * math.cos(j * 2.4)), 44 * math.sin(j * 1.7))
                circle(img, q[0], q[1], 7 * s, C3(mixc(BONE, BONE_D, inside), k), th=2)
        polyline(img, [R(-60, -50), R(-60, 0), R(120, 0)], C3(mixc(BONE, RED_B, inside), k), 6 * s)
    if alive > 0.01:
        m0, m1 = R(-178, 0), R(178, 0)
        line(glow, m0[0] / 2, m0[1] / 2, m1[0] / 2, m1[1] / 2, C3(RED_B, alive * (0.6 + 0.4 * math.sin(t * 7)) * k), 12)
        for j in range(9):
            q = R(-160 + 40 * j, 9 * math.sin(j * 2.1 + t * 3))
            tw = 0.5 + 0.5 * math.sin(t * 6 + j * 1.3)
            circle(img, q[0], q[1], 5 * s, C3(mixc((255, 200, 214), WHITE, tw), alive * k))


def scene_teaser(img, glow, t):
    kb = ease_out3(ramp(t, NEXT_K - 0.1, 0.4))
    pk = pop_k(t, BONES_K, 0.45)
    draw_bone(img, glow, 540, 900, (0.7 + 0.3 * kb) * (1 + 0.12 * pk), math.radians(-8 + 5 * math.sin(t * 1.4)), kb,
              inside=eramp(t, SKEL_K - 0.1, 0.4), alive=ramp(t, ALIVE_K - 0.1, 0.3), t=t)
    if t >= BONES_K - 0.1:
        blit(img, SPR_PART5, W / 2, 1182, opacity=ease_out3((t - BONES_K + 0.1) / 0.3))
    seq_text(img, t, [(SKEL_K - 0.15, FOLLOW_S - 0.5, TX_K)], y=TXT_Y)
    kc = ease_out3(ramp(t, FOLLOW_S - 0.45, 0.35))
    if kc > 0.01:
        blit(img, tx('CAN YOU WIGGLE YOUR EARS?', WHITE, 44), 540, 512, opacity=kc)
        for x, key, col in ((298, 'YES!', GREEN), (782, 'NOPE', ROSE)):
            rrect(img, x - 228, 560, x + 228, 650, 22, C3(DARK, kc))
            rrect_outline(img, x - 228, 560, x + 228, 650, 22, C3(col, kc), 4)
            blit(img, fit(tx(key, WHITE, 46), 400), x, 607, opacity=kc)
        blit(img, tx('COMMENT BELOW', M_LIGHT, 36), 540, 690, opacity=kc)


# ------------------------------------------------------------------ labels, scenes, frame
LABELS = [('MUSCLE', ROSE, 175, 640, lambda t: (350, 640), MUSCLE_B - 0.05, T['C'] - 0.4),
          ('FIBERS', WHITE, 175, 935, lambda t: (600 - fib_len(t) / 2, 935), FIBERS_B - 0.05, T['C'] - 0.4),
          ('THREADS', ACTIN, 175, 1225, lambda t: (330, 1205), THREADS_B - 0.05, T['C'] - 0.4),
          ('THIN THREADS', ACTIN, 285, 1332, lambda t: (SAR_C[0] - LZ0 + sar_off(t) + 70, SAR_C[1] + 182), THIN_C - 0.05, T['D'] - 0.4),
          ('THICK THREADS', MYO_HI, 790, 1332, lambda t: (SAR_C[0] + 120, SAR_C[1] + 129), THICK_C - 0.05, T['D'] - 0.4),
          ('BICEPS', ROSE, 830, 700, lambda t: bic_top(de_geo(t)), FIBER_D - 0.05, T['E'] - 0.35),
          ('TENDON', WHITE, 850, 1240, lambda t: tendon_pt(de_geo(t)), PULLS_D - 0.05, T['E'] - 0.35),
          ('BONE', YEL, 860, 830, lambda t: forearm_pt(de_geo(t)), BONE_W - 0.05, T['E'] - 0.35),
          ('BICEPS', ROSE, 830, 700, lambda t: bic_top(de_geo(t)), PAIRS_E - 0.05, T['F'] - 0.35),
          ('TRICEPS', VIOLET, 400, 1262, lambda t: tri_bot(de_geo(t)), PAIRS_E + 0.2, T['F'] - 0.35),
          ('ELBOW', YEL, 850, 1180, lambda t: tuple(de_geo(t)['E']), ELBOW_E - 0.05, STRAIGHT_E - 0.15),
          ('TRICEPS', VIOLET, 440, 1290, lambda t: tri_bot(f_geo(t)), PULL_F - 0.05, T['G'] - 0.35),
          ('JOINT', YEL, 660, 1290, lambda t: tuple(f_geo(t)['E']), JOINT_F - 0.1, T['G'] - 0.35)]

SCENES = [(0.0, scene_hook), (PART_S - 0.15, scene_title), (T['B'] - 0.15, scene_inside), (T['C'] - 0.15, scene_sarcomere),
          (T['D'] - 0.15, scene_arm), (T['F'] - 0.15, scene_push), (T['G'] - 0.15, scene_team), (T['H'] - 0.15, scene_heat),
          (T['I'] - 0.15, scene_auto), (T['K'] - 0.15, scene_teaser)]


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
