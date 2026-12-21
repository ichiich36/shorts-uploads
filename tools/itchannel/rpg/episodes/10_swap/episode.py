"""IT 10: what happens when your RAM is full (paging / swap), told as a 16-bit RPG quest. 30 s. Teaser from IT 09 ("desk full?").
Voice sentences are placed with numpy on the beat starts (see CUTS), so design time = video time (atempo 1.2 already in vo.wav).
Beats: overflowing desk + one more app (hook) -> old 4 KB pages get picked -> carried to the SWAP shelf -> new app fits
-> switching back drags pages back: LAG -> more RAM feels faster, QUEST CLEAR, boss-fight teaser.
python3 render.py episodes/10_swap && python3 audio.py episodes/10_swap 1.0
"""
import math
import numpy as np
from kit import *
import sprites as S

TITLE = "What happens when your RAM is full"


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



DESK_Y = 400
SLOTS = [(52, 376), (150, 376), (248, 376), (52, 352), (150, 352), (248, 352), (52, 328), (150, 328), (248, 328)]
LABS = ["GAME", "CHAT", "MUSIC", "TAB", "MAIL", "TAB", "PHOTO", "DOCS", "TAB"]
OLD = [3, 4, 6]      # slots nobody used lately


def page(fb, x, y, label, old=False, hot=False):
    paper(fb, x, y, label, SLATE_L if old else CREAM, glowing=hot)
    if old:
        text(fb, "Z", x + 58, y - 12, "ssb", CYAN, INK)


def full_desk(fb, t, gone=(), old_mark=False, wobble=0.0):
    desk(fb, 40, 320, DESK_Y)
    for i, ((x, y), lab) in enumerate(zip(SLOTS, LABS)):
        if i in gone:
            continue
        w = int(wobble * 3 * math.sin(t * 11 + i)) if y < 360 else 0
        page(fb, x + w, y, lab, old=old_mark and i in OLD)


# ============ BEAT 1: hook, desk is full, one more app (0 - 3.36) ============
def hook(t):
    fb = new(INK)
    hall(fb)
    full_desk(fb, t, wobble=1.0)
    # meter
    window(fb, 24, 130, 312, 50)
    text(fb, "RAM", 40, 146, "ssb", CYAN, INK)
    fill = min(1.0, 0.82 + t * 0.12)
    box(fb, 96, 144, 316, 164, INK)
    rect(fb, 98, 146, 98 + int(216 * fill), 162, MAG if fill >= 0.99 else AMBER)
    if t >= 1.0:
        ctext(fb, "100%", 206, 146, "ssb", CREAM, INK)
        sfx("stamp", 1.0, 0.8)
    # one more app falls from the sky
    if t >= 1.7:
        u = min(1, (t - 1.7) / 0.8)
        y = int(lerp(190, 300, ease(u)))
        page(fb, 150, y, "NEW", hot=True)
        sfx("fall", 1.7, 0.7)
    window(fb, 24, 60, 312, 56, MAG, MAG_D)
    ctext(fb, "RAM FULL!", 180, 76, "ps", CREAM)
    sfx("whistle", 0.0, 0.8)
    if t >= 2.4:
        window(fb, 24, 476, 312, 52, MAG, MAG_D)
        ctext(fb, "ONE MORE?", 180, 490, "ps", GOLD)
        sfx("open", 2.4, 0.6)
    hud(fb, "WHAT HAPPENS NOW?", t)
    return fb


# ============ BEAT 2: the system picks old 4 KB pages (3.36 - 8.57) ============
def pick(t):
    fb = new(INK)
    hall(fb)
    mark = t >= 7.1
    full_desk(fb, t, old_mark=mark)
    hero(fb, 150, 470, t, pose="up" if t >= 4.1 else None)
    # magnifier sweeps over the pages
    if 4.1 <= t < 7.1:
        k = int((t - 4.1) * 3) % 9
        x, y = SLOTS[k]
        rect(fb, x - 3, y - 3, x + 69, y - 1, GOLD); rect(fb, x - 3, y + 25, x + 69, y + 27, GOLD)
        rect(fb, x - 3, y - 3, x - 1, y + 27, GOLD); rect(fb, x + 67, y - 3, x + 69, y + 27, GOLD)
        if int((t - 4.1) * 3) != int((t - 4.1 - 1 / 24) * 3):
            sfx("select", round(t * 24) / 24, 0.4)
    if t >= 5.9:
        window(fb, 90, 220, 180, 56, NAVY, SLATE_D)
        ctext(fb, "PAGE =", 180, 228, "ssb", SLATE_L, INK)
        ctext(fb, "4 KB", 180, 248, "ssb", GOLD, INK)
        sfx("item", 5.9, 0.7)
    if mark:
        sfx("snap", 7.1, 0.8)
        ctext(fb, "OLD = UNUSED", 180, 296, "ssb", CYAN, INK)
    step_box(fb, "1 OLD PAGES", t, 3.4)
    hud(fb, "WHO WAS NOT USED LATELY?", t)
    return fb


