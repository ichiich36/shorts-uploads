"""IT 05 Wi-Fi Quest: how Wi-Fi carries your photo, as a 16-bit RPG quest (30 s, 6 beats on the voice's sentence starts).
Beats: inventory SEND -> photo chopped into numbered packets -> hero casts radio waves (2.4 GHz)
-> router tower catches them, one packet lost, RESEND -> packets ride the cable, photo rebuilt -> battlements DELIVERED.
python3 render.py episodes/05_wifi && python3 audio.py episodes/05_wifi 1.0
"""
import math
import numpy as np
from kit import *
import sprites as S

TITLE = "How Wi-Fi carries your data"
B = [0.0, 4.3, 8.6, 14.2, 19.5, 23.7, 30.0]    # sentence starts of vo.wav (silencedetect)
NP = 8                                         # packets shown (really hundreds)
PCOL = [CYAN, AMBER, MAG, GOLD, EMER_L, VIO, CREAM, CYAN_D]


def ctext(fb, s, cx, y, f="ps", c=CREAM, shadow=INK):
    text(fb, s, cx - tw(s, f) // 2, y, f, c, shadow)


def lerp(a, b, u):
    return a + (b - a) * u


def photo(fb, x, y, s=1.0, tiles=None):
    """Pixel cat photo 96x96 (scaled by s, integer px); tiles = set of 0..7 tiles shown (4x2 grid), None = all."""
    w = int(96 * s); h = int(96 * s)
    for k in range(8):
        if tiles is not None and k not in tiles:
            continue
        cx_, cy_ = k % 4, k // 4
        x0, y0 = x + cx_ * w // 4, y + cy_ * h // 2
        x1, y1 = x + (cx_ + 1) * w // 4, y + (cy_ + 1) * h // 2
        drect(fb, x0, y0, x1, y1, CYAN_D, NAVY, lambda yy, xx: (yy - y) / max(1, h) * 1.2)
    if tiles is None or len(tiles) == 8:
        # cat: head, ears, eyes on top of the sky
        cx, cy, r = x + w // 2, y + int(h * 0.62), int(26 * s)
        rect(fb, cx - r, cy - r, cx + r, cy + r, AMBER)
        rect(fb, cx - r, cy - r - int(12 * s), cx - r + int(12 * s), cy - r, AMBER)
        rect(fb, cx + r - int(12 * s), cy - r - int(12 * s), cx + r, cy - r, AMBER)
        rect(fb, cx - r, cy + r - 4, cx + r, cy + r, AMBER_D)
        e = max(2, int(5 * s))
        rect(fb, cx - int(12 * s), cy - int(6 * s), cx - int(12 * s) + e, cy - int(6 * s) + e, INK)
        rect(fb, cx + int(8 * s), cy - int(6 * s), cx + int(8 * s) + e, cy - int(6 * s) + e, INK)
        rect(fb, cx - 2, cy + int(4 * s), cx + 2, cy + int(4 * s) + 3, MAG)
    rect(fb, x - 2, y - 2, x + w + 2, y, INK); rect(fb, x - 2, y + h, x + w + 2, y + h + 2, INK)
    rect(fb, x - 2, y, x, y + h, INK); rect(fb, x + w, y, x + w + 2, y + h, INK)


def packet(fb, x, y, k, label=True):
    """Small sealed envelope with its number."""
    x, y = int(x), int(y)
    rect(fb, x, y, x + 26, y + 18, CREAM)
    rect(fb, x, y, x + 26, y + 1, INK); rect(fb, x, y + 17, x + 26, y + 18, INK)
    rect(fb, x, y, x + 1, y + 18, INK); rect(fb, x + 25, y, x + 26, y + 18, INK)
    rect(fb, x + 3, y + 3, x + 11, y + 9, PCOL[k])
    if label:
        text(fb, str(k + 1), x + 15, y + 2, "ss", INK, None)


def room_bg(fb, t):
    sky(fb, 0, 420, INK, NAVY)
    stars(fb, t, 400)
    rect(fb, 0, 420, W, H, SLATE_D)
    drect(fb, 0, 420, W, H, SLATE_D, INK, lambda yy, xx: (yy - 420) / 220 * 1.1)
    rect(fb, 0, 420, W, 421, INK)


def tower(fb, x, base, t, busy=False):
    """Router = crystal tower with three antennas and blinking lights."""
    stone(fb, x - 34, base - 170, x + 34, base, SLATE, 16, 10)
    crenels(fb, x - 34, x + 34, base - 170, 12, 12, 8)
    for k, dx in enumerate((-22, 0, 22)):
        rect(fb, x + dx - 1, base - 236 + (k % 2) * 16, x + dx + 2, base - 182, SLATE_L)
        rect(fb, x + dx - 2, base - 240 + (k % 2) * 16, x + dx + 3, base - 235 + (k % 2) * 16, CYAN)
    for k in range(4):
        on = (int(t * 8) + k) % 3 != 0 if busy else k == 0
        rect(fb, x - 22 + k * 12, base - 140, x - 16 + k * 12, base - 134, EMER_L if on else SLATE_D)
    glow(fb, x, base - 190, 46 if busy else 30, CYAN, 0.6, only=[INK, NAVY, SLATE_D])
    text(fb, "ROUTER", x - tw("ROUTER", "ssb") // 2, base - 100, "ssb", CREAM, INK)


def waves(fb, x0, y0, x1, y1, t, col=CYAN, n=4, phase=0.0):
    """Expanding wave arcs from (x0,y0) travelling to (x1,y1): radio, drawn as stepped pixel arcs."""
    d = math.hypot(x1 - x0, y1 - y0)
    a0 = math.atan2(y1 - y0, x1 - x0)
    for k in range(n):
        r = ((q8(t) * 1.6 + k / n + phase) % 1) * d
        if r < 8:
            continue
        for j in range(-8, 9):
            a = a0 + j * 0.06
            x, y = int(x0 + math.cos(a) * r), int(y0 + math.sin(a) * r)
            rect(fb, x, y, x + 2, y + 2, col if abs(j) < 6 else CYAN_D)


# ============ BEAT 1: inventory, SEND (0 - 4.3) ============
def menu(t):
    fb = new(NAVY)
    drect(fb, 0, 0, W, H, NAVY, INK, lambda yy, xx: np.clip(np.hypot((yy - 320) / 330, (xx - 180) / 200) * 1.3 - 0.55, 0, 1))
    stars(fb, t, 640)
    window(fb, 30, 46, 300, 50)
    ctext(fb, "INVENTORY", 180, 59, "ps", GOLD)
    window(fb, 18, 112, 324, 300)
    photo(fb, 132, 136, 1.0)
    text(fb, typed("cat.jpg", 0.3, t), 34, 256, "ps", CREAM)
    text(fb, "2.4 MB   PHOTO", 34, 294, "ss", SLATE_L, None)
    text(fb, typed("QUEST:", 0.9, t), 34, 330, "ps", CREAM)
    text(fb, typed("SEND TO FRIEND", 1.3, t, 20), 34, 366, "ss", CYAN, None)
    window(fb, 18, 448, 324, 128)
    sel = t >= 2.3
    flash = sel and t < 3.1 and int(t * 12) % 2 == 0
    text(fb, "SEND", 92, 474, "ps", INK if flash else (CYAN if sel else CREAM), CYAN if flash else INK)
    text(fb, "DELETE", 92, 522, "ps", SLATE_L)
    blit(fb, FINGER, 44 + (int(t * 8) % 2) * 4 if not sel else 52, 476)
    if sel:
        sfx("select", 2.3, 0.9)
    return fb


# ============ BEAT 2: chopped into packets (4.3 - 8.6) ============
def chop(t):
    fb = new(INK)
    room_bg(fb, t)
    # the photo splits into 8 tiles that fold into numbered envelopes
    u = ease((t - 5.0) / 0.6)
    for k in range(NP):
        cx_, cy_ = k % 4, k // 4
        sx = 132 + cx_ * 24 + int(u * (cx_ - 1.5) * 40)
        sy = 100 + cy_ * 48 + int(u * (cy_ - 0.5) * 40)
        if t < 5.0:
            continue
        tf = 5.7 + k * 0.18
        if t < tf:
            photo_tile = new(INK)
            rect(fb, sx, sy, sx + 24, sy + 48, PCOL[k] if k % 2 else CYAN_D)
            rect(fb, sx, sy, sx + 24, sy + 1, INK); rect(fb, sx, sy + 47, sx + 24, sy + 48, INK)
        else:
            gx, gy = 30 + (k % 4) * 80, 340 + (k // 4) * 44
            v = ease((t - tf) / 0.35)
            packet(fb, lerp(sx, gx, v), lerp(sy, gy, v), k)
            sfx("pop", tf, 0.5)
    if t < 5.0:
        photo(fb, 132, 100, 1.0)
    if t >= 5.0:
        sfx("snap", 5.0, 0.8)
    hero(fb, 40, 520, t)
    window(fb, 10, 470 if t > 4.6 else 470 + int((1 - ease((t - 4.3) / 0.3)) * 170), 340, 150)
    text(fb, "SYSTEM", 24, 480, "ssb", GOLD, INK)
    text(fb, typed("Split into", 4.7, t, 18), 120, 512, "ps", CREAM)
    text(fb, typed("packets!", 5.3, t, 18), 120, 548, "ps", CYAN)
    if t >= 7.4:
        text(fb, "EACH ONE NUMBERED", 120, 590, "ss", AMBER, None)
    hud(fb, "PACKETS: 1/8 ... 8/8", t)
    return fb


# ============ BEAT 3: hero casts radio waves to the router (8.6 - 14.2) ============
def cast(t):
    fb = new(INK)
    room_bg(fb, t)
    tower(fb, 290, 520, t, busy=t > 11.0)
    hx = 34
    hero(fb, hx, 520, t, pose="up" if t >= 9.0 else None)
    if t >= 9.0:
        waves(fb, hx + 30, 450, 290, 330, t)
        sfx("sweep", 9.0, 0.6)
        # packets ride the waves
        for k in range(NP):
            ph = ((t - 9.0) * 0.55 + k / NP) % 1
            x = lerp(hx + 30, 270, ph); y = lerp(440, 340, ph) - math.sin(ph * math.pi) * 60
            if t - 9.0 > k * 0.25:
                packet(fb, x, y, k, label=False)
    # frequency readout
    if t >= 10.4:
        window(fb, 10, 50, 340, 150)
        text(fb, "SPELL: RADIO", 24, 62, "ssb", GOLD, INK)
        text(fb, "2.4 GHz", 24, 92, "ps", CYAN)
        n = min(2_400_000_000, int((t - 10.6) * 1.3e9)) if t > 10.6 else 0
        text(fb, f"{n:,} / s".replace(",", " "), 24, 132, "ss", CREAM, None)
        text(fb, "WIGGLES PER SECOND", 24, 160, "ss", SLATE_L, None)
        sfx("tick", 10.6, 0.5)
    # sine wiggle strip near the floor, pixel-stepped
    for x in range(10, 350, 2):
        y = int(590 + 10 * math.sin(x * 0.25 + q8(t) * 18))
        rect(fb, x, y, x + 2, y + 2, CYAN)
    hud(fb, "WI-FI: PACKETS > RADIO WAVES", t)
    return fb


# ============ BEAT 4: router catches, one lost, resend (14.2 - 19.5) ============
def router(t):
    fb = new(INK)
    room_bg(fb, t)
    tower(fb, 180, 470, t, busy=True)
    # inbox window: packets arriving
    window(fb, 10, 40, 340, 150)
    text(fb, "ROUTER INBOX", 24, 52, "ssb", GOLD, INK)
    for k in range(NP):
        x, y = 24 + (k % 4) * 80, 80 + (k // 4) * 50
        ta = 14.5 + k * 0.3
        lost = k == 4
        if lost:
            if t < 16.6:
                if t >= ta:
                    text(fb, "?", x + 8, y, "ps", MAG)
            else:
                v = ease((t - 17.4) / 0.4) if t >= 17.4 else 0
                if v > 0:
                    packet(fb, x, y + int((1 - v) * -40), k)
                    sfx("item", 17.8, 0.7)
        elif t >= ta:
            packet(fb, x, y, k)
            sfx("lock", ta, 0.45)
    # noise: other devices shouting -> packet 5 gets lost in a burst
    for k, (sx, sy, c) in enumerate(((20, 300, MAG), (340, 330, GOLD))):
        if 15.4 < t < 17.0:
            waves(fb, sx, sy, 180, 300, t, c, 3, k * 0.3)
    if 15.6 <= t < 16.4:
        glow(fb, 180, 300, 40, MAG, 1.0)
        ctext(fb, "LOST!", 180, 236, "ps", MAG)
        sfx("thud", 15.6, 0.8)
    blit(fb, S.MAGE, 4, 470 - S.MAGE.shape[0])
    blit(fb, S.COURIER, 318, 470 - S.COURIER.shape[0], flip=True)
    if t >= 16.6:
        window(fb, 10, 500, 340, 120)
        text(fb, "ROUTER", 24, 512, "ssb", GOLD, INK)
        text(fb, typed("#5 missing.", 16.7, t, 18), 24, 540, "ps", CREAM)
        text(fb, typed("Send again!", 17.2, t, 18), 24, 576, "ps", CYAN)
    hud(fb, "RESEND #5" if t >= 16.6 else "ACK 1 2 3 4 ...", t)
    return fb


# ============ BEAT 5: down the cable, photo rebuilt (19.5 - 23.7) ============
def cable(t):
    fb = new(INK)
    sky(fb, 0, H, INK, NAVY)
    stars(fb, t, 640)
    # cable from top-left router to bottom-right castle
    for k in range(-2, 3):
        line(fb, 40, 110 + k, 300, 400 + k, SLATE if abs(k) < 2 else INK)
    rect(fb, 20, 60, 70, 120, SLATE); text(fb, "WI-FI", 22, 40, "ss", CYAN, None)
    for k in range(NP):
        ph = (t - 19.6) * 0.9 - k * 0.12
        if 0 < ph < 1:
            packet(fb, lerp(40, 290, ph) - 13, lerp(110, 400, ph) - 9, k, label=False)
            sfx("dash", 19.6 + k * 0.13, 0.35)
    # rebuilt photo on the far side, tiles in order
    arrived = {k for k in range(NP) if (t - 19.6) * 0.9 - k * 0.12 >= 1}
    window(fb, 150, 420, 200, 200)
    photo(fb, 202, 470, 1.0, tiles=arrived)
    text(fb, f"{len(arrived)}/8 IN ORDER", 164, 588, "ss", EMER_L if len(arrived) == 8 else CREAM, None)
    if len(arrived) == 8:
        sfx("ding", 19.6 + (1 + 7 * 0.12) / 0.9, 0.8)
    hud(fb, "INTERNET > REASSEMBLE", t)
    return fb


# ============ BEAT 6: battlements, DELIVERED (23.7 - 30) ============
def summit(t):
    fb = new(INK)
    sky(fb, 0, 470, INK, NAVY)
    stars(fb, t, 460)
    rect(fb, 56, 112, 73, 129, CREAM); rect(fb, 54, 115, 75, 126, CREAM); rect(fb, 59, 110, 70, 131, CREAM)
    for x0, w_, h_ in ((0, 50, 40), (60, 30, 60), (250, 40, 54), (300, 60, 34)):
        rect(fb, x0, 470 - h_, x0 + w_, 470, SLATE_D); rect(fb, x0, 470 - h_, x0 + w_, 471 - h_, INK)
        rect(fb, x0 + w_ // 2 - 2, 470 - h_ + 10, x0 + w_ // 2 + 2, 470 - h_ + 18, AMBER)
    stone(fb, -2, 470, W + 2, H)
    crenels(fb, 0, W, 470, 14, 16, 12)
    window(fb, 120, 500, 120, 120, NAVY, NAVY)
    photo(fb, 132, 512, 1.0)
    fx, fy = 290, 456
    glow(fb, fx, fy - 6, 70, AMBER, 0.75, only=[INK, NAVY, SLATE_D, SLATE, SLATE_L])
    rect(fb, fx - 14, fy + 6, fx + 14, fy + 10, AMBER_D)
    f = int(t * 8) % 3
    for x0, y0, x1, y1, c in [[(-8, 0, 8, 6, AMBER), (-6, -8, 6, 0, AMBER), (-3, -14, 3, -8, GOLD)],
                              [(-8, 0, 8, 6, AMBER), (-7, -10, 5, 0, AMBER), (-4, -18, 1, -10, GOLD)],
                              [(-8, 0, 8, 6, AMBER), (-5, -9, 7, 0, AMBER), (0, -16, 4, -9, GOLD)]][f]:
        rect(fb, fx + x0, fy + y0, fx + x1, fy + y1, c)
    sfx("fire", 23.7, 0.5)
    hx = 70
    hero(fb, hx, 470, t, pose="up" if t >= 24.1 else None)
    if t >= 24.1:
        px_ = hx + 25
        rect(fb, px_, 250, px_ + 3, 440, AMBER_D); rect(fb, px_ + 3, 250, px_ + 4, 440, INK)
        u = ease((t - 24.15) / 0.45)
        sfx("unfurl", 24.15, 0.8)
        window(fb, px_ + 4, 254, 12 + int(236 * u), 100, EMER, EMER_D)
        if u >= 1:
            text(fb, typed("DELIVERED", 24.7, t, 16), px_ + 16, 270, "ps", CREAM)
            text(fb, typed("8/8  OK", 25.3, t, 16), px_ + 16, 310, "ps", CYAN)
    if t >= 26.4:
        qy = 22 - max(0, int((1 - ease((t - 26.4) / 0.3)) * 150))
        window(fb, 18, qy, 324, 110)
        text(fb, "QUEST:", 32, qy + 18, "ps", CREAM)
        text(fb, "SEND TO FRIEND", 32, qy + 66, "ss", CYAN, None)
        if t >= 27.1:
            flash = t - 27.1 < 3 / 24
            window(fb, 188, qy + 10, 146, 42, GOLD if flash else AMBER_D, GOLD if flash else AMBER)
            text(fb, "CLEAR", 200, qy + 20, "ps", INK if flash else CREAM)
            sfx("fanfare", 27.1, 1.0)
        if t >= 27.8:
            blink_arrow(fb, 316, qy + 92, t)
    return fb


CUTS = list(zip(B[:-1], (menu, chop, cast, router, cable, summit)))


def frame(t):
    for i, (t0, fn) in enumerate(CUTS):
        t1 = B[i + 1]
        if t < t1:
            break
    if i + 1 < len(CUTS) and t > t1 - 0.2:
        sfx("mosaic", t1 - 0.2, 0.5)
        return mos(fn(t), (t - (t1 - 0.2)) / 0.2)
    if i > 0 and t < t0 + 0.2:
        return mos(fn(t), 1 - (t - t0) / 0.2)
    return fn(t)
