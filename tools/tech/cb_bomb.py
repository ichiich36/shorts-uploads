"""COLOR BATTLE #19: PASS THE BOMB. The 6 cast balls bounce inside the three rotating neon rings (outer ring closed).
One ball carries the bomb (red halo + countdown). Touching another ball passes it on. Every 3.2 s the bomb goes off:
the carrier is OUT and the bomb jumps to a random survivor. Last ball left wins.
Grundmechanik: Fangen / heisse Kartoffel (neu). Built 16.12. for the handover (social02 -> social01).
python3 cb_bomb.py scan SEED... | info | stills t... | build out.mp4
"""
import json
import math
import os
import subprocess
import sys
import wave

import cv2
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cb_red as K
from cb_red import (W, H, FPS, CX, CY, R, RING_TH, NB, NAMES, COLS, SEASON, P, circ, ell, sprite, fit, emoji, blit,
                    blit_row, panel, draw_face, draw_crown, hi, dark, smooth, BG, GOLD, WHITE, RING_C, RED, DEADC)

EPISODE = 19
SEED = int(os.environ.get("SEED", 1))
BR = 40.0
RAD = [215.0, 340.0, R]                       # inner, middle, outer ring
GH0 = [0.40, 0.29, 0.21]                      # gap half-angle per ring (rad)
RH = [0.09, 0.07, 0.05]                       # red arc half-angle per ring
W0 = [1.05, -0.8, 0.6]                        # gap spin (rad/s)
G = 1110.0
VMIN, VMAX = 820.0, 1350.0
REST = 0.94                                    # every bounce loses energy (speed floor VMIN keeps the game moving)
EVENTS = [(6.0, "SPEED UP!")]
FUSE = 3.2
RH = [0.0, 0.0, 0.0]
TMAX = 21.0
SLOW_A, SLOW_LO = 0.8, 0.35
OUTRO = 4.4
T_TAB = 2.5
XFADE = 0.5
SFPS = 120
DT = 1 / 900


def spin(t):
    return 1 + 0.45 * smooth((t - 6.0) / 0.6)


T_GATE = 4.0


def gh(j, t):
    if j == 2:                                  # outer ring stays closed: nobody escapes
        return 0.0
    return GH0[j]


def gap_c(j, t, ph):
    # integral of W0*spin(t): spin ramps from 1 to 1.45 around 6 s
    tt = t + 0.45 * max(0.0, t - 6.3) + 0.45 * 0.5 * min(0.6, max(0.0, t - 6.0))
    return ph[j] + W0[j] * tt


def wrap(a):
    return (a + math.pi) % (2 * math.pi) - math.pi


