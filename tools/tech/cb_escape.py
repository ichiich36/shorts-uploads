"""COLOR BATTLE #17: RING ESCAPE. The 6 cast balls start locked in the smallest of 3 nested, rotating neon rings.
Gravity pulls them down, every ring has one gap. Fall through the gap -> next ring. Bright red spikes on every ring
pop a ball that touches them. FIRST BALL OUT OF THE BIG RING WINS.
Grundmechanik: Ausbrechen / Wettrennen nach draussen (neu). Arena: 3 verschachtelte drehende Ringe mit Luecken.
Zuschauer-Regeln (15.12.): Schwerkraft, Baelle r=38, Wandtreffer spielen "In the Hall of the Mountain King"
(Grieg, gemeinfrei) mit Salamander-Klavier, kein Prozent-Balken, Hook als Frage.

Plan
- Hook (0-3 s): frame 0 already falling, a ball nearly touches red in the first 2 s, big "WHO ESCAPES FIRST?".
- Escalations: 5 s "FASTER!" (rings spin faster), 10 s "BIGGER GAPS!", 14 s "MORE BOUNCE!".
- Finale: slow motion + zoom when the first ball slips out of the big ring; winner big, crown, confetti,
  season table, question, loop.
Helpers, look and cast from cb_red.py (COLOR BATTLE #13).

python3 cb_escape.py scan SEED... | info | stills t... | build out.mp4
"""
import json
import math
import os
import subprocess
import sys

import cv2
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cb_red as K
from cb_red import (W, H, FPS, CX, CY, R, NB, NAMES, COLS, SEASON, P, circ, sprite, fit, emoji, blit, blit_row, panel,
                    draw_face, draw_crown, hi, dark, smooth, tile_poly, BG, GOLD, WHITE, RING_C, RED, DEADC)

EPISODE = 17
SEED = int(os.environ.get("SEED", 22))
BR = 38.0
TH = 18.0
RR = [205.0, 340.0, R]                              # ring centre radii (inner -> outer)
G0 = float(os.environ.get("G", 1500))
VMIN = float(os.environ.get("VMIN", 640))
VMAX = 1250.0
EVENTS = [(5.0, "FASTER!"), (10.0, "BIGGER GAPS!"), (14.0, "MORE BOUNCE!")]
OM = [0.9, -0.7, 0.55]                              # ring spin rad/s
GS = float(os.environ.get("GS", 0.65))
GAP = [0.36 * GS, 0.25 * GS, 0.19 * GS]                            # gap half-width rad
RS = float(os.environ.get("RS", 0.3))
REDW = [0.16 * RS, 0.12 * RS, 0.09 * RS]                           # red spike half-width rad
REDOFF = [math.pi, 2.2, -2.3]                       # red arc relative to the gap
TMAX = 24.0
OUTRO = 4.0
T_TAB = 2.3
XFADE = 0.5
SFPS = 60
DT = 1 / 900
NT = 72


def ev_mult(t):
    om = 1 + 0.55 * (t >= 5.0)
    gp = 1 + 0.3 * (t >= 10.0)
    vm = 1 + 0.18 * (t >= 14.0)
    return om, gp, vm


def angd(a, b):
    return (a - b + math.pi) % (2 * math.pi) - math.pi


