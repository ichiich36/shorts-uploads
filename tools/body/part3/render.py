"""How Your Body Works - Part 3: The Brain.  python3 render.py stills t... | range a b out.mp4"""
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
OUTRO = 1.4                                   # comment cards stay a moment after the last word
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

# --- word times (every visual event is keyed to the spoken word)
BRAIN_A, P2_A, WEIGHT_A, BURNS_A, P20_A = ws('A', 'brain'), ws('A', '2'), ws('A', 'weight'), ws('A', 'burns'), ws('A', '20')
ENERGY_A, WHAT_A, POWER_A, PART_S = ws('A', 'energy'), ws('A', 'what'), ws('A', 'power'), ws('A', 'part')
N86_B, BILLION_B, NERVE_B, NEURONS_B, NEVER_B, TALK_B = (ws('B', '86'), ws('B', 'billion'), ws('B', 'nerve'), ws('B', 'neurons'),
                                                          ws('B', 'never'), ws('B', 'talking'))
BRANCH_C, PICK_C, SIGNALS_C, ONE_C, WIRE_C, AXON_C, SENDS_C = (ws('C', 'branches'), ws('C', 'pick'), ws('C', 'signals'), ws('C', 'one'),
                                                               ws('C', 'wire'), ws('C', 'axon'), ws('C', 'sends'))
ELEC_D, PULSE_D, RACING_D, AXON_D, N270_D, HOUR_D = (ws('D', 'electrical'), ws('D', 'pulse'), ws('D', 'racing'), ws('D', 'axon'),
                                                     ws('D', '270'), ws('D', 'hour'))
END_E, GAP_E, SYN_E, PULSE_E, CANT_E, JUMP_E = ws('E', 'end'), ws('E', 'gap'), ws('E', 'synapse'), ws('E', 'pulse'), ws('E', "can't"), ws('E', 'jump')
CHEM_E, MESS_E, CARRY_E, ACROSS_E = ws('E', 'chemical'), ws('E', 'messengers'), ws('E', 'carry'), ws('E', 'across')
LINKS_F, THOUS_F, OTHERS_F, OVER_F, N100_F, CONN_F = (ws('F', 'links'), ws('F', 'thousands'), ws('F', 'others'), ws('F', 'over'),
                                                      ws('F', '100'), ws('F', 'connections'))
ALL_F, SIGNALING_F, MOST_F, ENERGY_F = ws('F', 'all'), ws('F', 'signaling'), ws('F', 'most'), ws('F', 'energy')
AREAS_G, JOBS_G, FRONT_G, PLANS_G, DECIDES_G = ws('G', 'areas'), ws('G', 'jobs'), ws('G', 'front'), ws('G', 'plans'), ws('G', 'decides')
BACK_G, SEE_G, CEREB_G, BAL_G = ws('G', 'back'), ws('G', 'see'), ws('G', 'cerebellum'), ws('G', 'balance')
STEM_G, BREATH_G, HEART_G = ws('G', 'brainstem'), ws('G', 'breathing'), ws('G', 'heart')
WIRING_H, CROSS_H, LEFT_H, BRAIN_H, MOVES_H, RIGHT_H, BODY_H = (ws('H', 'wiring'), ws('H', 'crosses'), ws('H', 'left'), ws('H', 'brain'),
                                                               ws('H', 'moves'), ws('H', 'right'), ws('H', 'body'))
NEXT_K, MUSCLES_K, THOUGHT_K, MOVE_K, FOLLOW_S = ws('K', 'next'), ws('K', 'muscles'), ws('K', 'thought'), ws('K', 'move'), ws('K', 'follow')
SYN_S = END_E + 0.25                          # switch: neuron -> synapse close-up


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
SPR_TITLE = fit(text_sprite([('PART 3: ', WHITE), ('THE BRAIN', YEL)], font(F_BLACK, 76)))


def badge(text, col=WHITE):
    return fit(text_sprite([(text, col)], font(F_XBOLD, 40), tracking=3))


BADGES = [(0.0, PART_S, badge('SMALL ORGAN · HUGE POWER', YEL)),
          (PART_S, T['B'], badge('THE BOSS OF YOUR BODY')),
          (T['B'], T['C'], badge('86 BILLION NEURONS', ROSE)),
          (T['C'], T['D'], badge('INSIDE ONE NEURON', VIOLET)),
          (T['D'], T['E'], badge('THE SIGNAL: AN ELECTRICAL PULSE', YEL)),
          (T['E'], T['F'], badge('THE SYNAPSE: A TINY GAP', GREEN)),
          (T['F'], T['G'], badge('A HUGE NETWORK', YEL)),
          (T['G'], T['H'], badge('DIFFERENT AREAS, DIFFERENT JOBS', ROSE)),
          (T['H'], T['K'], badge('THE WIRING CROSSES OVER', O2C)),
          (T['K'], 1e9, badge('NEXT: YOUR MUSCLES', ROSE))]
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


BIG_POWER = fit(text_sprite([('ALL THAT POWER?', YEL)], font(F_BLACK, 104), stroke=6, shadow=0.8), 980)
SPR_HEAD1 = fit(text_sprite([('THE', WHITE)], font(F_BLACK, 110), shadow=0.8))
SPR_HEAD2 = fit(text_sprite([('BRAIN', YEL)], font(F_BLACK, 150), shadow=0.8))
SPR_PART4 = fit(text_sprite([('PART 4: ', WHITE), ('THE MUSCLES', YEL)], font(F_BLACK, 74)))
SPR_FOLLOW = fit(text_sprite([('FOLLOW FOR PART 4', (10, 14, 24))], font(F_BLACK, 54), shadow=0))
SPR_QM = text_sprite([('?', WHITE)], font(F_BLACK, 84), stroke=5, shadow=0.6)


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


# ------------------------------------------------------------------ A: intro (brain, 2 % of the weight, 20 % of the energy)
IB = Xf(540, 815, 0.86)
PIE_LX, PIE_RX, PIE_Y, PIE_R0 = 290, 790, 1188, 92
E_PATH = Path(smooth_open([(PIE_RX - 10, PIE_Y - PIE_R0 - 16), (PIE_RX - 30, 1050), (700, 960), (610, 880)], 2))


def pie(img, glow, cx, cy, r, frac, col, k=1.0, hl=0.0):
    circle(img, cx, cy, r + 10, C3(DARK, k))
    circle(img, cx, cy, r, C3(PIE_BG, k))
    if frac > 0.001:
        a0 = -math.pi / 2
        n = max(3, int(90 * frac) + 3)
        pts = [(cx, cy)] + [tuple(p) for p in arc(cx, cy, r, a0, a0 + 2 * math.pi * frac, n)]
        poly(img, pts, C3(col, k))
    circle(img, cx, cy, r + 10, C3(M_MID, k), th=5)
    if hl > 0.01:
        circle(glow, cx / 2, cy / 2, (r + 16) / 2, C3(col, 0.8 * hl * k), th=7, s=1.0)


def scene_intro(img, glow, t):
    ke = ramp(t, BURNS_A - 0.1, 0.4)
    tau = t + 1.4 * ramp_int(t, WHAT_A - 0.2, 0.6)
    gb = 0.35 + 0.35 * pop_k(t, BRAIN_A, 0.7) + 0.35 * ke + 0.3 * ramp(t, WHAT_A - 0.2, 0.4)
    draw_brain(img, glow, IB, glow_k=min(1.0, gb) * (0.75 + 0.25 * math.sin(t * 6)))
    brain_sparks(img, glow, IB, tau)
    if ke > 0.01:                                           # energy flows from the pie into the brain
        dots_along(img, glow, E_PATH, t - BURNS_A, 300, 9, YEL, ke, r=9)
    f2 = 0.02 * eramp(t, P2_A - 0.05, 0.35)
    f20 = 0.20 * eramp(t, P20_A - 0.05, 0.45)
    pie(img, glow, PIE_LX, PIE_Y, PIE_R0, f2, ROSE, hl=max(pop_k(t, P2_A, 0.8), 0.35 * ramp(t, P2_A, 0.3)))
    pie(img, glow, PIE_RX, PIE_Y, PIE_R0, f20, YEL, hl=max(pop_k(t, P20_A, 0.8), 0.6 * ke * (0.7 + 0.3 * math.sin(t * 7))))
    for x, t0, txt, col in ((PIE_LX, P2_A, '2%', WHITE), (PIE_RX, P20_A, '20%', YEL)):
        if t < t0 - 0.05:
            blit(img, SPR_QM, x, PIE_Y + 4, scale=1 + 0.06 * math.sin(t * 6 + x))
        else:
            blit(img, num_sprite(txt, col, 70), x, PIE_Y + 4, scale=1 + 0.3 * pop_k(t, t0, 0.4))
    blit(img, sm('BODY WEIGHT', M_HI), PIE_LX, PIE_Y + PIE_R0 + 50)
    blit(img, sm('ENERGY USE', M_HI), PIE_RX, PIE_Y + PIE_R0 + 50)
    blit(img, sm('BRAIN', ROSE, 26), PIE_LX + 62, PIE_Y - PIE_R0 - 34, opacity=ramp(t, P2_A, 0.3))
    blit(img, sm('BRAIN', YEL, 26), PIE_RX + 92, PIE_Y - PIE_R0 - 14, opacity=ramp(t, P20_A, 0.3))
    if t >= WHAT_A - 0.15:
        k = ease_out3(ramp(t, WHAT_A - 0.15, 0.3)) * (1 - ramp(t, PART_S - 0.3, 0.25))
        blit(img, BIG_POWER, 540, 528, opacity=k, scale=1.4 - 0.4 * k + 0.04 * math.sin(t * 9))