def simulate(seed, record=True):
    rng = np.random.default_rng(seed)
    ph = rng.random(3) * 2 * math.pi
    x = np.array([(k - 2.5) * 52.0 for k in range(NB)]) + rng.normal(0, 6, NB)
    y = -60 + rng.normal(0, 40, NB)
    vx = rng.normal(0, 260, NB)
    vy = rng.normal(0, 120, NB) - 200
    alive = np.ones(NB, bool)
    layer = np.zeros(NB, int)
    t, nf = 0.0, 0.0
    PX, PY, HITS, BBS, OUTS, ESC = [], [], [], [], [], []
    win, t_win = -1, None
    holder, t_fuse, last_pass, HOLD = int(rng.integers(0, NB)), FUSE, -1.0, []
    HOLD.append((0.0, holder))
    while t <= TMAX:
        if t >= nf - 1e-9:
            if record:
                PX.append(x.copy()); PY.append(y.copy())
            nf += 1 / SFPS
        if win >= 0 and t > t_win + 0.6:
            break
        vy += G * DT * alive
        x += vx * DT * alive
        y += vy * DT * alive
        t += DT
        for i in range(NB):
            if not alive[i]:
                continue
            for j in range(i + 1, NB):
                if not alive[j]:
                    continue
                dx, dy = x[j] - x[i], y[j] - y[i]
                d2 = dx * dx + dy * dy
                if 1e-9 < d2 < 4 * BR * BR:
                    d = math.sqrt(d2)
                    nx, ny = dx / d, dy / d
                    ov = (2 * BR - d) / 2
                    x[i] -= nx * ov; y[i] -= ny * ov; x[j] += nx * ov; y[j] += ny * ov
                    vrel = (vx[j] - vx[i]) * nx + (vy[j] - vy[i]) * ny
                    if vrel < 0:
                        vx[i] += vrel * nx; vy[i] += vrel * ny; vx[j] -= vrel * nx; vy[j] -= vrel * ny
                        BBS.append((t, i, j, (x[i] + x[j]) / 2, (y[i] + y[j]) / 2))
                        if holder in (i, j) and t - last_pass > 0.35 and win < 0:
                            holder = j if holder == i else i; last_pass = t; HOLD.append((t, holder))
        for k in range(NB):
            if not alive[k] or k == win:
                continue
            d = math.hypot(x[k], y[k]) + 1e-9
            a = math.atan2(y[k], x[k])
            for j in range(3):
                if abs(d - RAD[j]) > BR + RING_TH / 2 + 2:
                    continue
                gc = gap_c(j, t, ph)
                g = gh(j, t)
                dl = wrap(a - gc)
                if abs(dl) > g:
                    qx, qy = RAD[j] * math.cos(a), RAD[j] * math.sin(a)
                    red = abs(wrap(dl - math.pi)) < RH[j]
                else:
                    e = gc + math.copysign(g, dl)
                    qx, qy = RAD[j] * math.cos(e), RAD[j] * math.sin(e)
                    red = False
                ex, ey = x[k] - qx, y[k] - qy
                dist = math.hypot(ex, ey)
                if dist >= BR + RING_TH / 2 or dist < 1e-6:
                    continue
                if red:
                    alive[k] = False
                    OUTS.append((t, k, x[k], y[k]))
                    if alive.sum() == 1 and win < 0:
                        win, t_win = int(np.argmax(alive)), t
                    break
                nx, ny = ex / dist, ey / dist
                x[k] += nx * (BR + RING_TH / 2 - dist); y[k] += ny * (BR + RING_TH / 2 - dist)
                vn = vx[k] * nx + vy[k] * ny
                if vn < 0:
                    vx[k] -= (1 + REST) * vn * nx
                    vy[k] -= (1 + REST) * vn * ny
                    s = math.hypot(vx[k], vy[k])
                    s2 = min(VMAX, max(VMIN, s))
                    vx[k] *= s2 / s; vy[k] *= s2 / s
                    HITS.append((t, k, qx, qy, j))
            if not alive[k]:
                continue
            d = math.hypot(x[k], y[k])
            L = sum(1 for r_ in RAD if d > r_ + BR * 0.2)
            if L > layer[k]:
                layer[k] = L
                ESC.append((t, k, L))
                if L == 3:
                    alive[k] = False
                    OUTS.append((t, k, x[k], y[k]))
                    if alive.sum() == 1 and win < 0:
                        win, t_win = int(np.argmax(alive)), t
        if win < 0 and t >= t_fuse:
            alive[holder] = False
            OUTS.append((t, holder, x[holder], y[holder]))
            if alive.sum() == 1:
                win, t_win = int(np.argmax(alive)), t
            else:
                al = np.flatnonzero(alive); holder = int(al[rng.integers(0, len(al))]); last_pass = t; HOLD.append((t, holder))
                t_fuse = t + FUSE
        if alive.sum() == 0:
            break
    return dict(px=PX, py=PY, hits=HITS, bbs=BBS, outs=OUTS, esc=ESC, win=win, t_win=t_win, ph=ph, hold=HOLD)