def simulate(seed, record=True):
    rng = np.random.default_rng(seed)
    x, y, vx, vy = np.zeros(NB), np.zeros(NB), np.zeros(NB), np.zeros(NB)
    order = rng.permutation(NB)
    for q, k in enumerate(order):
        a = -math.pi / 2 + 2 * math.pi * q / NB
        x[k], y[k] = 105 * math.cos(a), 105 * math.sin(a) - 20
        b = rng.random() * 2 * math.pi
        vx[k], vy[k] = math.cos(b) * 520, math.sin(b) * 520 - 200
    lay = np.zeros(NB, int)
    alive = np.ones(NB, bool)
    ph = [float(rng.random() * 2 * math.pi) for _ in range(3)]
    t, nf = 0.0, 0.0
    HITS, BBS, PX, PY, PH, LAY, ALV, POPS, PASS = [], [], [], [], [], [], [], [], []
    win, t_win = -1, None
    while t <= TMAX:
        if t >= nf - 1e-9:
            if record:
                PX.append(x.copy()); PY.append(y.copy()); PH.append(list(ph)); LAY.append(lay.copy()); ALV.append(alive.copy())
            nf += 1 / SFPS
        if win >= 0 and t > t_win + 0.6:
            break
        om, gp, vm = ev_mult(t)
        for L in range(3):
            ph[L] += OM[L] * om * DT
        g = G0
        vy[alive] += g * DT
        x += vx * DT * alive
        y += vy * DT * alive
        t += DT
        for i in range(NB):
            if not alive[i]:
                continue
            for j in range(i + 1, NB):
                if not alive[j] or lay[i] != lay[j]:
                    continue
                dx, dy = x[j] - x[i], y[j] - y[i]
                d2 = dx * dx + dy * dy
                md = 2 * BR
                if 1e-9 < d2 < md * md:
                    d = math.sqrt(d2)
                    nx, ny = dx / d, dy / d
                    ov = (md - d) / 2
                    x[i] -= nx * ov; y[i] -= ny * ov; x[j] += nx * ov; y[j] += ny * ov
                    vrel = (vx[j] - vx[i]) * nx + (vy[j] - vy[i]) * ny
                    if vrel < 0:
                        vx[i] += vrel * nx; vy[i] += vrel * ny; vx[j] -= vrel * nx; vy[j] -= vrel * ny
                        BBS.append((t, i, j, (x[i] + x[j]) / 2, (y[i] + y[j]) / 2, -vrel))
        for k in range(NB):
            if not alive[k] or lay[k] >= 3:
                continue
            L = lay[k]
            d = math.hypot(x[k], y[k]) + 1e-9
            nx, ny = x[k] / d, y[k] / d
            ang = math.atan2(y[k], x[k])
            # outer wall of the ball's layer = ring L
            rin = RR[L] - TH / 2 - BR
            if d > rin:
                rel = angd(ang, ph[L])
                if abs(rel) < GAP[L] * gp - 0.55 * BR / RR[L]:
                    if d > RR[L] + BR * 0.2:          # slipped through the gap
                        lay[k] += 1
                        PASS.append((t, k, L))
                        if lay[k] == 3 and win < 0:
                            win, t_win = k, t
                    continue
                if abs(angd(rel, REDOFF[L])) < REDW[L]:
                    alive[k] = False
                    POPS.append((t, k, x[k], y[k]))
                    continue
                x[k], y[k] = nx * rin, ny * rin
                vn = vx[k] * nx + vy[k] * ny
                if vn > 0:
                    vt = -vx[k] * ny + vy[k] * nx + 0.35 * OM[L] * om * RR[L] * 0.25
                    vin = max(VMIN * vm, 0.9 * vn)
                    vx[k], vy[k] = -nx * vin - ny * vt, -ny * vin + nx * vt
                    HITS.append((t, k, nx * RR[L], ny * RR[L], vn, L))
            elif L >= 1:
                rout = RR[L - 1] + TH / 2 + BR
                if d < rout:
                    rel = angd(ang, ph[L - 1])
                    if abs(angd(rel, REDOFF[L - 1])) < REDW[L - 1]:
                        alive[k] = False
                        POPS.append((t, k, x[k], y[k]))
                        continue
                    x[k], y[k] = nx * rout, ny * rout
                    vn = -(vx[k] * nx + vy[k] * ny)
                    if vn > 0:
                        vt = -vx[k] * ny + vy[k] * nx
                        vout = max(0.5 * VMIN * vm, 0.9 * vn)
                        vx[k], vy[k] = nx * vout - ny * vt, ny * vout + nx * vt
                        HITS.append((t, k, nx * RR[L - 1], ny * RR[L - 1], vn, L - 1))
            s = math.hypot(vx[k], vy[k])
            if s > VMAX:
                vx[k] *= VMAX / s; vy[k] *= VMAX / s
        if alive.sum() == 1 and win < 0:
            win, t_win = int(np.argmax(alive)), t
        if alive.sum() == 0 and win < 0:
            break
    return dict(hits=HITS, bbs=BBS, px=PX, py=PY, ph=PH, lay=LAY, alv=ALV, pops=POPS, passes=PASS, win=win, t_win=t_win)


def scan_one(s):
    r = simulate(s, record=False)
    if r["win"] < 0:
        return f"seed {s}: no winner"
    ps = [(round(a, 1), NAMES[k][:3], int(L)) for a, k, L in r["passes"]]
    pops = [(round(a, 1), NAMES[k][:3]) for a, k, _, _ in r["pops"]]
    esc = any(k == r["win"] and L == 2 for _, k, L in r["passes"])
    return f"seed {s}: win {NAMES[r['win']]} t {r['t_win']:.1f} {'ESC' if esc else 'LAST'} pops {pops} passes {ps}"


CACHE = f"_cb17_{SEED}.npz"
D = {}