def scene_title(img, glow, t):
    k = ease_out3((t - PART_S + 0.1) / 0.3)
    blit(img, SPR_HEAD1, 540, 610, opacity=k, scale=2.0 - k)
    k2 = ease_out3((t - PART_S - 0.15) / 0.3)
    blit(img, SPR_HEAD2, 540, 770, opacity=k2, scale=2.0 - k2)
    X = Xf(540, 1110, 0.62)
    draw_brain(img, glow, X, glow_k=0.55 + 0.3 * math.sin(t * 5))
    brain_sparks(img, glow, X, t * 1.3)


# ------------------------------------------------------------------ B: 86 billion neurons (a field of nerve cells talking)
def build_field(n=24, seed=4):
    rng = np.random.default_rng(seed)
    pts, tries = [(0.0, 0.0)], 0
    while len(pts) < n and tries < 40000:
        tries += 1
        q = (float(rng.uniform(-480, 480)), float(rng.uniform(-330, 330)))
        if all(math.dist(q, p) > 150 for p in pts):
            pts.append(q)
    cells = []
    for i, p in enumerate(pts):
        den = []
        for j in range(5):
            a = rng.uniform(0, 2 * math.pi)
            L = rng.uniform(26, 42)
            q = (p[0] + L * math.cos(a), p[1] + L * math.sin(a))
            den.append([p, q])
            for sg in (-1, 1):
                b = a + sg * 0.5
                den.append([q, (q[0] + 0.55 * L * math.cos(b), q[1] + 0.55 * L * math.sin(b))])
        cells.append(dict(p=p, r=float(rng.uniform(12, 17)), den=den))
    P_ = np.asarray(pts)
    edges = set()
    for i in range(len(pts)):
        d = np.linalg.norm(P_ - P_[i], axis=1)
        for j in np.argsort(d)[1:3]:
            edges.add((min(i, int(j)), max(i, int(j))))
    edges = sorted(edges)
    paths = [Path(smooth_open([pts[i], ((pts[i][0] + pts[j][0]) / 2 + 0.18 * (pts[j][1] - pts[i][1]),
                                       (pts[i][1] + pts[j][1]) / 2 - 0.18 * (pts[j][0] - pts[i][0])), pts[j]], 2))
             for i, j in edges]
    return cells, edges, paths


FIELD, F_EDGES, F_PATHS = build_field()
_r3 = np.random.default_rng(21)
F_PH = _r3.uniform(0, 1, len(F_EDGES))
F_PER = _r3.uniform(0.8, 1.5, len(F_EDGES))
F_DIR = _r3.integers(0, 2, len(F_EDGES))


def field_xf(t):
    z = 0.72 + 0.28 * eramp(t, T['B'] - 0.2, 0.9)
    return Xf(540, 985, z)


def scene_neurons(img, glow, t):
    X = field_xf(t)
    s = X.s
    for P_ in F_PATHS:
        fline(img, X(P_.p), C3(NEU_D), max(2, 5 * s))
    for c in FIELD:
        for a, b in c['den']:
            (x0, y0), (x1, y1) = X.pt(*a), X.pt(*b)
            line(img, x0, y0, x1, y1, C3(NEU), max(2, 5 * s))
    for c in FIELD:
        x, y = X.pt(*c['p'])
        circle(img, x, y, (c['r'] + 3) * s, C3(NEU_D))
        circle(img, x, y, c['r'] * s, C3(NEU))
        circle(img, x, y, c['r'] * 0.42 * s, C3(NEU_D))
    tau = (t - T['B']) + 1.6 * ramp_int(t, NEVER_B - 0.2, 0.5)
    for e, P_ in enumerate(F_PATHS):                         # neurons "talking": pulses along the connections
        f = (tau / F_PER[e] + F_PH[e]) % 1.0
        if f < 0.45:
            q = f / 0.45
            q = q if F_DIR[e] else 1 - q
            x, y = X(P_.at(q))[0]
            spark(img, glow, x, y, 8 * max(0.7, s))
    kn = ramp(t, NEURONS_B - 0.1, 0.25)                      # one neuron highlighted
    if kn > 0.01:
        x, y = X.pt(*FIELD[0]['p'])
        for j in range(2):
            f = ((t - NEURONS_B) * 1.1 + j * 0.5) % 1.0
            circle(img, x, y, 26 + 60 * f, C3(YEL, (1 - f) * kn), th=4)
        circle(glow, x / 2, y / 2, 30, C3(YEL, 0.7 * kn), s=1.0)
    kc = ramp(t, N86_B - 0.35, 0.25)
    if kc > 0.01:
        f = ease_out3(ramp(t, N86_B - 0.35, BILLION_B + 0.35 - N86_B))
        v = int(round(86 * f))
        blit(img, num_sprite(f'{v} BILLION', WHITE, 100), 540, 535, opacity=kc, scale=1 + 0.1 * pop_k(t, BILLION_B + 0.3, 0.4))
    seq_text(img, t, [(NERVE_B, NEURONS_B, tx('NERVE CELLS', NEU_HI)), (NEURONS_B, NEVER_B, tx('= NEURONS', YEL)),
                      (NEVER_B, T['C'] + 0.2, tx('NEVER STOP TALKING', WHITE))], y=625)


# ------------------------------------------------------------------ C-D: one neuron (dendrites, cell body, axon, pulse)
SOMA, SOMA_R = (-300.0, 0.0), 62.0


def build_dend(seed=7):
    rng = np.random.default_rng(seed)
    out = []

    def rec(p, ang, L, w, g, par):
        q = (p[0] + L * math.cos(ang), p[1] + L * math.sin(ang))
        out.append(dict(p0=p, p1=q, w=w, g=g, par=par))
        me = len(out) - 1
        if g >= 3:
            return
        for sg in (-1, 1):
            rec(q, ang + sg * math.radians(rng.uniform(22, 36)), L * rng.uniform(0.62, 0.74), w * 0.68, g + 1, me)
    for a, L in ((74, 50), (106, 70), (138, 78), (170, 82), (198, 82), (230, 78), (262, 70), (290, 50)):
        ar = math.radians(a + rng.uniform(-5, 5))
        p0 = (SOMA[0] + (SOMA_R - 8) * math.cos(ar), SOMA[1] + (SOMA_R - 8) * math.sin(ar))
        rec(p0, ar, L, 17.0, 1, -1)
    return out


DEND = build_dend()


def dend_path(i):
    pts = [DEND[i]['p1']]
    while i >= 0:
        pts.append(DEND[i]['p0'])
        i = DEND[i]['par']
    pts.append(SOMA)
    return Path(pts)


