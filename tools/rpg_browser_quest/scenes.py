"""Beat-by-beat scenes for the 30 s 'Browser Quest' 16-bit RPG short. Everything draws into a 360x640 index buffer."""
import math
import numpy as np
from px import *
import sprites as S

FPS = 24
EV = []          # (time, sfx-name, volume) collected while rendering
_seen = set()


def sfx(name, t, vol=1.0):
    k = (name, round(t * 48))
    if k not in _seen:
        _seen.add(k)
        EV.append((t, name, vol))


def q8(t):  # time quantised to the 8 fps sprite clock
    return math.floor(t * 8) / 8


def typed(s, t0, t, cps=18, snd="blip"):
    if t < t0:
        return ""
    n = min(len(s), int((t - t0) * cps) + 1)
    for i in range(n):
        if s[i] != " ":
            sfx(snd, t0 + i / cps, 0.6)
    return s[:n]


def ease(s):
    s = min(1, max(0, s))
    return s * s * (3 - 2 * s)


rng = np.random.default_rng(7)
STARS = [(int(rng.integers(0, W)), int(rng.integers(0, 460)), float(rng.random())) for _ in range(110)]


def stars(fb, t, ymax=300, scroll=0):
    tq = q8(t)
    for x, y, p in STARS:
        if y >= ymax:
            continue
        xx = int(x - scroll) % W
        ph = (tq * 0.9 + p * 5.3) % 1.0
        if ph < 0.1:
            fb[y, xx] = CREAM
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if 0 <= xx + dx < W and 0 <= y + dy < H:
                    fb[y + dy, xx + dx] = CYAN
        else:
            fb[y, xx] = CREAM if p > 0.55 else SLATE_L


def sky(fb, y0, y1, ca, cb, top=None):
    top = y0 if top is None else top
    drect(fb, 0, y0, W, y1, ca, cb, lambda yy, xx: (yy - top) / max(1, (y1 - top)))


def hud(fb, msg, t, col=CYAN):
    window(fb, 6, 6, 348, 34)
    if int(t * 4) % 2 == 0:
        rect(fb, 16, 19, 22, 25, EMER_L)
    text(fb, msg, 30, 14, "ss", col)


def line(fb, x0, y0, x1, y1, c):
    x0, y0, x1, y1 = int(x0), int(y0), int(x1), int(y1)
    n = max(abs(x1 - x0), abs(y1 - y0), 1)
    xs = np.round(np.linspace(x0, x1, n + 1)).astype(int)
    ys = np.round(np.linspace(y0, y1, n + 1)).astype(int)
    m = (xs >= 0) & (xs < W) & (ys >= 0) & (ys < H)
    fb[ys[m], xs[m]] = c


