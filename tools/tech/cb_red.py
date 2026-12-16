"""COLOR BATTLE #13: DON'T TOUCH RED 2.0 (first episode of the COLOR BATTLE series, Ali 10.12.2026).

The fixed cast of 6 balls with faces (tech_season.json: SUNNY, PINKY, MINTY, SKY, GRAPE, TANGY) bounce inside a big
white neon ring. Glowing, pulsing RED spike zones sit on the ring: touch red = OUT. Every OUT adds one more red zone and
makes everybody faster, until one ball is left.

Plan
- Hook (0-3 s): frame 0 already moving, big "PICK YOUR COLOR". Near miss in the first 2 s (eyes go wide), first OUT
  at ~2-3.5 s so the rule is understood without reading.
- Escalation every 4-6 s: each OUT = slow motion + zoom on the explosion, short "SKY OUT" label at the ball,
  +1 red zone, +7 % speed.
- Finale: last 2, heartbeat, stronger slow motion + zoom on the final hit.
- Winner (last ~3.5 s): only the winner, big in the ring with a happy face + crown + confetti, "SUNNY WINS!" in the
  title slot; then the season table in the ball bar + "Which color did you pick?"; last 0.5 s fade into frame 0 (loop).
Copied from spikes.py (physics, sound kit, build) and rebuilt for the COLOR BATTLE rules in channels/tech.md.

python3 cb_red.py scan SEED...        -> outs / gaps / near misses per seed
python3 cb_red.py info                -> simulate SEED, cache, print timings
python3 cb_red.py stills t...         -> still_XX.png (t = video seconds)
python3 cb_red.py build out.mp4       -> parallel render + audio + 2-pass loudnorm -14 LUFS
"""
import json
import math
import os
import subprocess
import sys

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
SEASON = json.load(open(os.path.join(HERE, "..", "..", "tech_season.json")))
EPISODE = 13
W, H, FPS = 1080, 1920, 30
SFPS = 240                                                # simulation recording rate (for slow motion)
CX, CY = 540.0, 930.0
R = 470.0                                                 # ring ~90 % of the width
RING_TH = 24
BR = 40.0
NB = 6
NT = 60
NAMES = [c["name"] for c in SEASON["cast"]]
COLS = [tuple(c["color"]) for c in SEASON["cast"]]       # RGB
NOTES = [60, 62, 64, 67, 69, 72]
G = float(os.environ.get("G", 1110))
VMIN = float(os.environ.get("VMIN", 940))
VMAX = float(os.environ.get("VMAX", 1460))
ROT_W = float(os.environ.get("ROT", 0.55))
SEED = int(os.environ.get("SEED", 1))
ZT = [8, 38, 23, 53, 15, 45]                              # start tile of each red zone (2 + one per OUT)
ZN = 3
COOL = float(os.environ.get("COOL", 2.6))                 # after an OUT the red zones retract for COOL s, then grow back +1
PRE = 0.3
OUTRO = 4.2
T_TAB = 2.4                                               # season table starts T_TAB after the win (video time)
XFADE = 0.5
DT = 1 / 1200
RIN = R - RING_TH / 2 - BR
TW = 2 * math.pi / NT
ROT0 = -math.pi / 2
SH = 4
SC = 1 << SH
RED = (255, 30, 45)
WHITE = (245, 245, 250)
GREY = (190, 190, 205)
DEADC = (70, 70, 84)
GOLD = (255, 205, 60)
RING_C = (225, 232, 255)


def zones(ne):
    s = set()
    for z in ZT[:min(len(ZT), 1 + ne)]:
        s.update((z + q) % NT for q in range(ZN))
    return s


def smooth(u):
    u = min(1.0, max(0.0, u))
    return u * u * (3 - 2 * u)


def ring_ang(t):
    return ROT0 + ROT_W * t


def zone_hit(px, py, t, dz):
    j = int(((math.atan2(py, px) - ring_ang(t)) % (2 * math.pi)) / TW) % NT
    return j in dz, j


