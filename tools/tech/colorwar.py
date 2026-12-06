"""Satisfying short: COLOR WAR. 6 colored balls bounce inside a spinning rainbow ring made of 48 tiles.
Every wall hit paints the tile it touches in the ball's color. Every 5 s the color with the fewest tiles is OUT:
its ball pops and its tiles go dark. The last color standing floods the whole ring (participation: "Pick a color").
Every wall hit plays the ball's own note (C major pentatonic, synthesized), so the music thins out as colors drop out.
Copied from lastball.py (same look, physics and sound kit); the gap is replaced by paintable tiles.

python3 colorwar.py scan SEED...        -> elimination order / margins / final duel per seed (G VMIN VMAX ROT via env)
python3 colorwar.py info                -> simulate chosen SEED, cache it, print timings
python3 colorwar.py stills t...         -> still_XX.png
python3 colorwar.py sheet t1 t2 t3 t4   -> sheet.png (2x2 contact sheet, half size)
python3 colorwar.py build out.mp4       -> parallel render chunks + audio + 2-pass loudnorm -14 LUFS
"""
import json
import math
import os
import subprocess
import sys

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1080, 1920, 30
CX, CY = 540.0, 885.0
R = 400.0
RING_TH = 26
BR = 25.0
NB = 6
NT = 48                                                   # ring tiles
NAMES = ["RED", "ORANGE", "YELLOW", "GREEN", "BLUE", "PURPLE"]
COLS = [(255, 64, 64), (255, 112, 12), (255, 228, 40), (60, 220, 90), (70, 125, 255), (180, 85, 255)]
NOTES = [60, 62, 64, 67, 69, 72]                          # C major pentatonic, one voice per ball
G = float(os.environ.get("G", 950))
VMIN = float(os.environ.get("VMIN", 800))
VMAX = float(os.environ.get("VMAX", 1250))
ROT_W = float(os.environ.get("ROT", 0.6))                 # ring rotation rad/s (clockwise on screen)
SEED = int(os.environ.get("SEED", 1))
TE = [5.0, 10.0, 15.0, 20.0, 25.0]                        # every 5 s the color with the fewest tiles is OUT
PRE = 0.3                                                 # physics pre-roll: frame 0 already shows motion
OUTRO = 4.0
XFADE = 0.5
DT = 1 / 900
RIN = R - RING_TH / 2 - BR
TW = 2 * math.pi / NT
ROT0 = -math.pi / 2 - math.pi / NB                        # color k's start section faces ball k
SH = 4
SC = 1 << SH
YELLOW = (255, 214, 80)
GREY = (200, 200, 212)
DEAD = (40, 40, 54)
DANGER = (255, 80, 80)
TITLE = "COLOR WAR"
SUB = "Fewest tiles = OUT every 5 s"


def smooth(u):
    u = min(1.0, max(0.0, u))
    return u * u * (3 - 2 * u)


def ring_ang(t):
    return ROT0 + ROT_W * t


def angdiff(a, b):
    return (a - b + math.pi) % (2 * math.pi) - math.pi


