"""COLOR BATTLE #16: KING OF THE ZONE. The 6 cast balls bounce through the big white neon ring. A glowing zone drifts
around the arena: the ball that is ALONE inside it scores points (zone takes that ball's color, race bar on top grows).
With two or more balls inside nobody scores (zone flashes gold). After 22 s the most points wins.

Plan
- Hook (0-3 s): frame 0 moving, zone already drifting and owned within 1 s, big "PICK YOUR COLOR". Leader wears a crown.
- Escalations: 5 s "SPEED UP!", 10 s "SMALL ZONE!" (zone shrinks), 15 s "DOUBLE POINTS!", 19 s countdown 3-2-1.
- Finale: last 0.8 s slow motion + zoom, TIME UP; winner big with crown + confetti, season table, question, loop.
Helpers, look and cast from cb_red.py (COLOR BATTLE #13).

python3 cb_zone.py scan SEED... | info | stills t... | build out.mp4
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
from cb_red import (W, H, FPS, CX, CY, R, RING_TH, NB, NAMES, COLS, NOTES, SEASON, P, circ, sprite, fit, emoji, blit,
                    blit_row, panel, draw_face, draw_crown, hi, dark, smooth, tile_poly, BG, GOLD, WHITE, GREY, RING_C,
                    RED, DEADC)

EPISODE = 16
SEED = int(os.environ.get("SEED", 1))
BR = 36.0                                           # start radius
RMAX = 95.0
RMIN = 20.0
OA = 70.0                                          # area added per orb
ORBR = 11.0
T_GAME = float(os.environ.get("TG", 22.0))
EVENTS = [(5.0, "SPEED UP!"), (10.0, "SMALL ZONE!"), (15.0, "DOUBLE POINTS!")]
SLOW_A, SLOW_LO = 0.8, 0.35                               # last 0.8 s of the game in slow motion
OUTRO = 4.4
T_TAB = 2.5
XFADE = 0.5
SFPS = 60
DT = 1 / 600
NT = 60
TW = 2 * math.pi / NT
V0 = float(os.environ.get("V0", 560))

def speed_at(t):
    return V0 * (1 + 0.25 * (t >= 5.0))


RIN0 = R - RING_TH / 2


ZR0, ZR1 = 175.0, 118.0


def zone_r(t):
    return ZR0 + (ZR1 - ZR0) * smooth((t - 10.0) / 0.8)


def simulate(seed, record=True):
    rng = np.random.default_rng(seed)
    x, y, vx, vy = np.zeros(NB), np.zeros(NB), np.zeros(NB), np.zeros(NB)
    r = np.full(NB, BR)
    greed = 40 + 200 * rng.random(NB)
    for k in range(NB):
        a = -math.pi / 2 + 2 * math.pi * k / NB
        x[k], y[k] = 260 * math.cos(a), 260 * math.sin(a)
        b = a + math.pi + rng.normal() * 0.6
        vx[k], vy[k] = math.cos(b) * V0, math.sin(b) * V0
    score = np.zeros(NB)
    ph = float(rng.random() * 6.0)
    t, nf = 0.0, 0.0
    CNT, HITS, BBS, PX, PY, PR, ZN = [], [], [], [], [], [], []
    leads = []
    while t <= T_GAME + 1e-9:
        zx, zy = 200 * math.sin(ph), 180 * math.sin(1.37 * ph + 0.8)
        zr = zone_r(t)
        ins = [k for k in range(NB) if (x[k] - zx) ** 2 + (y[k] - zy) ** 2 < (zr - 0.2 * r[k]) ** 2]
        owner = ins[0] if len(ins) == 1 else (-2 if ins else -1)
        if t >= nf - 1e-9:
            ar = score + 0.05
            CNT.append(ar.copy())
            ZN.append((zx, zy, zr, owner))
            if record:
                PX.append(x.copy()); PY.append(y.copy()); PR.append(r.copy())
            ld = int(np.argmax(ar))
            if not leads or (leads[-1][1] != ld and ar[ld] > 1.03 * ar[leads[-1][1]]):
                leads.append((t, ld))
            nf += 1 / SFPS
        if owner >= 0:
            score[owner] += DT * (2.0 if t >= 15.0 else 1.0)
        sp = speed_at(t)
        ph += 0.9 * (1 + 0.3 * (t >= 5.0) + 0.3 * (t >= 15.0)) * DT
        x += vx * DT
        y += vy * DT
        t += DT
        for k in range(NB):                          # greedy balls lean toward the zone
            dx, dy = zx - x[k], zy - y[k]
            d = math.hypot(dx, dy) + 1e-6
            vx[k] += dx / d * greed[k] * DT * 4
            vy[k] += dy / d * greed[k] * DT * 4
        for i in range(NB):
            for j in range(i + 1, NB):
                dx, dy = x[j] - x[i], y[j] - y[i]
                d2 = dx * dx + dy * dy
                md = r[i] + r[j]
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
            d = math.hypot(x[k], y[k])
            rin = RIN0 - r[k]
            if d > rin:
                nx, ny = x[k] / d, y[k] / d
                x[k], y[k] = nx * rin, ny * rin
                vn = vx[k] * nx + vy[k] * ny
                if vn > 0:
                    vx[k] -= 2 * vn * nx
                    vy[k] -= 2 * vn * ny
                    kick = 0.25 * math.sin(t * 7.3 + 1.7 * k)
                    c, s_ = math.cos(kick), math.sin(kick)
                    vx[k], vy[k] = c * vx[k] - s_ * vy[k], s_ * vx[k] + c * vy[k]
                    vin = -(vx[k] * nx + vy[k] * ny)
                    spk = math.hypot(vx[k], vy[k])
                    if vin < 0.42 * spk:
                        vt = -vx[k] * ny + vy[k] * nx
                        vn2 = 0.42 * spk
                        vt2 = math.copysign(math.sqrt(spk * spk - vn2 * vn2), vt)
                        vx[k], vy[k] = -nx * vn2 - ny * vt2, -ny * vn2 + nx * vt2
                    HITS.append((t, k, x[k] * RIN0 / max(1.0, rin), y[k] * RIN0 / max(1.0, rin), vn))
            s = math.hypot(vx[k], vy[k])
            vx[k] *= sp / s
            vy[k] *= sp / s
    return dict(cnt=CNT, hits=HITS, bbs=BBS, leads=leads, px=PX, py=PY, pr=PR, zn=ZN)


def scan_one(s):
    r = simulate(s, record=False)
    cnt = np.array(r["cnt"], float)
    fin = cnt[-1] / cnt[-1].sum() * 100
    order = np.argsort(-fin)
    lc = len(r["leads"]) - 1
    late = [round(a, 1) for a, _ in r["leads"] if a > 15]
    zn = np.array(r["zn"]); eaten = int((zn[:, 3] >= 0).sum() * 100 / len(zn))
    return (f"seed {s}: winner {NAMES[order[0]]} {fin[order[0]]:.1f}% 2nd {NAMES[order[1]]} {fin[order[1]]:.1f}% "
            f"zone-owned% {eaten} lead changes {lc} late {late} leaders {[NAMES[b][:3] for _, b in r['leads']]}")


CACHE = f"_cb16_{SEED}_{V0:g}_{T_GAME:g}.npz"
D = {}


def load():
    if D:
        return
    if not os.path.exists(CACHE):
        r = simulate(SEED)
        np.savez_compressed(CACHE, cnt=np.array(r["cnt"], np.float64),
                            hits=np.array(r["hits"], np.float64).reshape(-1, 5), bbs=np.array(r["bbs"], np.float64).reshape(-1, 6),
                            px=np.array(r["px"], np.float32), py=np.array(r["py"], np.float32), pr=np.array(r["pr"], np.float32),
                            zn=np.array(r["zn"], np.float64))
    z = np.load(CACHE)
    for q in ("cnt", "hits", "bbs", "px", "py", "pr", "zn"):
        D[q] = z[q]
    D["hit_t"], D["bb_t"] = D["hits"][:, 0], D["bbs"][:, 0]
    pct = D["cnt"] / D["cnt"].sum(1, keepdims=True) * 100
    D["pct"] = pct
    lead, L = 0, []
    for row in pct:
        b = int(np.argmax(row))
        if b != lead and row[b] - row[lead] > 0.8:
            lead = b
        L.append(lead)
    D["lead"] = L
    D["win"] = int(np.argmax(pct[-1]))
    ts, t = [], 0.6                     # frame 0 is already moving and painting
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


def draw_ring(f, glow, t):
    th0 = -math.pi / 2 + 0.4 * t
    fl, fc = [0.0] * NT, [-1] * NT
    HT, HS = D["hit_t"], D["hits"]
    nh = int(np.searchsorted(HT, t, side="right"))
    for q in range(int(np.searchsorted(HT, t - 0.3, side="left")), nh):
        j = int(((math.atan2(HS[q, 3], HS[q, 2]) - (-math.pi / 2 + 0.4 * HT[q])) % (2 * math.pi)) / TW) % NT
        v = 1 - (t - HT[q]) / 0.3
        if v > fl[j]:
            fl[j], fc[j] = v, int(HS[q, 1])
    for j in range(NT):
        a1, a2 = th0 + j * TW + 0.008, th0 + (j + 1) * TW - 0.008
        r0, r1 = R - RING_TH / 2, R + RING_TH / 2 + 8 * fl[j]
        c = RING_C
        if fl[j] > 0:
            c = tuple(int(v + (w - v) * 0.85 * fl[j]) for v, w in zip(c, hi(COLS[fc[j]], 0.25)))
        cv2.fillPoly(glow, [tile_poly(a1 - 0.01, a2 + 0.01, r0 - 6, r1 + 6)], dark(c, 0.45), cv2.LINE_AA, K.SH)
        cv2.fillPoly(f, [tile_poly(a1, a2, r0, r1)], c, cv2.LINE_AA, K.SH)


BAR_Y = 1462


def bar_x(k):
    return W / 2 + (k - (NB - 1) / 2) * 168


def draw_bar(f, glow, pct, lead, win=-1):
    panel(f, 40, BAR_Y - 70, W - 40, BAR_Y + 112, 0.72)
    for k in range(NB):
        x = bar_x(k)
        if k == win or (win < 0 and k == lead):
            circ(glow, x, BAR_Y - 16, 70, COLS[k])
        draw_face(f, x, BAR_Y - 16, 44, COLS[k] if (win < 0 or k == win) else DEADC, happy=1.0 if k == win else 0.0)
        blit(f, sprite(NAMES[k], 28, hi(COLS[k], 0.2)), x, BAR_Y + 42)
        blit(f, sprite(f"{pct[k]:.0f}%", 40, WHITE), x, BAR_Y + 84)


def draw_table(f, a):
    panel(f, 40, BAR_Y - 70, W - 40, BAR_Y + 112, 0.85 * a)
    blit(f, sprite(f"SEASON {SEASON['season']}", 34, GOLD), W / 2, BAR_Y - 44, a)
    order = sorted(range(NB), key=lambda k: (-D["wins"][NAMES[k]], k))
    for q, k in enumerate(order):
        x = bar_x(q)
        if a > 0.5:
            draw_face(f, x, BAR_Y + 10, 38, COLS[k], happy=1.0 if k == D["win"] else 0.0)
        blit(f, sprite(str(D["wins"][NAMES[k]]), 42, WHITE), x, BAR_Y + 80, a)


def race_bar(f, pct, y):
    x0, x1 = 90, W - 90
    tot = max(1e-6, pct.sum())
    cv2.rectangle(f, (x0 - 4, int(y - 18)), (x1 + 4, int(y + 18)), (30, 28, 40), -1)
    x = x0
    for k in np.argsort(-pct):
        w = (x1 - x0) * pct[k] / max(tot, 100.0) if tot < 100 else (x1 - x0) * pct[k] / tot
        cv2.rectangle(f, (int(x), int(y - 14)), (int(x + w), int(y + 14)), COLS[k], -1)
        x += w


def render_core(i):
    v = i / FPS
    t = float(D["ts"][min(i, D["n"] - 1)])
    done = i >= D["n_main"]
    vd = v - D["v_end"]
    WIN = D["win"]
    ii = idx(t)
    pct = D["pct"][ii]
    lead = D["lead"][ii]
    f = BG.copy()
    glow = np.zeros_like(f)
    zi = D["zn"][ii]
    zx_, zy_, zr_, ow_ = float(zi[0]), float(zi[1]), float(zi[2]), int(zi[3])
    za = 1.0 - (smooth(vd / 0.3) if done else 0.0)
    if za > 0.02:
        zc = COLS[ow_] if ow_ >= 0 else (GOLD if ow_ == -2 else (225, 230, 245))
        pul = 1 + 0.03 * math.sin(max(t, 0) * (14 if ow_ == -2 else 5))
        zq = zr_ * pul
        circ(glow, CX + zx_, CY + zy_, zq, dark(zc, (0.34 if ow_ >= 0 else 0.12) * za))
        circ(glow, CX + zx_, CY + zy_, zq, dark(zc, 0.9 * za), 14)
        circ(f, CX + zx_, CY + zy_, zq, dark(hi(zc, 0.25), za), 5)
    tx = t if not done else T_GAME + vd
    draw_ring(f, glow, tx)
    late = []
    for k in range(NB):
        if done and k == WIN:
            continue
        bx, by = D["px"][ii, k], D["py"][ii, k]
        rk = float(D["pr"][ii, k])
        a_ = 1.0 - (smooth(vd / 0.4) if done else 0.0)
        if a_ <= 0.02:
            continue
        for q in range(1, 9):
            j = idx(t - q * 0.012)
            px, py = D["px"][j, k], D["py"][j, k]
            w = D["pr"][ii, k] * 1.4 * (1 - q / 9)
            cv2.line(glow, P(CX + bx, CY + by), P(CX + px, CY + py), dark(COLS[k], 0.9 * (1 - q / 9) * a_), max(1, int(w)),
                     cv2.LINE_AA, K.SH)
        j = idx(t - 0.02)
        vx, vy = bx - D["px"][j, k], by - D["py"][j, k]
        vn = max(1e-6, math.hypot(vx, vy))
        circ(glow, CX + bx, CY + by, rk + 12, dark(COLS[k], a_))
        late.append((CX + bx, CY + by, rk * a_, COLS[k], dict(look=(vx / vn, vy / vn), happy=1.0 if k == lead and not done else 0.0)))
        if k == lead and not done:
            late.append(("crown", CX + bx, CY + by - rk - 14, 30 + rk * 0.35))
    if done:
        u = smooth(vd / 0.7)
        bx, by = D["px"][ii, WIN], D["py"][ii, WIN]
        wx, wy = CX + bx * (1 - u), CY + by * (1 - u)
        rr = float(D["pr"][ii, WIN]) * (1 + 2.6 * u) if True else 0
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
        hx, hy = HS[j, 2], HS[j, 3]
        dd = max(1.0, math.hypot(hx, hy))
        nx, ny = hx / dd, hy / dd
        k = int(HS[j, 1])
        p0x, p0y = CX + nx * (R - 14), CY + ny * (R - 14)
        circ(glow, p0x, p0y, 10 + 110 * dt, COLS[k], 4)
        for q in range(7):
            a = math.atan2(-ny, -nx) + (q - 3) * 0.32 + 0.1 * math.sin(j * 3.1 + q)
            sp = 260 + 60 * ((j + q) % 4)
            qx, qy = p0x + math.cos(a) * sp * dt, p0y + math.sin(a) * sp * dt
            vv = max(0.0, 1 - dt / 0.35)
            circ(glow, qx, qy, 6 * vv + 1, COLS[k])
            circ(f, qx, qy, 3.5 * vv + 0.5, hi(COLS[k], 0.5))
    BT, BS = D["bb_t"], D["bbs"]
    nb = int(np.searchsorted(BT, t, side="right"))
    for j in range(max(int(np.searchsorted(BT, t - 0.25, side="left")), nb - 10), nb):
        dt = t - BT[j]
        circ(glow, CX + BS[j, 3], CY + BS[j, 4], 8 + 130 * dt, WHITE, 4)
        for q in range(10):
            a = q * 0.628 + j
            circ(f, CX + BS[j, 3] + math.cos(a) * 200 * dt, CY + BS[j, 4] + math.sin(a) * 200 * dt,
                 4 * max(0.0, 1 - dt / 0.25) + 0.5, COLS[int(BS[j, 1 + q % 2])])
    g = cv2.resize(glow, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
    g = cv2.GaussianBlur(g, (0, 0), 3.5)
    g = cv2.resize(g, (W, H), interpolation=cv2.INTER_LINEAR)
    f = cv2.addWeighted(f, 1.0, g, 0.85, 0)
    for it in late:
        if it[0] == "crown":
            draw_crown(f, it[1], it[2], it[3], GOLD)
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
    # slow-motion zoom on the last 0.8 s
    if not done and t > T_GAME - SLOW_A:
        b = smooth((t - (T_GAME - SLOW_A)) / 0.3)
        zm = 1 + 0.08 * b
        M = np.float32([[zm, 0, (1 - zm) * CX], [0, zm, (1 - zm) * CY]])
        f = cv2.warpAffine(f, M, (W, H), borderMode=cv2.BORDER_REPLICATE)
    # ---- HUD
    blit(f, sprite(f"COLOR BATTLE #{EPISODE}", 36, GOLD), W / 2, 222)
    if done:
        blit(f, fit(f"{NAMES[WIN]} WINS!", 118, hi(COLS[WIN], 0.1), 1000, stroke=6), W / 2, 304, min(1.0, vd / 0.2),
             1 + 0.2 * max(0.0, 1 - vd / 0.35))
    else:
        ev = [(te, tx_) for te, tx_ in EVENTS if 0 <= t - te < 1.3]
        cd = T_GAME - t
        if v < 3.6:
            pa = 1 - smooth((v - 3.45) / 0.15)
            blit(f, fit("PICK YOUR COLOR", 104, WHITE, 1000, stroke=6), W / 2, 302, pa, 1 + 0.04 * math.sin(v * 8))
        elif 0 < cd <= 3.0:
            n = int(math.ceil(cd))
            blit(f, sprite(f"{n}", 120, (255, 90, 100) if n == 1 else WHITE, 6), W / 2, 300, 1.0,
                 1 + 0.35 * max(0.0, 1 - (n - cd) / 0.2))
        elif ev:
            te, tx_ = ev[-1]
            blit(f, sprite(tx_, 104, GOLD, 6), W / 2, 302, min(1.0, (1.3 - (t - te)) / 0.2), 1 + 0.3 * max(0.0, 1 - (t - te) / 0.15))
        else:
            blit_row(f, [sprite("HOLD", 100, WHITE, 6), sprite("THE ZONE", 100, COLS[lead], 6)], W / 2, 302,
                     smooth((v - 3.6) / 0.15), gap=6)
    sl_y = 398
    if not done:
        race_bar(f, pct, sl_y)
        draw_bar(f, glow, pct, lead)
    else:
        ta = smooth((vd - T_TAB) / 0.25)
        qa = smooth((vd - 0.9) / 0.3)
        if qa > 0:
            blit_row(f, [sprite("Which color did you pick?", 44, WHITE, 4), emoji("\U0001F447", 46)], W / 2, sl_y, qa)
        else:
            race_bar(f, pct, sl_y)
        if ta < 1:
            draw_bar(f, glow, pct, -1, win=WIN)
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

    notes = {}

    def note(m, dec):
        if (m, dec) not in notes:
            notes[(m, dec)] = bell(hz(m), 0.6, dec)
        return notes[(m, dec)]

    bp = butter(2, [1800 / (SR / 2), 7000 / (SR / 2)], "band")
    clicks = []
    for _ in range(6):
        tt = np.arange(int(SR * 0.035)) / SR
        clicks.append(lfilter(*bp, r2.normal(size=len(tt))) * np.exp(-tt * 160))

    def splat():
        tt = np.arange(int(SR * 0.12)) / SR
        lo = butter(2, [300 / (SR / 2), 2500 / (SR / 2)], "band")
        return lfilter(*lo, r2.normal(size=len(tt))) * np.exp(-tt * 40)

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

    def tick(f0):
        tt = np.arange(int(SR * 0.09)) / SR
        return (np.sin(2 * np.pi * f0 * tt) + 0.4 * np.sin(4 * np.pi * f0 * tt)) * np.exp(-tt * 45)

    def thump(f0=55):
        tt = np.arange(int(SR * 0.25)) / SR
        return np.sin(2 * np.pi * (f0 + 40 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 14) * np.minimum(1, tt / 0.002)

    add(whoosh(0.5), 0.0, 0.0, 0.3)
    HT, HS = D["hit_t"], D["hits"]
    dens = np.searchsorted(HT, HT, side="right") - np.searchsorted(HT, HT - 0.5, side="left")
    for j in range(len(HS)):
        th, k, hx = HT[j], int(HS[j, 1]), HS[j, 2]
        rate = dens[j] / 0.5
        add(note(NOTES[k], int(6 + 0.4 * rate)), V(th), hx / R * 0.7, 0.3 / math.sqrt(1 + 0.08 * rate))
    BT, BS = D["bb_t"], D["bbs"]
    for j in range(len(BS)):
        add(splat(), V(BT[j]), BS[j, 3] / R * 0.7, 0.2)
        add(clicks[j % 6], V(BT[j]), BS[j, 3] / R * 0.7, 0.1)
    own = D["zn"][:, 3].astype(int)
    for i in range(1, len(own)):
        if own[i] != own[i - 1] and own[i] >= 0:
            kk = own[i]
            add(note(NOTES[kk] + 12, 10), V(i / SFPS), D["px"][i, kk] / R * 0.7, 0.16)
        elif own[i] == -2 and own[i - 1] >= 0:
            add(tick(330), V(i / SFPS), 0.0, 0.12)
    for te, _ in EVENTS:
        add(whoosh(0.5), V(te) - 0.15, 0.0, 0.35)
        for q, m in enumerate((72, 76, 79, 84)):
            add(bell(hz(m), 0.6, 6), V(te) + 0.04 * q, 0.0, 0.08)
    for s_ in (3, 2, 1):
        add(tick(880 if s_ > 1 else 1175), V(T_GAME - s_), 0.0, 0.3)
    tb = V(T_GAME - 3.0)
    while tb < D["v_end"] - 0.1:
        add(thump(55), tb, 0.0, 0.5)
        add(thump(48), tb + 0.18, 0.0, 0.35)
        tb += 0.5
    vE = D["v_end"]
    m0 = NOTES[D["win"]]
    for q, m in enumerate((0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24)):
        add(note(m0 + m, 8), vE + 0.3 + 0.05 * q, (q - 5) / 7, 0.09)
    for q, m in enumerate((m0, m0 + 4, m0 + 7, m0 + 12)):
        add(bell(hz(m), 1.0, 4.0), vE + 0.05 + 0.08 * q, (q - 1.5) / 4, 0.18)
    for m in (m0 - 12, m0, m0 + 4, m0 + 7, m0 + 12, m0 + 16):
        add(bell(hz(m), 3.2, 1.5), vE + 0.4, 0.0, 0.13)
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
    K.D.update(D)
    K.build.__globals__["D"] = D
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
        print("seed", SEED, "video", round(D["dur"], 2), "frames", D["n"], "winner", NAMES[D["win"]],
              "final %", [round(float(q), 1) for q in D["pct"][-1]])
        ch = [(round(i / SFPS, 1), NAMES[b]) for i, b in enumerate(D["lead"]) if i == 0 or D["lead"][i - 1] != b]
        print("crown", ch)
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