def load():
    if D:
        return
    r = simulate(SEED)
    for q in ("px", "py", "ph", "lay", "alv"):
        D[q] = np.array(r[q])
    D["hits"] = np.array(r["hits"], np.float64).reshape(-1, 6)
    D["bbs"] = np.array(r["bbs"], np.float64).reshape(-1, 6)
    D["pops"] = np.array(r["pops"], np.float64).reshape(-1, 4)
    D["passes"] = np.array(r["passes"], np.float64).reshape(-1, 3)
    D["hit_t"], D["bb_t"] = D["hits"][:, 0], D["bbs"][:, 0]
    D["win"], D["t_win"] = r["win"], r["t_win"]
    TG = r["t_win"] + 0.25
    D["TG"] = TG
    slows = [(p, 0.1, 0.25, 0.6) for p in D["pops"][:, 0]] + [(r["t_win"], 0.6, 0.25, 0.3)]

    def rate(t):
        q = 1.0
        for te, a, b, lo in slows:
            if te - a <= t <= te + b:
                u = min(t - (te - a), (te + b) - t) / 0.12
                q = min(q, lo + (1 - lo) * (1 - smooth(u)))
        return q
    ts, t = [], 1.0
    while t < TG:
        ts.append(t)
        t += rate(t) / FPS
    D["n_main"] = len(ts)
    ts += [TG] * int(OUTRO * FPS)
    D["ts"] = np.array(ts)
    D["n"] = len(ts)
    D["dur"] = D["n"] / FPS
    D["v_end"] = D["n_main"] / FPS
    wins = {c["name"]: c["wins"] for c in SEASON["cast"]}
    if not any(ep.get("episode") == EPISODE for ep in SEASON["episodes"]):
        wins[NAMES[D["win"]]] += 1
    D["wins"] = wins
    r2 = np.random.default_rng(100)
    pal = COLS + [GOLD, WHITE, COLS[D["win"]], COLS[D["win"]]]
    D["conf"] = []
    for _ in range(190):
        a = -math.pi / 2 + r2.normal() * 0.9
        sp = 500 + 950 * r2.random()
        D["conf"].append(dict(vx=math.cos(a) * sp, vy=math.sin(a) * sp, col=pal[int(r2.integers(len(pal)))],
                              sz=7 + 8 * r2.random(), rot=r2.random() * 6.3, spin=r2.normal() * 10, d=r2.random() * 0.12))


def idx(t):
    return max(0, min(len(D["px"]) - 1, int(round(t * SFPS))))


def draw_rings(f, glow, t, ii, fade=1.0):
    ph = D["ph"][ii]
    om, gp, _ = ev_mult(t)
    HT, HS = D["hit_t"], D["hits"]
    nh = int(np.searchsorted(HT, t, side="right"))
    for L in range(3):
        r0, r1 = RR[L] - TH / 2, RR[L] + TH / 2
        nt = int(NT * RR[L] / R)
        tw = 2 * math.pi / nt
        flash = {}
        for q in range(max(int(np.searchsorted(HT, t - 0.3, side="left")), nh - 30), nh):
            if int(HS[q, 5]) != L:
                continue
            a = math.atan2(HS[q, 3], HS[q, 2])
            flash[int(((a - ph[L]) % (2 * math.pi)) / tw) % nt] = (1 - (t - HT[q]) / 0.3, int(HS[q, 1]))
        gh = GAP[L] * gp
        for j in range(nt):
            a1, a2 = j * tw + 0.006, (j + 1) * tw - 0.006
            mid = angd((a1 + a2) / 2, 0)
            if abs(mid) < gh:
                continue
            red = abs(angd(mid, REDOFF[L])) < REDW[L]
            c = RING_C
            ext = 0.0
            if red:
                c = RED
                ext = 9 + 4 * math.sin(t * 9)
            elif j in flash:
                v, kk = flash[j]
                c = tuple(int(a + (b - a) * 0.85 * v) for a, b in zip(c, hi(COLS[kk], 0.25)))
                ext = 6 * v
            c = dark(c, fade)
            A1, A2 = ph[L] + a1, ph[L] + a2
            cv2.fillPoly(glow, [tile_poly(A1 - 0.01, A2 + 0.01, r0 - 6 - ext, r1 + 6 + ext)],
                         dark(c, 0.95 if red else 0.45), cv2.LINE_AA, K.SH)
            if red:   # spikes
                for s_ in np.linspace(a1, a2, 2):
                    pass
            cv2.fillPoly(f, [tile_poly(A1, A2, r0 - (ext if red else 0), r1 + (ext if red else 0))], c, cv2.LINE_AA, K.SH)
        if fade > 0.05:   # red spike teeth on both sides
            for sgn in (-1, 1):
                for q in range(-2, 3):
                    a = ph[L] + REDOFF[L] + q * REDW[L] * 0.42
                    rb = RR[L] + sgn * (TH / 2 + 4)
                    tip = rb + sgn * 16
                    pts = [P(CX + math.cos(a - 0.03) * rb, CY + math.sin(a - 0.03) * rb),
                           P(CX + math.cos(a + 0.03) * rb, CY + math.sin(a + 0.03) * rb),
                           P(CX + math.cos(a) * tip, CY + math.sin(a) * tip)]
                    cv2.fillPoly(f, [np.array(pts, np.int32)], dark(RED, fade), cv2.LINE_AA, K.SH)
            # gap glow
            ga = ph[L]
            circ(glow, CX + math.cos(ga) * RR[L], CY + math.sin(ga) * RR[L], 26, dark(GOLD, 0.35 * fade))