# ---------------------------------------------------------------- simulation
def simulate(seed, record=True):
    rng = np.random.default_rng(seed)
    x, y, vx, vy = [0.0] * NB, [0.0] * NB, [0.0] * NB, [0.0] * NB
    alive = [True] * NB
    for k in range(NB):
        a = -math.pi / 2 + 2 * math.pi * k / NB
        x[k], y[k] = 70 * math.cos(a), 70 * math.sin(a)
        sp = 650 + 150 * rng.random()
        b = a + rng.normal() * 0.35
        vx[k], vy[k] = sp * math.cos(b), sp * math.sin(b)
    own = [j * NB // NT for j in range(NT)]
    cnt = [NT // NB] * NB
    lastp = [0.0] * NB
    npaint = [0] * NB
    lead = [-1]
    t, nf, ne, t_end, winner = -PRE, -PRE, 0, None, -1
    FX, FY, HITS, BBS, PAINT, ELIM, LEADS = [], [], [], [], [], [], []

    def upd_lead(tt):
        al = [q for q in range(NB) if alive[q]]
        best = max(cnt[q] for q in al)
        ld = lead[0]
        if ld >= 0 and alive[ld] and cnt[ld] == best:
            return
        c = [q for q in al if cnt[q] == best]
        if ld < 0 and len(c) > 1:
            return
        nl = max(c, key=lambda q: lastp[q])
        if nl != ld:
            lead[0] = nl
            LEADS.append((tt, nl))

    while True:
        while t >= nf - 1e-9:
            if record:
                FX.append([x[k] if alive[k] else np.nan for k in range(NB)])
                FY.append([y[k] if alive[k] else np.nan for k in range(NB)])
            nf += 1 / FPS
        if t_end is not None:
            if t - t_end >= OUTRO or not record:
                break
            t += DT                      # frozen after the final: the winner is animated in the renderer
            continue
        if ne < len(TE) and t >= TE[ne] - 1e-9:
            te = TE[ne]
            order = sorted((k for k in range(NB) if alive[k]), key=lambda q: (cnt[q], lastp[q]))
            k = order[0]
            ELIM.append((te, k, x[k], y[k], cnt[k], cnt[order[1]] - cnt[k]))
            alive[k] = False
            for j in range(NT):
                if own[j] == k:
                    own[j] = -1
                    PAINT.append((te, j, -1, k))
            cnt[k] = 0
            ne += 1
            if ne == len(TE):
                t_end, winner = te, order[1]
                pw = math.atan2(y[winner], x[winner])
                for j in range(NT):          # flood: a wave from the winner around both sides of the ring
                    if own[j] != winner:
                        d = abs(angdiff(ring_ang(te) + (j + 0.5) * TW, pw))
                        PAINT.append((te + 0.25 + 1.1 * d / math.pi, j, winner, own[j]))
                if lead[0] != winner:
                    lead[0] = winner
                    LEADS.append((te, winner))
                continue
            upd_lead(te)
        fs = 1 + 0.06 * ne
        for k in range(NB):
            if alive[k]:
                vy[k] += G * DT
                x[k] += vx[k] * DT
                y[k] += vy[k] * DT
        t += DT
        al = [k for k in range(NB) if alive[k]]
        for ii in range(len(al)):
            i = al[ii]
            for jj in range(ii + 1, len(al)):
                j = al[jj]
                dx, dy = x[j] - x[i], y[j] - y[i]
                d2 = dx * dx + dy * dy
                if 1e-9 < d2 < 4 * BR * BR:
                    d = math.sqrt(d2)
                    nx, ny = dx / d, dy / d
                    ov = (2 * BR - d) / 2
                    x[i] -= nx * ov
                    y[i] -= ny * ov
                    x[j] += nx * ov
                    y[j] += ny * ov
                    vrel = (vx[j] - vx[i]) * nx + (vy[j] - vy[i]) * ny
                    if vrel < 0:
                        vx[i] += vrel * nx
                        vy[i] += vrel * ny
                        vx[j] -= vrel * nx
                        vy[j] -= vrel * ny
                        BBS.append((t, i, j, (x[i] + x[j]) / 2, (y[i] + y[j]) / 2, -vrel))
        for k in al:
            d = math.hypot(x[k], y[k])
            if d <= RIN:
                continue
            nx, ny = x[k] / d, y[k] / d
            vn = vx[k] * nx + vy[k] * ny
            x[k], y[k] = nx * RIN, ny * RIN
            if vn <= 0:
                continue
            vx[k] -= 2 * vn * nx
            vy[k] -= 2 * vn * ny
            kick = 30 * math.sin(t * 7.3 + 1.7 * k)
            vx[k] -= ny * kick
            vy[k] += nx * kick
            sp = math.hypot(vx[k], vy[k])
            vin = -(vx[k] * nx + vy[k] * ny)
            if vin < 0.42 * sp:          # no wall riding: leave the wall at >= 25 degrees
                vt = -vx[k] * ny + vy[k] * nx
                vn2 = 0.42 * sp
                vt2 = math.copysign(math.sqrt(sp * sp - vn2 * vn2), vt)
                vx[k], vy[k] = -nx * vn2 - ny * vt2, -ny * vn2 + nx * vt2
            sc = min(max(sp, VMIN * fs), VMAX * fs) / sp
            vx[k] *= sc
            vy[k] *= sc
            HITS.append((t, k, x[k], y[k], vn))
            j = int(((math.atan2(ny, nx) - ring_ang(t)) % (2 * math.pi)) / TW) % NT
            lastp[k] = t
            o = own[j]
            if o != k:
                own[j] = k
                cnt[k] += 1
                if o >= 0:
                    cnt[o] -= 1
                npaint[k] += 1
                PAINT.append((t, j, k, o))
                upd_lead(t)
    PAINT.sort(key=lambda e: e[0])
    return dict(fx=FX, fy=FY, hits=HITS, bbs=BBS, paint=PAINT, elim=ELIM, leads=LEADS, t_end=t_end,
                winner=winner, npaint=npaint)


def scan_one(s):
    r = simulate(s, record=False)
    el = r["elim"]
    duel = [e[0] for e in r["leads"] if TE[-2] < e[0] < TE[-1]]
    last = round(TE[-1] - duel[-1], 2) if duel else None
    return (f"seed {s}: out {[NAMES[int(e[1])][:3] for e in el]} tiles {[int(e[4]) for e in el]} "
            f"margin {[int(e[5]) for e in el]} duel_lead_chg {len(duel)} last_chg_before_end {last} "
            f"lead_chg {len(r['leads'])} win {NAMES[r['winner']]} paints {r['npaint'][r['winner']]}")


CACHE = f"_cw_{SEED}_{G:g}_{VMIN:g}_{VMAX:g}_{ROT_W:g}.npz"
FX = FY = HITS = BBS = PAINT = ELIM = LEADS = HIT_T = BB_T = ELIM_T = PNT_T = OWN = LASTC = CNT = LEADF = None
T_END, WIN, NPW, N_FRAMES, DUR, PREF = 0.0, -1, 0, 0, 0.0, 0
CONF = []
WIN_P0 = (0.0, 0.0)


def lighter(c, f=0.35):
    return tuple(int(v * (1 - f) + 255 * f) for v in c)


PAL_D1 = [tuple(int(v * 0.42) for v in c) for c in COLS]
PAL_D2 = [tuple(int(v * 0.2) for v in c) for c in COLS]
PAL_HI = [tuple(min(255, int(v * 0.45 + 150)) for v in c) for c in COLS]
TXT_C = [lighter(c, 0.3) for c in COLS]


def load():
    global FX, FY, HITS, BBS, PAINT, ELIM, LEADS, HIT_T, BB_T, ELIM_T, PNT_T, OWN, LASTC, CNT, LEADF
    global T_END, WIN, NPW, N_FRAMES, DUR, PREF, CONF, WIN_P0
    if not os.path.exists(CACHE):
        s = simulate(SEED)
        np.savez(CACHE, fx=np.array(s["fx"], np.float32), fy=np.array(s["fy"], np.float32),
                 hits=np.array(s["hits"], np.float64).reshape(-1, 5), bbs=np.array(s["bbs"], np.float64).reshape(-1, 6),
                 paint=np.array(s["paint"], np.float64).reshape(-1, 4), elim=np.array(s["elim"], np.float64).reshape(-1, 6),
                 leads=np.array(s["leads"], np.float64).reshape(-1, 2),
                 meta=np.array([s["t_end"], s["winner"], s["npaint"][s["winner"]]]))
    z = np.load(CACHE)
    FX, FY, HITS, BBS, PAINT, ELIM, LEADS = (z[q] for q in ("fx", "fy", "hits", "bbs", "paint", "elim", "leads"))
    T_END, WIN, NPW = float(z["meta"][0]), int(z["meta"][1]), int(z["meta"][2])
    HIT_T, BB_T, ELIM_T, PNT_T = HITS[:, 0], BBS[:, 0], ELIM[:, 0], PAINT[:, 0]
    PREF = int(round(PRE * FPS))
    N_FRAMES = len(FX) - PREF
    DUR = N_FRAMES / FPS
    own = np.array([j * NB // NT for j in range(NT)], np.int16)
    lastc = np.full(NT, -9.0, np.float32)
    OWN = np.zeros((N_FRAMES, NT), np.int16)
    LASTC = np.zeros((N_FRAMES, NT), np.float32)
    LEADF = np.full(N_FRAMES, -1, np.int16)
    p = q = 0
    ld = -1
    for i in range(N_FRAMES):
        t = i / FPS + 1e-6
        while p < len(PAINT) and PAINT[p, 0] <= t:
            j = int(PAINT[p, 1])
            own[j], lastc[j] = int(PAINT[p, 2]), PAINT[p, 0]
            p += 1
        while q < len(LEADS) and LEADS[q, 0] <= t:
            ld = int(LEADS[q, 1])
            q += 1
        OWN[i], LASTC[i], LEADF[i] = own, lastc, ld
    CNT = np.stack([(OWN == k).sum(1) for k in range(NB)], 1)
    ie = min(len(FX) - 1, int(round(T_END * FPS)) + PREF)
    WIN_P0 = (float(FX[ie, WIN]), float(FY[ie, WIN]))
    r2 = np.random.default_rng(100)
    pal = COLS + [(255, 205, 60), (255, 255, 255), COLS[WIN], COLS[WIN]]
    CONF = []
    for _ in range(170):
        a = -math.pi / 2 + r2.normal() * 0.9
        sp = 500 + 900 * r2.random()
        CONF.append(dict(vx=math.cos(a) * sp, vy=math.sin(a) * sp, col=pal[int(r2.integers(len(pal)))],
                         sz=6 + 7 * r2.random(), rot=r2.random() * 6.3, spin=r2.normal() * 10, d=r2.random() * 0.12))


def P(x, y):
    return (int(round(x * SC)), int(round(y * SC)))


def circ(img, x, y, r, c, th=-1):
    cv2.circle(img, P(x, y), max(1, int(round(r * SC))), c, th, cv2.LINE_AA, SH)


def _font(size):
    for f in ["/usr/share/fonts/truetype/noto/NotoSans-Black.ttf",
              "/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf",
              "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]:
        if os.path.exists(f):
            return ImageFont.truetype(f, size)
    raise FileNotFoundError("font")


_spr = {}


def sprite(text, size, col=(245, 245, 245), cache=True):
    key = (text, size, col)
    if key in _spr:
        return _spr[key]
    f = _font(size)
    x0, y0, x1, y1 = f.getbbox(text)
    im = Image.new("RGBA", (x1 - x0 + 20, y1 - y0 + 20), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((10 - x0, 10 - y0), text, font=f, fill=col + (255,))
    a = np.asarray(im).astype(np.float32)
    if cache:
        _spr[key] = a
    return a


def fit(text, size, col, maxw):
    while size > 24:
        s = sprite(text, size, col)
        if s.shape[1] - 20 <= maxw:
            return s
        size -= 4
    return sprite(text, size, col)


def emoji(ch, height):
    key = ("emoji", ch, height)
    if key not in _spr:
        try:
            f = ImageFont.truetype("/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf", 109)
            im = Image.new("RGBA", (180, 180), (0, 0, 0, 0))
            ImageDraw.Draw(im).text((20, 20), ch, font=f, embedded_color=True)
            im = im.crop(im.getbbox())
            im = im.resize((max(1, int(im.width * height / im.height)), height), Image.LANCZOS)
            _spr[key] = np.asarray(im).astype(np.float32)
        except Exception:
            _spr[key] = None
    return _spr[key]


def blit(frame, spr, cx, cy, a=1.0, scale=1.0):
    if spr is None or a <= 0:
        return
    if scale != 1.0:
        h, w = spr.shape[:2]
        im = Image.fromarray(spr.astype(np.uint8), "RGBA").resize((max(1, int(w * scale)), max(1, int(h * scale))),
                                                                  Image.BILINEAR)
        spr = np.asarray(im).astype(np.float32)
    h, w = spr.shape[:2]
    x0, y0 = int(round(cx - w / 2)), int(round(cy - h / 2))
    xa, ya, xb, yb = max(0, x0), max(0, y0), min(W, x0 + w), min(H, y0 + h)
    if xa >= xb or ya >= yb:
        return
    s = spr[ya - y0:yb - y0, xa - x0:xb - x0]
    al = s[..., 3:4] / 255.0 * min(1.0, a)
    reg = frame[ya:yb, xa:xb].astype(np.float32)
    frame[ya:yb, xa:xb] = (reg * (1 - al) + s[..., :3] * al).astype(np.uint8)


def blit_row(frame, sprs, cx, cy, a=1.0, gap=10):
    sprs = [s for s in sprs if s is not None]
    total = sum(s.shape[1] for s in sprs) + gap * (len(sprs) - 1)
    x = cx - total / 2
    for s in sprs:
        blit(frame, s, x + s.shape[1] / 2, cy, a)
        x += s.shape[1] + gap


def pill(frame, cx, cy, w, h, a=0.75):
    if a <= 0:
        return
    r = int(h // 2)
    x0, x1 = max(0, int(cx - w / 2)), min(W, int(cx + w / 2))
    y0, y1 = max(0, int(cy - r)), min(H, int(cy + r))
    roi = frame[y0:y1, x0:x1]
    ov = roi.copy()
    cl, cr, cyy = r, (x1 - x0) - r, int(cy) - y0
    cv2.rectangle(ov, (cl, 0), (cr, y1 - y0), (8, 8, 14), -1)
    cv2.circle(ov, (cl, cyy), r, (8, 8, 14), -1, cv2.LINE_AA)
    cv2.circle(ov, (cr, cyy), r, (8, 8, 14), -1, cv2.LINE_AA)
    cv2.addWeighted(ov, a, roi, 1 - a, 0, roi)


def make_bg():
    t = np.linspace(0, 1, H, dtype=np.float32)[:, None]
    top, bot = np.array([14, 14, 24], np.float32), np.array([5, 5, 9], np.float32)
    col = top * (1 - t) + bot * t
    return np.repeat(col[:, None, :], W, axis=1).reshape(H, W, 3).astype(np.uint8)


BG = make_bg()


def tile_poly(a1, a2, r0, r1, n=6):
    pts = [(CX + math.cos(a) * r1, CY + math.sin(a) * r1) for a in np.linspace(a1, a2, n)]
    pts += [(CX + math.cos(a) * r0, CY + math.sin(a) * r0) for a in np.linspace(a2, a1, n)]
    return np.array([P(px, py) for px, py in pts], np.int32)


def draw_ring(f, glow, i, t):
    th0 = ring_ang(t)
    own, lc = OWN[i], LASTC[i]
    for j in range(NT):
        o = int(own[j])
        dt = t - float(lc[j])
        fl = max(0.0, 1 - dt / 0.25) if dt >= 0 else 0.0
        if o >= 0:
            shine = 0.84 + 0.16 * math.cos(2 * math.pi * (3 * j / NT - 0.5 * t))
            c = tuple(int(v * shine) for v in COLS[o])
        else:
            c = DEAD
        if fl > 0:
            c = tuple(int(v + (255 - v) * 0.85 * fl) for v in c)
        a1, a2 = th0 + j * TW + 0.011, th0 + (j + 1) * TW - 0.011
        r0, r1 = R - RING_TH / 2, R + RING_TH / 2 + 10 * fl
        if o >= 0 or fl > 0:
            cv2.fillPoly(glow, [tile_poly(a1 - 0.01, a2 + 0.01, r0 - 9, r1 + 9)], tuple(int(v * 0.6) for v in c),
                         cv2.LINE_AA, SH)
        cv2.fillPoly(f, [tile_poly(a1, a2, r0, r1)], c, cv2.LINE_AA, SH)


def draw_crown(img, cx, cy, s, col):
    pts = [(-0.5, 0.28), (0.5, 0.28), (0.56, -0.32), (0.26, -0.04), (0.0, -0.46), (-0.26, -0.04), (-0.56, -0.32)]
    poly = np.array([P(cx + px * s, cy + py * s) for px, py in pts], np.int32)
    cv2.fillPoly(img, [poly], col, cv2.LINE_AA, SH)
    for px, py in ((0.56, -0.32), (0.0, -0.46), (-0.56, -0.32)):
        circ(img, cx + px * s, cy + py * s - 0.04 * s, 0.07 * s, col)


def draw_ball(f, glow, k, bx, by, r, trail=None):
    if trail is not None:
        (ax, ay), p2 = trail
        if p2 is not None:
            cv2.line(f, P(*p2), P(ax, ay), PAL_D2[k], int(r * 0.9), cv2.LINE_AA, SH)
        cv2.line(f, P(ax, ay), P(bx, by), PAL_D1[k], int(r * 1.4), cv2.LINE_AA, SH)
    circ(glow, bx, by, r + 8, COLS[k])
    circ(f, bx, by, r, COLS[k])
    circ(f, bx - r * 0.28, by - r * 0.28, r * 0.42, PAL_HI[k])


def draw_bar(f, cnt, danger, t):
    x0, y0, bw, bh = W / 2 - 450, 1430, 900, 44
    x, tot = x0, 0
    for k in range(NB):
        n = int(cnt[k])
        if n <= 0:
            continue
        w = bw * n / NT
        cv2.rectangle(f, P(x + 1, y0), P(x + w - 1, y0 + bh), COLS[k], -1, cv2.LINE_AA, SH)
        if k == danger and math.sin(t * 18) > -0.3:
            cv2.rectangle(f, P(x - 2, y0 - 5), P(x + w + 2, y0 + bh + 5), (255, 255, 255), 4, cv2.LINE_AA, SH)
        if w >= 40:
            blit(f, sprite(str(n), 32, (16, 16, 22)), x + w / 2, y0 + bh / 2 + 1)
        x += w
        tot += n
    if tot < NT:
        cv2.rectangle(f, P(x + 1, y0), P(x0 + bw - 1, y0 + bh), DEAD, -1, cv2.LINE_AA, SH)


def render_core(i):
    t = i / FPS
    fi = i + PREF
    ne = int(np.searchsorted(ELIM_T, t + 1e-6, side="right"))
    done = ne >= NB - 1
    out = set(int(v) for v in ELIM[:ne, 1])
    cnt = CNT[i]
    f = BG.copy()
    glow = np.zeros_like(f)
    draw_ring(f, glow, i, t)
    danger = -1
    if not done and TE[ne] - t <= 2.5:
        danger = min((k for k in range(NB) if k not in out), key=lambda k: cnt[k])
    lead = int(LEADF[i])
    # ---- balls (the danger ball pulses red, the leader wears a crown)
    xs, ys = FX[fi], FY[fi]
    for k in range(NB):
        if k in out or (done and k == WIN) or np.isnan(xs[k]):
            continue
        bx, by = CX + xs[k], CY + ys[k]
        tr = None
        if not np.isnan(FX[fi - 1][k]):
            p2 = None
            if not np.isnan(FX[fi - 2][k]):
                p2 = (CX + FX[fi - 2][k], CY + FY[fi - 2][k])
            tr = ((CX + FX[fi - 1][k], CY + FY[fi - 1][k]), p2)
        draw_ball(f, glow, k, bx, by, BR, tr)
        if k == danger:
            pu = 0.5 + 0.5 * math.sin(t * 18)
            circ(glow, bx, by, BR + 15, DANGER, 7)
            circ(f, bx, by, BR + 8 + 3 * pu, (255, 110 + int(110 * pu), 110 + int(110 * pu)), 4)
        if k == lead:
            draw_crown(glow, bx, by - BR - 24, 48, (255, 190, 40))
            draw_crown(f, bx, by - BR - 24, 42, (255, 205, 60))
    if done:
        dt = t - T_END
        u = smooth(dt / 0.8)
        wx = CX + WIN_P0[0] * (1 - u)
        wy = CY + WIN_P0[1] * (1 - u) - 30 * u
        rr = BR * (1 + 1.5 * u)
        circ(glow, wx, wy, rr * (1.9 + 0.25 * math.sin(dt * 6)), COLS[WIN])
        draw_ball(f, glow, WIN, wx, wy, rr)
        ca = smooth((dt - 0.45) / 0.35)
        cyy = wy - rr - 40 * ca + 6 * math.sin(dt * 5) - 24 * (1 - ca)
        draw_crown(glow, wx, cyy, 48 + 48 * ca, (255, 190, 40))
        draw_crown(f, wx, cyy, 42 + 48 * ca, (255, 205, 60))
    # ---- wall-hit sparks and ball-ball sparks
    nh = int(np.searchsorted(HIT_T, t, side="right"))
    j0 = int(np.searchsorted(HIT_T, t - 0.25, side="left"))
    for j in range(max(j0, nh - 16), nh):
        dt = t - HIT_T[j]
        hx, hy = HITS[j, 2], HITS[j, 3]
        dd = max(1.0, math.hypot(hx, hy))
        circ(glow, CX + hx / dd * R, CY + hy / dd * R, 8 + 100 * dt, COLS[int(HITS[j, 1])], 4)
    nb = int(np.searchsorted(BB_T, t, side="right"))
    j0 = int(np.searchsorted(BB_T, t - 0.2, side="left"))
    for j in range(max(j0, nb - 10), nb):
        dt = t - BB_T[j]
        circ(glow, CX + BBS[j, 3], CY + BBS[j, 4], 6 + 90 * dt, (255, 255, 255), 3)
    # ---- the eliminated ball pops where it is
    for e in range(ne):
        dt = t - ELIM_T[e]
        if dt < 0.7:
            k = int(ELIM[e, 1])
            px, py = CX + ELIM[e, 2], CY + ELIM[e, 3]
            for q in range(16):
                a = q * 2 * math.pi / 16 + 0.3 * e
                sp = 300 + 90 * (q % 3)
                qx, qy = px + math.cos(a) * sp * dt, py + math.sin(a) * sp * dt
                circ(glow, qx, qy, 9 * (1 - dt / 0.7) + 2, COLS[k])
                circ(f, qx, qy, 5 * (1 - dt / 0.7) + 1, COLS[k])
            circ(glow, px, py, 12 + 220 * dt, COLS[k], int(12 * (1 - dt / 0.7)) + 1)
            if dt < 0.12:
                circ(f, px, py, BR * (1 + 2.5 * dt / 0.12), (255, 255, 255))
    g = cv2.resize(glow, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
    g = cv2.GaussianBlur(g, (0, 0), 3.5)
    g = cv2.resize(g, (W, H), interpolation=cv2.INTER_LINEAR)
    f = cv2.addWeighted(f, 1.0, g, 0.75, 0)
    # ---- "+1" popups explain the rule in the first seconds
    p1 = int(np.searchsorted(PNT_T, t, side="right"))
    p0 = int(np.searchsorted(PNT_T, t - 0.55, side="left"))
    for p in range(p0, p1):
        tp, j, k = PAINT[p, 0], int(PAINT[p, 1]), int(PAINT[p, 2])
        if tp > 2.6 or k < 0:
            continue
        dt = t - tp
        a = ring_ang(t) + (j + 0.5) * TW
        rr = R - 62 - 60 * dt
        blit(f, sprite("+1", 46, TXT_C[k]), CX + math.cos(a) * rr, CY + math.sin(a) * rr, min(1.0, (0.55 - dt) / 0.2),
             1 + 0.4 * max(0.0, 1 - dt / 0.12))
    # ---- confetti (drawn sharp, after glow)
    if done:
        dt = t - T_END
        for c in CONF:
            d2 = dt - c["d"]
            if d2 <= 0:
                continue
            e = (1 - math.exp(-2.2 * d2)) / 2.2          # drag: burst, then float down slowly
            px = CX + c["vx"] * e + 18 * math.sin(3 * d2 + c["rot"])
            py = CY - 40 + c["vy"] * e + 260 * (d2 - e)
            if py > H + 20:
                continue
            al = max(0.0, min(1.0, (3.4 - d2) / 0.6))
            ang = c["rot"] + c["spin"] * d2
            cw, sw = math.cos(ang), math.sin(ang)
            hw, hh = c["sz"], c["sz"] * 0.45 * (0.3 + 0.7 * abs(math.sin(ang * 1.7)))
            poly = np.array([P(px + cw * ax - sw * ay, py + sw * ax + cw * ay)
                             for ax, ay in ((-hw, -hh), (hw, -hh), (hw, hh), (-hw, hh))], np.int32)
            cv2.fillPoly(f, [poly], tuple(int(v * al) for v in c["col"]), cv2.LINE_AA, SH)
    # ---- "<COLOR> OUT!" in the middle of the ring
    for e in range(ne):
        dt = t - ELIM_T[e]
        if 0 <= dt < 1.2 and not (done and e == ne - 1):
            k = int(ELIM[e, 1])
            al = min(1.0, (1.2 - dt) / 0.3) * 0.95
            blit(f, sprite(f"{NAMES[k]} OUT!", 92, TXT_C[k]), CX, CY - 30 - 40 * dt, al,
                 1 + 0.3 * max(0.0, 1 - dt / 0.15))
            blit(f, sprite(f"only {int(ELIM[e, 4])} tiles", 46, GREY), CX, CY + 50 - 40 * dt, al)
    # ---- camera shake on every elimination, white flash at the end
    ox = oy = 0.0
    for e in range(ne):
        dt = t - ELIM_T[e]
        if 0 <= dt < 0.3:
            amp = (6 + 1.2 * e) * (1 - dt / 0.3) * (2.0 if e == NB - 2 else 1.0)
            dx, dy = np.random.default_rng(i * 31 + e).normal(size=2) * amp
            ox, oy = ox + dx, oy + dy
    if ox or oy:
        f = cv2.warpAffine(f, np.float32([[1, 0, ox], [0, 1, oy]]), (W, H), borderMode=cv2.BORDER_REPLICATE)
    if done and t - T_END < 0.3:
        fl = 0.35 * (1 - (t - T_END) / 0.3)
        f = cv2.addWeighted(f, 1 - fl, np.full_like(f, 255), fl, 0)
    # ---- HUD
    fa = min(1.0, max(0.0, (t - T_END - 1.4) / 0.3)) if done else 0.0
    blit(f, fit(TITLE, 112, (245, 245, 245), 960), W / 2, 258)
    blit(f, fit(SUB, 52, GREY, 980), W / 2, 356, 1 - fa)
    if fa > 0:                            # follow call replaces the rule line (the ring stays whole)
        s = sprite("Follow for a new one every day", 50)
        pill(f, W / 2, 372, s.shape[1] + 90, 100, 0.88 * fa)
        blit(f, s, W / 2, 372, fa)
    pa = min(1.0, max(0.0, (4.7 - t) / 0.4))
    if pa > 0:
        blit_row(f, [sprite("Pick a color", 48, YELLOW), emoji("\U0001F447", 52)], W / 2, 428, pa)
    if not done:
        rem = TE[ne] - t
        n = max(1, int(math.ceil(rem - 1e-6)))
        final = ne == NB - 2
        pill(f, W / 2, 1408, 1000, 172, 0.66)
        if rem <= 3.0:
            txt, col = ("FINAL!  OUT IN " if final else "OUT IN ") + str(n), DANGER
            pop = 1 + 0.3 * max(0.0, 1 - (n - rem) / 0.2)
        else:
            txt, col = ("FINAL 2  ·  OUT IN " if final else "NEXT OUT IN ") + str(n), (245, 245, 245)
            pop = 1.0
        blit(f, sprite(txt, 58, col), W / 2, 1370, 1.0, pop)
        draw_bar(f, cnt, danger, t)
    else:
        dt = t - T_END
        pill(f, W / 2, 1408, 1020, 172, 0.66)
        blit(f, fit(f"{NAMES[WIN]} WINS!", 112, TXT_C[WIN], 940), W / 2, 1376, min(1.0, dt / 0.2),
             1 + 0.2 * max(0.0, 1 - dt / 0.35))
        blit(f, sprite(f"painted {NPW} tiles", 46), W / 2, 1456, min(1.0, max(0.0, (dt - 0.3) / 0.25)))
    return f


_F0 = None


def render_frame(i):
    global _F0
    f = render_core(i)
    nx = int(XFADE * FPS)
    if i >= N_FRAMES - nx:
        if _F0 is None:
            _F0 = render_core(0)
        a = (i - (N_FRAMES - nx) + 1) / (nx + 1)
        f = cv2.addWeighted(f, 1 - a, _F0, a, 0)
    return f


# ---------------------------------------------------------------- audio
SR = 48000


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12.0)


def audio(out):
    from scipy.io import wavfile
    from scipy.signal import butter, lfilter
    n = int((DUR + 0.2) * SR)
    L, Rr = np.zeros(n), np.zeros(n)
    r2 = np.random.default_rng(5)

    def add(sig, t0, pan, gain):
        i0 = int(t0 * SR)
        if i0 >= n or i0 < 0:
            return
        sig = sig[: n - i0] * gain
        a = (max(-1.0, min(1.0, pan)) + 1) * math.pi / 4
        L[i0:i0 + len(sig)] += sig * math.cos(a)
        Rr[i0:i0 + len(sig)] += sig * math.sin(a)

    def bell(f, dur=0.8, decay=6.0):
        tt = np.arange(int(SR * dur)) / SR
        env = np.exp(-tt * decay) * np.minimum(1, tt / 0.003)
        return (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * 2 * f * tt) * np.exp(-tt * 10)
                + 0.1 * np.sin(2 * np.pi * 3.01 * f * tt) * np.exp(-tt * 16)) * env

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

    def pop(f0):
        tt = np.arange(int(SR * 0.13)) / SR
        fr = f0 * (1 + 0.8 * (1 - np.exp(-tt * 40)))
        return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-tt * 28) * np.minimum(1, tt / 0.002)

    def fall(m):
        tt = np.arange(int(SR * 0.75)) / SR
        fr = hz(m + 12) * 2 ** (-1.6 * tt / 0.75)
        ph = 2 * np.pi * np.cumsum(fr) / SR
        return (np.sin(ph) + 0.3 * np.sin(2 * ph)) * np.exp(-tt * 3.2) * np.minimum(1, tt / 0.004)

    def whoosh(ln=0.45, up=True):
        tt = np.arange(int(SR * ln)) / SR
        nz = r2.normal(size=len(tt))
        out_ = np.zeros_like(nz)
        for q in range(6):
            p = (q + 0.5) / 6
            fc = (500 + 3500 * p) if up else (4000 - 3500 * p)
            b, a = butter(2, [fc * 0.7 / (SR / 2), fc * 1.3 / (SR / 2)], "band")
            seg = lfilter(b, a, nz)
            w = np.exp(-((tt / ln - p) ** 2) / 0.02)
            out_ += seg * w
        return out_ * np.sin(np.pi * tt / ln)

    def thump():
        tt = np.arange(int(SR * 0.5)) / SR
        return np.sin(2 * np.pi * (70 + 60 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 9)

    def tick(f0):
        tt = np.arange(int(SR * 0.09)) / SR
        return (np.sin(2 * np.pi * f0 * tt) + 0.4 * np.sin(4 * np.pi * f0 * tt)) * np.exp(-tt * 45) * np.minimum(1, tt / 0.001)

    # start: whoosh + every ball's note strummed once (frame-0 hook)
    add(whoosh(0.5), 0.0, 0.0, 0.35)
    for k in range(NB):
        add(bell(hz(NOTES[k]), 0.9, 5.0), 0.02 + 0.03 * k, (k - 2.5) / 4, 0.12)
    dens = np.searchsorted(HIT_T, HIT_T, side="right") - np.searchsorted(HIT_T, HIT_T - 0.5, side="left")
    for j in range(len(HITS)):
        th, k, hx = HIT_T[j], int(HITS[j, 1]), HITS[j, 2]
        if th > T_END:
            break
        rate = dens[j] / 0.5
        dec = int(6 + 0.4 * rate)
        g = 0.3 / math.sqrt(1 + 0.08 * rate)
        add(note(NOTES[k], dec), th, hx / R * 0.7, g)
    for j in range(len(BBS)):
        if BB_T[j] > T_END:
            break
        add(clicks[j % len(clicks)], BB_T[j], BBS[j, 3] / R * 0.7, 0.08 * min(1.0, BBS[j, 5] / 600))
    for te in TE:                      # countdown ticks 3-2-1 before every elimination
        for s, f0 in ((3, 880), (2, 988), (1, 1175)):
            add(tick(f0), te - s, 0.0, 0.2)
    for e in range(len(ELIM_T)):
        te, k, ex = ELIM_T[e], int(ELIM[e, 1]), ELIM[e, 2]
        last = e == len(ELIM_T) - 1
        add(fall(NOTES[k]), te, ex / R * 0.6, 0.3)
        add(pop(420), te, ex / R * 0.6, 0.3)
        add(thump(), te, 0.0, 0.45 if not last else 0.6)
        add(whoosh(0.4, up=False), te, ex / R * 0.6, 0.18)
    if len(ELIM_T) >= 2:      # riser through the end of the final duel
        t0 = ELIM_T[-2]
        rl = max(1.0, min(3.0, T_END - t0))
        tt = np.arange(int(SR * rl)) / SR
        p = tt / rl
        tone = np.sin(2 * np.pi * np.cumsum(220 * 2 ** (2 * p)) / SR) * 0.6
        b, a = butter(2, [800 / (SR / 2), 7000 / (SR / 2)], "band")
        nz = lfilter(b, a, r2.normal(size=len(tt))) * 0.5
        add((tone + nz) * p ** 2.2, T_END - rl, 0.0, 0.28)
    # winner: the ring floods in its color (rising pentatonic run), fanfare on its own note, confetti crackle
    m0 = NOTES[WIN]
    run = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]
    fl = [p for p in range(len(PAINT)) if PAINT[p, 0] > T_END + 1e-6]
    for q, p in enumerate(fl):
        a = ring_ang(PAINT[p, 0]) + (PAINT[p, 1] + 0.5) * TW
        add(note(m0 + run[q * len(run) // len(fl)], 8), PAINT[p, 0], math.cos(a) * 0.7, 0.09)
    for q, m in enumerate((m0, m0 + 4, m0 + 7, m0 + 12)):
        add(bell(hz(m), 1.0, 4.0), T_END + 0.05 + 0.08 * q, (q - 1.5) / 4, 0.18)
    for m in (m0 - 12, m0, m0 + 4, m0 + 7, m0 + 12, m0 + 16):
        add(bell(hz(m), 3.2, 1.5), T_END + 0.4, 0.0, 0.13)
    tt = np.arange(int(SR * 1.5)) / SR
    add(np.sin(2 * np.pi * 50 * tt) * np.exp(-tt * 3), T_END, 0.0, 0.55)
    for q in range(24):
        tq = T_END + 0.05 + r2.random() ** 1.5 * 1.2
        add(clicks[q % len(clicks)], tq, r2.uniform(-0.8, 0.8), 0.06 + 0.05 * r2.random())
    mix = np.stack([L, Rr], 1)
    fade = int(XFADE * SR)
    mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
    mix /= max(1e-9, np.abs(mix).max()) / 0.9
    wavfile.write(out, SR, (mix * 32767).astype(np.int16))
    print("audio", round(DUR, 2))


# ---------------------------------------------------------------- render / build
def render_range(a, b, out):
    b = min(b, N_FRAMES)
    p = subprocess.Popen(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                          "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast",
                          "-crf", "18", "-pix_fmt", "yuv420p", "-threads", "1", out + ".tmp.mp4"], stdin=subprocess.PIPE)
    for i in range(a, b):
        p.stdin.write(render_frame(i).tobytes())
    p.stdin.close()
    if p.wait() != 0:
        sys.exit("ffmpeg failed")
    os.replace(out + ".tmp.mp4", out)
    print("done", a, b, out)


def build(out):
    me = os.path.abspath(__file__)
    nc = max(2, min(8, os.cpu_count() or 2))
    cuts = [N_FRAMES * j // nc for j in range(nc + 1)]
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
    print("built", out, "measured", js["input_i"], "LUFS ->", js["output_i"], js["normalization_type"])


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
        print("seed", SEED, "t_end", round(T_END, 2), "dur", round(DUR, 2), "frames", N_FRAMES, "hits", len(HITS),
              "paints", len(PAINT), "bb", len(BBS), "winner", NAMES[WIN], "painted", NPW)
        print("eliminations", [(round(float(e[0]), 2), NAMES[int(e[1])], int(e[4]), int(e[5])) for e in ELIM])
        print("leads", [(round(float(e[0]), 2), NAMES[int(e[1])]) for e in LEADS])
        return
    if cmd == "stills":
        for ts in sys.argv[2:]:
            i = min(N_FRAMES - 1, int(round(float(ts) * FPS)))
            Image.fromarray(render_frame(i)).save(f"still_{float(ts):05.2f}.png")
        return
    if cmd == "sheet":
        ims = [Image.fromarray(render_frame(min(N_FRAMES - 1, int(round(float(ts) * FPS))))).resize((W // 2, H // 2))
               for ts in sys.argv[2:6]]
        sheet = Image.new("RGB", (W, H))
        for q, im in enumerate(ims):
            sheet.paste(im, ((q % 2) * W // 2, (q // 2) * H // 2))
        sheet.save("sheet.png")
        return
    if cmd == "audio":
        audio(sys.argv[2])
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