# ---------------------------------------------------------------- simulation
def simulate(seed, record=True):
    rng = np.random.default_rng(seed)
    x, y, vx, vy = [0.0] * NB, [0.0] * NB, [0.0] * NB, [0.0] * NB
    alive = [True] * NB
    for k in range(NB):
        a = -math.pi / 2 + 2 * math.pi * k / NB
        x[k], y[k] = 120 * math.cos(a), 120 * math.sin(a)
        sp = 800 + 200 * rng.random()
        b = a + rng.normal() * 0.35
        vx[k], vy[k] = sp * math.cos(b), sp * math.sin(b)
    nhit = [0] * NB
    t, nf, ne, t_end, winner = -PRE, -PRE, 0, None, -1
    FX, FY, HITS, BBS, ELIM, NEAR = [], [], [], [], [], []
    cool_touch = 0
    dz = zones(0)
    tlast = -10.0
    while True:
        if t > 40:
            break
        while t >= nf - 1e-9:
            if record:
                FX.append([x[k] if alive[k] else np.nan for k in range(NB)])
                FY.append([y[k] if alive[k] else np.nan for k in range(NB)])
            nf += 1 / SFPS
        if t_end is not None:
            break
        fs = 1 + 0.07 * ne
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
        boom = None
        for k in al:
            d = math.hypot(x[k], y[k])
            if d <= RIN:
                continue
            nx, ny = x[k] / d, y[k] / d
            vn = vx[k] * nx + vy[k] * ny
            x[k], y[k] = nx * RIN, ny * RIN
            if vn <= 0:
                continue
            red, j = zone_hit(nx, ny, t, dz)
            if red and t - tlast >= COOL and boom is None:
                boom = k
                continue
            if red and t - tlast < COOL:
                cool_touch += 1
            elif any(((j + o) % NT) in dz for o in (-2, -1, 1, 2)):
                NEAR.append((t, k))
            nhit[k] += 1
            vx[k] -= 2 * vn * nx
            vy[k] -= 2 * vn * ny
            kick = 30 * math.sin(t * 7.3 + 1.7 * k)
            vx[k] -= ny * kick
            vy[k] += nx * kick
            sp = math.hypot(vx[k], vy[k])
            vin = -(vx[k] * nx + vy[k] * ny)
            if vin < 0.42 * sp:
                vt = -vx[k] * ny + vy[k] * nx
                vn2 = 0.42 * sp
                vt2 = math.copysign(math.sqrt(sp * sp - vn2 * vn2), vt)
                vx[k], vy[k] = -nx * vn2 - ny * vt2, -ny * vn2 + nx * vt2
            sc = min(max(sp, VMIN * fs), VMAX * fs) / sp
            vx[k] *= sc
            vy[k] *= sc
            HITS.append((t, k, x[k], y[k], vn))
        if boom is not None:
            k = boom
            alive[k] = False
            ne += 1
            al = [q for q in range(NB) if alive[q]]
            for q in al:
                dx, dy = x[q] - x[k], y[q] - y[k]
                d = max(1.0, math.hypot(dx, dy))
                imp = 700 * math.exp(-d / 260)
                vx[q] += dx / d * imp
                vy[q] += dy / d * imp
            ELIM.append((t, k, x[k], y[k], nhit[k], len(al)))
            dz = zones(ne)
            tlast = t
            if len(al) == 1:
                t_end, winner = t, al[0]
    return dict(fx=FX, fy=FY, hits=HITS, bbs=BBS, elim=ELIM, near=NEAR, t_end=t_end, winner=winner, nhit=nhit,
                cool=cool_touch)


def scan_one(s):
    r = simulate(s, record=False)
    el = r["elim"]
    if r["winner"] < 0:
        return f"seed {s}: no winner"
    ts = [0.0] + [e[0] for e in el]
    gaps = [round(b - a, 1) for a, b in zip(ts, ts[1:])]
    n2 = sum(1 for q in r["near"] if q[0] < 2.0)
    return (f"seed {s}: first {round(el[0][0], 1)} gaps {gaps} end {round(el[-1][0], 1)} near<2s {n2} "
            f"cool {r['cool']} order {[NAMES[int(e[1])][:3] for e in el]} win {NAMES[r['winner']]}")


CACHE = f"_cb13_{SEED}_{G:g}_{VMIN:g}_{VMAX:g}_{ROT_W:g}.npz"
D = {}


def time_map(elim, t_end):
    """sim time for every video frame: slow motion around every OUT, stronger on the final one."""
    def rate(t):
        r = 1.0
        for e, te in enumerate(elim):
            last = e == len(elim) - 1
            a, b, lo = (te - 0.35, te + 0.2, 0.3) if last else (te - 0.12, te + 0.3, 0.4)
            if a <= t <= b:
                u = min(t - a, b - t) / 0.12
                r = min(r, lo + (1 - lo) * (1 - smooth(u)))
        return r
    ts, t = [], 0.0
    while t < t_end:
        ts.append(t)
        t += rate(t) / FPS
    n_main = len(ts)
    ts += [t_end] * int(OUTRO * FPS)
    return np.array(ts), n_main


def load():
    if D:
        return
    if not os.path.exists(CACHE):
        s = simulate(SEED)
        np.savez(CACHE, fx=np.array(s["fx"], np.float32), fy=np.array(s["fy"], np.float32),
                 hits=np.array(s["hits"], np.float64).reshape(-1, 5), bbs=np.array(s["bbs"], np.float64).reshape(-1, 6),
                 elim=np.array(s["elim"], np.float64).reshape(-1, 6), near=np.array(s["near"], np.float64).reshape(-1, 2),
                 meta=np.array([s["t_end"], s["winner"]] + s["nhit"], np.float64))
    z = np.load(CACHE)
    for q in ("fx", "fy", "hits", "bbs", "elim", "near"):
        D[q] = z[q]
    D["t_end"], D["win"] = float(z["meta"][0]), int(z["meta"][1])
    D["nhit"] = [int(v) for v in z["meta"][2:]]
    D["hit_t"], D["bb_t"], D["el_t"] = D["hits"][:, 0], D["bbs"][:, 0], D["elim"][:, 0]
    D["ts"], D["n_main"] = time_map(list(D["el_t"]), D["t_end"])
    D["n"] = len(D["ts"])
    D["dur"] = D["n"] / FPS
    D["vt"] = np.arange(D["n"]) / FPS
    D["el_v"] = np.interp(D["el_t"], D["ts"][:D["n_main"]], D["vt"][:D["n_main"]])
    D["v_end"] = D["n_main"] / FPS
    wins = {c["name"]: c["wins"] for c in SEASON["cast"]}
    wins[NAMES[D["win"]]] += 1 if not any(ep.get("episode") == EPISODE for ep in SEASON["episodes"]) else 0
    D["wins"] = wins
    r2 = np.random.default_rng(100)
    pal = COLS + [GOLD, WHITE, COLS[D["win"]], COLS[D["win"]]]
    D["conf"] = []
    for _ in range(190):
        a = -math.pi / 2 + r2.normal() * 0.9
        sp = 500 + 950 * r2.random()
        D["conf"].append(dict(vx=math.cos(a) * sp, vy=math.sin(a) * sp, col=pal[int(r2.integers(len(pal)))],
                              sz=7 + 8 * r2.random(), rot=r2.random() * 6.3, spin=r2.normal() * 10, d=r2.random() * 0.12))