def scan_one(s):
    r = simulate(s, record=False)
    if r["win"] < 0:
        return f"seed {s}: no winner"
    esc = [(round(a, 1), NAMES[b][:3], L) for a, b, L in r["esc"]]
    outs = [(round(a, 1), NAMES[b][:3]) for a, b, _, _ in r["outs"]]
    return f"seed {s}: win {NAMES[r['win']]} at {r['t_win']:.1f}s outs {outs} esc {esc}"


CACHE = f"/tmp/_cb19_{SEED}.npz"
D = {}


def load():
    if D:
        return
    r = simulate(SEED)
    if r["win"] < 0:
        sys.exit("seed has no winner")
    D["px"], D["py"] = np.array(r["px"], np.float32), np.array(r["py"], np.float32)
    for q in ("hits", "bbs", "outs", "esc"):
        D[q] = np.array(r[q], np.float64).reshape(len(r[q]), -1) if r[q] else np.zeros((0, 5))
    D["hit_t"], D["bb_t"] = D["hits"][:, 0], D["bbs"][:, 0]
    D["ph"] = r["ph"]
    D["hold"] = r["hold"]
    D["win"] = WIN = r["win"]
    T_GAME = D["T_GAME"] = r["t_win"] + 0.35
    out_t = {int(o[1]): o[0] for o in D["outs"]}
    D["out_t"] = out_t
    ts, t = [], 0.0
    while t < T_GAME:
        ts.append(t)
        u = (t - (T_GAME - SLOW_A)) / 0.15
        rate = 1.0 if u < 0 else SLOW_LO + (1 - SLOW_LO) * (1 - smooth(u))
        t += rate / FPS
    D["n_main"] = len(ts)
    ts += [T_GAME] * int(OUTRO * FPS)
    D["ts"] = np.array(ts)
    D["n"] = len(ts)
    D["dur"] = D["n"] / FPS
    D["v_end"] = D["n_main"] / FPS
    wins = {c["name"]: c["wins"] for c in SEASON["cast"]}
    if not any(ep.get("episode") == EPISODE for ep in SEASON.get("episodes", [])):
        wins[NAMES[WIN]] += 1
    D["wins"] = wins
    r2 = np.random.default_rng(100)
    pal = COLS + [GOLD, WHITE, COLS[WIN], COLS[WIN]]
    D["conf"] = []
    for _ in range(190):
        a = -math.pi / 2 + r2.normal() * 0.9
        sp = 500 + 950 * r2.random()
        D["conf"].append(dict(vx=math.cos(a) * sp, vy=math.sin(a) * sp, col=pal[int(r2.integers(len(pal)))],
                              sz=7 + 8 * r2.random(), rot=r2.random() * 6.3, spin=r2.normal() * 10, d=r2.random() * 0.12))


def idx(t):
    return max(0, min(len(D["px"]) - 1, int(round(t * SFPS))))


def layer_at(k, t):
    L = 0
    for e in D["esc"]:
        if int(e[1]) == k and e[0] <= t:
            L = max(L, int(e[2]))
    return L