BAR_Y = 1462


def bar_x(k):
    return W / 2 + (k - (NB - 1) / 2) * 168


def draw_bar(f, glow, ii, win=-1):
    panel(f, 40, BAR_Y - 70, W - 40, BAR_Y + 112, 0.72)
    lay, alv = D["lay"][ii], D["alv"][ii]
    best = max(lay[k] for k in range(NB) if alv[k]) if alv.any() else 0
    for k in range(NB):
        x = bar_x(k)
        dead = not alv[k]
        col = COLS[k] if (not dead and (win < 0 or k == win)) else DEADC
        if k == win or (win < 0 and not dead and lay[k] == best and best > 0):
            circ(glow, x, BAR_Y - 16, 70, COLS[k])
        draw_face(f, x, BAR_Y - 16, 44, col, happy=1.0 if k == win else 0.0, dead=dead)
        blit(f, sprite(NAMES[k], 28, hi(COLS[k], 0.2) if not dead else DEADC), x, BAR_Y + 42)
        for q in range(3):   # rings escaped
            px = x + (q - 1) * 30
            on = lay[k] > q
            circ(f, px, BAR_Y + 84, 10, (hi(COLS[k], 0.3) if on and not dead else (60, 58, 72)))
            if on and not dead:
                circ(glow, px, BAR_Y + 84, 16, COLS[k])


def draw_table(f, a):
    panel(f, 40, BAR_Y - 70, W - 40, BAR_Y + 112, 0.85 * a)
    blit(f, sprite(f"SEASON {SEASON['season']}", 34, GOLD), W / 2, BAR_Y - 44, a)
    order = sorted(range(NB), key=lambda k: (-D["wins"][NAMES[k]], k))
    for q, k in enumerate(order):
        x = bar_x(q)
        if a > 0.5:
            draw_face(f, x, BAR_Y + 10, 38, COLS[k], happy=1.0 if k == D["win"] else 0.0)
        blit(f, sprite(str(D["wins"][NAMES[k]]), 42, WHITE), x, BAR_Y + 80, a)


