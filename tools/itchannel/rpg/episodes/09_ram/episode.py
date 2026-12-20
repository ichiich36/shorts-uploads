"""IT 09: RAM vs storage (desk vs library shelf), told as a 16-bit RPG quest. 30 s.
Voice sentences are placed with numpy on the beat starts (see CUTS), so design time = video time (atempo 1.1 already in vo.wav).
Beats: RAM vs SSD race, 1000x faster (hook) -> RAM = desk -> SSD = library shelf -> opening an app carries it shelf > desk > CPU
-> power off wipes the desk, shelf keeps -> desk for speed, shelf for keeping, QUEST CLEAR, "desk full?" teaser.
python3 render.py episodes/09_ram && python3 audio.py episodes/09_ram 1.0
"""
import math
import numpy as np
from kit import *
import sprites as S

TITLE = "RAM vs storage"


def lerp(a, b, u):
    return a + (b - a) * u


def ctext(fb, s, cx, y, f="ps", c=CREAM, shadow=INK):
    text(fb, s, cx - tw(s, f) // 2, y, f, c, shadow)


def big(n):
    """Counter text that fits the 312 px window: raw digits while racing, '3 BILLION' when done."""
    return "3 BILLION" if n >= 3_000_000_000 else str(n)


def box(fb, x0, y0, x1, y1, c, edge=INK):
    rect(fb, x0, y0, x1, y1, edge); rect(fb, x0 + 1, y0 + 1, x1 - 1, y1 - 1, c)


def chip(fb, cx, cy, s, t, hot=0.0):
    """CPU die: slate package, gold pins, dithered cyan core that pulses on the 8 fps clock."""
    r = int(46 * s)
    glow(fb, cx, cy, int(r * 1.6 + 20 * hot), CYAN, 0.5 + 0.5 * hot, only=[INK, NAVY, SLATE_D])
    for k in range(-3, 4):  # pins
        p = cx + k * int(12 * s)
        for x0, y0, x1, y1 in ((p - 2, cy - r - 10, p + 2, cy - r), (p - 2, cy + r, p + 2, cy + r + 10)):
            box(fb, x0, y0, x1, y1, GOLD)
        q = cy + k * int(12 * s)
        for x0, y0, x1, y1 in ((cx - r - 10, q - 2, cx - r, q + 2), (cx + r, q - 2, cx + r + 10, q + 2)):
            box(fb, x0, y0, x1, y1, GOLD)
    box(fb, cx - r, cy - r, cx + r, cy + r, SLATE)
    rect(fb, cx - r + 1, cy - r + 1, cx + r - 1, cy - r + 3, SLATE_L)
    c = int(r * 0.55)
    pulse = int(t * 8) % 2
    box(fb, cx - c, cy - c, cx + c, cy + c, CYAN_D)
    drect(fb, cx - c + 1, cy - c + 1, cx + c - 1, cy + c - 1, CYAN, CYAN_D,
          lambda yy, xx: np.clip(np.hypot(yy - cy, xx - cx) / c - 0.2 * pulse, 0, 1))
    ctext(fb, "CPU", cx, cy - 8, "ssb", INK, None)


def night(fb, t, ground=470):
    sky(fb, 0, ground, INK, NAVY)
    stars(fb, t, ground - 10)
    stone(fb, -2, ground, W + 2, H, SLATE, 20, 10)
    rect(fb, 0, ground, W, ground + 1, INK)


def hall(fb, ground=470):
    stone(fb, -2, 0, W + 2, ground, SLATE_D, 24, 12)
    dover(fb, 0, 0, W, ground, INK, lambda yy, xx: np.clip(np.hypot(yy - 330, xx - 180) / 300 - 0.25, 0, 1), only=[SLATE_D, SLATE, INK])
    stone(fb, -2, ground, W + 2, H, SLATE, 20, 10)
    rect(fb, 0, ground, W, ground + 1, INK)




def step_box(fb, label, t, t0, col=CYAN):
    window(fb, 24, 60, 312, 56)
    text(fb, typed(label, t0, t, 16), 40, 76, "ps", col)


def desk(fb, x0, x1, y):
    """Wooden study desk: top board at y, two legs down to the floor (470)."""
    box(fb, x0, y, x1, y + 12, AMBER_D)
    rect(fb, x0 + 1, y + 1, x1 - 1, y + 3, AMBER)
    for lx in (x0 + 8, x1 - 20):
        box(fb, lx, y + 12, lx + 12, 470, AMBER_D)


def paper(fb, x, y, label, col=CREAM, glowing=False):
    if glowing:
        glow(fb, x + 30, y + 12, 34, GOLD, 0.7, only=[INK, NAVY, SLATE_D, SLATE])
    box(fb, x, y, x + 66, y + 24, col)
    rect(fb, x + 1, y + 1, x + 65, y + 3, CREAM)
    ctext(fb, label, x + 33, y + 5, "ssb", INK, None)


BOOKC = [CYAN_D, MAG_D, EMER_D, AMBER_D, VIO_D, GOLD_D, SLATE_L]


def shelf(fb, x0, x1, y0, y1, keep=1.0):
    """Library shelf packed with book spines (deterministic pattern)."""
    box(fb, x0, y0, x1, y1, AMBER_D)
    rect(fb, x0 + 4, y0 + 4, x1 - 4, y1 - 4, INK)
    k = 0
    for y in range(y0 + 4, y1 - 40, 44):
        x = x0 + 6
        while x < x1 - 14:
            w = 8 + (k * 7) % 6
            h = 30 + (k * 5) % 10
            if (k * 37 % 100) / 100 < keep:
                box(fb, x, y + 40 - h, x + w, y + 40, BOOKC[k % len(BOOKC)])
            x += w + 2
            k += 1
        rect(fb, x0 + 4, y + 40, x1 - 4, y + 44, AMBER_D)


# ============ BEAT 1: hook, RAM vs SSD race (0 - 4.65) ============
def hook(t):
    fb = new(INK)
    night(fb, t, 500)
    sfx("dash", 0.0, 0.9)
    for i, (name, col, ty) in enumerate((("RAM", CYAN, 240), ("SSD", AMBER, 340))):
        rect(fb, 70, ty + 40, 340, ty + 44, SLATE)
        text(fb, name, 16, ty + 22, "ssb", col, INK)
        blit(fb, S.FLAG, 318, ty + 40 - 14)
        if i == 0:   # RAM courier is there in a blink
            x = int(lerp(70, 290, ease(min(1, t / 0.6))))
            blit(fb, S.COURIER, x, ty + 40 - 24)
            if t < 0.6:
                for k in range(4):
                    rect(fb, x - 10 - k * 12, ty + 22 + k * 4, x - 4 - k * 12, ty + 24 + k * 4, CYAN)
        else:        # SSD hero walks slowly
            hero(fb, int(70 + t * 12), ty + 40, t, running=True)
    if t >= 0.6:
        sfx("ding", 0.6, 0.8)
        ctext(fb, "DONE!", 300, 216, "ssb", CYAN, INK)
    if t >= 1.2:
        window(fb, 24, 60, 312, 74, GOLD_D, AMBER_D)
        ctext(fb, "1000X", 180, 72, "ps", CREAM)
        ctext(fb, "FASTER", 180, 102, "ps", GOLD)
        sfx("stamp", 1.2, 0.9)
    if t >= 3.0:
        window(fb, 24, 424, 312, 52, MAG, MAG_D)
        ctext(fb, "WHY NEED", 180, 438, "ps", CREAM)
        sfx("open", 3.0, 0.6)
    if t >= 3.4:
        window(fb, 24, 476, 312, 52, MAG, MAG_D)
        ctext(fb, "BOTH?", 180, 490, "ps", GOLD)
    hud(fb, "RAM VS SSD", t)
    return fb


# ============ BEAT 2: RAM is your desk (4.65 - 9.35) ============
def desk_beat(t):
    fb = new(INK)
    hall(fb)
    glow(fb, 180, 330, 120, CYAN, 0.35, only=[SLATE_D, INK])
    hero(fb, 166, 470, t, pose="up" if t >= 8.1 else None)
    desk(fb, 40, 320, 400)
    for lab, x, t0 in (("GAME", 50, 6.6), ("CHAT", 147, 7.1), ("MUSIC", 244, 7.6)):
        if t >= t0:
            u = ease(min(1, (t - t0) / 0.3))
            paper(fb, x, int(lerp(330, 376, u)), lab)
            sfx("pop", t0, 0.7)
    if t >= 5.9:
        window(fb, 36, 150, 288, 56, NAVY, SLATE_D)
        ctext(fb, "RAM = DESK", 180, 166, "ps", CYAN)
        sfx("select", 5.9, 0.7)
    if t >= 8.6:
        ctext(fb, "OPEN + IN REACH", 180, 230, "ssb", GOLD, INK)
        sfx("blip", 8.6, 0.6)
    step_box(fb, "1 THE DESK", t, 4.7)
    hud(fb, "WHAT YOU USE RIGHT NOW", t)
    return fb


# ============ BEAT 3: SSD is the library shelf (9.35 - 13.97) ============
def shelf_beat(t):
    fb = new(INK)
    hall(fb)
    shelf(fb, 150, 340, 150, 470)
    # hero has to walk all the way over: slow
    hx = int(lerp(10, 100, ease(min(1, max(0, (t - 9.6) / 2.6)))))
    hero(fb, hx, 470, t, running=9.6 <= t < 12.2)
    if t >= 10.4:
        window(fb, 10, 136, 132, 50, NAVY, SLATE_D)
        ctext(fb, "SSD =", 76, 144, "ssb", AMBER, INK)
        ctext(fb, "SHELF", 76, 162, "ssb", CREAM, INK)
        sfx("select", 10.4, 0.7)
    if t >= 11.7:
        window(fb, 10, 220, 132, 40, AMBER_D, AMBER)
        ctext(fb, "SLOWER", 76, 232, "ssb", CREAM, INK)
        sfx("thud", 11.7, 0.6)
    if t >= 12.6:
        window(fb, 10, 290, 132, 40, EMER, EMER_D)
        ctext(fb, "HOLDS ALL", 76, 302, "ssb", CREAM, INK)
        sfx("ding", 12.6, 0.8)
    step_box(fb, "2 THE SHELF", t, 9.4, AMBER)
    hud(fb, "BIG BUT SLOWER", t)
    return fb


# ============ BEAT 4: open an app = carry it from shelf to desk (13.97 - 18.95) ============
def scene_split(fb, t, items=True, keep=1.0):
    hall(fb)
    shelf(fb, 6, 120, 230, 470, keep)
    desk(fb, 180, 340, 400)
    chip(fb, 260, 250, 0.6, t, hot=0.0)
    text(fb, "SSD", 46, 206, "ssb", AMBER, INK)
    text(fb, "RAM", 246, 422, "ssb", CYAN, INK)


def load(t):
    fb = new(INK)
    scene_split(fb, t)
    # app scroll glows on the shelf, hero carries it to the desk
    if t < 15.4:
        hx, run = int(lerp(150, 110, ease(min(1, max(0, (t - 14.1) / 0.6))))), 14.1 <= t < 14.7
        hero(fb, hx, 470, t, running=run, flip=True)
        paper(fb, 40, 300, "APP", GOLD, glowing=t >= 14.7)
        if t >= 14.7:
            sfx("item", 14.7, 0.8)
    elif t < 16.7:
        u = ease((t - 15.4) / 1.3)
        hx = int(lerp(110, 220, u))
        hero(fb, hx, 470, t, running=True)
        paper(fb, hx - 14, 404 - int(20 * math.sin(math.pi * u)) - 40, "APP", GOLD)
    else:
        hero(fb, 140, 470, t, pose="up" if t >= 17.4 else None)
        paper(fb, 230, 376, "APP", GOLD, glowing=t >= 17.4)
        sfx("lock", 16.7, 0.9)
    if t >= 17.4:
        # CPU grabs the work from the desk: sparks on a short wire
        for k in range(6):
            yy = 292 + k * 14 + (int(t * 16) % 2) * 3
            rect(fb, 259, yy, 262, yy + 6, CYAN)
        ctext(fb, "FAST!", 260, 172, "ps", CYAN)
        sfx("syn", 17.4, 0.8)
    step_box(fb, "3 OPEN APP", t, 14.0)
    hud(fb, "SHELF > DESK > CPU", t)
    return fb


# ============ BEAT 5: power off, the desk is wiped (18.95 - 23.03) ============
def power(t):
    fb = new(INK)
    off = t >= 20.6
    scene_split(fb, t)
    if not off:
        hero(fb, 140, 470, t)
        for lab, x, y in (("APP", 186, 376), ("CHAT", 270, 376)):
            paper(fb, x, y, lab)
    else:
        sfx("thud", 20.6, 1.0)
        dover(fb, 0, 0, W, H, INK, lambda yy, xx: np.full_like(yy, 0.45, dtype=float), only=[SLATE, SLATE_D, AMBER_D, AMBER, NAVY])
        for x in (216, 300):
            puff(fb, x, 386, (t - 20.6) / 0.6)
        sfx("poof", 20.6, 0.8)
        hero(fb, 140, 470, t)
        if t >= 20.9:
            window(fb, 180, 330, 160, 40, MAG, MAG_D)
            ctext(fb, "RAM: EMPTY", 260, 342, "ssb", CREAM, INK)
    if t >= 21.7:
        glow(fb, 63, 350, 80, EMER, 0.6, only=[INK, SLATE_D, SLATE])
        shelf(fb, 6, 120, 230, 470)
        window(fb, 10, 150, 160, 40, EMER, EMER_D)
        ctext(fb, "SSD: KEPT", 90, 162, "ssb", CREAM, INK)
        sfx("ding", 21.7, 0.9)
    step_box(fb, "4 POWER OFF", t, 19.0, MAG)
    hud(fb, "RAM FORGETS, SSD KEEPS", t)
    return fb


# ============ BEAT 6: desk for speed, shelf for keeping, QUEST CLEAR, question (23.03 - 30) ============
def outro(t):
    fb = new(INK)
    night(fb, t, 500)
    desk(fb, 90, 270, 400)
    # papers pile up on the desk, wobbling once it gets full
    n = 0 if t < 25.6 else min(7, int((t - 25.6) * 6) + 1)
    for k in range(n):
        wob = int(3 * math.sin(t * 9 + k)) if k >= 4 else 0
        paper(fb, 120 + (k % 2) * 8 + wob, 376 - k * 20, ("APP", "TAB", "GAME")[k % 3], CREAM)
    if n:
        sfx("pop", 25.6, 0.5)
    hero(fb, 20, 500, t, pose="up" if t >= 24.9 else None)
    window(fb, 24, 60, 312, 56)
    text(fb, typed("DESK = SPEED", 23.1, t, 16), 40, 76, "ps", CYAN)
    if t >= 24.1:
        window(fb, 24, 120, 312, 56)
        text(fb, typed("SHELF = KEEP", 24.1, t, 16), 40, 136, "ps", AMBER)
    if 24.9 <= t < 27.2:
        window(fb, 24, 440, 312, 56)
        text(fb, "QUEST: RAM", 40, 460, "ssb", CREAM, INK)
        if t >= 25.2:
            flash = t - 25.2 < 3 / 24
            window(fb, 190, 446, 128, 44, GOLD if flash else AMBER_D, GOLD if flash else AMBER)
            ctext(fb, "CLEAR", 254, 460, "ssb", INK if flash else CREAM, None)
            sfx("fanfare", 25.2, 1.0)
    if t >= 26.2:
        window(fb, 24, 190, 312, 52, MAG, MAG_D)
        ctext(fb, "DESK FULL?", 180, 204, "ps", CREAM)
        sfx("open", 26.2, 0.7)
    if t >= 27.2:
        window(fb, 24, 440, 312, 52, MAG, MAG_D)
        ctext(fb, "NEXT QUEST?", 180, 454, "ps", CREAM)
        blink_arrow(fb, 316, 476, t)
        sfx("open", 27.2, 0.7)
    hud(fb, "RAM VS SSD", t)
    return fb


CUTS = [(0.0, hook), (4.65, desk_beat), (9.35, shelf_beat), (13.97, load), (18.95, power), (23.03, outro)]


def frame(t):
    for i, (t0, fn) in enumerate(CUTS):
        t1 = CUTS[i + 1][0] if i + 1 < len(CUTS) else 99
        if t < t1:
            break
    if i + 1 < len(CUTS) and t > t1 - 0.2:
        sfx("mosaic", t1 - 0.2, 0.5)
        return mosaic(fn(t), 1 + int(round(ease((t - (t1 - 0.2)) / 0.2) * 19)))
    if i > 0 and t < t0 + 0.2:
        return mosaic(fn(t), 1 + int(round(ease(1 - (t - t0) / 0.2) * 19)))
    return fn(t)