def draw_rings(f, glow, t, fade=1.0):
    HT, HS = D["hit_t"], D["hits"]
    for j in range(3):
        gc, g = gap_c(j, t, D["ph"]), gh(j, t)
        fl, fc = 0.0, -1
        for q in range(int(np.searchsorted(HT, t - 0.25, side="left")), int(np.searchsorted(HT, t, side="right"))):
            if int(HS[q, 4]) == j:
                v = 1 - (t - HT[q]) / 0.25
                if v > fl:
                    fl, fc = v, int(HS[q, 1])
        esc_fl = 0.0
        for e in D["esc"]:
            if int(e[2]) == j + 1 and 0 <= t - e[0] < 0.5:
                esc_fl = max(esc_fl, 1 - (t - e[0]) / 0.5)
        c = RING_C
        if fl > 0:
            c = tuple(int(v + (w - v) * 0.6 * fl) for v, w in zip(c, hi(COLS[fc], 0.25)))
        c = tuple(int(v * fade) for v in c)
        th = RING_TH - 4 * (2 - j) + int(10 * esc_fl)
        a0 = math.degrees(gc + g)
        a1 = math.degrees(gc + 2 * math.pi - g)
        rc = gc + math.pi
        r0, r1 = math.degrees(rc - RH[j]), math.degrees(rc + RH[j])
        pul = 0.75 + 0.25 * math.sin(t * 9 + j)
        rr = RAD[j]
        ell(glow, CX, CY, rr, rr, a0, a1, dark(c, 0.5 + 0.5 * esc_fl), th + 14)
        ell(f, CX, CY, rr, rr, a0, a1, c, th)
        redc = tuple(int(v * fade) for v in RED)
        if RH[j] > 0:
            ell(glow, CX, CY, rr, rr, r0 - 2, r1 + 2, dark(redc, pul), th + 26)
            ell(f, CX, CY, rr, rr, r0, r1, hi(redc, 0.15 * pul), th + 6)
        for s in (-1, 1):                      # bright gap posts so the opening reads instantly
            e = gc + s * g
            circ(f, CX + rr * math.cos(e), CY + rr * math.sin(e), th * 0.62, hi(c, 0.3))


BAR_Y = 1490


def bar_x(k):
    return W / 2 + (k - (NB - 1) / 2) * 168


def draw_bar(f, glow, t, v, win=-1):
    panel(f, 40, BAR_Y - 68, W - 40, BAR_Y + 120, 0.72)
    for k in range(NB):
        x = bar_x(k)
        ot = D["out_t"].get(k)
        if ot is not None and t >= ot:
            draw_face(f, x, BAR_Y - 14, 46, DEADC, dead=True)
            blit(f, sprite(NAMES[k], 32, (120, 120, 135)), x, BAR_Y + 54)
            continue
        if k == win:
            circ(glow, x, BAR_Y - 14, 76, COLS[k])
        draw_face(f, x, BAR_Y - 14, 46, COLS[k], happy=1.0 if k == win else 0.0)
        blit(f, sprite(NAMES[k], 32, hi(COLS[k], 0.2)), x, BAR_Y + 54)
        L = 3 if k == win else layer_at(k, t)
        for q in range(3):                     # three dots = rings escaped (progress, not points)
            cx_ = x + (q - 1) * 26
            if q < L:
                circ(glow, cx_, BAR_Y + 94, 14, COLS[k])
                circ(f, cx_, BAR_Y + 94, 9, hi(COLS[k], 0.3))
            else:
                circ(f, cx_, BAR_Y + 94, 8, (70, 70, 88), 2)


def draw_table(f, a):
    panel(f, 40, BAR_Y - 80, W - 40, BAR_Y + 120, 0.85 * a)
    blit(f, sprite(f"SEASON {SEASON['season']}", 34, GOLD), W / 2, BAR_Y - 52, a)
    order = sorted(range(NB), key=lambda k: (-D["wins"][NAMES[k]], k))
    for q, k in enumerate(order):
        x = bar_x(q)
        if a > 0.5:
            draw_face(f, x, BAR_Y + 4, 38, COLS[k], happy=1.0 if k == D["win"] else 0.0)
        blit(f, sprite(str(D["wins"][NAMES[k]]), 42, WHITE), x, BAR_Y + 78, a)