def render_core(i):
    v = i / FPS
    t = float(D["ts"][min(i, D["n"] - 1)])
    done = i >= D["n_main"]
    vd = v - D["v_end"]
    WIN = D["win"]
    ii = idx(t)
    f = BG.copy()
    glow = np.zeros_like(f)
    fade = 1.0 - (0.75 * smooth(vd / 0.4) if done else 0.0)
    draw_rings(f, glow, t, ii, fade)
    late = []
    alv = D["alv"][ii]
    for k in range(NB):
        if (done and k == WIN) or not alv[k]:
            continue
        bx, by = float(D["px"][ii, k]), float(D["py"][ii, k])
        a_ = 1.0 - (smooth(vd / 0.4) if done else 0.0)
        if a_ <= 0.02:
            continue
        for q in range(1, 9):
            j = idx(t - q * 0.012)
            if not D["alv"][j, k]:
                break
            px, py = D["px"][j, k], D["py"][j, k]
            w = BR * 1.3 * (1 - q / 9)
            cv2.line(glow, P(CX + bx, CY + by), P(CX + px, CY + py), dark(COLS[k], 0.9 * (1 - q / 9) * a_),
                     max(1, int(w)), cv2.LINE_AA, K.SH)
        j = idx(t - 0.02)
        vx, vy = bx - D["px"][j, k], by - D["py"][j, k]
        vn = max(1e-6, math.hypot(vx, vy))
        # fear: close to a red arc of its layer
        L = int(D["lay"][ii, k])
        ang = math.atan2(by, bx)
        d = math.hypot(bx, by)
        mood = 0.0
        for LL in (L, L - 1):
            if 0 <= LL < 3:
                ra = D["ph"][ii][LL] + REDOFF[LL]
                da = abs(angd(ang, ra)) * RR[LL]
                dist = math.hypot(da, d - RR[LL])
                mood = max(mood, 1 - (dist - BR) / 150)
        circ(glow, CX + bx, CY + by, BR + 12, dark(COLS[k], a_))
        late.append((CX + bx, CY + by, BR * a_, COLS[k], dict(look=(vx / vn, vy / vn), mood=max(0.0, min(1.0, mood)))))
    if done:
        u = smooth(vd / 0.7)
        bx, by = float(D["px"][ii, WIN]), float(D["py"][ii, WIN])
        wx, wy = CX + bx * (1 - u), CY + by * (1 - u)
        rr = BR * (1 + 2.8 * u)
        circ(glow, wx, wy, rr * (1.5 + 0.12 * math.sin(vd * 6)), COLS[WIN])
        bob = 10 * math.sin(vd * 7) * u
        late.append((wx, wy + bob, rr, COLS[WIN], dict(happy=1.0)))
        ca = smooth((vd - 0.3) / 0.35)
        if ca > 0:
            late.append(("crown", wx, wy + bob - rr - 34 * ca + 30 * (1 - ca), 46 + 70 * ca))
    # pops: burst + label
    for p in D["pops"]:
        dt = t - p[0]
        if 0 <= dt < 1.1 and not done:
            k = int(p[1])
            px, py = CX + p[2], CY + p[3]
            if dt < 0.5:
                circ(glow, px, py, 20 + 260 * dt, RED, 6)
                for q in range(14):
                    a = q * 0.449 + k
                    sp = 380 + 90 * (q % 3)
                    circ(glow, px + math.cos(a) * sp * dt, py + math.sin(a) * sp * dt, 9 * (1 - dt / 0.5) + 1, COLS[k])
                    circ(f, px + math.cos(a) * sp * dt, py + math.sin(a) * sp * dt, 5 * (1 - dt / 0.5) + 0.5, hi(COLS[k], 0.4))
            if dt < 0.35:
                late.append((px, py, BR * (1 - dt / 0.35), DEADC, dict(dead=True)))
            late.append(("label", px, py - 80, f"{NAMES[k]} OUT", min(1.0, (1.1 - dt) / 0.2)))
    # gap passes: gold ring flash
    for p in D["passes"]:
        dt = t - p[0]
        if 0 <= dt < 0.5 and not done:
            k, L = int(p[1]), int(p[2])
            bx, by = D["px"][idx(p[0]), k], D["py"][idx(p[0]), k]
            circ(glow, CX + bx, CY + by, 30 + 200 * dt, GOLD, 5)
            circ(f, CX + bx, CY + by, 30 + 200 * dt, dark(hi(COLS[k], 0.5), 1 - dt / 0.5), 3)
    HT, HS = D["hit_t"], D["hits"]
    nh = int(np.searchsorted(HT, t, side="right"))
    for j in range(max(int(np.searchsorted(HT, t - 0.3, side="left")), nh - 20), nh):
        dt = t - HT[j]
        hx, hy = HS[j, 2], HS[j, 3]
        dd = max(1.0, math.hypot(hx, hy))
        nx, ny = hx / dd, hy / dd
        k = int(HS[j, 1])
        p0x, p0y = CX + hx, CY + hy
        circ(glow, p0x, p0y, 10 + 100 * dt, COLS[k], 4)
        for q in range(6):
            a = math.atan2(-ny, -nx) + (q - 2.5) * 0.35
            sp = 240 + 60 * ((j + q) % 4)
            vv = max(0.0, 1 - dt / 0.3)
            circ(f, p0x + math.cos(a) * sp * dt, p0y + math.sin(a) * sp * dt, 3.5 * vv + 0.5, hi(COLS[k], 0.5))
    g = cv2.resize(glow, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
    g = cv2.GaussianBlur(g, (0, 0), 3.5)
    g = cv2.resize(g, (W, H), interpolation=cv2.INTER_LINEAR)
    f = cv2.addWeighted(f, 1.0, g, 0.85, 0)
    for it in late:
        if it[0] == "crown":
            draw_crown(f, it[1], it[2], it[3], GOLD)
        elif it[0] == "label":
            blit(f, sprite(it[3], 40, WHITE, 4), it[1], it[2], it[4])
        else:
            draw_face(f, it[0], it[1], it[2], it[3], **it[4])
    if done:
        for c in D["conf"]:
            d2 = vd - c["d"]
            if d2 <= 0:
                continue
            e_ = (1 - math.exp(-2.2 * d2)) / 2.2
            px = CX + c["vx"] * e_ + 18 * math.sin(3 * d2 + c["rot"])
            py = CY - 60 + c["vy"] * e_ + 260 * (d2 - e_)
            if py > H + 20:
                continue
            al = max(0.0, min(1.0, (3.6 - d2) / 0.6))
            ang = c["rot"] + c["spin"] * d2
            cw, sw = math.cos(ang), math.sin(ang)
            hw, hh = c["sz"], c["sz"] * 0.45 * (0.3 + 0.7 * abs(math.sin(ang * 1.7)))
            poly = np.array([P(px + cw * ax - sw * ay, py + sw * ax + cw * ay)
                             for ax, ay in ((-hw, -hh), (hw, -hh), (hw, hh), (-hw, hh))], np.int32)
            cv2.fillPoly(f, [poly], tuple(int(q * al) for q in c["col"]), cv2.LINE_AA, K.SH)
    TG = D["TG"]
    if not done and t > D["t_win"] - 0.6:
        b = smooth((t - (D["t_win"] - 0.6)) / 0.4)
        zm = 1 + 0.1 * b
        wx, wy = CX + D["px"][idx(D["t_win"]), WIN] * 0.5, CY + D["py"][idx(D["t_win"]), WIN] * 0.5
        M = np.float32([[zm, 0, (1 - zm) * wx], [0, zm, (1 - zm) * wy]])
        f = cv2.warpAffine(f, M, (W, H), borderMode=cv2.BORDER_REPLICATE)
    # ---- HUD
    blit(f, sprite(f"COLOR BATTLE #{EPISODE}", 36, GOLD), W / 2, 222)
    if done:
        blit(f, fit(f"{NAMES[WIN]} ESCAPED!", 112, hi(COLS[WIN], 0.1), 1000, stroke=6), W / 2, 304, min(1.0, vd / 0.2),
             1 + 0.2 * max(0.0, 1 - vd / 0.35))
    else:
        ev = [(te, tx_) for te, tx_ in EVENTS if 0 <= t - te < 1.3]
        if v < 3.6:
            pa = 1 - smooth((v - 3.45) / 0.15)
            blit(f, fit("WHO ESCAPES FIRST?", 100, WHITE, 1000, stroke=6), W / 2, 302, pa, 1 + 0.04 * math.sin(v * 8))
        elif t > D["t_win"] - 0.6:
            blit(f, sprite("BREAKOUT!", 104, GOLD, 6), W / 2, 302)
        elif ev:
            te, tx_ = ev[-1]
            blit(f, sprite(tx_, 104, GOLD, 6), W / 2, 302, min(1.0, (1.3 - (t - te)) / 0.2), 1 + 0.3 * max(0.0, 1 - (t - te) / 0.15))
        else:
            blit_row(f, [sprite("FIRST", 100, WHITE, 6), sprite("OUT WINS", 100, GOLD, 6)], W / 2, 302,
                     smooth((v - 3.6) / 0.15), gap=6)
    sl_y = 398
    if not done:
        draw_bar(f, glow, ii)
    else:
        ta = smooth((vd - T_TAB) / 0.25)
        qa = smooth((vd - 0.9) / 0.3)
        if qa > 0:
            blit_row(f, [sprite("Which color did you pick?", 44, WHITE, 4), emoji("\U0001F447", 46)], W / 2, sl_y, qa)
        if ta < 1:
            draw_bar(f, glow, ii, win=WIN)
        if ta > 0:
            draw_table(f, ta)
    return f


_F0 = None


def render_frame(i):
    global _F0
    f = render_core(i)
    nx = int(XFADE * FPS)
    if i >= D["n"] - nx:
        if _F0 is None:
            _F0 = render_core(0)
        a = (i - (D["n"] - nx) + 1) / (nx + 1)
        f = cv2.addWeighted(f, 1 - a, _F0, a, 0)
    return f


SR = 48000
SAMPLES = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "audio", "piano_samples")
NN = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}
SAMP = ["A1", "C2", "A2", "C3", "E3", "A3", "C4", "E4", "A4", "C5", "E5", "A5"]
# In the Hall of the Mountain King (Grieg 1875, public domain), famous opening phrase
TUNE = [57, 59, 60, 62, 64, 60, 64, 63, 59, 63, 62, 58, 62, 57, 59, 60, 62, 64, 60, 64, 69, 67, 64, 60, 64, 67]