TIPS = [i for i, d in enumerate(DEND) if d['g'] == 3]
TIP_PATHS = [dend_path(i) for i in TIPS[::2]]
AX0, AX1 = -244.0, 300.0
_ax = np.linspace(AX0, AX1, 64)
AXON_P = np.stack([_ax, 9 * np.sin((_ax - AX0) / (AX1 - AX0) * 2 * math.pi)], 1)
TERM_END = [(392.0, -84.0), (426.0, 0.0), (392.0, 84.0)]
TERM_BR = [smooth_open([(AX1, 0.0), (AX1 + 44, e[1] * 0.45), e], 2) for e in TERM_END]
TERM_MID = TERM_END[1]
MYELIN = []
_x = -214.0
for _i in range(5):
    MYELIN.append(AXON_P[(AXON_P[:, 0] >= _x) & (AXON_P[:, 0] <= _x + 84)])
    _x += 84 + 18
P_AXON = Path(np.concatenate([[(SOMA[0] + 30, 0.0)], AXON_P, TERM_BR[1][1:]]))
P_AXT = [Path(np.concatenate([AXON_P[-6:], br[1:]])) for br in TERM_BR]
CELL_X = Xf(560, 1010, 1.0)


def cell_xf(t):
    """zoom into the middle axon terminal at 'At the end'"""
    e = eramp(t, T['E'] - 0.1, SYN_S + 0.1 - T['E'])
    z = 1 + 2.4 * e
    fx, fy = CELL_X.pt(*TERM_MID)
    gx, gy = fx + (420 - fx) * e, fy
    return Xf(gx + (CELL_X.cx - fx) * z, gy + (CELL_X.cy - fy) * z, CELL_X.s * z)


def draw_cell(img, glow, X, dend_glow=0.0, axon_glow=0.0, soma_glow=0.0, term_glow=0.0):
    s = X.s
    for d in DEND:
        (x0, y0), (x1, y1) = X.pt(*d['p0']), X.pt(*d['p1'])
        line(img, x0, y0, x1, y1, C3(NEU_D), d['w'] * s + 5)
    for d in DEND:
        (x0, y0), (x1, y1) = X.pt(*d['p0']), X.pt(*d['p1'])
        line(img, x0, y0, x1, y1, C3(NEU), d['w'] * s)
        circle(img, x1, y1, d['w'] * s / 2, C3(NEU))
        if dend_glow > 0:
            line(glow, x0 / 2, y0 / 2, x1 / 2, y1 / 2, C3(YEL, dend_glow), max(2, d['w'] * s / 3))
    ax = X(AXON_P)
    fline(img, ax, C3(NEU_D), 15 * s + 5)
    fline(img, ax, C3(NEU), 15 * s)
    for br, e in zip(TERM_BR, TERM_END):
        fline(img, X(br), C3(NEU_D), 12 * s + 5)
        fline(img, X(br), C3(NEU), 12 * s)
        x, y = X.pt(*e)
        circle(img, x, y, 21 * s + 2.5, C3(NEU_D))
        circle(img, x, y, 21 * s, C3(NEU))
        if term_glow > 0:
            circle(glow, x / 2, y / 2, 22 * s, C3(YEL, term_glow), s=1.0)
    for seg in MYELIN:
        p = X(seg)
        fline(img, p, C3(MYEL_D), 36 * s + 5)
        for q in (p[0], p[-1]):
            circle(img, q[0], q[1], (36 * s + 5) / 2, C3(MYEL_D))
        fline(img, p, C3(MYEL), 36 * s)
        for q in (p[0], p[-1]):
            circle(img, q[0], q[1], 18 * s, C3(MYEL))
        fline(img, p + np.array([0, -8 * s]), C3(WHITE), max(2, 5 * s))
    if axon_glow > 0:
        fline(glow, ax / 2, C3(YEL, axon_glow), max(3, 12 * s))
    poly(img, [X.pt(-262, -30), X.pt(-226, -9), X.pt(-226, 9), X.pt(-262, 30)], C3(NEU))
    x, y = X.pt(*SOMA)
    circle(img, x, y, (SOMA_R + 3) * s, C3(NEU_D))
    circle(img, x, y, SOMA_R * s, C3(NEU))
    circle(img, x - 18 * s, y - 20 * s, 20 * s, C3(NEU_HI))
    circle(img, x + 4 * s, y + 4 * s, 24 * s, C3(NEU_D))
    circle(img, x + 8 * s, y, 8 * s, C3(mixc(NEU_D, (0, 0, 0), 0.3)))
    if soma_glow > 0:
        circle(glow, x / 2, y / 2, (SOMA_R + 8) * s / 2, C3(YEL, soma_glow), th=8, s=1.0)


def pulse_dot(img, glow, x, y, s, k=1.0, r=17):
    circle(glow, x / 2, y / 2, r * 1.8 * s, C3(YEL, k), s=1.0)
    circle(img, x, y, r * s, C3(YEL, k))
    circle(img, x, y, r * 0.5 * s, C3(WHITE, k))


def zigzag(img, glow, x, y, r, t, k=1.0, n=3):
    for j in range(n):
        a0 = j * 2 * math.pi / n + t * 3
        pts = [(x + (r + 14 * (i % 2)) * math.cos(a0 + 0.22 * i), y + (r + 14 * (i % 2)) * math.sin(a0 + 0.22 * i)) for i in range(6)]
        polyline(img, pts, C3(YEL, k), 4)
        fline(glow, np.asarray(pts) / 2, C3(YEL, 0.7 * k), 3)