def render_core(i):
    v = i / FPS
    t = float(D["ts"][min(i, D["n"] - 1)])
    TG = D["T_GAME"]
    done = i >= D["n_main"]
    vd = v - D["v_end"]
    WIN = D["win"]
    ii = idx(t)
    f = BG.copy()
    glow = np.zeros_like(f)
    draw_rings(f, glow, t if not done else TG, 1.0 - (0.55 * smooth(vd / 0.4) if done else 0.0))
    late = []
    for k in range(NB):
        ot = D["out_t"].get(k)
        if ot is not None and t >= ot:
            continue
        if done and k == WIN:
            continue
        a_ = 1.0 - (smooth(vd / 0.4) if done else 0.0)
        if a_ <= 0.02:
            continue
        bx, by = D["px"][ii, k], D["py"][ii, k]
        for q in range(1, 9):
            j = idx(t - q * 0.012)
            cv2.line(glow, P(CX + bx, CY + by), P(CX + D["px"][j, k], CY + D["py"][j, k]),
                     dark(COLS[k], 0.9 * (1 - q / 9) * a_), max(1, int(BR * 1.4 * (1 - q / 9))), cv2.LINE_AA, K.SH)
        j = idx(t - 0.02)
        vx, vy = bx - D["px"][j, k], by - D["py"][j, k]
        vn = max(1e-6, math.hypot(vx, vy))
        d = math.hypot(bx, by)
        a = math.atan2(by, bx)
        mood = 0.0                               # eyes go wide near a red arc
        for jj in range(3):
            rc = gap_c(jj, t, D["ph"]) + math.pi
            if abs(d - RAD[jj]) < 120 and abs(wrap(a - rc)) < RH[jj] + 0.35:
                mood = max(mood, 1 - abs(d - RAD[jj]) / 120)
        circ(glow, CX + bx, CY + by, BR + 12, dark(COLS[k], a_))
        late.append((CX + bx, CY + by, BR * a_, COLS[k], dict(look=(vx / vn, vy / vn), mood=mood)))
    if done:
        u = smooth(vd / 0.7)
        bx, by = D["px"][ii, WIN], D["py"][ii, WIN]
        wx, wy = CX + bx * (1 - u), CY + by * (1 - u)
        rr = BR * (1 + 2.6 * u)
        circ(glow, wx, wy, rr * (1.5 + 0.12 * math.sin(vd * 6)), COLS[WIN])
        bob = 10 * math.sin(vd * 7) * u
        late.append((wx, wy + bob, rr, COLS[WIN], dict(happy=1.0)))
        ca = smooth((vd - 0.3) / 0.35)
        if ca > 0:
            late.append(("crown", wx, wy + bob - rr - 34 * ca + 30 * (1 - ca), 46 + 70 * ca))
    HT, HS = D["hit_t"], D["hits"]
    nh = int(np.searchsorted(HT, t, side="right"))
    for j in range(max(int(np.searchsorted(HT, t - 0.35, side="left")), nh - 20), nh):
        dt = t - HT[j]
        k = int(HS[j, 1])
        p0x, p0y = CX + HS[j, 2], CY + HS[j, 3]
        circ(glow, p0x, p0y, 10 + 110 * dt, COLS[k], 4)
        for q in range(7):
            a = q * 0.9 + j
            sp = 220 + 60 * ((j + q) % 4)
            vv = max(0.0, 1 - dt / 0.35)
            circ(glow, p0x + math.cos(a) * sp * dt, p0y + math.sin(a) * sp * dt, 6 * vv + 1, COLS[k])
            circ(f, p0x + math.cos(a) * sp * dt, p0y + math.sin(a) * sp * dt, 3.5 * vv + 0.5, hi(COLS[k], 0.5))
    for o in D["outs"]:                         # OUT: red burst + label
        dt = t - o[0]
        if 0 <= dt < 1.1:
            k = int(o[1]); ox, oy = CX + o[2], CY + o[3]
            if dt < 0.5:
                circ(glow, ox, oy, 20 + 260 * dt, RED, 8)
                for q in range(12):
                    a = q * 0.52
                    circ(f, ox + math.cos(a) * 320 * dt, oy + math.sin(a) * 320 * dt, 7 * (1 - dt / 0.5) + 1,
                         COLS[k] if q % 2 else RED)
                late.append((ox, oy, BR * (1 - dt / 0.5), DEADC, dict(dead=True)))
            late.append(("label", ox, oy - 90, f"{NAMES[k]} OUT", min(1.0, (1.1 - dt) / 0.2)))
    for e in D["esc"]:
        dt = t - e[0]
        k = int(e[1])
        if False:  # no ring labels in this mechanic
            late.append(("label", CX + D["px"][idx(e[0]), k], CY + D["py"][idx(e[0]), k] - 92,
                         "RING 2!" if int(e[2]) == 1 else "LAST RING!", min(1.0, (0.9 - dt) / 0.2), k))
    if not done:                                 # the bomb: red halo + fuse countdown on the carrier
        hk = [h for h in D["hold"] if h[0] <= t][-1][1]
        if D["out_t"].get(hk) is None or t < D["out_t"][hk]:
            bx, by = CX + D["px"][ii, hk], CY + D["py"][ii, hk]
            pul = 0.6 + 0.4 * math.sin(t * 14)
            circ(glow, bx, by, BR + 34, dark(RED, pul))
            circ(f, bx, by, BR + 9, RED, 5)
            nxt = min([o[0] for o in D["outs"] if o[0] >= t] + [99.0])
            left = max(0.0, nxt - t)
            late.append(("label", bx, by - 84, f"{left:.1f}", 1.0))
    BT, BS = D["bb_t"], D["bbs"]
    nb = int(np.searchsorted(BT, t, side="right"))
    for j in range(max(int(np.searchsorted(BT, t - 0.25, side="left")), nb - 10), nb):
        dt = t - BT[j]
        circ(glow, CX + BS[j, 3], CY + BS[j, 4], 8 + 130 * dt, WHITE, 4)
    g = cv2.resize(glow, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
    g = cv2.GaussianBlur(g, (0, 0), 3.5)
    g = cv2.resize(g, (W, H), interpolation=cv2.INTER_LINEAR)
    f = cv2.addWeighted(f, 1.0, g, 0.85, 0)
    for it in late:
        if it[0] == "crown":
            draw_crown(f, it[1], it[2], it[3], GOLD)
        elif it[0] == "label":
            col = RED if len(it) == 5 else hi(COLS[it[5]], 0.2)
            spr = sprite(it[3], 46, col, 4)
            hw = spr.shape[1] / 2 + 20
            blit(f, spr, min(W - hw, max(hw, it[1])), it[2], it[4])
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
    if not done and t > TG - SLOW_A:
        b = smooth((t - (TG - SLOW_A)) / 0.3)
        zm = 1 + 0.08 * b
        M = np.float32([[zm, 0, (1 - zm) * CX], [0, zm, (1 - zm) * CY]])
        f = cv2.warpAffine(f, M, (W, H), borderMode=cv2.BORDER_REPLICATE)
    blit(f, sprite(f"COLOR BATTLE #{EPISODE}", 36, GOLD), W / 2, 222)
    if done:
        blit(f, fit(f"{NAMES[WIN]} WINS!", 118, hi(COLS[WIN], 0.1), 1000, stroke=6), W / 2, 304, min(1.0, vd / 0.2),
             1 + 0.2 * max(0.0, 1 - vd / 0.35))
    else:
        ev = [(te, tx_) for te, tx_ in EVENTS if 0 <= t - te < 1.3]
        if v < 3.4:
            pa = 1 - smooth((v - 3.25) / 0.15)
            blit(f, fit("WHO GETS BLOWN UP?", 104, WHITE, 1000, stroke=6), W / 2, 302, pa, 1 + 0.04 * math.sin(v * 8))
        elif ev:
            te, tx_ = ev[-1]
            blit(f, sprite(tx_, 104, GOLD, 6), W / 2, 302, min(1.0, (1.3 - (t - te)) / 0.2), 1 + 0.3 * max(0.0, 1 - (t - te) / 0.15))
        else:
            blit_row(f, [sprite("PASS THE", 96, WHITE, 6), sprite("BOMB", 96, GOLD, 6)], W / 2, 302,
                     smooth((v - 3.4) / 0.15), gap=6)
    if not done:
        draw_bar(f, glow, t, v)
    else:
        ta = smooth((vd - T_TAB) / 0.25)
        qa = smooth((vd - 0.9) / 0.3)
        if qa > 0:
            blit_row(f, [sprite("Which color did you pick?", 44, WHITE, 4), emoji("\U0001F447", 46)], W / 2, 398, qa)
        if ta < 1:
            draw_bar(f, glow, t, v, win=WIN)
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


# ---------------------------------------------------------------- audio
SR = 48000
SAMPLES = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "audio", "piano_samples")
SAMP = ["A1", "C2", "A2", "C3", "E3", "A3", "C4", "E4", "A4", "C5", "E5", "A5"]
NN = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}