def midi(s):
    return 12 * (int(s[-1]) + 1) + NN[s[:-1]]


_PC = {}


def piano(m, dur=1.0):
    best = min(SAMP, key=lambda s: abs(midi(s) - m))
    if best not in _PC:
        raw = subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-i", os.path.join(SAMPLES, best + ".mp3"),
                              "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
        _PC[best] = np.frombuffer(raw, np.float32).astype(np.float64)
    x = _PC[best]
    r = 2 ** ((m - midi(best)) / 12)
    ix = np.arange(0, min(len(x) - 1, int(dur * SR * r)), r)
    y = np.interp(ix, np.arange(len(x)), x)
    n = int(min(0.3, dur / 2) * SR)
    y[-n:] *= np.linspace(1, 0, n) ** 2
    return y / max(1e-9, np.abs(x).max())


def audio(out):
    from scipy.io import wavfile
    from scipy.signal import butter, lfilter
    n = int((D["dur"] + 0.2) * SR)
    L, Rr = np.zeros(n), np.zeros(n)
    r2 = np.random.default_rng(5)
    TSm = D["ts"][:D["n_main"]]
    VTm = np.arange(D["n_main"]) / FPS

    def V(t):
        return float(np.interp(t, TSm, VTm))

    def add(sig, t0, pan, gain):
        i0 = int(t0 * SR)
        if i0 >= n or i0 < 0:
            return
        sig = sig[: n - i0] * gain
        a = (max(-1.0, min(1.0, pan)) + 1) * math.pi / 4
        L[i0:i0 + len(sig)] += sig * math.cos(a)
        Rr[i0:i0 + len(sig)] += sig * math.sin(a)

    def hz(m):
        return 440.0 * 2 ** ((m - 69) / 12.0)

    def bell(f, dur=0.8, decay=6.0):
        tt = np.arange(int(SR * dur)) / SR
        env = np.exp(-tt * decay) * np.minimum(1, tt / 0.003)
        return (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * 2 * f * tt) * np.exp(-tt * 10)) * env

    bp = butter(2, [1800 / (SR / 2), 7000 / (SR / 2)], "band")
    clicks = []
    for _ in range(6):
        tt = np.arange(int(SR * 0.035)) / SR
        clicks.append(lfilter(*bp, r2.normal(size=len(tt))) * np.exp(-tt * 160))

    def whoosh(ln=0.45):
        tt = np.arange(int(SR * ln)) / SR
        nz = r2.normal(size=len(tt))
        out_ = np.zeros_like(nz)
        for q in range(6):
            p = (q + 0.5) / 6
            fc = 500 + 3500 * p
            b, a = butter(2, [fc * 0.7 / (SR / 2), fc * 1.3 / (SR / 2)], "band")
            out_ += lfilter(b, a, nz) * np.exp(-((tt / ln - p) ** 2) / 0.02)
        return out_ * np.sin(np.pi * tt / ln)

    def pop():
        tt = np.arange(int(SR * 0.25)) / SR
        lo = butter(2, [200 / (SR / 2), 3000 / (SR / 2)], "band")
        return lfilter(*lo, r2.normal(size=len(tt))) * np.exp(-tt * 22) + 0.6 * np.sin(2 * np.pi * (180 - 300 * tt) * tt) * np.exp(-tt * 12)

    def thump(f0=55):
        tt = np.arange(int(SR * 0.25)) / SR
        return np.sin(2 * np.pi * (f0 + 40 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 14) * np.minimum(1, tt / 0.002)

    add(whoosh(0.5), 0.0, 0.0, 0.3)
    HT, HS = D["hit_t"], D["hits"]
    last, ni = -9.0, 0
    for j in range(len(HS)):
        th, hx = HT[j], HS[j, 2]
        vt = V(th)
        if th > D["TG"] or vt < 0:
            continue
        gate = 0.17 if th < 5 else (0.14 if th < 10 else 0.115)
        if vt - last >= gate:
            m = TUNE[ni % len(TUNE)] + (12 if th >= 14 else 0)
            add(piano(m, 0.7), vt, hx / R * 0.6, 0.55)
            if th >= 10:
                add(piano(m - 12, 0.7), vt, hx / R * 0.6, 0.25)
            ni += 1
            last = vt
        else:
            add(clicks[j % 6], vt, hx / R * 0.6, 0.06)
    for p in D["pops"]:
        add(pop(), V(p[0]), p[2] / R * 0.7, 0.5)
    for p in D["passes"]:
        k = int(p[1])
        for q, m in enumerate((72, 76, 79)):
            add(bell(hz(m + 2 * int(p[2])), 0.5, 7), V(p[0]) + 0.03 * q, 0.0, 0.09)
    for te, _ in EVENTS:
        add(whoosh(0.5), V(te) - 0.15, 0.0, 0.35)
    tb = V(D["t_win"] - 0.6) - 1.0
    while tb < D["v_end"] - 0.1:
        add(thump(55), tb, 0.0, 0.5)
        add(thump(48), tb + 0.18, 0.0, 0.35)
        tb += 0.45
    vE = D["v_end"]
    for q, m in enumerate((57, 60, 64, 69)):
        add(piano(m, 3.0), vE + 0.05, (q - 1.5) / 4, 0.4)
    for q, m in enumerate((69, 72, 76, 81, 84, 88)):
        add(piano(m, 1.0), vE + 0.35 + 0.06 * q, (q - 2.5) / 5, 0.22)
    tt = np.arange(int(SR * 2.6)) / SR
    b, a = butter(2, [400 / (SR / 2), 3500 / (SR / 2)], "band")
    crowd = lfilter(b, a, r2.normal(size=len(tt))) * np.minimum(1, tt / 0.3) * np.exp(-np.maximum(0, tt - 1.2) * 2)
    crowd *= 1 + 0.3 * np.sin(2 * np.pi * 5.5 * tt)
    add(crowd / np.abs(crowd).max(), vE + 0.1, 0.0, 0.25)
    for q in range(40):
        add(clicks[q % 6], vE + 0.15 + r2.random() * 2.0, r2.uniform(-0.8, 0.8), 0.12 + 0.08 * r2.random())
    add(whoosh(0.35), vE + T_TAB, 0.0, 0.2)
    mix = np.stack([L, Rr], 1)
    fade = int(XFADE * SR)
    mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
    mix /= max(1e-9, np.abs(mix).max()) / 0.9
    wavfile.write(out, SR, (mix * 32767).astype(np.int16))


def render_range(a, b, out):
    b = min(b, D["n"])
    p = subprocess.Popen(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                          "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast",
                          "-crf", "19", "-pix_fmt", "yuv420p", "-threads", "1", out + ".tmp.mp4"], stdin=subprocess.PIPE)
    for i in range(a, b):
        p.stdin.write(render_frame(i).tobytes())
    p.stdin.close()
    if p.wait() != 0:
        sys.exit("ffmpeg failed")
    os.replace(out + ".tmp.mp4", out)