def pos(t, k):
    i = int(round((t + PRE) * SFPS))
    i = max(0, min(len(D["fx"]) - 1, i))
    return D["fx"][i, k], D["fy"][i, k]


# ---------------------------------------------------------------- drawing helpers
def P(x, y):
    return (int(round(x * SC)), int(round(y * SC)))


def circ(img, x, y, r, c, th=-1):
    cv2.circle(img, P(x, y), max(1, int(round(r * SC))), c, th, cv2.LINE_AA, SH)


def ell(img, x, y, rx, ry, a0, a1, c, th=-1):
    cv2.ellipse(img, P(x, y), (max(1, int(rx * SC)), max(1, int(ry * SC))), 0, a0, a1, c, th, cv2.LINE_AA, SH)


FONT = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"
if not os.path.exists(FONT):
    FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
_spr = {}


def sprite(text, size, col=WHITE, stroke=0):
    key = (text, size, col, stroke)
    if key in _spr:
        return _spr[key]
    f = ImageFont.truetype(FONT, size)
    x0, y0, x1, y1 = f.getbbox(text, stroke_width=stroke)
    im = Image.new("RGBA", (x1 - x0 + 24, y1 - y0 + 24), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((12 - x0, 12 - y0), text, font=f, fill=col + (255,), stroke_width=stroke,
                            stroke_fill=(10, 10, 16, 255))
    a = np.asarray(im).astype(np.float32)
    _spr[key] = a
    return a


def fit(text, size, col, maxw, stroke=0):
    while size > 24:
        s = sprite(text, size, col, stroke)
        if s.shape[1] - 24 <= maxw:
            return s
        size -= 4
    return sprite(text, size, col, stroke)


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


def blit_row(frame, sprs, cx, cy, a=1.0, gap=8):
    sprs = [s for s in sprs if s is not None]
    total = sum(s.shape[1] for s in sprs) + gap * (len(sprs) - 1)
    x = cx - total / 2
    for s in sprs:
        blit(frame, s, x + s.shape[1] / 2, cy, a)
        x += s.shape[1] + gap


def panel(frame, x0, y0, x1, y1, a=0.7, rad=36):
    x0, y0, x1, y1 = int(x0), int(y0), int(x1), int(y1)
    roi = frame[y0:y1, x0:x1]
    ov = roi.copy()
    w, h = x1 - x0, y1 - y0
    cv2.rectangle(ov, (rad, 0), (w - rad, h), (10, 8, 14), -1)
    cv2.rectangle(ov, (0, rad), (w, h - rad), (10, 8, 14), -1)
    for cx_, cy_ in ((rad, rad), (w - rad, rad), (rad, h - rad), (w - rad, h - rad)):
        cv2.circle(ov, (cx_, cy_), rad, (10, 8, 14), -1, cv2.LINE_AA)
    cv2.addWeighted(ov, a, roi, 1 - a, 0, roi)


def make_bg():
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    d = np.sqrt((xx - CX) ** 2 + (yy - CY) ** 2) / 900
    base = np.clip(1 - d, 0, 1)[..., None]
    col = np.array([16, 12, 26], np.float32) * (0.45 + 0.55 * base) + np.array([3, 3, 6], np.float32)
    return col.astype(np.uint8)


BG = make_bg()


def tile_poly(a1, a2, r0, r1, n=6):
    pts = [(CX + math.cos(a) * r1, CY + math.sin(a) * r1) for a in np.linspace(a1, a2, n)]
    pts += [(CX + math.cos(a) * r0, CY + math.sin(a) * r0) for a in np.linspace(a2, a1, n)]
    return np.array([P(px, py) for px, py in pts], np.int32)


def draw_crown(img, cx, cy, s, col):
    pts = [(-0.5, 0.28), (0.5, 0.28), (0.56, -0.32), (0.26, -0.04), (0.0, -0.46), (-0.26, -0.04), (-0.56, -0.32)]
    poly = np.array([P(cx + px * s, cy + py * s) for px, py in pts], np.int32)
    cv2.fillPoly(img, [poly], col, cv2.LINE_AA, SH)
    for px, py in ((0.56, -0.32), (0.0, -0.46), (-0.56, -0.32)):
        circ(img, cx + px * s, cy + py * s - 0.04 * s, 0.07 * s, col)


def hi(c, f=0.45):
    return tuple(min(255, int(v * (1 - f) + 255 * f)) for v in c)


def dark(c, f):
    return tuple(int(v * f) for v in c)


INK = (24, 16, 30)


def draw_face(f, cx, cy, r, col, mood=0.0, look=(0.0, 0.0), happy=0.0, dead=False):
    """Ball with a face. mood 0 calm .. 1 scared (eyes wide, mouth O). happy 0..1 = closed smiling eyes + big grin."""
    circ(f, cx, cy, r, col)
    circ(f, cx - r * 0.46, cy - r * 0.46, r * 0.16, hi(col, 0.45))
    ex, ey = r * 0.36, cy - r * 0.1
    lx, ly = look
    if dead:
        for s in (-1, 1):
            x = cx + s * ex
            q = r * 0.15
            cv2.line(f, P(x - q, ey - q), P(x + q, ey + q), INK, max(2, int(r * 0.09)), cv2.LINE_AA, SH)
            cv2.line(f, P(x - q, ey + q), P(x + q, ey - q), INK, max(2, int(r * 0.09)), cv2.LINE_AA, SH)
        ell(f, cx, cy + r * 0.45, r * 0.2, r * 0.1, 200, 340, INK, max(2, int(r * 0.08)))
        return
    if happy > 0.5:
        for s in (-1, 1):
            ell(f, cx + s * ex, ey + r * 0.05, r * 0.17, r * 0.15, 200, 340, INK, max(2, int(r * 0.1)))
        ell(f, cx, cy + r * 0.22, r * 0.32, r * 0.3, 0, 180, INK)
        ell(f, cx, cy + r * 0.34, r * 0.16, r * 0.1, 0, 180, (240, 90, 110))
        return
    er = r * (0.21 + 0.12 * mood)
    for s in (-1, 1):
        x = cx + s * ex
        circ(f, x, ey, er, (255, 255, 255))
        pr = er * (0.5 - 0.2 * mood)
        circ(f, x + lx * er * 0.4, ey + ly * er * 0.4, pr, INK)
    if mood > 0.5:
        ell(f, cx, cy + r * 0.42, r * 0.12, r * 0.16, 0, 360, INK)
    else:
        ell(f, cx, cy + r * 0.3, r * 0.22, r * 0.13, 20, 160, INK, max(2, int(r * 0.09)))


def arm_level(t, tl):
    """1 = red zones out and deadly, 0 = retracted (after an OUT). Retract 0.3 s, grow back over the last 0.6 s."""
    dt = t - tl
    if dt >= COOL:
        return 1.0
    if dt < 0.3:
        return 1 - smooth(dt / 0.3)
    u = (dt - (COOL - 0.6)) / 0.6
    if u <= 0:
        return 0.0
    return smooth(u) * (0.6 + 0.4 * (math.sin(dt * 40) > 0))


def danger_of(t, bx, by, dz, tl=-10.0):
    """0..1: how close the ball is to an armed red zone."""
    if t - tl < COOL:
        return 0.0
    d = math.hypot(bx, by)
    if d < 1:
        return 0.0
    _, j = zone_hit(bx, by, t, set())
    best = 99
    for z in dz:
        dd = min((z - j) % NT, (j - z) % NT)
        best = min(best, dd)
    ang = max(0.0, 1 - best / 4)
    rad = smooth((d - (RIN - 150)) / 130)
    return ang * rad


def draw_ring(f, glow, t, dz, tl):
    th0 = ring_ang(t)
    fl, fc = [0.0] * NT, [-1] * NT
    H_T, HT = D["hits"], D["hit_t"]
    nh = int(np.searchsorted(HT, t, side="right"))
    for q in range(int(np.searchsorted(HT, t - 0.3, side="left")), nh):
        j = int(((math.atan2(H_T[q, 3], H_T[q, 2]) - ring_ang(HT[q])) % (2 * math.pi)) / TW) % NT
        v = 1 - (t - HT[q]) / 0.3
        if v > fl[j]:
            fl[j], fc[j] = v, int(H_T[q, 1])
    pu = 0.5 + 0.5 * math.sin(t * 10)
    ga = arm_level(t, tl) if t <= D["t_end"] else 1 - smooth((t - D["t_end"]) / 0.3)
    for j in range(NT):
        a1, a2 = th0 + j * TW + 0.008, th0 + (j + 1) * TW - 0.008
        r0, r1 = R - RING_TH / 2, R + RING_TH / 2 + 8 * fl[j]
        if j in dz and ga > 0.03:
            g = ga
            c = tuple(int((w + (v * (0.75 + 0.25 * pu) - w) * g)) for v, w in zip(RED, RING_C))
            cv2.fillPoly(glow, [tile_poly(a1 - 0.02, a2 + 0.02, r0 - 30 * g, r1 + 22)], tuple(int(v * (0.7 + 0.3 * pu) * g) for v in RED),
                         cv2.LINE_AA, SH)
            cv2.fillPoly(f, [tile_poly(a1, a2, r0, r1 + 4)], c, cv2.LINE_AA, SH)
            for m in range(2):                    # spikes pointing inwards
                b1, b2 = a1 + (a2 - a1) * m / 2, a1 + (a2 - a1) * (m + 1) / 2
                bm = (b1 + b2) / 2
                tip = r0 - 34 * g
                tri = [(CX + math.cos(b1) * r0, CY + math.sin(b1) * r0), (CX + math.cos(b2) * r0, CY + math.sin(b2) * r0),
                       (CX + math.cos(bm) * tip, CY + math.sin(bm) * tip)]
                arr = np.array([P(px, py) for px, py in tri], np.int32)
                cv2.fillPoly(f, [arr], (255, 70, 80), cv2.LINE_AA, SH)
            continue
        c = RING_C
        if fl[j] > 0:
            c = tuple(int(v + (w - v) * 0.85 * fl[j]) for v, w in zip(c, hi(COLS[fc[j]], 0.25)))
        cv2.fillPoly(glow, [tile_poly(a1 - 0.01, a2 + 0.01, r0 - 6, r1 + 6)], dark(c, 0.45), cv2.LINE_AA, SH)
        cv2.fillPoly(f, [tile_poly(a1, a2, r0, r1)], c, cv2.LINE_AA, SH)


def bar_x(k):
    return W / 2 + (k - (NB - 1) / 2) * 168


BAR_Y = 1490


def draw_bar(f, glow, out_t, v, t, win=-1, alive_mood=None):
    panel(f, 40, BAR_Y - 68, W - 40, BAR_Y + 108, 0.72)
    for k in range(NB):
        x = bar_x(k)
        if k in out_t:
            dt = v - out_t[k]
            sh = 1 + 0.25 * max(0.0, 1 - dt / 0.2)
            draw_face(f, x, BAR_Y - 10, 50 * sh, DEADC, dead=True)
            cv2.line(f, P(x - 10, BAR_Y - 50), P(x + 6, BAR_Y - 10), (30, 30, 40), 4, cv2.LINE_AA, SH)
            cv2.line(f, P(x + 6, BAR_Y - 10), P(x - 4, BAR_Y + 30), (30, 30, 40), 4, cv2.LINE_AA, SH)
            blit(f, sprite(NAMES[k], 36, (120, 120, 135)), x, BAR_Y + 70)
        else:
            m = alive_mood.get(k, 0.0) if alive_mood else 0.0
            if k == win:
                circ(glow, x, BAR_Y - 10, 78, COLS[k])
            draw_face(f, x, BAR_Y - 10, 50, COLS[k], mood=m, happy=1.0 if k == win else 0.0)
            blit(f, sprite(NAMES[k], 36, hi(COLS[k], 0.2)), x, BAR_Y + 70)


def draw_table(f, glow, a):
    panel(f, 40, BAR_Y - 80, W - 40, BAR_Y + 108, 0.85 * a)
    blit(f, sprite(f"SEASON {SEASON['season']}", 34, GOLD), W / 2, BAR_Y - 52, a)
    order = sorted(range(NB), key=lambda k: (-D["wins"][NAMES[k]], k))
    for q, k in enumerate(order):
        x = bar_x(q)
        if a > 0.5:
            draw_face(f, x, BAR_Y + 2, 38, COLS[k], happy=1.0 if k == D["win"] else 0.0)
        blit(f, sprite(str(D["wins"][NAMES[k]]), 42, WHITE), x, BAR_Y + 74, a)


def render_core(i):
    v = i / FPS
    t = float(D["ts"][min(i, D["n"] - 1)])
    T_END, WIN = D["t_end"], D["win"]
    EL, EL_T, EL_V = D["elim"], D["el_t"], D["el_v"]
    ne = int(np.searchsorted(EL_T, t + 1e-9, side="right"))
    done = i >= D["n_main"]
    vd = v - D["v_end"]
    out_t = {int(EL[e, 1]): EL_V[e] for e in range(ne)}
    tl = float(EL_T[ne - 1]) if ne else -10.0
    dz = zones(ne)
    f = BG.copy()
    glow = np.zeros_like(f)
    tx = t if not done else D["t_end"] + vd
    draw_ring(f, glow, tx, dz, tl)
    moods = {}
    late = []
    # ---- trails + balls with faces
    for k in range(NB):
        if k in out_t or (done and k == WIN):
            continue
        bx, by = pos(t, k)
        if np.isnan(bx):
            continue
        pts = []
        for q in range(1, 9):
            px, py = pos(t - q * 0.012, k)
            if np.isnan(px):
                break
            pts.append((CX + px, CY + py))
        prev = (CX + bx, CY + by)
        for q, p in enumerate(pts):
            w = BR * 1.5 * (1 - q / 9)
            cv2.line(glow, P(*prev), P(*p), dark(COLS[k], 0.9 * (1 - q / 9)), max(1, int(w)), cv2.LINE_AA, SH)
            cv2.line(f, P(*prev), P(*p), dark(COLS[k], 0.5 * (1 - q / 9)), max(1, int(w * 0.8)), cv2.LINE_AA, SH)
            prev = p
        px, py = pos(t - 0.02, k)
        vx, vy = (bx - px), (by - py)
        vn = max(1e-6, math.hypot(vx, vy))
        m = danger_of(t, bx, by, dz, tl) if not done else 0.0
        moods[k] = m
        circ(glow, CX + bx, CY + by, BR + 14, COLS[k])
        late.append((CX + bx, CY + by, BR, COLS[k], dict(mood=m, look=(vx / vn, vy / vn))))
    if done:
        u = smooth(vd / 0.7)
        p0 = pos(T_END, WIN)
        wx = CX + p0[0] * (1 - u)
        wy = CY + p0[1] * (1 - u)
        rr = BR * (1 + 2.6 * u)
        circ(glow, wx, wy, rr * (1.5 + 0.12 * math.sin(vd * 6)), COLS[WIN])
        bob = 10 * math.sin(vd * 7) * u
        late.append((wx, wy + bob, rr, COLS[WIN], dict(happy=1.0 if vd > 0.25 else 0.0)))
        ca = smooth((vd - 0.4) / 0.35)
        if ca > 0:
            cyy = wy + bob - rr - 34 * ca + 30 * (1 - ca)
            draw_crown(glow, wx, cyy, 110 * ca, (255, 180, 30))
            late.append(('crown', wx, cyy, 100 * ca))
    # ---- particles: wall-hit sparks (ball colour), ball-ball sparks
    HT, HS = D["hit_t"], D["hits"]
    nh = int(np.searchsorted(HT, t, side="right"))
    t_ = t
    t = tx
    for j in range(max(int(np.searchsorted(HT, t - 0.35, side="left")), nh - 20), nh):
        dt = t - HT[j]
        hx, hy = HS[j, 2], HS[j, 3]
        dd = max(1.0, math.hypot(hx, hy))
        nx, ny = hx / dd, hy / dd
        k = int(HS[j, 1])
        px0, py0 = CX + nx * (R - 14), CY + ny * (R - 14)
        circ(glow, px0, py0, 10 + 110 * dt, COLS[k], 4)
        for q in range(7):
            a = math.atan2(-ny, -nx) + (q - 3) * 0.32 + 0.1 * math.sin(j * 3.1 + q)
            sp = 260 + 60 * ((j + q) % 4)
            qx, qy = px0 + math.cos(a) * sp * dt, py0 + math.sin(a) * sp * dt + 500 * dt * dt
            vv = max(0.0, 1 - dt / 0.35)
            circ(glow, qx, qy, 6 * vv + 1, COLS[k])
            circ(f, qx, qy, 3.5 * vv + 0.5, hi(COLS[k], 0.5))
    BT, BS = D["bb_t"], D["bbs"]
    nb = int(np.searchsorted(BT, t, side="right"))
    for j in range(max(int(np.searchsorted(BT, t - 0.2, side="left")), nb - 10), nb):
        circ(glow, CX + BS[j, 3], CY + BS[j, 4], 6 + 90 * (t - BT[j]), WHITE, 3)
    # ---- explosions
    for e in range(ne):
        dt = t - EL_T[e]
        if dt < 0.9:
            k = int(EL[e, 1])
            ex_, ey_ = EL[e, 2], EL[e, 3]
            dd_ = max(1.0, math.hypot(ex_, ey_))
            px, py = CX + ex_ / dd_ * (dd_ - 50), CY + ey_ / dd_ * (dd_ - 50)
            vv = 1 - dt / 0.9
            circ(glow, px, py, 40 + 160 * dt, dark(COLS[k], vv))
            circ(glow, px, py, 20 + 300 * dt, (255, 120, 120), max(1, int(12 * vv)))
            for q in range(26):
                a = q * 2 * math.pi / 26 + 0.3 * e
                sp = 300 + 120 * (q % 4)
                qx, qy = px + math.cos(a) * sp * dt, py + math.sin(a) * sp * dt + 300 * dt * dt
                col = COLS[k] if q % 2 else WHITE
                circ(glow, qx, qy, 10 * vv + 2, col)
                circ(f, qx, qy, 6 * vv + 1, col)
            if dt < 0.12:
                circ(glow, px, py, BR * (1.2 + 1.5 * dt / 0.12), (255, 255, 255))
                circ(f, px, py, BR * (1 - dt / 0.12) + 2, (255, 255, 255))
    g = cv2.resize(glow, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
    g = cv2.GaussianBlur(g, (0, 0), 3.5)
    g = cv2.resize(g, (W, H), interpolation=cv2.INTER_LINEAR)
    f = cv2.addWeighted(f, 1.0, g, 0.85, 0)
    for it in late:
        if it[0] == 'crown':
            draw_crown(f, it[1], it[2], it[3], GOLD)
        else:
            draw_face(f, it[0], it[1], it[2], it[3], **it[4])
    # ---- confetti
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
            cv2.fillPoly(f, [poly], tuple(int(q * al) for q in c["col"]), cv2.LINE_AA, SH)
    # ---- "<NAME> OUT" label next to the explosion (towards the centre, never on top of balls)
    for e in range(ne):
        dv = v - EL_V[e]
        if False:
            k = int(EL[e, 1])
            ex, ey = EL[e, 2], EL[e, 3]
            dd = max(1.0, math.hypot(ex, ey))
            lx, ly = CX + ex / dd * (R - 210), CY + ey / dd * (R - 210)
            lx = min(max(lx, 230), W - 230)
            al = min(1.0, (1.0 - dv) / 0.25)
            blit(f, sprite(f"{NAMES[k]} OUT", 58, hi(COLS[k], 0.15), stroke=6), lx, ly, al,
                 1 + 0.35 * max(0.0, 1 - dv / 0.15))
    # ---- zoom on OUTs (slow motion) + shake
    zm, zx, zy = 1.0, CX, CY
    for e in range(ne if not done else 0):
        dv = v - EL_V[e]
        last = e == len(EL_T) - 1
        if -0.1 <= dv < 1.3:
            amp = 0.16 if last else 0.1
            b = smooth((dv + 0.1) / 0.25) * (1 - smooth((dv - 0.7) / 0.5))
            zm = 1 + amp * b
            zx = CX + EL[e, 2] * 0.5 * b
            zy = CY + EL[e, 3] * 0.5 * b
    ox = oy = 0.0
    for e in range(ne):
        dv = v - EL_V[e]
        if 0 <= dv < 0.3:
            amp = 10 * (1 - dv / 0.3)
            dx, dy = np.random.default_rng(i * 31 + e).normal(size=2) * amp
            ox, oy = ox + dx, oy + dy
    if zm != 1.0 or ox or oy:
        M = np.float32([[zm, 0, (1 - zm) * zx + ox], [0, zm, (1 - zm) * zy + oy]])
        f = cv2.warpAffine(f, M, (W, H), borderMode=cv2.BORDER_REPLICATE)
    if done and vd < 0.2:
        flv = 0.12 * (1 - vd / 0.2)
        f = cv2.addWeighted(f, 1 - flv, np.full_like(f, 255), flv, 0)
    # ---- HUD top: series tag + title / call (max ~5 words), status line
    blit(f, sprite(f"COLOR BATTLE #{EPISODE}", 36, GOLD), W / 2, 222)
    if done:
        ws = fit(f"{NAMES[WIN]} WINS!", 118, hi(COLS[WIN], 0.1), 1000, stroke=6)
        blit(f, ws, W / 2, 304, min(1.0, vd / 0.2), 1 + 0.2 * max(0.0, 1 - vd / 0.35))
    else:
        pa = 1 - smooth((v - 4.0) / 0.15)
        if pa > 0:
            blit(f, fit("PICK YOUR COLOR", 104, WHITE, 1000, stroke=6), W / 2, 302, pa,
                 1 + 0.04 * math.sin(v * 8))
        ta_ = smooth((v - 4.15) / 0.15)
        if ta_ > 0:
            blit_row(f, [sprite("DON'T TOUCH", 92, WHITE, 6), sprite("RED", 92, RED, 6)], W / 2, 302, ta_, gap=-4)
    sl_y = 398
    if not done:
        n_alive = NB - ne
        recent = ne and v - EL_V[ne - 1] < 1.4
        if v < 2.8 and not ne:
            blit_row(f, [emoji("\U0001F447", 50)], W / 2, sl_y + 4)
        elif n_alive == 2:
            s = sprite("FINAL 2!", 50, GOLD, 4)
            blit(f, s, W / 2, sl_y, 1.0, 1 + 0.06 * (0.5 + 0.5 * math.sin(v * 2 * math.pi * 1.6)))
        elif recent:
            ko = int(EL[ne - 1, 1])
            dv = v - EL_V[ne - 1]
            blit(f, sprite(f"{NAMES[ko]} OUT!", 54, hi(COLS[ko], 0.1), 5), W / 2, sl_y, 1.0, 1 + 0.3 * max(0.0, 1 - dv / 0.15))
        elif ne and t - tl < COOL:
            blit(f, sprite("+1 RED ZONE · FASTER", 46, (255, 110, 120), 4), W / 2, sl_y)
        else:
            blit(f, sprite(f"{n_alive} LEFT", 46, GREY, 4), W / 2, sl_y)
        draw_bar(f, glow, out_t, v, t, alive_mood=moods)
    else:
        ta = smooth((vd - T_TAB) / 0.25)
        if ta < 1:
            draw_bar(f, glow, out_t, v, t, win=WIN)
            g2 = cv2.GaussianBlur(cv2.resize(glow, (W // 4, H // 4)), (0, 0), 3)
        if ta > 0:
            draw_table(f, glow, ta)
        qa = smooth((vd - 0.9) / 0.3)
        if qa > 0:
            blit_row(f, [sprite("Which color did you pick?", 44, WHITE, 4), emoji("\U0001F447", 46)], W / 2, sl_y, qa)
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


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12.0)


def audio(out):
    from scipy.io import wavfile
    from scipy.signal import butter, lfilter
    DUR = D["dur"]
    n = int((DUR + 0.2) * SR)
    L, Rr = np.zeros(n), np.zeros(n)
    r2 = np.random.default_rng(5)
    TSm, VTm = D["ts"][:D["n_main"]], D["vt"][:D["n_main"]]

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
        tt = np.arange(int(SR * 0.16)) / SR
        fr = f0 * (1 + 1.2 * (1 - np.exp(-tt * 40)))
        return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-tt * 24) * np.minimum(1, tt / 0.002)

    def whoosh(ln=0.45, up=True):
        tt = np.arange(int(SR * ln)) / SR
        nz = r2.normal(size=len(tt))
        out_ = np.zeros_like(nz)
        for q in range(6):
            p = (q + 0.5) / 6
            fc = (500 + 3500 * p) if up else (4000 - 3500 * p)
            b, a = butter(2, [fc * 0.7 / (SR / 2), fc * 1.3 / (SR / 2)], "band")
            out_ += lfilter(b, a, nz) * np.exp(-((tt / ln - p) ** 2) / 0.02)
        return out_ * np.sin(np.pi * tt / ln)

    def boom():
        tt = np.arange(int(SR * 1.2)) / SR
        lo = butter(2, 700 / (SR / 2), "low")
        nz = lfilter(*lo, r2.normal(size=len(tt))) * np.exp(-tt * 5) * np.minimum(1, tt / 0.004)
        sub = np.sin(2 * np.pi * (45 + 80 * np.exp(-tt * 18)) * tt) * np.exp(-tt * 5)
        return 0.8 * nz / max(1e-9, np.abs(nz).max()) + 0.7 * sub

    def thump(f0=55):
        tt = np.arange(int(SR * 0.25)) / SR
        return np.sin(2 * np.pi * (f0 + 40 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 14) * np.minimum(1, tt / 0.002)

    add(whoosh(0.5), 0.0, 0.0, 0.3)
    for k in range(NB):
        add(bell(hz(NOTES[k]), 0.9, 5.0), 0.02 + 0.03 * k, (k - 2.5) / 4, 0.12)
    HT, HS = D["hit_t"], D["hits"]
    T_END = D["t_end"]
    dens = np.searchsorted(HT, HT, side="right") - np.searchsorted(HT, HT - 0.5, side="left")
    for j in range(len(HS)):
        th, k, hx = HT[j], int(HS[j, 1]), HS[j, 2]
        if th > T_END or th < 0:
            continue
        rate = dens[j] / 0.5
        add(note(NOTES[k], int(6 + 0.4 * rate)), V(th), hx / R * 0.7, 0.3 / math.sqrt(1 + 0.08 * rate))
    BT, BS = D["bb_t"], D["bbs"]
    for j in range(len(BS)):
        if 0 <= BT[j] <= T_END:
            add(clicks[j % len(clicks)], V(BT[j]), BS[j, 3] / R * 0.7, 0.08 * min(1.0, BS[j, 5] / 600))
    for e in range(len(D["el_t"])):
        te, ex = V(D["el_t"][e]), D["elim"][e, 2]
        last = e == len(D["el_t"]) - 1
        add(pop(380), te, ex / R * 0.6, 0.45)
        add(boom(), te, ex / R * 0.5, 0.3 if not last else 0.5)
        add(whoosh(0.5, up=False), te - 0.1, 0.0, 0.15)
    # heartbeat through the final 2
    if len(D["el_t"]) >= 2:
        t0, t1 = D["el_v"][-2] + 0.4, D["v_end"]
        q, tb = 0, t0
        while tb < t1 - 0.1:
            add(thump(55), tb, 0.0, 0.5)
            add(thump(48), tb + 0.18, 0.0, 0.35)
            per = max(0.42, 0.75 - 0.05 * q)
            tb += per
            q += 1
    vE = D["v_end"]
    m0 = NOTES[D["win"]]
    for q, m in enumerate((0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24)):
        add(note(m0 + m, 8), vE + 0.3 + 0.05 * q, (q - 5) / 7, 0.09)
    for q, m in enumerate((m0, m0 + 4, m0 + 7, m0 + 12)):
        add(bell(hz(m), 1.0, 4.0), vE + 0.05 + 0.08 * q, (q - 1.5) / 4, 0.18)
    for m in (m0 - 12, m0, m0 + 4, m0 + 7, m0 + 12, m0 + 16):
        add(bell(hz(m), 3.2, 1.5), vE + 0.4, 0.0, 0.13)
    # cheering crowd: filtered noise swell + claps
    tt = np.arange(int(SR * 2.6)) / SR
    b, a = butter(2, [400 / (SR / 2), 3500 / (SR / 2)], "band")
    crowd = lfilter(b, a, r2.normal(size=len(tt))) * np.minimum(1, tt / 0.3) * np.exp(-np.maximum(0, tt - 1.2) * 2)
    crowd *= 1 + 0.3 * np.sin(2 * np.pi * 5.5 * tt)
    add(crowd / np.abs(crowd).max(), vE + 0.1, 0.0, 0.25)
    for q in range(40):
        add(clicks[q % len(clicks)], vE + 0.15 + r2.random() * 2.0, r2.uniform(-0.8, 0.8), 0.12 + 0.08 * r2.random())
    add(whoosh(0.35), vE + T_TAB, 0.0, 0.2)
    mix = np.stack([L, Rr], 1)
    fade = int(XFADE * SR)
    mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
    mix /= max(1e-9, np.abs(mix).max()) / 0.9
    wavfile.write(out, SR, (mix * 32767).astype(np.int16))
    print("audio", round(DUR, 2))


# ---------------------------------------------------------------- render / build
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
    print("done", a, b, out, flush=True)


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
        print("seed", SEED, "t_end", round(D["t_end"], 2), "video", round(D["dur"], 2), "frames", D["n"],
              "winner", NAMES[D["win"]])
        print("outs (sim, video)", [(round(float(a), 2), round(float(b), 2), NAMES[int(e[1])])
                                    for a, b, e in zip(D["el_t"], D["el_v"], D["elim"])])
        return
    if cmd == "stills":
        for ts in sys.argv[2:]:
            i = min(D["n"] - 1, int(round(float(ts) * FPS)))
            Image.fromarray(render_frame(i)).save(f"still_{float(ts):05.2f}.png")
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