def stone(fb, x0, y0, x1, y1, base=SLATE, bw=16, bh=8, ox=0):
    """Stone block wall with stepped shading."""
    rect(fb, x0, y0, x1, y1, base)
    a, b, c, d = max(0, x0), max(0, y0), min(W, x1), min(H, y1)
    if a >= c or b >= d:
        return
    yy, xx = YY[b:d, a:c] - y0, XX[b:d, a:c] - x0 + ox
    row = yy // bh
    off = (row % 2) * (bw // 2)
    mortar = (yy % bh == bh - 1) | ((xx + off) % bw == bw - 1)
    hi = (yy % bh == 0) & ~mortar
    reg = fb[b:d, a:c]
    reg[hi] = SLATE_L if base == SLATE else SLATE
    reg[mortar] = SLATE_D if base == SLATE else INK
    rect(fb, x0, y0, x1, y0 + 1, INK); rect(fb, x0, y0, x0 + 1, y1, INK); rect(fb, x1 - 1, y0, x1, y1, INK)


def crenels(fb, x0, x1, y, h=12, w=14, gap=10, base=SLATE):
    x = x0
    while x + w <= x1:
        stone(fb, x, y - h, x + w, y + 1, base, bw=w, bh=h // 2 + 1)
        x += w + gap


def hero(fb, x, feet, t, running=False, pose=None, flip=False):
    if pose:
        s, dy = S.HERO[pose], 0
    else:
        s, dy = S.hero_frame(t, running)
    y = feet - s.shape[0] + dy
    # glowing satchel: dithered cyan halo
    sx = x + (s.shape[1] - 22 if not flip else 8)
    glow(fb, sx + 6, feet - 18, 14, CYAN, 0.45, only=[NAVY, SLATE, SLATE_D, INK, EMER, EMER_D, SLATE_L])
    blit(fb, s, x, y, flip)
    if running:
        if int(t * 8) % 2 == 0:
            sfx("step", q8(t), 0.35)


def puff(fb, cx, cy, s):
    """Dithered smoke puff, s in 0..1 (life)."""
    if 0 <= s <= 1:
        r = int(6 + 14 * s)
        glow(fb, cx, cy, r, CREAM, 1.3 * (1 - s))


# ============ BEAT 1: save-file menu (0.0 - 2.95) ============
def menu(t):
    fb = new(NAVY)
    drect(fb, 0, 0, W, H, NAVY, INK, lambda yy, xx: np.clip(np.hypot((yy - 320) / 330, (xx - 180) / 200) * 1.3 - 0.55, 0, 1))
    stars(fb, t, 640)
    window(fb, 30, 46, 300, 50)
    text(fb, "SELECT FILE", 180 - tw("SELECT FILE") // 2, 59, "ps", GOLD)
    # file 1
    window(fb, 18, 112, 324, 206)
    window(fb, 32, 126, 64, 70, NAVY, NAVY)
    bob = (int(t * 8) % 2) * 2 if t < 1.65 else (-6 if 1.65 <= t < 1.9 else 0)
    hero(fb, 47, 188 + bob, t)
    text(fb, "FILE 1", 110, 132, "ps", CREAM)
    text(fb, "LV 99   HP 200/200", 110, 166, "ss", SLATE_L, None)
    text(fb, typed("QUEST:", 0.25, t), 34, 220, "ps", CREAM)
    text(fb, typed("example.com", 0.65, t, 20), 34, 262, "ps", CYAN)
    if t > 1.25 and t < 1.65:
        blink_arrow(fb, 312, 296, t)
    for i, y in enumerate((330, 382)):
        window(fb, 18, y, 324, 44)
        text(fb, "FILE %d" % (i + 2), 34, y + 11, "ps", SLATE)
        text(fb, "- EMPTY -", 220, y + 14, "ss", SLATE, None)
    # commands
    window(fb, 18, 448, 324, 128)
    sel = 1.65 <= t
    flash = sel and t < 2.4 and int(t * 12) % 2 == 0
    text(fb, "START", 92, 474, "ps", INK if flash else (CYAN if sel else CREAM), CYAN if flash else INK)
    text(fb, "OPTIONS", 92, 522, "ps", SLATE_L)
    fx = 44 + (int(t * 8) % 2) * 4 if not sel else 52
    blit(fb, FINGER, fx, 476)
    if sel:
        sfx("select", 1.65, 0.9)
    return fb


# ============ BEAT 2: overworld road + DNS shrine (2.95 - 9.0) ============
SHRINE_X, ELDER_X = 540, 462


def overworld(t):
    fb = new(NAVY)
    cam = 0 if t < 4.0 else min(48, int(round((t - 4.0) * 24))) * 6
    sky(fb, 0, 300, NAVY, SLATE, top=40)
    dover(fb, 0, 240, W, 300, AMBER, lambda yy, xx: (yy - 240) / 60 * 0.5)
    stars(fb, t, 150, cam * 0.1)
    # far mountains (parallax 0.25)
    xs = np.arange(W) + cam * 0.25
    mh = (228 + 22 * np.sin(xs * 0.021) + 12 * np.sin(xs * 0.057 + 1.3)).astype(int)
    for x in range(W):
        fb[mh[x]:300, x] = SLATE_D
        fb[mh[x], x] = SLATE_L if math.sin(xs[x] * 0.021 + 0.4) > 0.3 else INK
    dover(fb, 0, 270, W, 300, SLATE, lambda yy, xx: (yy - 270) / 30 * 0.8, only=[SLATE_D])
    # field
    drect(fb, 0, 300, W, H, EMER, EMER_D, lambda yy, xx: (yy - 300) / 340 * 1.4)
    rect(fb, 0, 300, W, 301, INK)
    # mid pines (parallax 0.55)
    for i in range(-2, 30):
        wx = i * 41 + (i * 17) % 13
        sx = int(wx - cam * 0.55)
        if -40 < sx < W + 10:
            p = S.PINES[(28, 36, 44, 58)[(i * 7) % 4]]
            blit(fb, p, sx, 336 - p.shape[0])
    # road (parallax 1.0)
    rect(fb, 0, 378, W, 424, SLATE)
    rect(fb, 0, 378, W, 379, INK); rect(fb, 0, 379, W, 380, SLATE_L); rect(fb, 0, 423, W, 424, INK)
    for wx in range((cam // 24) * 24 - 24, cam + W + 24, 24):
        sx = wx - cam
        rect(fb, sx, 381, sx + 1, 422, SLATE_D)
        rect(fb, sx + 12, 392, sx + 13, 410, SLATE_D)
    rect(fb, 0, 400, W, 401, SLATE_D)
    # shrine
    sx = SHRINE_X - cam
    if sx > -120:
        stone(fb, sx - 64, 384, sx + 64, 404)
        stone(fb, sx - 52, 372, sx + 52, 386)
        for px_ in (sx - 46, sx + 30):
            stone(fb, px_, 266, px_ + 16, 374, SLATE, 16, 10)
        stone(fb, sx - 62, 252, sx + 62, 268, SLATE, 20, 8)
        rect(fb, sx - 70, 246, sx + 70, 253, SLATE_L); rect(fb, sx - 70, 245, sx + 70, 246, INK)
        rect(fb, sx - 70, 253, sx + 70, 254, INK)
        rect(fb, sx - 72, 240, sx - 64, 247, SLATE_L); rect(fb, sx + 64, 240, sx + 72, 247, SLATE_L)
        text(fb, "DNS", sx - 18, 255, "ss", CYAN, None)
        # rune orb
        pulse = 0.9 + 0.3 * (int(t * 8) % 2)
        busy = 6.9 < t < 8.0
        glow(fb, sx, 316, 40 if busy else 28, CYAN, pulse)
        glow(fb, sx, 316, 9, CREAM, 1.4)
        rect(fb, sx - 2, 270, sx - 1, 304, INK)
        # elder NPC
        ex = ELDER_X - cam
        if busy:
            glow(fb, ex + 2, 338, 18, CYAN, 1.0)
        blit(fb, S.ELDER, ex - 16, 404 - S.ELDER.shape[0], flip=True)
    # hero
    hx = 100
    if t < 3.3:
        pass
    elif t < 3.75:
        s = (t - 3.3) / 0.45
        feet = int(-10 + 412 * s * s)
        hero(fb, hx, min(402, feet), t)
        sfx("fall", 3.3, 0.6)
    else:
        if t < 4.0:
            puff(fb, hx + 2, 400, (t - 3.75) / 0.25)
            puff(fb, hx + 34, 400, (t - 3.75) / 0.25)
            sfx("thud", 3.75, 1.0)
        hero(fb, hx, 402, t, running=(4.0 <= t < 6.0))
    # flowers + rocks in the lower field (parallax 1.2)
    for i in range(60):
        wx = (i * 97) % 1400
        sx = int(wx - cam * 1.2) % 1400 - 40
        fy = 436 + (i * 53) % 150
        if -6 < sx < W:
            if i % 5 == 0:
                rect(fb, sx, fy, sx + 10, fy + 6, SLATE); rect(fb, sx + 1, fy, sx + 9, fy + 2, SLATE_L)
                rect(fb, sx - 1, fy + 6, sx + 11, fy + 7, INK)
            else:
                c = (CREAM, AMBER, MAG, GOLD)[i % 4]
                rect(fb, sx + 1, fy + 2, sx + 2, fy + 6, EMER_L)
                rect(fb, sx, fy, sx + 3, fy + 2, c)
    # near foreground pines (parallax 1.5)
    for i in range(-1, 12):
        sx = int(i * 150 + 40 - cam * 1.5)
        if -80 < sx < W + 10:
            p = S.DARKPINES[(90, 120)[i % 2]]
            blit(fb, p, sx, 650 - p.shape[0] + 30)
    fb = np.vstack([fb[:52], fb[:-52]])  # world sits lower in the portrait frame
    # dialogue
    if t >= 6.0:
        by = 480 + max(0, int((1 - ease((t - 6.0) / 0.25)) * 170)) - 20
        sfx("open", 6.0, 0.7)
        window(fb, 10, by, 340, 166)
        text(fb, "ORACLE", 24, by + 10, "ssb", GOLD, INK)
        text(fb, typed("example.com", 6.3, t, 20), 26, by + 34, "ps", CREAM)
        if t >= 7.0:
            tgt = "93.184.216.34"
            out = ""
            r = np.random.default_rng(int(t * 24))
            for i, ch in enumerate(tgt):
                ti = 7.0 + i * 0.05
                if t >= ti + 0.15:
                    out += ch
                    sfx("lock", ti + 0.15, 0.5)
                elif t >= ti:
                    out += "0123456789"[int(r.integers(0, 10))]
                else:
                    break
            if len(out) < 12:
                text(fb, ">", 26, by + 92, "ps", AMBER)
                text(fb, out, 26 + 24, by + 92, "ps", CYAN)
            else:
                text(fb, "COORDINATES:", 26, by + 74, "ss", SLATE_L, None)
                text(fb, out, 26, by + 100, "ps", CYAN)
        if t > 8.05:
            blink_arrow(fb, 326, by + 142, t)
    # amber parchment stamp
    if t >= 7.75:
        s = (t - 7.75) * 24
        py = 196 + (0 if s >= 3 else -int((3 - s) * 30))
        rect(fb, 40, py + 4, 320, py + 70, AMBER)
        drect(fb, 40, py + 4, 320, py + 70, AMBER, AMBER_D, lambda yy, xx: np.clip(np.abs(xx - 180) / 140 * 1.2 - 0.55, 0, 1))
        rect(fb, 40, py + 4, 320, py + 5, INK); rect(fb, 40, py + 69, 320, py + 70, INK)
        for ex_ in (32, 312):
            rect(fb, ex_, py, ex_ + 16, py + 74, AMBER_D)
            rect(fb, ex_ + 3, py, ex_ + 6, py + 74, GOLD)
            rect(fb, ex_, py, ex_ + 16, py + 1, INK); rect(fb, ex_, py + 73, ex_ + 16, py + 74, INK)
            rect(fb, ex_, py, ex_ + 1, py + 74, INK); rect(fb, ex_ + 15, py, ex_ + 16, py + 74, INK)
        text(fb, "IP ADDRESS", 180 - tw("IP ADDRESS", "ss") // 2, py + 12, "ss", AMBER_D, None)
        text(fb, "93.184.216.34", 180 - tw("93.184.216.34", "ssb") // 2, py + 38, "ssb", INK, None)
        sfx("stamp", 7.875, 1.0)
        if 3 <= s < 7:
            fb = np.roll(fb, 2 if int(s) % 2 == 0 else -2, axis=0)
    msg = "DNS? example.com" if t < 7.875 else "DNS > 93.184.216.34"
    if t >= 4.0:
        hud(fb, msg, t)
    return fb


# ============ BEAT 3: undersea-cable bridge + server citadel (8.8 - 15.0) ============
GATE_X = 650


def bridge(t):
    fb = new(INK)
    cam = 0 if t < 9.2 else min(62, int(round((t - 9.2) * 24))) * 7
    sky(fb, 0, 382, INK, NAVY, top=0)
    dover(fb, 0, 300, W, 382, SLATE_D, lambda yy, xx: (yy - 300) / 82 * 0.7)
    stars(fb, t, 360, cam * 0.05)
    # moon
    glow(fb, 300, 92, 34, SLATE_D, 1.0)
    glow(fb, 300, 92, 22, SLATE, 1.0)
    rect(fb, 290, 82, 311, 103, CREAM); rect(fb, 288, 85, 313, 100, CREAM); rect(fb, 293, 80, 308, 105, CREAM)
    rect(fb, 300, 86, 306, 92, SLATE_L); rect(fb, 294, 94, 298, 98, SLATE_L)
    # sea
    drect(fb, 0, 382, W, H, NAVY, INK, lambda yy, xx: (yy - 382) / 258 * 1.1)
    rect(fb, 0, 382, W, 383, SLATE)
    for k in range(14):
        wy = 392 + k * 18
        sp = 0.4 + k * 0.08
        for j in range(8):
            wx = int((j * 61 + k * 23 - cam * sp + t * 10 * (k % 3)) % (W + 40)) - 20
            rect(fb, wx, wy, wx + 10 + (k % 4) * 3, wy + 1, SLATE if k < 7 else SLATE_D)
    for k in range(12):  # moon reflection
        wy = 386 + k * 8
        jit = int(3 * math.sin(k * 1.7 + q8(t) * 6))
        rect(fb, 292 + jit - k % 3, wy, 308 + jit + k % 3, wy + 2, SLATE_L if k < 6 else SLATE)
    # undersea cable with data pulses
    rect(fb, 0, 566, W, 580, CYAN_D)
    rect(fb, 0, 565, W, 566, INK); rect(fb, 0, 580, W, 581, INK); rect(fb, 0, 568, W, 569, CYAN)
    for j in range(10):
        px_ = int((j * 47 + t * 160 - cam) % (W + 40)) - 20
        glow(fb, px_, 573, 14, CYAN, 1.2)
    dover(fb, 0, 560, W, 590, NAVY, 0.35)
    text(fb, "FIBER LINK  443", 12, 596, "ss", CYAN_D, None)
    # pylons + suspension cables
    for wx in (60, 330):
        sx = wx - cam
        stone(fb, sx - 8, 250, sx + 8, 560, SLATE, 16, 12)
        rect(fb, sx - 11, 244, sx + 11, 252, SLATE_L); rect(fb, sx - 11, 243, sx + 11, 244, INK)
        glow(fb, sx, 240, 10, CYAN, 1.2)
    for a_, b_ in ((-210, 60), (60, 330), (330, 600)):
        xa, xb = a_ - cam, b_ - cam
        if xb < -5 or xa > W + 5:
            continue
        pts = []
        for x in range(max(0, xa), min(W, xb)):
            u = (x - xa) / (xb - xa)
            y = int(252 + 140 * (1 - (2 * u - 1) ** 2))
            fb[y, x] = CYAN_D
            fb[y + 1, x] = INK
            if (x + cam) % 12 == 0:
                rect(fb, x, y + 2, x + 1, 402, SLATE_D)
            if int((x + cam) - t * 200) % 90 < 4:
                fb[y, x] = CYAN
    # deck
    dx0, dx1 = -10, GATE_X - cam
    rect(fb, dx0, 402, dx1, 412, SLATE)
    rect(fb, dx0, 401, dx1, 402, INK); rect(fb, dx0, 402, dx1, 403, SLATE_L); rect(fb, dx0, 412, dx1, 413, INK)
    for wx in range(((cam - 20) // 16) * 16, cam + W, 16):
        sx = wx - cam
        if sx < dx1:
            rect(fb, sx, 403, sx + 1, 412, SLATE_D)
            rect(fb, sx, 390, sx + 1, 402, SLATE_D)
    rect(fb, dx0, 389, dx1, 391, SLATE_D)
    # citadel
    cx = GATE_X - cam
    if cx < W + 140:
        for tx, top in ((cx - 112, 58), (cx + 62, 58)):  # side towers
            stone(fb, tx, top, tx + 50, 413)
            crenels(fb, tx - 2, tx + 54, top, 12, 10, 4)
            for wy in (110, 170, 230):
                rect(fb, tx + 21, wy, tx + 29, wy + 16, INK)
                glow(fb, tx + 25, wy + 8, 12, CYAN, 0.8)
                rect(fb, tx + 23, wy + 3, tx + 27, wy + 14, CYAN)
        stone(fb, cx - 66, 130, cx + 66, 413)
        crenels(fb, cx - 66, cx + 66, 130, 12, 12, 6)
        stone(fb, cx - 30, 84, cx + 30, 132)
        crenels(fb, cx - 32, cx + 32, 84, 10, 10, 4)
        # gate arch
        gx0, gx1, gy0 = cx - 34, cx + 34, 322
        rect(fb, gx0 - 3, gy0 - 3, gx1 + 3, 413, INK)
        rect(fb, gx0, gy0, gx1, 413, NAVY)
        opened = 0 if t < 13.7 else min(1.0, (t - 13.7) / 0.5)
        if opened > 0:
            glow(fb, cx, 380, 60, AMBER, 1.2 * opened, only=[NAVY])
            glow(fb, cx, 380, 30, GOLD, 1.2 * opened, only=[NAVY, AMBER])
            sfx("gate", 13.7, 0.9)
        lift = int(opened * 80)
        for bx in range(gx0 + 4, gx1, 10):
            rect(fb, bx, gy0, bx + 3, 413 - lift, SLATE_L)
            rect(fb, bx + 3, gy0, bx + 4, 413 - lift, INK)
        for by_ in range(gy0 + 8, 413 - lift, 14):
            rect(fb, gx0, by_, gx1, by_ + 3, SLATE_L)
            rect(fb, gx0, by_ + 3, gx1, by_ + 4, INK)
        rect(fb, gx0 - 6, gy0 - 10, gx1 + 6, gy0 - 3, SLATE_L)
        text(fb, "SERVER", cx - tw("SERVER", "ss") // 2, 140, "ss", CYAN, INK)
        # handshake banners
        stages = [(12.1, "SYN", ">"), (12.7, "SYN-ACK", "<"), (13.3, "ACK", ">")]
        cur = None
        for ts, lbl, d in stages:
            if t >= ts:
                cur = (ts, lbl, d)
                sfx("syn", ts, 0.9)
        if cur and t < 14.1:
            ts, lbl, d = cur
            ww = tw(lbl) + 30
            flash = t - ts < 3 / 24
            window(fb, cx - ww // 2, 260, ww, 46, CYAN if flash else NAVY, CYAN if flash else SLATE_D)
            text(fb, lbl, cx - tw(lbl) // 2, 272, "ps", INK if flash else GOLD, None if flash else INK)
            # packet flying along the deck
            hxs = 140
            u = min(1, (t - ts) / 0.4)
            px_ = int(hxs + (cx - 40 - hxs) * (u if d == ">" else 1 - u))
            if u < 1:
                rect(fb, px_ - 6, 380, px_ + 6, 388, CYAN)
                rect(fb, px_ - 6, 379, px_ + 6, 380, INK); rect(fb, px_ - 6, 388, px_ + 6, 389, INK)
                glow(fb, px_, 384, 14, CYAN, 0.9)
    # hero
    if t < 11.8:
        hero(fb, 100, 402, t, running=t >= 9.2)
    elif t < 12.0:
        hero(fb, 100 + int((t - 11.8) * 24) * 1, 402, t, running=True)
    elif t < 14.55:
        hero(fb, 104, 402, t)
    else:
        hero(fb, 104, 402, t, pose="up")
        blit(fb, S.SCROLL, 108, 402 - S.HERO["up"].shape[0] - 14)
        sfx("item", 14.55, 1.0)
        window(fb, 60, 438, 240, 40)
        text(fb, "GOT index.html", 180 - tw("GOT index.html", "ssb") // 2, 450, "ssb", GOLD, INK)
    if 14.15 <= t < 14.55:  # scroll arcs from the gate into the hero's arms
        u = (t - 14.15) / 0.4
        sx_ = int(cx - 14 + (114 - (cx - 14)) * u)
        sy_ = int(360 - 120 * math.sin(math.pi * u) + (346 - 360) * u)
        blit(fb, S.SCROLL, sx_, sy_)
        sfx("toss", 14.15, 0.6)
    if t < 12.1:
        msg = "TCP > 93.184.216.34:443"
    elif t < 13.3:
        msg = "SYN >" if t < 12.7 else "< SYN-ACK"
    elif t < 14.15:
        msg = "ACK >   CONNECTED"
    else:
        msg = "GET /   200 text/html"
    hud(fb, msg, t)
    return fb


# ============ BEAT 4: blueprint + familiars (15.0 - 21.8) ============
FAM = [("CSS", S.MAGE, MAG, 40, 17.4, 19.3), ("IMG", S.COURIER, GOLD, 250, 18.0, 19.55), ("JS", S.ROGUE, VIO, 300, 18.6, 19.8)]
ICONS = [(S.PAINT, "style.css", 154, 15.95), (S.TILE, "photo.png", 232, 16.25), (S.GEAR, "app.js", 310, 16.55)]


def blueprint_panel(t):
    p = new(CREAM)
    drect(p, 0, 0, W, H, CREAM, AMBER, lambda yy, xx: np.clip(np.hypot(yy - 260, (xx - 180) * 1.3) / 260 - 0.55, 0, 1) * 1.2)
    p[(YY % 12 == 0) & (XX % 2 == 0)] = SLATE_L
    p[(XX % 12 == 0) & (YY % 2 == 0)] = SLATE_L
    text(p, "<html>", 46, 80, "ps", NAVY, None)
    rect(p, 54, 108, 56, 396, SLATE)
    text(p, "<head>", 70, 118, "ssb", NAVY, None)
    text(p, "<body>", 70, 196, "ssb", NAVY, None)
    for icon, lbl, y, ti in ICONS:
        rect(p, 56, y + 10, 80, y + 12, SLATE)
        if t >= ti:
            blit(p, icon, 86, y)
            text(p, lbl, 120, y + 4, "ss", INK, None)
            sfx("pop", ti, 0.7)
    text(p, "<h1> <p> <a>", 86, 360, "ss", SLATE, None)
    text(p, "</html>", 46, 400, "ps", NAVY, None)
    for k, (icon, lbl, y, ti) in enumerate(ICONS):
        tc = 20.2 + k * 0.25
        if t >= tc:
            blit(p, S.CHECK, 270, y)
            sfx("ding", tc, 0.8)
    return p


def blueprint(t):
    fb = new(INK)
    sky(fb, 0, 560, INK, NAVY)
    stars(fb, t, 540)
    xs = np.arange(W)
    mh = (500 + 16 * np.sin(xs * 0.03 + 2) + 8 * np.sin(xs * 0.09)).astype(int)
    for x in range(W):
        fb[mh[x]:560, x] = SLATE_D
    drect(fb, 0, 560, W, H, EMER, EMER_D, lambda yy, xx: (yy - 560) / 80 * 1.3)
    rect(fb, 0, 560, W, 561, INK)
    for gx in range(6, W, 22):  # grass tufts
        rect(fb, gx, 556, gx + 1, 561, EMER_L); rect(fb, gx + 2, 558, gx + 3, 561, EMER_L)
    # unfurl
    top, full = 64, 440
    u = ease((t - 15.15) / 0.6)
    bot = top + 8 + int((full - 8) * u)
    if t >= 15.15:
        sfx("unfurl", 15.15, 0.8)
        pan = blueprint_panel(t)
        fb[top:bot, 26:334] = pan[top:bot, 26:334]
        rect(fb, 26, top, 27, bot, INK); rect(fb, 333, top, 334, bot, INK)
        for ry in (top - 8, bot):
            rect(fb, 18, ry, 342, ry + 10, AMBER_D)
            rect(fb, 18, ry + 2, 342, ry + 4, GOLD)
            rect(fb, 18, ry, 342, ry + 1, INK); rect(fb, 18, ry + 9, 342, ry + 10, INK)
            rect(fb, 16, ry - 2, 22, ry + 12, INK); rect(fb, 338, ry - 2, 344, ry + 12, INK)
            rect(fb, 17, ry - 1, 21, ry + 11, AMBER); rect(fb, 339, ry - 1, 343, ry + 11, AMBER)
    # hero + whistle notes
    hx = 163
    hero(fb, hx, 600, t, pose="up" if t < 15.4 else None)
    if t < 15.4:
        blit(fb, S.SCROLL, hx + 4, 600 - S.HERO["up"].shape[0] - 14)
    if 16.85 <= t < 17.9:
        sfx("whistle", 16.85, 0.8)
        for k in range(2):
            age = q8(t) - 16.85 - k * 0.25
            if age >= 0:
                blit(fb, S.NOTE, hx + 30 + k * 14 + int(age * 8) % 2 * 2, 556 - int(age * 8) * 6)
    # familiars
    for name, sp, col, fx, tin, tout in FAM:
        if t < tin:
            continue
        fy = 600 - sp.shape[0] + (int(t * 8) % 2) * -2
        x = fx
        if t >= tout:
            n = int((t - tout) * 24)
            x = fx + n * 14
            fy -= n * 6
            sfx("dash", tout, 0.7)
            for k in range(1, 4):
                rect(fb, x - k * 12, fy + 10 + k * 3, x - k * 12 + 8, fy + 11 + k * 3, col)
        if x < W:
            blit(fb, sp, x, fy)
        if t < tout:
            lw = tw(name, "ssb") + 12
            window(fb, fx + sp.shape[1] // 2 - lw // 2, fy - 34, lw, 28)
            text(fb, name, fx + sp.shape[1] // 2 - lw // 2 + 6, fy - 28, "ssb", col, INK)
        puff(fb, fx + sp.shape[1] // 2, 590, (t - tin) / 0.25)
        sfx("poof", tin, 0.8)
    if t < 17.4:
        msg = "PARSE index.html"
    elif t < 20.2:
        msg = "GET " + ("style.css" if t < 18.0 else "photo.png" if t < 18.6 else "app.js")
    else:
        msg = "ASSETS 3/3   200 OK"
    hud(fb, msg, t)
    return fb


# ============ BEAT 5: layout tree -> paint -> kingdom (21.0 - 26.0) ============
BOXES = [("header", 40, 116, 320, 170, AMBER), ("nav", 40, 180, 110, 450, SLATE),
         ("img", 120, 180, 320, 300, CYAN_D), ("main", 120, 310, 320, 450, CREAM),
         ("footer", 40, 460, 320, 520, SLATE_D)]


def layout(t):
    fb = new(NAVY)
    fb[(YY % 8 == 0) & (XX % 8 == 0)] = SLATE_D
    drect(fb, 0, 0, W, H, NAVY, INK, lambda yy, xx: np.clip(np.hypot((yy - 320) / 330, (xx - 180) / 200) * 1.3 - 0.7, 0, 1))
    # kingdom towers grow block by block
    if t >= 25.0:
        rows = min(30, int((t - 25.0) * 48))
        for tx in (4, 326):
            for r in range(rows):
                y = 560 - (r + 1) * 16
                if y < 40:
                    break
                stone(fb, tx, y, tx + 30, y + 16, SLATE, 15, 8, ox=r * 7)
            if rows >= 30:
                crenels(fb, tx - 2, tx + 32, 40, 10, 8, 4)
                blit(fb, S.FLAG, tx + 14, 2) if int(t * 8) % 2 else blit(fb, S.FLAG[:, ::-1], tx + 4, 2)
                rect(fb, tx + 14, 14, tx + 15, 30, INK)
        sfx("build", 25.0, 0.8)
    # browser frame
    rect(fb, 30, 64, 330, 560, INK)
    rect(fb, 31, 65, 329, 559, NAVY)
    rect(fb, 31, 65, 329, 104, SLATE)
    rect(fb, 31, 104, 329, 105, INK)
    for k, c in enumerate((MAG, GOLD, EMER_L)):
        rect(fb, 40 + k * 14, 80, 48 + k * 14, 88, c)
    window(fb, 88, 72, 232, 28)
    text(fb, "example.com", 98, 78, "ss", CYAN, None)
    if t >= 25.0:  # battlements on the page frame
        n = min(13, int((t - 25.0) * 24 / 1.5))
        for i in range(n):
            x = 30 + i * 23
            stone(fb, x, 46, x + 14, 65, SLATE, 14, 10)
            sfx("tick", 25.0 + i * 1.5 / 24, 0.4)
    flood = None if t < 23.4 else 110 + int(min(1, (t - 23.4) / 1.2) * 460)
    if t >= 23.4:
        sfx("sweep", 23.4, 0.7)
    for i, (lbl, x0, y0, x1, y1, col) in enumerate(BOXES):
        ts = 22.0 + i * 0.25
        if t < ts:
            continue
        n = int((t - ts) * 24)
        off = [-48, -30, -12, 2, 0][min(n, 4)]
        sfx("snap", ts + 3 / 24, 0.8)
        if flood is not None and flood > y0:
            band = 18
            drect(fb, x0, y0, x1, min(y1, flood), NAVY, col, lambda yy, xx: (flood - yy) / band)
            if col == CYAN_D and flood > y1:   # tiny landscape inside the image box
                drect(fb, x0, y0, x1, y1, CYAN_D, NAVY, lambda yy, xx: (y1 - yy) / (y1 - y0) * 0.0 + (yy - y0) / (y1 - y0) * 0.6)
                glow(fb, 280, 214, 16, GOLD, 1.6)
                hh = (y1 - 30 + 14 * np.sin((np.arange(x0, x1) - x0) * 0.05)).astype(int)
                for k, x in enumerate(range(x0, x1)):
                    fb[hh[k]:y1, x] = EMER
                    fb[hh[k], x] = EMER_L
        c = CYAN if (t - ts) > 2 / 24 else CREAM
        yo = off
        rect(fb, x0, y0 + yo, x1, y0 + yo + 1, c); rect(fb, x0, y1 + yo - 1, x1, y1 + yo, c)
        rect(fb, x0, y0 + yo, x0 + 1, y1 + yo, c); rect(fb, x1 - 1, y0 + yo, x1, y1 + yo, c)
        if t < 24.6:
            text(fb, lbl, x0 + 5, y0 + yo + 4, "ss", CYAN, None)
    if t >= 24.6:  # typography formats instantly
        sfx("type", 24.6, 0.8)
        text(fb, "EXAMPLE", 56, 131, "ps", INK, AMBER_D)
        for k, s in enumerate(("Home", "Docs", "Blog", "Help")):
            text(fb, s, 48, 196 + k * 30, "ss", CREAM, INK)
        text(fb, "Example Domain", 130, 320, "ssb", NAVY, None)
        for k, s in enumerate(("This domain is", "for use in docs", "and examples.")):
            text(fb, s, 130, 348 + k * 22, "ss", SLATE, None)
        text(fb, "More info >", 130, 420, "ss", CYAN_D, None)
        rect(fb, 130, 437, 236, 438, CYAN_D)
        text(fb, "(c) example.com", 54, 482, "ss", CREAM, None)
    if t < 23.4:
        msg = "LAYOUT  DOM > BOXES"
    elif t < 24.6:
        msg = "PAINT  fill colors"
    elif t < 25.0:
        msg = "TEXT  fonts ready"
    else:
        msg = "COMPOSITE  done"
    hud(fb, msg, t)
    return fb


# ============ BEAT 6: battlements, campfire, STATUS 200 (26.0 - 30.0) ============
def summit(t):
    fb = new(INK)
    sky(fb, 0, 470, INK, NAVY)
    stars(fb, t, 460)
    glow(fb, 64, 120, 30, SLATE_D, 1.0)
    rect(fb, 56, 112, 73, 129, CREAM); rect(fb, 54, 115, 75, 126, CREAM); rect(fb, 59, 110, 70, 131, CREAM)
    rect(fb, 62, 115, 67, 120, SLATE_L)
    # distant rooftops
    for k, (x0, w_, h_) in enumerate(((0, 50, 40), (60, 30, 60), (250, 40, 54), (300, 60, 34))):
        rect(fb, x0, 470 - h_, x0 + w_, 470, SLATE_D)
        rect(fb, x0, 470 - h_, x0 + w_, 471 - h_, INK)
        rect(fb, x0 + w_ // 2 - 2, 470 - h_ + 10, x0 + w_ // 2 + 2, 470 - h_ + 18, AMBER)
    # wall + walkway
    stone(fb, -2, 470, W + 2, H)
    crenels(fb, 0, W, 470, 14, 16, 12)
    # rendered page on the wall face
    window(fb, 36, 500, 288, 128, CREAM, CREAM)
    rect(fb, 40, 504, 320, 532, AMBER)
    text(fb, "EXAMPLE", 52, 506, "ps", INK, AMBER_D)
    text(fb, "Example Domain", 52, 540, "ssb", NAVY, None)
    text(fb, "This domain is for", 52, 562, "ss", SLATE, None)
    text(fb, "More info >", 52, 588, "ss", CYAN_D, None)
    # campfire with dithered halo
    fx, fy = 250, 456
    glow(fb, fx, fy - 6, 78, AMBER, 0.75, only=[INK, NAVY, SLATE_D, SLATE, SLATE_L])
    glow(fb, fx, fy - 6, 40, GOLD, 0.65, only=[AMBER, SLATE, SLATE_L])
    rect(fb, fx - 14, fy + 6, fx + 14, fy + 10, AMBER_D); rect(fb, fx - 14, fy + 10, fx + 14, fy + 11, INK)
    rect(fb, fx - 10, fy + 3, fx + 10, fy + 7, AMBER_D)
    f = int(t * 8) % 3
    flames = [[(-8, 0, 8, 6, AMBER), (-6, -8, 6, 0, AMBER), (-3, -14, 3, -8, GOLD), (-2, -4, 2, 2, CREAM)],
              [(-8, 0, 8, 6, AMBER), (-7, -10, 5, 0, AMBER), (-4, -18, 1, -10, GOLD), (-2, -6, 2, 2, CREAM)],
              [(-8, 0, 8, 6, AMBER), (-5, -9, 7, 0, AMBER), (0, -16, 4, -9, GOLD), (-2, -5, 2, 2, CREAM)]][f]
    for x0, y0, x1, y1, c in flames:
        rect(fb, fx + x0, fy + y0, fx + x1, fy + y1, c)
    for k in range(4):  # embers
        age = (q8(t) * 0.7 + k * 0.27) % 1
        fb[int(fy - 20 - age * 60), int(fx - 6 + k * 4 + 3 * math.sin(age * 9))] = GOLD if age < 0.6 else AMBER_D
    sfx("fire", 26.0, 0.5)
    # hero + banner
    hx = 96
    hero(fb, hx, 470, t, pose="up" if t >= 26.35 else None)
    if t >= 26.35:
        px_ = hx + 25
        rect(fb, px_, 250, px_ + 3, 440, AMBER_D); rect(fb, px_ + 3, 250, px_ + 4, 440, INK)
        rect(fb, px_ - 2, 244, px_ + 6, 251, GOLD)
        u = ease((t - 26.4) / 0.45)
        bw = 12 + int(196 * u)
        sfx("unfurl", 26.4, 0.8)
        window(fb, px_ + 4, 254, bw, 100, EMER, EMER_D)
        if u >= 1:
            text(fb, typed("STATUS", 26.9, t, 16), px_ + 20, 270, "ps", CREAM)
            text(fb, typed("200: OK", 27.3, t, 16), px_ + 20, 310, "ps", CYAN)
    # opening quest bar echo
    if t >= 27.6:
        qy = 22 - max(0, int((1 - ease((t - 27.6) / 0.3)) * 150))
        window(fb, 18, qy, 324, 110)
        text(fb, "QUEST:", 32, qy + 18, "ps", CREAM)
        text(fb, "example.com", 32, qy + 62, "ps", CYAN)
        if t >= 28.3:
            flash = t - 28.3 < 3 / 24
            window(fb, 188, qy + 10, 146, 42, GOLD if flash else AMBER_D, GOLD if flash else AMBER)
            text(fb, "CLEAR", 200, qy + 20, "ps", INK if flash else CREAM)
            sfx("fanfare", 28.3, 1.0)
        if t >= 28.8:
            blink_arrow(fb, 316, qy + 92, t)
    return fb


def frame(t):
    def mos(a, s):
        return mosaic(a, 1 + int(round(ease(s) * 19)))
    if t < 2.5:
        return menu(t)
    if t < 2.95:
        sfx("mosaic", 2.5, 0.8)
        return mos(menu(t), (t - 2.5) / 0.45)
    if t < 3.4:
        return mos(overworld(t), 1 - (t - 2.95) / 0.45)
    if t < 8.8:
        return overworld(t)
    if t < 9.0:
        sfx("mosaic", 8.8, 0.5)
        return mos(overworld(t), (t - 8.8) / 0.2)
    if t < 9.2:
        return mos(bridge(t), 1 - (t - 9.0) / 0.2)
    if t < 14.85:
        return bridge(t)
    if t < 15.0:
        sfx("mosaic", 14.85, 0.5)
        return mos(bridge(t), (t - 14.85) / 0.15)
    if t < 15.15:
        return mos(blueprint(t), 1 - (t - 15.0) / 0.15)
    if t < 21.0:
        return blueprint(t)
    if t < 21.8:
        p = int(round(ease((t - 21.0) / 0.8) * 640))
        sfx("pan", 21.0, 0.6)
        both = np.concatenate([layout(t), blueprint(t)], axis=0)
        return both[640 - p:1280 - p]
    if t < 25.85:
        return layout(t)
    if t < 26.0:
        sfx("mosaic", 25.85, 0.5)
        return mos(layout(t), (t - 25.85) / 0.15)
    if t < 26.15:
        return mos(summit(t), 1 - (t - 26.0) / 0.15)
    return summit(t)