def build(out):
    me = os.path.abspath(__file__)
    nc = max(2, min(8, os.cpu_count() or 2))
    N = D["n"]
    cuts = [N * j // nc for j in range(nc + 1)]
    procs = [subprocess.Popen([sys.executable, me, "range", str(cuts[j]), str(cuts[j + 1]), f"_part{j}.mp4"])
             for j in range(nc)]
    audio("_audio.wav")
    if any(p.wait() for p in procs):
        sys.exit("render failed")
    with open("_parts.txt", "w") as fh:
        fh.write("".join(f"file '_part{j}.mp4'\n" for j in range(nc)))
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", "_parts.txt",
                    "-c", "copy", "_video.mp4"], check=True)
    ln = "loudnorm=I=-14:TP=-1.0:LRA=11"
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", "_audio.wav", "-af", ln + ":print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True)
    js = json.loads(r.stderr[r.stderr.rindex("{"):r.stderr.rindex("}") + 1])
    ln2 = (f"{ln}:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}"
           f":measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true")
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", "_video.mp4", "-i", "_audio.wav",
                    "-map", "0:v", "-map", "1:a", "-af", ln2, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                    "-shortest", "-movflags", "+faststart", out], check=True)
    for j in range(nc):
        os.remove(f"_part{j}.mp4")
    print("built", out, "LUFS", js["output_i"])


def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else "info"
    if cmd == "scan":
        from multiprocessing import Pool
        with Pool(os.cpu_count() or 2) as pool:
            for line in pool.imap(scan_one, [int(s) for s in sys.argv[2:]]):
                print(line, flush=True)
        return
    load()
    if cmd == "info":
        print("seed", SEED, "video", round(D["dur"], 2), "frames", D["n"], "winner", NAMES[D["win"]], "t_win", round(D["t_win"], 2))
        print("pops", [(round(p[0], 1), NAMES[int(p[1])]) for p in D["pops"]])
        print("passes", [(round(p[0], 1), NAMES[int(p[1])], int(p[2])) for p in D["passes"]])
        return
    if cmd == "stills":
        for ts in sys.argv[2:]:
            i = min(D["n"] - 1, int(round(float(ts) * FPS)))
            Image.fromarray(render_frame(i)).save(f"still_{float(ts):05.2f}.png")
        return
    if cmd == "range":
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
        return
    if cmd == "build":
        build(sys.argv[2])
        return
    sys.exit("unknown command")


if __name__ == "__main__":
    main()