# ============ shared split scene: shelf with a SWAP shelf on the left, desk right ============
def split(fb, t, gone=(), new_app=False, lag=0.0):
    hall(fb)
    shelf(fb, 6, 120, 230, 470)
    box(fb, 10, 236, 116, 272, MAG_D)
    ctext(fb, "SWAP", 63, 246, "ssb", CREAM, INK)
    text(fb, "SSD", 46, 206, "ssb", AMBER, INK)
    desk(fb, 150, 350, DESK_Y)
    small = [(158, 376), (222, 376), (286, 376), (158, 352), (222, 352), (286, 352)]
    for i, (x, y) in enumerate(small):
        if i in gone:
            continue
        box(fb, x, y, x + 56, y + 22, SLATE_L if i in (3, 4) else CREAM)
    if new_app:
        box(fb, 222, 352, 278, 374, GOLD)
        ctext(fb, "NEW", 250, 356, "ssb", INK, None)
    text(fb, "RAM", 236, 422, "ssb", CYAN, INK)


# ============ BEAT 3: park them on the SSD in swap (8.57 - 13.49) ============
def park(t):
    fb = new(INK)
    moved = [i for i, t0 in ((3, 9.6), (4, 10.6)) if t >= t0 + 0.9]
    split(fb, t, gone=moved)
    for i, t0 in ((3, 9.6), (4, 10.6)):
        if t0 <= t < t0 + 0.9:
            u = ease((t - t0) / 0.9)
            x0 = 158 if i == 3 else 222
            x = int(lerp(x0, 30, u)); y = int(lerp(352, 248, u) - 40 * math.sin(math.pi * u))
            box(fb, x, y, x + 56, y + 22, SLATE_L)
            sfx("toss", t0, 0.6)
        if t >= t0 + 0.9:
            box(fb, 14 + (i - 3) * 50, 276, 62 + (i - 3) * 50, 292, SLATE_L)
    if t >= 9.7:
        sfx("lock", 10.5, 0.6)
    hero(fb, 128, 470, t, running=9.4 <= t < 11.6, flip=int(t * 2) % 2 == 0)
    if t >= 11.1:
        window(fb, 140, 150, 196, 48, MAG, MAG_D)
        ctext(fb, "SWAP", 238, 164, "ps", CREAM)
        sfx("stamp", 11.1, 0.8)
    if t >= 12.1:
        ctext(fb, "WINDOWS: PAGE FILE", 238, 210, "ssb", SLATE_L, INK)
    step_box(fb, "2 TO SWAP", t, 8.6, AMBER)
    hud(fb, "RAM > SSD", t)
    return fb


# ============ BEAT 4: desk has room, new app fits (13.49 - 16.23) ============
def fits(t):
    fb = new(INK)
    fit = t >= 15.0
    split(fb, t, gone=(3, 4), new_app=fit)
    box(fb, 14, 276, 62, 292, SLATE_L); box(fb, 64, 276, 112, 292, SLATE_L)
    if not fit:
        u = ease(min(1, max(0, (t - 14.2) / 0.8)))
        y = int(lerp(180, 352, u))
        box(fb, 222, y, 278, y + 22, GOLD)
        ctext(fb, "NEW", 250, y + 4, "ssb", INK, None)
        sfx("fall", 14.2, 0.6)
    else:
        sfx("ding", 15.0, 0.9)
        blit(fb, S.CHECK, 241, 318)
        window(fb, 150, 150, 186, 48, EMER, EMER_D)
        ctext(fb, "IT FITS", 243, 164, "ps", CREAM)
    hero(fb, 128, 470, t, pose="up" if fit else None)
    step_box(fb, "3 ROOM AGAIN", t, 13.55, EMER_L)
    hud(fb, "NEW APP FITS", t)
    return fb