def midi(s):
    return 12 * (int(s[-1]) + 1) + NN[s[:-1]]


# In the Hall of the Mountain King (Grieg, 1875), main theme in B minor; every wall hit plays the next note
THEME = ("B3 C#4 D4 E4 F#4 D4 F#4 F4 C#4 F4 E4 C4 E4 "
         "B3 C#4 D4 E4 F#4 D4 F#4 B4 A4 F#4 D4 F#4 A4").split()
MELODY = [midi(s) for s in THEME] + [midi(s) + 7 for s in THEME] + [midi(s) + 12 for s in THEME] * 4
_wav = {}


def load_wav(p):
    if p not in _wav:
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
                             capture_output=True, check=True).stdout
        _wav[p] = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    return _wav[p]


def piano(m, dur=0.7):
    best = min(SAMP, key=lambda s: abs(midi(s) - m))
    x = load_wav(os.path.join(SAMPLES, best + ".mp3"))
    r = 2 ** ((m - midi(best)) / 12)
    idx_ = np.arange(0, min(len(x) - 1, int(dur * SR * r)), r)
    y = np.interp(idx_, np.arange(len(x)), x)
    n = int(min(0.25, dur / 2) * SR); y[-n:] *= np.linspace(1, 0, n) ** 2
    return y


def audio(out):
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

    def whoosh(ln=0.45):
        tt = np.arange(int(SR * ln)) / SR
        nz = r2.normal(size=len(tt))
        o = np.zeros_like(nz)
        for q in range(6):
            p = (q + 0.5) / 6
            fc = 500 + 3500 * p
            b, a = butter(2, [fc * 0.7 / (SR / 2), fc * 1.3 / (SR / 2)], "band")
            o += lfilter(b, a, nz) * np.exp(-((tt / ln - p) ** 2) / 0.02)
        return o * np.sin(np.pi * tt / ln)

    def thump(f0=55):
        tt = np.arange(int(SR * 0.25)) / SR
        return np.sin(2 * np.pi * (f0 + 40 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 14) * np.minimum(1, tt / 0.002)

    def pop():
        tt = np.arange(int(SR * 0.18)) / SR
        b, a = butter(2, [200 / (SR / 2), 2200 / (SR / 2)], "band")
        return lfilter(b, a, r2.normal(size=len(tt))) * np.exp(-tt * 30) + 0.6 * thump(90)[:len(tt)]

    add(whoosh(0.5), 0.0, 0.0, 0.25)
    HT, HS = D["hit_t"], D["hits"]
    last, q = -1.0, 0
    for j in range(len(HS)):                     # each wall hit = next note of the theme (no smear: >= 0.085 s apart)
        th = HT[j]
        if th > D["T_GAME"]:
            break
        if th - last < 0.085:
            continue
        m = MELODY[q % len(MELODY)]
        add(piano(m), V(th), HS[j, 2] / R * 0.7, 0.55)
        add(piano(m - 12, 0.5), V(th), HS[j, 2] / R * 0.7, 0.18)
        last, q = th, q + 1
    for o in D["outs"]:
        add(pop(), V(o[0]), o[2] / R * 0.7, 0.5)
        for s_, m in enumerate((64, 60, 55)):
            add(bell(hz(m), 0.5, 7), V(o[0]) + 0.08 * s_, 0.0, 0.12)
    for e in D["esc"]:
        if e[0] > D["T_GAME"]:
            continue
        for s_, m in enumerate((72, 76, 79) if int(e[2]) < 3 else (72, 76, 79, 84)):
            add(bell(hz(m), 0.6, 6), V(e[0]) + 0.05 * s_, 0.0, 0.1)
    for te, _ in EVENTS:
        add(whoosh(0.5), V(te) - 0.15, 0.0, 0.3)
    first3 = min([e[0] for e in D["esc"] if int(e[2]) == 2] + [D["T_GAME"] - 3])
    tb = V(first3)                               # heartbeat once someone reaches the outer ring
    while tb < D["v_end"] - 0.1:
        add(thump(55), tb, 0.0, 0.45)
        add(thump(48), tb + 0.18, 0.0, 0.3)
        tb += 0.5
    vE = D["v_end"]
    m0 = 59
    for s_, m in enumerate((m0, m0 + 4, m0 + 7, m0 + 12)):
        add(piano(m + 12, 2.0), vE + 0.05 + 0.08 * s_, (s_ - 1.5) / 4, 0.35)
    for m in (m0 - 12, m0, m0 + 4, m0 + 7):
        add(piano(m, 3.0), vE + 0.4, 0.0, 0.25)
    tt = np.arange(int(SR * 2.6)) / SR
    b, a = butter(2, [400 / (SR / 2), 3500 / (SR / 2)], "band")
    crowd = lfilter(b, a, r2.normal(size=len(tt))) * np.minimum(1, tt / 0.3) * np.exp(-np.maximum(0, tt - 1.2) * 2)
    crowd *= 1 + 0.3 * np.sin(2 * np.pi * 5.5 * tt)
    add(crowd / np.abs(crowd).max(), vE + 0.1, 0.0, 0.22)
    add(whoosh(0.35), vE + T_TAB, 0.0, 0.2)
    mix = np.stack([L, Rr], 1)
    fade = int(XFADE * SR)
    mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
    mix /= max(1e-9, np.abs(mix).max()) / 0.9
    with wave.open(out, "w") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((mix * 32767).astype(np.int16).tobytes())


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
    tmp = "/tmp/cb17"; os.makedirs(tmp, exist_ok=True)
    procs = [subprocess.Popen([sys.executable, me, "range", str(cuts[j]), str(cuts[j + 1]), f"{tmp}/_part{j}.mp4"])
             for j in range(nc)]
    audio(f"{tmp}/_audio.wav")
    if any(p.wait() for p in procs):
        sys.exit("render failed")
    with open(f"{tmp}/_parts.txt", "w") as fh:
        fh.write("".join(f"file '{tmp}/_part{j}.mp4'\n" for j in range(nc)))
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", f"{tmp}/_parts.txt",
                    "-c", "copy", f"{tmp}/_video.mp4"], check=True)
    ln = "loudnorm=I=-14:TP=-1.0:LRA=11"
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", f"{tmp}/_audio.wav", "-af", ln + ":print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True)
    js = json.loads(r.stderr[r.stderr.rindex("{"):r.stderr.rindex("}") + 1])
    ln2 = (f"{ln}:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}"
           f":measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true")
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", f"{tmp}/_video.mp4", "-i", f"{tmp}/_audio.wav",
                    "-map", "0:v", "-map", "1:a", "-af", ln2, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                    "-shortest", "-movflags", "+faststart", out], check=True)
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
        print("seed", SEED, "video", round(D["dur"], 2), "winner", NAMES[D["win"]], "at", round(D["T_GAME"], 2))
        return
    if cmd == "stills":
        for ts in sys.argv[2:]:
            i = min(D["n"] - 1, int(round(float(ts) * FPS)))
            Image.fromarray(render_frame(i)).save(f"/tmp/cb17_{float(ts):05.2f}.png")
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