def scene_cell(img, glow, t):
    X = cell_xf(t)
    s = X.s
    dg = 0.7 * win(t, BRANCH_C, ONE_C, 0.25) * (0.7 + 0.3 * math.sin(t * 8))
    ag = 0.7 * win(t, WIRE_C - 0.3, SENDS_C + 0.4, 0.25) * (0.7 + 0.3 * math.sin(t * 8))
    sg = 0.6 * win(t, SIGNALS_C, AXON_C, 0.3) + 0.8 * win(t, ELEC_D - 0.2, PULSE_D + 0.3, 0.2)
    draw_cell(img, glow, X, dend_glow=dg, axon_glow=ag, soma_glow=sg, term_glow=0.6 * win(t, T['E'], SYN_S, 0.2))
    # incoming signals along the dendrites (to the cell body)
    ki = win(t, PICK_C, ONE_C + 0.4, 0.25)
    if ki > 0.01:
        for j, P_ in enumerate(TIP_PATHS):
            u = ((t - PICK_C) * 1.3 + j * 0.27) % 1.0
            x, y = X(P_.at(u))[0]
            q = ki * min(1.0, 5 * u, 5 * (1 - u))
            circle(img, x, y, 9 * s * q + 1, C3(O2C))
            circle(glow, x / 2, y / 2, 8 * s * q, C3(O2C, 0.7 * q), s=1.0)
    # signal sent on down the axon ("sends them on")
    if SENDS_C - 0.2 <= t < ELEC_D - 0.3:
        for n in range(3):
            u = (t - SENDS_C + 0.2 - n * 0.8) / 0.75
            if 0 <= u <= 1:
                x, y = X(P_AXON.at(u))[0]
                pulse_dot(img, glow, x, y, s, 0.85, 13)
    # D: the electrical pulse builds up at the cell body, then races down the axon
    if ELEC_D - 0.2 <= t < PULSE_D + 0.1:
        x, y = X.pt(-235, 0)
        zigzag(img, glow, x, y, 30 * s, t, ramp(t, ELEC_D - 0.2, 0.2))
    if t >= PULSE_D - 0.1:
        per = 0.95
        n0 = int((t - PULSE_D + 0.1) // per)
        for n in range(max(0, n0 - 1), n0 + 1):
            tp = PULSE_D - 0.1 + n * per
            u = (t - tp) / 0.7
            if 0 <= u <= 1:
                x, y = X(P_AXON.at(u))[0]
                for j in range(1, 5):
                    xt, yt = X(P_AXON.at(max(0.0, u - 0.035 * j)))[0]
                    circle(img, xt, yt, (15 - 2.5 * j) * s, C3(YEL, 0.75 - 0.15 * j))
                pulse_dot(img, glow, x, y, s)
    # speed readout: up to 270 mph
    kv = win(t, RACING_D, T['E'] - 0.15, 0.25)
    if kv > 0.01:
        f = ease_out3(ramp(t, RACING_D, N270_D + 0.25 - RACING_D))
        v = int(round(270 * f))
        blit(img, sm('UP TO', M_HI, 30), 540, 600, opacity=kv)
        blit(img, num_sprite(f'{v} MPH', YEL if v >= 270 else WHITE, 90), 540, 668, opacity=kv,
             scale=1 + 0.15 * pop_k(t, N270_D + 0.25, 0.4))
        blit(img, sm('= 120 METERS PER SECOND', M_LIGHT, 24), 540, 738, opacity=kv * ramp(t, N270_D + 0.2, 0.3))


# ------------------------------------------------------------------ E: the synapse (gap, chemical messengers)
def _pre_poly():
    cx, r = -150.0, 165.0
    a_t = math.acos((-42 - cx) / r)
    pts = [(-640, -80)]
    a_join = math.atan2(-80, -math.sqrt(r * r - 80 * 80))
    pts += [(cx + r * math.cos(a), r * math.sin(a)) for a in np.linspace(a_join, -a_t, 28)]
    pts += [(-42, r * math.sin(a_t) * y) for y in np.linspace(-1, 1, 9)]
    pts += [(cx + r * math.cos(a), r * math.sin(a)) for a in np.linspace(a_t, -a_join, 28)]
    pts += [(-640, 80)]
    return np.asarray(pts)


PRE = _pre_poly()
POST = chaikin(np.asarray([(42, -150), (42, 150), (52, 196), (90, 232), (130, 238), (660, 238), (660, -238), (130, -238),
                          (90, -232), (52, -196)], np.float64), 2)
POST[:, 0] = np.maximum(POST[:, 0], 42)
VES = [(-110, -62), (-100, 12), (-112, 84), (-185, -40), (-200, 46), (-262, 2), (-170, 118)]
RELEASE = VES[:3]
RECEPT_Y = [-112, -70, -28, 14, 56, 98]
_r4 = np.random.default_rng(5)
NT = [(RELEASE[i % 3], RECEPT_Y[_r4.integers(0, 6)], _r4.uniform(0, 2 * math.pi), _r4.uniform(-0.12, 0.12)) for i in range(15)]


def syn_xf(t):
    e = eramp(t, SYN_S - 0.15, 0.55)
    return Xf(420 + 120 * e, 1010 - 10 * e, 0.4 + 0.6 * e)


def scene_synapse(img, glow, t):
    X = syn_xf(t)
    s = X.s
    post_on = ramp(t, ACROSS_E - 0.15, 0.3)
    fpoly(img, X(POST), C3(mixc(NEU, NEU_HI, 0.25 * post_on)))
    fline(img, X(POST), C3(NEU_D), 5 * s + 1, closed=True)
    fpoly(img, X(PRE), C3(NEU))
    fline(img, X(PRE), C3(NEU_D), 5 * s + 1, closed=True)
    (gx, gy) = X.pt(0, 0)
    # receptors on the next cell
    bound = ramp(t, ACROSS_E - 0.3, 0.3)
    for j, ry in enumerate(RECEPT_Y):
        x0, y0 = X.pt(42, ry)
        polyline(img, [(x0 - 18 * s, y0 - 15 * s), (x0 + 2 * s, y0 - 15 * s), (x0 + 2 * s, y0 + 15 * s), (x0 - 18 * s, y0 + 15 * s)],
                 C3(mixc(M_HI, GREEN, bound)), max(3, 7 * s))
        if bound > 0.01:
            circle(glow, x0 / 2, y0 / 2, 14 * s, C3(GREEN, 0.7 * bound * (0.6 + 0.4 * math.sin(t * 9 + j))), s=1.0)
    # vesicles (bubbles full of chemical messengers)
    rel = eramp(t, CHEM_E - 0.15, 0.45)
    for i, (vx, vy) in enumerate(VES):
        if i < 3:
            vx = vx + (-42 - 26 - vx) * rel
            op = eramp(t, CHEM_E + 0.25, 0.3)
        else:
            op = 0.0
        x, y = X.pt(vx, vy + 3 * math.sin(t * 2 + i))
        r = 27 * s
        if op < 0.98:
            circle(img, x, y, r + 2, C3(MYEL_D))
            circle(img, x, y, r, C3(mixc(NEU, MYEL, 0.55)))
            for j in range(5):
                a = j * 2 * math.pi / 5 + t * 0.8 + i
                circle(img, x + 11 * s * math.cos(a), y + 11 * s * math.sin(a), 6 * s * (1 - op), C3(GREEN))
        else:
            fline(img, arc(x, y, r, math.pi * 0.6, math.pi * 1.4, 10), C3(MYEL_D), max(2, 4 * s))
    # chemical messengers drift across the gap and dock on the receptors
    if t >= CHEM_E + 0.25:
        for (vx, vy), ry, ph, dy in NT:
            f = ease_io(ramp(t, CHEM_E + 0.3 + 0.6 * abs(dy) * 4, CARRY_E + 0.45 - CHEM_E))
            x0, y0 = -40.0, vy + 40 * dy
            x1, y1 = 33.0, ry
            jx = 10 * math.sin(t * 7 + ph) * (1 - f)
            jy = 16 * math.sin(t * 5 + ph * 2) * (1 - f) * min(1.0, 4 * f)
            x, y = X.pt(x0 + (x1 - x0) * f + jx, y0 + (y1 - y0) * f + jy)
            circle(img, x, y, 7 * s + 1, C3(GREEN))
            circle(glow, x / 2, y / 2, 6 * s, C3(GREEN, 0.6), s=1.0)
    # the electrical pulse arrives ... and can't jump the gap
    if PULSE_E - 0.6 <= t < CHEM_E + 0.2:
        u = ramp(t, PULSE_E - 0.6, 0.55)
        px = -640 + (-70 + 640) * ease_out3(u)
        if t > CANT_E:
            px = -70 + 10 * math.sin((t - CANT_E) * 22) * math.exp(-(t - CANT_E) * 2.5)
        x, y = X.pt(px, 0)
        pulse_dot(img, glow, x, y, s * (1.6 - 0.5 * ramp(t, CANT_E, 0.2)), (1 - 0.35 * ramp(t, CANT_E, 0.2)) * (1 - ramp(t, CHEM_E, 0.2)))
    kx = win(t, CANT_E, CHEM_E + 0.1, 0.2)
    if kx > 0.01:
        red_x(img, gx, gy, 26 * s, kx)
        chip(img, 540, 1262, tx("CAN'T JUMP THE GAP", WHITE, 40), RED, kx, pop_k(t, CANT_E, 0.35))
    # the next cell fires
    if t >= ACROSS_E - 0.15:
        u = ramp(t, ACROSS_E - 0.15, 0.7)
        x, y = X.pt(60 + 580 * u, 0)
        pulse_dot(img, glow, x, y, s * 1.6, 1 - ramp(t, ACROSS_E + 0.45, 0.25))
        fline(glow, X(POST) / 2, C3(YEL, 0.5 * post_on * (1 - ramp(t, ACROSS_E + 0.8, 0.5))), 8, closed=True)
    # gap marker
    kg = win(t, GAP_E, CANT_E, 0.25)
    if kg > 0.01:
        for sd in (-1, 1):
            x0, y0 = X.pt(sd * 42, -150)
            x1, y1 = X.pt(sd * 42, 150)
            line(glow, x0 / 2, y0 / 2, x1 / 2, y1 / 2, C3(YEL, 0.8 * kg), 4)
        arrow(img, gx - 4, gy - 190 * s, gx - 40 * s, gy - 190 * s, C3(YEL, kg), 6, 16)
        arrow(img, gx + 4, gy - 190 * s, gx + 40 * s, gy - 190 * s, C3(YEL, kg), 6, 16)


# ------------------------------------------------------------------ chain: signal path (persistent progress row, C-E)
CHAIN = ['DENDRITES', 'AXON', 'PULSE', 'SYNAPSE', 'NEXT CELL']
CH_COL = [O2C, YEL, YEL, GREEN, YEL]
CH_LBL_T = [BRANCH_C, AXON_C, PULSE_D, GAP_E, ACROSS_E - 0.3]
CH_VALS = [[(PICK_C, 'IN', O2C)], [(SENDS_C, 'OUT', YEL)], [(N270_D + 0.25, '270 MPH', YEL)],
           [(GAP_E + 0.2, 'GAP', WHITE), (CHEM_E, 'CHEMICALS', GREEN)], [(ACROSS_E, 'FIRES', YEL)]]
CH_X = [120, 330, 540, 750, 960]
CH_Y = 522
CH_LSPR = [text_sprite([(a, M_LIGHT)], font(F_XBOLD, 22), tracking=2, shadow=0.3) for a in CHAIN]
CH_T0, CH_T1 = T['C'] - 0.15, T['F'] - 0.15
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
    out = []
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
                out.append((x, c, pop))
    return out


# ------------------------------------------------------------------ F: a network with trillions of connections
NET_W, NET_H = 1000.0, 820.0


def build_net(n=64, seed=12):
    rng = np.random.default_rng(seed)
    pts, tries = [(0.0, 0.0)], 0
    while len(pts) < n and tries < 40000:
        tries += 1
        q = (float(rng.uniform(-NET_W / 2, NET_W / 2)), float(rng.uniform(-NET_H / 2, NET_H / 2)))
        if all(math.dist(q, p) > 82 for p in pts):
            pts.append(q)
    P_ = np.asarray(pts)
    edges = []
    for i in range(len(P_)):
        for j in range(len(P_)):
            for ox in (-1, 0, 1):
                for oy in (-1, 0, 1):
                    if (ox, oy) == (0, 0) and j <= i:
                        continue
                    if (ox, oy) != (0, 0) and (ox, oy) < (0, 0):
                        continue
                    q = P_[j] + (ox * NET_W, oy * NET_H)
                    if np.linalg.norm(q - P_[i]) < 150:
                        edges.append((i, j, ox, oy))
    return P_, edges


NET_P, NET_E = build_net()
HUB_ORDER = list(np.argsort(np.linalg.norm(NET_P, axis=1))[1:])
_r5 = np.random.default_rng(31)
NE_PH = _r5.uniform(0, 1, len(NET_E))
NE_PER = _r5.uniform(0.7, 1.6, len(NET_E))
NET_TOP, NET_BOT = 452, 1408


def net_z(t):
    return 1.0 - 0.6 * eramp(t, OVER_F - 0.2, CONN_F + 0.4 - OVER_F)


def scene_network(img, glow, t):
    z = net_z(t)
    cx, cy = 540.0, 960.0
    layer = img.copy()
    gl = np.zeros_like(glow)
    ke = ramp(t, OVER_F - 0.3, 0.6)                          # all the other connections fade in
    act = 0.25 + 0.75 * ramp(t, SIGNALING_F - 0.2, 0.5)
    tau = (t - T['F']) + 1.2 * ramp_int(t, SIGNALING_F - 0.2, 0.6)
    nt = int(math.ceil((W / 2) / (NET_W * z))) + 1
    mt = int(math.ceil((H / 2) / (NET_H * z))) + 1
    tiles = [(a, b) for a in range(-nt, nt + 1) for b in range(-mt, mt + 1)]
    if ke > 0.01:
        col = C3(mixc(DARK, NEU_D, 0.25 + 0.75 * ke))
        for (a, b) in tiles:
            ox0, oy0 = cx + a * NET_W * z, cy + b * NET_H * z
            for e, (i, j, ox, oy) in enumerate(NET_E):
                x0, y0 = ox0 + NET_P[i][0] * z, oy0 + NET_P[i][1] * z
                x1, y1 = ox0 + (NET_P[j][0] + ox * NET_W) * z, oy0 + (NET_P[j][1] + oy * NET_H) * z
                if max(y0, y1) < NET_TOP - 20 or min(y0, y1) > NET_BOT + 20 or max(x0, x1) < -20 or min(x0, x1) > W + 20:
                    continue
                line(layer, x0, y0, x1, y1, col, max(1.5, 3 * z))
                if True:
                    f = (tau / NE_PER[e] + NE_PH[e]) % 1.0
                    if f < 0.3 * act and ke > 0.3:
                        q = f / (0.3 * act)
                        x, y = x0 + (x1 - x0) * q, y0 + (y1 - y0) * q
                        circle(layer, x, y, max(3, 6 * z), C3(YEL, ke))
                        circle(gl, x / 2, y / 2, max(3, 7 * z), C3(YEL, 0.8 * ke), s=1.0)
    # one neuron links to thousands of others (hub connections grow out)
    kh = 1 - 0.55 * ke
    nh = len(HUB_ORDER)
    for r, j in enumerate(HUB_ORDER):
        t0 = LINKS_F - 0.1 + (OTHERS_F + 0.2 - LINKS_F) * (r / nh) ** 0.8
        g = eramp(t, t0, 0.3)
        if g <= 0.01:
            continue
        x0, y0 = cx, cy
        x1, y1 = cx + NET_P[j][0] * z * g, cy + NET_P[j][1] * z * g
        line(layer, x0, y0, x1, y1, C3(mixc(NEU, YEL, 0.35), kh), max(1.5, 3 * z))
        f = ((t - t0) * 1.4) % 1.0
        if g > 0.99:
            circle(layer, x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, max(3, 5 * z), C3(YEL, kh))
    for (a, b) in tiles:
        ox0, oy0 = cx + a * NET_W * z, cy + b * NET_H * z
        for i, (px, py) in enumerate(NET_P):
            x, y = ox0 + px * z, oy0 + py * z
            if y < NET_TOP - 20 or y > NET_BOT + 20 or x < -20 or x > W + 20:
                continue
            if (a, b) != (0, 0) and ke < 0.02:
                continue
            kk = 1.0 if (a, b) == (0, 0) else ke
            r = (24 if (i == 0 and (a, b) == (0, 0)) else 10) * z
            circle(layer, x, y, r + 2.5, C3(mixc(DARK, NEU_D, kk)))
            circle(layer, x, y, r, C3(mixc(DARK, NEU, kk)))
    hx, hy = cx, cy
    circle(gl, hx / 2, hy / 2, 26 * z, C3(YEL, 0.6 * (1 - ke) * ramp(t, LINKS_F - 0.2, 0.3)), s=1.0)
    img[NET_TOP:NET_BOT] = layer[NET_TOP:NET_BOT]
    glow[NET_TOP // 2:NET_BOT // 2] = cv2.add(glow[NET_TOP // 2:NET_BOT // 2], gl[NET_TOP // 2:NET_BOT // 2])
    # texts + counter
    seq_text(img, t, [(LINKS_F, OVER_F - 0.15, tx('1 NEURON → THOUSANDS', WHITE, 52))], y=535)
    kc = ramp(t, OVER_F - 0.25, 0.25)
    if kc > 0.01:
        f = ease_out3(ramp(t, OVER_F - 0.25, CONN_F + 0.3 - OVER_F))
        v = int(round(100 * f))
        lbl = f'{v} TRILLION' + ('+' if v >= 100 else '')
        blit(img, num_sprite(lbl, YEL if v >= 100 else WHITE, 92), 540, 535, opacity=kc, scale=1 + 0.12 * pop_k(t, CONN_F + 0.3, 0.4))
        blit(img, tx('CONNECTIONS', WHITE, 46), 540, 615, opacity=kc * ramp(t, CONN_F - 0.1, 0.25))
    # where the energy goes: most of it powers the signaling
    kb = ramp(t, ALL_F - 0.15, 0.3)
    if kb > 0.01:
        y0, y1 = 1236, 1356
        rrect(img, 120, y0, 960, y1, 24, C3(DARK, 0.92 * kb))
        rrect_outline(img, 120, y0, 960, y1, 24, C3(M_DARK, kb), 3)
        blit(img, sm("YOUR BRAIN'S ENERGY", M_HI, 26), 540, y0 + 28, opacity=kb)
        bx0, bx1, by = 160, 920, y0 + 78
        rrect(img, bx0, by - 22, bx1, by + 22, 12, C3((52, 62, 82), kb))
        fm = 0.68 * eramp(t, MOST_F - 0.15, 0.7)
        if fm > 0.01:
            rrect(img, bx0, by - 22, bx0 + (bx1 - bx0) * fm, by + 22, 12, C3(YEL, kb))
            circle(glow, (bx0 + (bx1 - bx0) * fm) / 2, by / 2, 20, C3(YEL, 0.6 * pop_k(t, MOST_F + 0.5, 0.6)), s=1.0)
        ks = ramp(t, MOST_F + 0.2, 0.3) * kb
        blit(img, sm('MOST: SIGNALING', (40, 30, 8), 26), bx0 + (bx1 - bx0) * 0.34, by + 1, opacity=ks)
        blit(img, sm('OTHER', M_HI, 22), bx0 + (bx1 - bx0) * 0.84, by + 1, opacity=ks)


# ------------------------------------------------------------------ G: different areas, different jobs (side view)
GB = Xf(540, 925, 1.2)
L_FRONT = np.asarray([(40, -330), (30, -238), (5, -170), (22, -100), (-8, -30), (-10, 8), (-80, 18), (-150, 30), (-215, 55),
                      (-345, 75), (-345, -330)], np.float64)
L_PAR = np.asarray([(40, -330), (30, -238), (5, -170), (22, -100), (-8, -30), (-10, 8), (80, -22), (150, 8), (200, 58),
                    (188, -40), (212, -230), (225, -330)], np.float64)
L_TEMP = np.asarray([(-345, 75), (-215, 55), (-150, 30), (-80, 18), (-10, 8), (80, -22), (150, 8), (200, 58), (205, 220),
                     (-345, 220)], np.float64)
L_OCC = np.asarray([(225, -330), (212, -230), (188, -40), (200, 58), (205, 220), (360, 220), (360, -330)], np.float64)
LOBES = [('front', L_FRONT, YEL), ('par', L_PAR, GREEN), ('temp', L_TEMP, ORANGE), ('occ', L_OCC, CYAN)]
EYE_L = (-345.0, 40.0)
P_VIS = Path(smooth_open([(-318, 40), (-210, 70), (-60, 62), (90, 30), (200, -10), (262, -40)], 2))


def draw_brain_regions(img, glow, X, tint, k=1.0):
    """side-view brain with tinted lobes. tint: name -> 0..1 (front, par, temp, occ, cb, stem)"""
    s = X.s
    cst = mixc(BRAIN_L, ROSE, 0.75 * tint.get('stem', 0))
    tube(img, X(STEM), 54 * s, cst, k)
    if tint.get('stem', 0) > 0.01:
        fline(glow, X(STEM) / 2, C3(ROSE, 0.8 * tint['stem']), 18 * s)
    ce = X(ell(*CEREB_C, *CEREB_R))
    fpoly(img, ce, C3(mixc(BRAIN_L, VIOLET, 0.75 * tint.get('cb', 0)), k))
    fline(img, ce, C3(BRAIN_D, k), 4 * s + 1, closed=True)
    for c in CEREB_LINES:
        fline(img, X(c), C3(BRAIN_D, k), max(2, 4 * s))
    if tint.get('cb', 0) > 0.01:
        fline(glow, ce / 2, C3(VIOLET, 0.9 * tint['cb']), 10, closed=True)
    out = X(BRAIN_OUT)
    fpoly(img, out, C3(BRAIN, k))
    x0, y0 = np.floor(out.min(0)).astype(int) - 4
    x1, y1 = np.ceil(out.max(0)).astype(int) + 4
    x0, y0, x1, y1 = max(0, x0), max(0, y0), min(W, x1), min(H, y1)
    if any(tint.get(nm, 0) > 0.01 for nm, _, _ in LOBES):
        bm = np.zeros((y1 - y0, x1 - x0), np.uint8)
        cv2.fillPoly(bm, [np.round((out - (x0, y0)) * SC).astype(np.int32)], 255, cv2.LINE_AA, SH)
        reg = img[y0:y1, x0:x1].astype(np.float32)
        for nm, poly_, col in LOBES:
            a = tint.get(nm, 0)
            if a <= 0.01:
                continue
            lm = np.zeros_like(bm)
            cv2.fillPoly(lm, [np.round((X(poly_) - (x0, y0)) * SC).astype(np.int32)], 255, cv2.LINE_AA, SH)
            m = (np.minimum(bm, lm).astype(np.float32) / 255.0)[..., None] * 0.62 * a * k
            reg = reg * (1 - m) + np.array(col, np.float32) * m
            gm = cv2.resize(m[..., 0], ((x1 - x0) // 2, (y1 - y0) // 2))[..., None]
            gy0, gx0 = y0 // 2, x0 // 2
            gsl = glow[gy0:gy0 + gm.shape[0], gx0:gx0 + gm.shape[1]]
            gsl[:] = np.clip(gsl.astype(np.float32) + gm[:gsl.shape[0], :gsl.shape[1]] * np.array(col, np.float32) * 0.35, 0, 255).astype(np.uint8)
        img[y0:y1, x0:x1] = reg.astype(np.uint8)
    for g in GYRI:
        fline(img, X(g), C3(BRAIN_D, k), max(2, 6 * s))
    fline(img, out, C3(BRAIN_D, k), 5 * s + 1, closed=True)


def checklist_icon(img, glow, x, y, s, k, t0, t):
    rrect(img, x - 46 * s, y - 58 * s, x + 46 * s, y + 58 * s, 10 * s, C3(WHITE, k))
    rrect(img, x - 18 * s, y - 68 * s, x + 18 * s, y - 50 * s, 5 * s, C3(M_MID, k))
    for j in range(3):
        yy = y - 26 * s + j * 30 * s
        line(img, x - 4 * s, yy, x + 32 * s, yy, C3(M_MID, k), max(2, 6 * s))
        if t >= t0 + 0.25 * j:
            q = ramp(t, t0 + 0.25 * j, 0.15)
            polyline(img, [(x - 34 * s, yy), (x - 26 * s, yy + 8 * s * q), (x - 26 * s + 16 * s * q, yy - 10 * s * q)], C3(GREEN, k), max(2, 6 * s))


def eye_icon(img, glow, x, y, s, k, t):
    a = np.linspace(0, math.pi, 20)
    top = np.stack([x - 46 * s * np.cos(a), y - 26 * s * np.sin(a)], 1)
    bot = np.stack([x + 46 * s * np.cos(a), y + 26 * s * np.sin(a)], 1)
    fpoly(img, np.concatenate([top, bot]), C3(WHITE, k))
    circle(img, x, y, 19 * s, C3(CYAN, k))
    circle(img, x, y, 9 * s, C3(DARK, k))
    circle(img, x - 5 * s, y - 6 * s, 4 * s, C3(WHITE, k))
    fline(img, np.concatenate([top, bot]), C3(M_MID, k), max(2, 4 * s), closed=True)


def balance_icon(img, glow, x, y, s, k, t, t0):
    ang = 0.32 * math.exp(-max(0.0, t - t0) * 2.2) * math.cos(max(0.0, t - t0) * 9) if t >= t0 else 0.32
    poly(img, [(x, y - 4 * s), (x - 26 * s, y + 40 * s), (x + 26 * s, y + 40 * s)], C3(M_HI, k))
    ca, sa = math.cos(ang), math.sin(ang)
    L = 110 * s
    line(img, x - L * ca, y - 6 * s - L * sa, x + L * ca, y - 6 * s + L * sa, C3(VIOLET, k), max(3, 12 * s))
    for sd in (-1, 1):
        circle(img, x + sd * L * ca, y - 22 * s + sd * L * sa, 16 * s, C3(VIOLET, k))
    if t >= t0:
        check_k = ramp(t, t0 + 0.9, 0.2) * k
        if check_k > 0.01:
            polyline(img, [(x + 120 * s, y - 52 * s), (x + 134 * s, y - 38 * s), (x + 160 * s, y - 70 * s)], C3(GREEN, check_k), max(3, 9 * s))


G_TXT = [(AREAS_G - 0.2, FRONT_G, tx('DIFFERENT AREAS, DIFFERENT JOBS', WHITE, 44)),
         (FRONT_G, BACK_G, tx('FRONT: PLANS & DECIDES', YEL, 50)),
         (BACK_G, CEREB_G, tx('BACK: WHAT YOU SEE', CYAN, 50)),
         (CEREB_G, STEM_G, tx('CEREBELLUM: BALANCE', VIOLET, 50)),
         (STEM_G, T['H'] + 0.2, tx('BRAINSTEM: BREATHING + HEART', ROSE, 46))]


def scene_regions(img, glow, t):
    X = GB
    over = win(t, AREAS_G - 0.05, FRONT_G - 0.1, 0.25)
    tint = {}
    for j, nm in enumerate(('front', 'par', 'temp', 'occ', 'cb', 'stem')):
        tint[nm] = over * ramp(t, AREAS_G - 0.05 + 0.14 * j, 0.2)
    pulse = 0.85 + 0.15 * math.sin(t * 7)
    tint['front'] = max(tint['front'], win(t, FRONT_G, BACK_G, 0.2) * pulse)
    tint['occ'] = max(tint['occ'], win(t, BACK_G, CEREB_G, 0.2) * pulse)
    tint['cb'] = max(tint['cb'], win(t, CEREB_G, STEM_G, 0.2) * pulse)
    tint['stem'] = max(tint['stem'], ramp(t, STEM_G - 0.1, 0.2) * pulse)
    draw_brain_regions(img, glow, X, tint)
    # front / back orientation
    blit(img, sm('← FRONT', M_LIGHT, 28), 122, 1338)
    blit(img, sm('BACK →', M_LIGHT, 28), 962, 1338)
    # front: plans and decides
    kf = win(t, FRONT_G, BACK_G, 0.25)
    if kf > 0.01:
        x, y = X.pt(-175, -95)
        checklist_icon(img, glow, x, y, 0.9, kf, PLANS_G, t)
    # back: vision travels from the eye to the back of the brain
    kv = win(t, BACK_G - 0.15, CEREB_G, 0.25)
    if kv > 0.01:
        ex, ey = X.pt(*EYE_L)
        eye_icon(img, glow, ex, ey, 0.95, kv, t)
        fl = Path(X(P_VIS.p))
        fline(img, fl.p, C3(mixc(DARK, CYAN, 0.6), kv), 5)
        dots_along(img, glow, fl, t - BACK_G, 520, 6, CYAN, kv, r=9, glow_k=0.9)
        x, y = X.pt(262, -40)
        circle(glow, x / 2, y / 2, 40, C3(CYAN, 0.6 * kv * ramp(t, BACK_G + 0.3, 0.3)), s=1.0)
    # cerebellum: balance
    kb = win(t, CEREB_G, STEM_G, 0.25)
    if kb > 0.01:
        balance_icon(img, glow, 912, 1238, 1.0, kb, t, BAL_G)
    # brainstem: breathing + heart rate (links to part 1 and part 2)
    ks = ramp(t, STEM_G - 0.1, 0.3)
    if ks > 0.01:
        sx, sy = X.pt(108, 262)
        hb = bump(((t - HEART_G) * 1.2) % 1.0, 0.25, 0.08) if t >= HEART_G - 0.2 else 0.0
        bl = 0.5 - 0.5 * math.cos(2 * math.pi * (t - BREATH_G) / 1.6) if t >= BREATH_G - 0.2 else 0.0
        for (hx, hy) in ((330, 1238), (480, 1238)):
            fline(img, np.asarray([(sx, sy), (sx - 40, sy + 8), (hx + 40, hy - 10)]), C3(mixc(DARK, ROSE, 0.7), ks), 4)
        draw_lung(img, glow, 330 - 34, 1238, 0.32, -1, breath=bl, k=ks * ramp(t, BREATH_G - 0.2, 0.25))
        draw_lung(img, glow, 330 + 34, 1238, 0.32, 1, breath=bl, k=ks * ramp(t, BREATH_G - 0.2, 0.25))
        mini_heart(img, glow, 480, 1232, 38, RED_B, ks * ramp(t, HEART_G - 0.2, 0.25), beat=hb)
    seq_text(img, t, G_TXT, y=530)


# ------------------------------------------------------------------ H: the wiring crosses over (figure seen from behind)
HEAD_C, HEAD_R = (540.0, 760.0), 150.0
SHO_L, SHO_R = (372.0, 1000.0), (708.0, 1000.0)
TORSO = chaikin([(332, 978), (748, 978), (724, 1180), (694, 1340), (386, 1340), (356, 1180)], 3)


def right_arm(t):
    """shoulder -> elbow -> hand of the person's RIGHT arm (viewer's right: seen from behind); raises to wave"""
    a = eramp(t, RIGHT_H - 0.1, 0.5)
    wave = 0.16 * math.sin((t - RIGHT_H) * 9) * ramp(t, RIGHT_H + 0.35, 0.3)
    th1 = math.radians(84) + (math.radians(-28) - math.radians(84)) * a       # upper arm angle (image coords)
    th2 = th1 + math.radians(-58) * a + wave
    el = (SHO_R[0] + 170 * math.cos(th1), SHO_R[1] + 170 * math.sin(th1))
    hd = (el[0] + 160 * math.cos(th2), el[1] + 160 * math.sin(th2))
    return el, hd


LEFT_ARM = ((340.0, 1168.0), (322.0, 1320.0))
P_RL = smooth_open([(604, 770), (575, 850), (540, 905), (505, 945), (440, 985), SHO_L, LEFT_ARM[0], LEFT_ARM[1]], 2)


def path_lr(t):
    el, hd = right_arm(t)
    return Path(smooth_open([(476, 770), (505, 850), (540, 905), (575, 945), (640, 985), SHO_R, el, hd], 2))


def limb_pass(img, segs, w, col, k):
    for a, b in segs:
        line(img, a[0], a[1], b[0], b[1], C3(col, k), w)
        for q in (a, b):
            circle(img, q[0], q[1], w / 2, C3(col, k))


def scene_cross(img, glow, t):
    el, hd = right_arm(t)
    arms = [(SHO_L, LEFT_ARM[0]), (LEFT_ARM[0], LEFT_ARM[1]), (SHO_R, el), (el, hd)]
    limb_pass(img, arms, 78, BODY_E, 1.0)
    fpoly(img, TORSO, C3(BODY_E))
    rrect(img, 492, 880, 588, 1000, 20, C3(BODY_E))
    limb_pass(img, arms, 70, BODYC, 1.0)
    fpoly(img, squeeze(TORSO, (540, 1160), 0.985), C3(BODYC))
    rrect(img, 497, 885, 583, 1000, 18, C3(BODYC))
    for q in (LEFT_ARM[1], hd):
        circle(img, q[0], q[1], 40, C3(BODY_E))
        circle(img, q[0], q[1], 35, C3(BODYC))
    circle(img, *HEAD_C, HEAD_R + 4, C3(BODY_E))
    circle(img, *HEAD_C, HEAD_R, C3(BODYC))
    # the two halves of the brain (seen from behind: left is left)
    kl = win(t, LEFT_H, T['K'] + 0.3, 0.2) * (0.8 + 0.2 * math.sin(t * 9))
    for sd, hl in ((-1, kl), (1, 0.0)):
        cx = HEAD_C[0] + sd * 64
        a = np.linspace(-math.pi / 2, math.pi / 2, 30)
        half = np.stack([HEAD_C[0] + sd * 6 + sd * 112 * np.cos(a), HEAD_C[1] - 12 + 112 * np.sin(a)], 1)
        fpoly(img, half, C3(mixc(BRAIN, YEL, 0.45 * hl)))
        fline(img, half, C3(BRAIN_D), 4, closed=True)
        for j in range(4):
            yy = HEAD_C[1] - 80 + j * 44
            pts = [(cx + sd * (-34 + 20 * u) * 1.0, yy + 10 * math.sin(u * 2.4 + j)) for u in np.linspace(0, 3, 9)]
            polyline(img, pts, C3(BRAIN_D), 4)
        if hl > 0.01:
            fline(glow, half / 2, C3(YEL, 0.8 * hl), 8, closed=True)
    # nerve pathways: they cross at the bottom of the brain
    kp = ramp(t, WIRING_H - 0.15, 0.3)
    P_LR = path_lr(t)
    cg = bump(t, CROSS_H + 0.25, 0.45)
    fline(img, P_RL, C3(mixc(DARK, BLUE_T, 0.75), kp), 6)
    fline(img, P_LR.p, C3(mixc(DARK, YEL, 0.85), kp), 7)
    if cg > 0.02:
        circle(glow, 540 / 2, 905 / 2, 36, C3(YEL, 0.9 * cg), s=1.0)
        circle(img, 540, 905, 14 + 6 * cg, C3(YEL, cg))
    kx = win(t, CROSS_H - 0.1, LEFT_H, 0.2)
    if kx > 0.01:
        dots_along(img, glow, P_LR, t, 420, 4, YEL, kx, r=8)
        dots_along(img, glow, Path(P_RL), t, 420, 4, BLUE_T, kx, r=8)
    # a command from the LEFT brain runs to the RIGHT arm
    if t >= MOVES_H - 0.35:
        per = 0.8
        n0 = int((t - MOVES_H + 0.35) // per)
        for n in range(max(0, n0 - 1), n0 + 1):
            u = (t - (MOVES_H - 0.35 + n * per)) / 0.6
            if 0 <= u <= 1:
                x, y = P_LR.at(u)[0]
                pulse_dot(img, glow, x, y, 1.0, 1.0, 14)
    if t >= RIGHT_H - 0.05:
        g = 0.7 * (1 - ramp(t, T['K'], 0.3)) * (0.7 + 0.3 * math.sin(t * 10))
        circle(glow, hd[0] / 2, hd[1] / 2, 34, C3(YEL, g), s=1.0)
    blit(img, sm('YOUR LEFT', M_LIGHT, 26), 140, 1395)
    blit(img, sm('YOUR RIGHT', M_LIGHT, 26), 940, 1395)
    blit(img, sm('SEEN FROM BEHIND', M_MID, 24), 540, 462)
    seq_text(img, t, [(WIRING_H - 0.2, LEFT_H, tx('THE WIRING CROSSES OVER', WHITE, 48)),
                      (LEFT_H, T['K'] + 0.2, tx('LEFT BRAIN → RIGHT SIDE', YEL, 50))], y=532)


# ------------------------------------------------------------------ K: teaser muscles + comment cards
KSH, KEL = (318.0, 1010.0), (620.0, 1030.0)
MB = Xf(196, 800, 0.27)


def flex_k(t):
    return eramp(t, MOVE_K - 0.2, 0.45)


def scene_teaser(img, glow, t):
    f = flex_k(t) * (1 - 0.08 * math.sin(max(0.0, t - MOVE_K) * 5) * ramp(t, MOVE_K + 0.4, 0.3))
    th = math.radians(12) + (math.radians(-78) - math.radians(12)) * f
    hd = (KEL[0] + 270 * math.cos(th), KEL[1] + 270 * math.sin(th))
    segs = [(KSH, KEL), (KEL, hd)]
    limb_pass(img, segs, 96, BODY_E, 1.0)
    limb_pass(img, segs, 88, BODYC, 1.0)
    circle(img, hd[0], hd[1], 52, C3(SKIN_D))
    circle(img, hd[0], hd[1], 47, C3(SKIN))
    circle(img, KSH[0] - 10, KSH[1], 62, C3(BODY_E))
    circle(img, KSH[0] - 10, KSH[1], 57, C3(BODYC))
    # biceps contracts and bulges
    mx, my = (KSH[0] + KEL[0]) / 2 + 20, (KSH[1] + KEL[1]) / 2 - 38 - 18 * f
    rx, ry = 118 - 22 * f, 34 + 30 * f
    e = ell(mx, my, rx, ry, 60)
    fpoly(img, e, C3(MUSCLE))
    fline(img, e, C3(MUSCLE_D), 4, closed=True)
    fpoly(img, ell(mx - 18, my - ry * 0.35, rx * 0.45, ry * 0.28, 30), C3(MUSCLE_HI))
    for j in range(3):
        xx = mx - rx * 0.5 + j * rx * 0.5
        line(img, xx - 10, my - ry * 0.6, xx + 10, my + ry * 0.6, C3(MUSCLE_D), 3)
    mg = 0.7 * pop_k(t, MUSCLES_K, 0.9) + 0.8 * ramp(t, MOVE_K - 0.1, 0.3) * (0.7 + 0.3 * math.sin(t * 8))
    if mg > 0.01:
        fline(glow, e / 2, C3(ROSE, min(1.0, mg)), 10, closed=True)
    # a thought becomes a move: brain -> nerve -> muscle
    draw_brain(img, glow, MB, glow_k=0.5 + 0.5 * ramp(t, THOUGHT_K - 0.2, 0.3))
    brain_sparks(img, glow, MB, t * 1.4)
    nerve = Path(smooth_open([MB.pt(100, 270), (238, 900), (300, 950), (mx - 40, my - ry * 0.5)], 2))
    fline(img, nerve.p, C3(mixc(DARK, YEL, 0.75)), 6)
    if t >= THOUGHT_K - 0.15:
        u = ramp(t, THOUGHT_K - 0.15, MOVE_K - THOUGHT_K)
        if u < 1:
            x, y = nerve.at(u)[0]
            pulse_dot(img, glow, x, y, 1.0, 1.0, 14)
    kt = ramp(t, THOUGHT_K - 0.2, 0.3) * (1 - ramp(t, FOLLOW_S - 0.6, 0.3))
    if kt > 0.01:
        blit(img, sm('THOUGHT', YEL, 28), 196, 690, opacity=kt)
    km = ramp(t, MOVE_K - 0.1, 0.25) * (1 - ramp(t, FOLLOW_S - 0.6, 0.3))
    if km > 0.01:
        blit(img, sm('MOVE!', YEL, 32), hd[0] + 80, hd[1] - 20, opacity=km, scale=1 + 0.3 * pop_k(t, MOVE_K, 0.4))
    if t >= MUSCLES_K - 0.1:
        blit(img, SPR_PART4, W / 2, 1182, opacity=ease_out3((t - MUSCLES_K + 0.1) / 0.3))
    kc = ease_out3(ramp(t, FOLLOW_S - 0.45, 0.35))
    if kc > 0.01:
        blit(img, tx('WHICH HAND DO YOU WRITE WITH?', WHITE, 44), 540, 512, opacity=kc)
        for x, key, col in ((298, 'LEFT-HANDED', BLUE_T), (782, 'RIGHT-HANDED', ROSE)):
            rrect(img, x - 228, 560, x + 228, 650, 22, C3(DARK, kc))
            rrect_outline(img, x - 228, 560, x + 228, 650, 22, C3(col, kc), 4)
            blit(img, fit(tx(key, WHITE, 46), 400), x, 607, opacity=kc)
        blit(img, tx('COMMENT BELOW', M_LIGHT, 36), 540, 690, opacity=kc)


# ------------------------------------------------------------------ labels, scenes, frame
LABELS = [('CELL BODY', WHITE, 300, 726, lambda t: cell_xf(t).pt(-300, -60), T['C'] + 0.15, T['D'] - 0.3),
          ('DENDRITES', O2C, 190, 1335, lambda t: cell_xf(t).pt(*DEND[TIPS[9]]['p1']), BRANCH_C - 0.05, T['D'] - 0.3),
          ('AXON', YEL, 780, 1335, lambda t: cell_xf(t).pt(60, 18), AXON_C - 0.05, T['E'] - 0.35),
          ('AXON TERMINAL', WHITE, 230, 712, lambda t: syn_xf(t).pt(-210, -130), SYN_S + 0.3, T['F'] - 0.4),
          ('SYNAPSE', YEL, 540, 712, lambda t: syn_xf(t).pt(0, -120), SYN_E - 0.05, T['F'] - 0.4),
          ('NEXT NEURON', WHITE, 862, 712, lambda t: syn_xf(t).pt(250, -200), SYN_S + 0.6, T['F'] - 0.4),
          ('CHEMICAL MESSENGERS', GREEN, 540, 1350, lambda t: syn_xf(t).pt(-6, 40), CHEM_E + 0.3, T['F'] - 0.4),
          ('FRONTAL LOBE', YEL, 250, 660, lambda t: GB.pt(-200, -170), FRONT_G - 0.05, BACK_G - 0.2),
          ('OCCIPITAL LOBE', CYAN, 838, 660, lambda t: GB.pt(262, -110), BACK_G - 0.05, CEREB_G - 0.2),
          ('CEREBELLUM', VIOLET, 600, 1345, lambda t: GB.pt(225, 160), CEREB_G - 0.05, STEM_G - 0.2),
          ('BRAINSTEM', ROSE, 760, 1340, lambda t: GB.pt(108, 238), STEM_G - 0.05, T['H'] - 0.3),
          ('LEFT BRAIN', YEL, 200, 640, lambda t: (470, 740), LEFT_H - 0.05, T['K'] - 0.35),
          ('RIGHT ARM', YEL, 885, 610, lambda t: right_arm(t)[1], RIGHT_H - 0.05, T['K'] - 0.35)]

SCENES = [(0.0, scene_intro), (PART_S - 0.15, scene_title), (T['B'] - 0.15, scene_neurons), (T['C'] - 0.15, scene_cell),
          (SYN_S, scene_synapse), (T['F'] - 0.15, scene_network), (T['G'] - 0.15, scene_regions), (T['H'] - 0.15, scene_cross),
          (T['K'] - 0.15, scene_teaser)]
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