# ============ BEAT 5: switch back, pages come back from the slow shelf: LAG (16.23 - 20.62) ============
def lag(t):
    fb = new(INK)
    back = t >= 19.4
    split(fb, t, gone=() if back else (3, 4), new_app=True)
    if not back:
        box(fb, 14, 276, 62, 292, SLATE_L); box(fb, 64, 276, 112, 292, SLATE_L)
    # hero trudges to the shelf and back, slowly
    if t < 18.6:
        hx = int(lerp(128, 100, ease(min(1, max(0, (t - 16.6) / 1.6))))); run = 16.6 <= t < 18.2
    else:
        hx = int(lerp(100, 128, min(1, (t - 18.6) / 0.8))); run = t < 19.4
    hero(fb, hx, 470, t, running=run)
    if t >= 18.6 and not back:
        box(fb, hx + 4, 410, hx + 40, 424, SLATE_L)
    # loading bar crawls
    if t >= 17.4:
        window(fb, 140, 150, 196, 64, NAVY, SLATE_D)
        p = min(1, (t - 17.4) / 2.6)
        box(fb, 154, 186, 322, 202, INK)
        rect(fb, 156, 188, 156 + int(164 * p), 200, AMBER)
        ctext(fb, "LOADING" + "." * (int(t * 3) % 4), 238, 162, "ssb", CREAM, INK)
        if int(t * 4) != int((t - 1 / 24) * 4):
            sfx("tick", round(t * 24) / 24, 0.3)
    if t >= 19.9:
        window(fb, 24, 476, 312, 52, MAG, MAG_D)
        ctext(fb, "LAG!", 180, 490, "ps", CREAM)
        sfx("thud", 19.9, 0.9)
    step_box(fb, "4 GO BACK", t, 16.3, MAG)
    hud(fb, "SSD > RAM: SLOW", t)
    return fb


# ============ BEAT 6: more RAM feels faster, QUEST CLEAR, boss-fight teaser (20.62 - 30) ============
def outro(t):
    fb = new(INK)
    night(fb, t, 500)
    if t >= 23.4:
        # boss silhouette rises behind the desk
        u = ease(min(1, (t - 23.4) / 1.0))
        by = int(lerp(330, 210, u))
        glow(fb, 180, by + 40, 70, MAG, 0.7, only=[INK, NAVY])
        box(fb, 140, by, 220, by + 90, MAG_D)
        rect(fb, 156, by + 24, 168, by + 32, GOLD); rect(fb, 192, by + 24, 204, by + 32, GOLD)
        box(fb, 150, by + 50, 210, by + 70, INK)
        ctext(fb, "LOCK", 180, by + 54, "ssb", GOLD, None)
        sfx("syn", 23.4, 0.8)
    desk(fb, 40, 320, 400)
    for k, x in enumerate((52, 150, 248)):
        paper(fb, x, 376, ("GAME", "CHAT", "MUSIC")[k])
    hero(fb, 160, 500, t, pose="up" if t >= 22.2 else None)
    window(fb, 24, 60, 312, 56)
    text(fb, typed("MORE RAM =", 20.7, t, 16), 40, 76, "ps", CYAN)
    if t >= 21.7:
        window(fb, 24, 120, 312, 56)
        text(fb, typed("LESS SWAP", 21.7, t, 16), 40, 136, "ps", GOLD)
    if 22.2 <= t < 25.2:
        window(fb, 24, 440, 312, 56)
        text(fb, "QUEST: SWAP", 40, 460, "ssb", CREAM, INK)
        if t >= 22.5:
            flash = t - 22.5 < 3 / 24
            window(fb, 190, 446, 128, 44, GOLD if flash else AMBER_D, GOLD if flash else AMBER)
            ctext(fb, "CLEAR", 254, 460, "ssb", INK if flash else CREAM, None)
            sfx("fanfare", 22.5, 1.0)
    if t >= 25.2:
        window(fb, 24, 440, 312, 52, MAG, MAG_D)
        ctext(fb, "BOSS FIGHT?", 180, 454, "ps", CREAM)
        blink_arrow(fb, 316, 476, t)
        sfx("open", 25.2, 0.7)
    hud(fb, "MORE RAM FEELS FASTER", t)
    return fb


CUTS = [(0.0, hook), (3.36, pick), (8.57, park), (13.49, fits), (16.23, lag), (20.62, outro)]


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
