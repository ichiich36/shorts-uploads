"""IT 06: How your password is stored (salt + hash), told as a 16-bit RPG quest. 30 s, same engine as Browser Quest (IT 04).
Beats: login window -> alchemist adds salt -> cauldron hashes (one way only) -> vault ledger, thief finds no passwords
-> next login: re-hash + compare -> battlements banner ACCESS GRANTED.
python3 render.py episodes/06_passwords && python3 audio.py episodes/06_passwords <atempo>
"""
import math
import numpy as np
from kit import *
import sprites as S

TITLE = "How your password is stored"

PW = "sunflower7"
SALT = "X9#Q"
HASH1, HASH2 = "5E88 4898", "DA28 0471"
RNG = np.random.default_rng(3)
GLYPH = "0123456789ABCDEF"


def scramble(s, t, seed):
    r = np.random.default_rng(int(t * 24) * 31 + seed)
    return "".join(ch if ch == " " else GLYPH[int(r.integers(0, 16))] for ch in s)


def parchment(fb, x0, y0, x1, y1):
    drect(fb, x0, y0, x1, y1, AMBER, AMBER_D, lambda yy, xx: np.clip(np.abs(xx - (x0 + x1) / 2) / ((x1 - x0) / 2) * 1.2 - 0.55, 0, 1))
    rect(fb, x0, y0, x1, y0 + 1, INK); rect(fb, x0, y1 - 1, x1, y1, INK)
    rect(fb, x0, y0, x0 + 1, y1, INK); rect(fb, x1 - 1, y0, x1, y1, INK)


def ctext(fb, s, cx, y, f="ps", c=CREAM, shadow=INK):
    text(fb, s, cx - tw(s, f) // 2, y, f, c, shadow)


def cauldron(fb, cx, cy, t, hot=1.0):
    """Iron pot on a fire, bubbling cyan brew lit by dither."""
    glow(fb, cx, cy - 20, 70, CYAN, 0.55 * hot, only=[INK, NAVY, SLATE_D, SLATE, SLATE_L])
    f = int(t * 8) % 3
    for k in range(-2, 3):  # flames under the pot
        hh = 8 + ((k + f) % 3) * 4
        rect(fb, cx + k * 12 - 4, cy + 34 - hh, cx + k * 12 + 4, cy + 34, AMBER)
        rect(fb, cx + k * 12 - 2, cy + 34 - hh + 3, cx + k * 12 + 2, cy + 34, GOLD)
    rect(fb, cx - 40, cy - 8, cx + 40, cy + 26, SLATE_D)
    rect(fb, cx - 46, cy - 14, cx + 46, cy - 6, SLATE)
    rect(fb, cx - 46, cy - 14, cx + 46, cy - 13, SLATE_L)
    rect(fb, cx - 36, cy + 26, cx + 36, cy + 30, SLATE_D)
    for x0, y0, x1, y1 in ((cx - 47, cy - 15, cx + 47, cy - 14), (cx - 41, cy + 30, cx + 41, cy + 31),
                           (cx - 47, cy - 15, cx - 46, cy - 5), (cx + 46, cy - 15, cx + 47, cy - 5),
                           (cx - 41, cy - 6, cx - 40, cy + 30), (cx + 40, cy - 6, cx + 41, cy + 30)):
        rect(fb, x0, y0, x1, y1, INK)
    rect(fb, cx - 30, cy - 2, cx - 26, cy + 18, SLATE)  # highlight
    rect(fb, cx - 42, cy - 22, cx + 42, cy - 15, CYAN)
    rect(fb, cx - 42, cy - 22, cx + 42, cy - 21, CREAM)
    for k in range(5):  # bubbles at the 8 fps sprite clock
        age = (q8(t) * 0.9 + k * 0.21) % 1
        bx = cx - 32 + k * 16
        by = int(cy - 24 - age * 30)
        r = 2 if age < 0.6 else 3
        rect(fb, bx - r, by - r, bx + r, by + r, CYAN if age < 0.8 else CREAM)
        rect(fb, bx - r, by - r, bx + r, by - r + 1, INK)
    pass


def tower_bg(fb):
    stone(fb, -2, 0, W + 2, 470, SLATE_D, 24, 12)
    dover(fb, 0, 0, W, 470, INK, lambda yy, xx: np.clip(np.hypot(yy - 330, xx - 180) / 300 - 0.25, 0, 1), only=[SLATE_D, SLATE, INK])
    # window with stars
    rect(fb, 140, 60, 220, 150, INK)
    rect(fb, 144, 64, 216, 146, NAVY)
    for x, y in ((156, 80), (198, 92), (176, 120), (206, 132), (160, 136)):
        fb[y, x] = CREAM
    rect(fb, 179, 64, 181, 146, INK); rect(fb, 144, 104, 216, 106, INK)
    # floor
    stone(fb, -2, 470, W + 2, H, SLATE, 20, 10)
    rect(fb, 0, 470, W, 471, INK)
    # shelves with potions
    for sx in (20, 262):
        rect(fb, sx, 200, sx + 78, 204, AMBER_D); rect(fb, sx, 204, sx + 78, 205, INK)
        for k, c in enumerate((MAG, GOLD, VIO, CYAN)):
            px_ = sx + 6 + k * 18
            rect(fb, px_, 184, px_ + 10, 200, c); rect(fb, px_ + 3, 178, px_ + 7, 184, CREAM)
            rect(fb, px_, 183, px_ + 10, 184, INK)


# ============ BEAT 1: login window (0 - 3.6) ============
def login(t):
    fb = new(NAVY)
    drect(fb, 0, 0, W, H, NAVY, INK, lambda yy, xx: np.clip(np.hypot((yy - 320) / 330, (xx - 180) / 200) * 1.3 - 0.55, 0, 1))
    stars(fb, t, 640)
    window(fb, 30, 46, 300, 50)
    ctext(fb, "LOG IN", 180, 59, "ps", GOLD)
    window(fb, 18, 112, 324, 300)
    window(fb, 32, 126, 64, 70, NAVY, NAVY)
    hero(fb, 47, 188 + (int(t * 8) % 2) * 2, t)
    text(fb, "HERO", 110, 132, "ps", CREAM)
    text(fb, "LV 99   GUILD: WEB", 110, 166, "ss", SLATE_L, None)
    text(fb, "PASSWORD:", 34, 222, "ps", CREAM)
    window(fb, 32, 258, 296, 52, INK, NAVY)
    shown = typed(PW, 0.35, t, 12, "blip")
    if t > 1.55:
        shown = "*" * len(PW)
    text(fb, shown, 46, 274, "ps", CYAN if t <= 1.55 else AMBER)
    if 1.55 < t:
        text(fb, "HIDDEN FROM SCREEN", 34, 324, "ss", SLATE_L, None)
    if 0.35 < t < 1.55 and int(t * 4) % 2 == 0:
        rect(fb, 46 + tw(shown), 274, 46 + tw(shown) + 16, 298, CYAN)
    window(fb, 18, 448, 324, 128)
    sel = t >= 2.0
    flash = sel and t < 2.8 and int(t * 12) % 2 == 0
    text(fb, "ENTER", 92, 474, "ps", INK if flash else (CYAN if sel else CREAM), CYAN if flash else INK)
    text(fb, "FORGOT?", 92, 522, "ps", SLATE_L)
    blit(fb, FINGER, 44 + (int(t * 8) % 2) * 4 if not sel else 52, 476)
    if sel:
        sfx("select", 2.0, 0.9)
    return fb


# ============ BEAT 2: alchemist tower, salt (3.6 - 10.0) ============
def tower(t):
    fb = new(INK)
    tower_bg(fb)
    cx, cy = 180, 420
    cauldron(fb, cx, cy, t)
    # alchemist (elder sprite, tinted by position)
    blit(fb, S.ELDER, 268, 470 - S.ELDER.shape[0], flip=True)
    # hero walks in from the left
    hx = int(-40 + min(1, (t - 3.6) / 0.9) * 100) if t < 4.5 else 60
    hero(fb, hx, 470, t, running=t < 4.5)
    # password scroll flies into the brew
    if 4.6 <= t < 5.3:
        u = (t - 4.6) / 0.7
        sx = int(lerp(hx + 30, cx - 14, u)); sy = int(400 - 120 * math.sin(math.pi * u) + 20 * u)
        blit(fb, S.SCROLL, sx, sy)
        sfx("toss", 4.6, 0.8)
    if 5.3 <= t < 5.6:
        puff(fb, cx, cy - 30, (t - 5.3) / 0.3)
        sfx("poof", 5.3, 0.8)
    # salt jar tipped by the alchemist, grains fall in
    if t >= 6.3:
        jx, jy = 236, 300
        tilt = min(1, (t - 6.3) / 0.3)
        rect(fb, jx - 24, jy - 18, jx + 24, jy + 14, CREAM)
        rect(fb, jx - 24, jy - 18, jx + 24, jy - 17, INK); rect(fb, jx - 24, jy + 13, jx + 24, jy + 14, INK)
        rect(fb, jx - 25, jy - 18, jx - 24, jy + 14, INK); rect(fb, jx + 24, jy - 18, jx + 25, jy + 14, INK)
        rect(fb, jx - 12, jy - 24, jx + 12, jy - 18, SLATE_L)
        text(fb, "SALT", jx - tw("SALT", "ss") // 2, jy - 6, "ss", INK, None)
        if tilt >= 1 and t < 8.6:
            for k in range(10):
                age = (q8(t) * 1.3 + k * 0.1) % 1
                gx = int(jx - 20 - age * 30 + (k % 3) * 3)
                gy = int(jy - 10 + age * 90)
                rect(fb, gx, gy, gx + 2, gy + 2, CREAM)
            sfx("unfurl", 6.6, 0.7)
    # dialogue
    if 4.9 <= t:
        by = 50 + (0 if t > 5.15 else -int((1 - ease((t - 4.9) / 0.25)) * 160))
        sfx("open", 4.9, 0.6)
        window(fb, 10, by, 340, 150)
        text(fb, "ALCHEMIST", 24, by + 10, "ssb", GOLD, INK)
        if t < 6.9:
            text(fb, typed("I never keep", 5.2, t, 18), 24, by + 40, "ps", CREAM)
            text(fb, typed("your secret.", 5.9, t, 18), 24, by + 76, "ps", CREAM)
        else:
            text(fb, typed("Add salt,", 6.9, t, 18), 24, by + 40, "ps", CREAM)
            text(fb, typed("just for you:", 7.5, t, 18), 24, by + 76, "ps", CREAM)
            if t >= 8.6:
                text(fb, SALT, 24, by + 112, "ps", CYAN)
                sfx("ding", 8.6, 0.8)
        if t > 9.2:
            blink_arrow(fb, 326, by + 128, t)
    if t >= 3.9:
        hud(fb, "SALT: RANDOM PER USER" if t >= 8.6 else "SERVER: LOGIN RECEIVED", t)
    return fb


def lerp(a, b, u):
    return a + (b - a) * u


# ============ BEAT 3: the hash cauldron, one way only (10.0 - 15.5) ============
def hashing(t):
    fb = new(INK)
    sky(fb, 0, H, INK, NAVY)
    stars(fb, t, 640)
    cx, cy = 180, 360
    cauldron(fb, cx, cy, t, 1.4)
    # two inputs drop in
    for k, (s, x0, t0) in enumerate(((PW, 70, 10.2), ("+ " + SALT, 230, 10.6))):
        if t0 <= t < t0 + 1.1:
            u = ease((t - t0) / 1.1)
            y = int(lerp(150, cy - 40, u)); x = int(lerp(x0, cx, u))
            m = 1 - u
            if m > 0.25:
                ctext(fb, s, x, y, "ps" if k == 0 else "ps", CREAM if k == 0 else CYAN)
            sfx("toss", t0, 0.6)
    # swirling output
    if 11.6 <= t < 12.6:
        for r_ in range(3):
            a = (t - 11.6) * 9 + r_ * 2.1
            x = int(cx + math.cos(a) * 60); y = int(cy - 70 + math.sin(a) * 18)
            rect(fb, x - 3, y - 3, x + 3, y + 3, CYAN if r_ % 2 else GOLD)
        sfx("sweep", 11.6, 0.7)
    # parchment with the hash
    if t >= 12.6:
        s = (t - 12.6) * 24
        py = 120 + (0 if s >= 3 else -int((3 - s) * 30))
        parchment(fb, 30, py, 330, py + 100)
        ctext(fb, "HASH", 180, py + 10, "ss", AMBER_D, None)
        h1 = HASH1 if t > 13.0 else scramble(HASH1, t, 1)
        h2 = HASH2 if t > 13.2 else scramble(HASH2, t, 2)
        ctext(fb, h1, 180, py + 36, "ps", INK, None)
        ctext(fb, h2, 180, py + 66, "ps", INK, None)
        sfx("stamp", 12.75, 1.0)
        if 3 <= s < 7:
            fb = np.roll(fb, 2 if int(s) % 2 == 0 else -2, axis=0)
    # attempt to reverse: arrow back up, crossed out
    if t >= 13.9:
        window(fb, 30, 470, 300, 130)
        text(fb, "REVERSE?", 50, 490, "ps", CREAM)
        if t >= 14.4:
            ctext(fb, "IMPOSSIBLE", 180, 540, "ps", MAG)
            sfx("thud", 14.4, 0.9)
        # one-way arrow on the right of the pot
        line(fb, 300, 250, 300, 330, CREAM); line(fb, 301, 250, 301, 330, CREAM)
        line(fb, 292, 262, 300, 250, CREAM); line(fb, 308, 262, 300, 250, CREAM)
        if t >= 14.4:
            for d in range(-1, 2):
                line(fb, 286 + d, 270, 316 + d, 310, MAG); line(fb, 316 + d, 270, 286 + d, 310, MAG)
    hud(fb, "HASH: ONE WAY ONLY" if t >= 13.9 else "HASH(PASSWORD + SALT)", t)
    return fb


# ============ BEAT 4: the vault ledger, the thief finds nothing (15.5 - 21.0) ============
ROWS = [("HERO", SALT, "5E88.."), ("MAGE", "K2!P", "9F3A.."), ("ROGUE", "ZZ7A", "01C4.."), ("KNIGHT", "M0@L", "B7E2..")]


def vault(t):
    fb = new(INK)
    stone(fb, -2, 0, W + 2, 500, SLATE_D, 24, 12)
    dover(fb, 0, 0, W, 500, INK, lambda yy, xx: np.clip(np.hypot(yy - 280, xx - 180) / 260 - 0.3, 0, 1), only=[SLATE_D, SLATE, INK])
    stone(fb, -2, 500, W + 2, H, SLATE, 20, 10)
    rect(fb, 0, 500, W, 501, INK)
    # torches
    for tx in (40, 320):
        glow(fb, tx, 120, 50, AMBER, 0.7, only=[INK, SLATE_D, SLATE])
        rect(fb, tx - 2, 120, tx + 2, 150, AMBER_D)
        rect(fb, tx - 4, 108 - (int(t * 8) % 2) * 2, tx + 4, 120, AMBER); rect(fb, tx - 2, 110, tx + 2, 118, GOLD)
    # the ledger = database table
    window(fb, 16, 40, 328, 250, CREAM, CREAM)
    text(fb, "USER", 28, 56, "ssb", NAVY, None); text(fb, "SALT", 130, 56, "ssb", NAVY, None); text(fb, "HASH", 230, 56, "ssb", NAVY, None)
    rect(fb, 24, 76, 336, 77, SLATE)
    for i, (u, s_, h_) in enumerate(ROWS):
        ti = 15.7 + i * 0.25
        if t >= ti:
            y = 92 + i * 44
            text(fb, u, 28, y, "ss", INK, None); text(fb, s_, 130, y, "ss", CYAN_D, None); text(fb, h_, 230, y, "ss", AMBER_D, None)
            sfx("lock", ti, 0.5)
    if t >= 16.9:
        rect(fb, 24, 246, 336, 247, SLATE)
        text(fb, "PASSWORDS SAVED: 0", 28, 258, "ssb", MAG, None)
    # thief sneaks in, grabs a copy
    if t >= 17.6:
        u = min(1, (t - 17.6) / 0.8)
        tx = int(380 - 160 * u)
        blit(fb, S.ROGUE, tx, 500 - S.ROGUE.shape[0], flip=True)
        sfx("dash", 17.6, 0.7)
        if t >= 18.5:
            blit(fb, S.SCROLL, tx - 34, 500 - S.ROGUE.shape[0] - 6)
            sfx("item", 18.5, 0.5)
        if t >= 19.2:
            window(fb, 30, 330, 300, 120)
            text(fb, "THIEF", 44, 342, "ssb", GOLD, INK)
            text(fb, typed("No passwords?", 19.4, t, 18), 44, 372, "ps", CREAM)
            text(fb, typed("Useless!", 20.2, t, 18), 44, 408, "ps", MAG)
    hero(fb, 40, 500, t)
    hud(fb, "DATABASE: SALT + HASH ONLY", t)
    return fb


# ============ BEAT 5: next login, compare (21.0 - 26.0) ============
def compare(t):
    fb = new(INK)
    sky(fb, 0, H, INK, NAVY)
    stars(fb, t, 640)
    window(fb, 18, 60, 324, 84)
    text(fb, "NEXT LOGIN", 32, 72, "ss", SLATE_L, None)
    shown = typed(PW, 21.2, t, 14, "blip")
    text(fb, "*" * len(shown) if t > 22.2 else shown, 32, 100, "ps", AMBER if t > 22.2 else CYAN)
    # small cauldron in the middle
    cauldron(fb, 180, 260, t, 1.0)
    text(fb, "+ " + SALT, 230, 196, "ss", CYAN, INK)
    # two hash parchments
    parchment(fb, 20, 330, 340, 410)
    text(fb, "NEW", 250, 336, "ss", AMBER_D, None)
    got = ""
    if t >= 22.6:
        h = HASH1 + " " + HASH2
        n = min(len(h), int((t - 22.6) * 14))
        got = h[:n] + scramble(h[n:], t, 5)
    if got:
        text(fb, got[:9], 30, 354, "ps", INK, None); text(fb, got[10:], 30, 382, "ps", INK, None)
    parchment(fb, 20, 430, 340, 510)
    text(fb, "SAVED", 250, 436, "ss", AMBER_D, None)
    text(fb, HASH1, 30, 454, "ps", INK, None); text(fb, HASH2, 30, 482, "ps", INK, None)
    if t >= 24.0:
        for k in range(2):
            y = 356 + k * 28
            if t >= 24.0 + k * 0.3:
                blit(fb, S.CHECK, 300, y + 2)
                sfx("ding", 24.0 + k * 0.3, 0.7)
    if t >= 24.8:
        window(fb, 60, 540, 240, 64, EMER, EMER_D)
        ctext(fb, "MATCH!", 180, 560, "ps", CREAM)
        sfx("item", 24.8, 0.8)
    hud(fb, "COMPARE HASHES" if t < 24.8 else "HASH MATCH > LOGIN OK", t)
    return fb


# ============ BEAT 6: battlements, ACCESS GRANTED (26.0 - 30.0) ============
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
    # vault door on the wall face, now open
    window(fb, 96, 508, 168, 110, SLATE_D, INK)
    ctext(fb, "VAULT", 180, 520, "ss", GOLD, None)
    glow(fb, 180, 580, 30, GOLD, 0.9)
    fx, fy = 250, 456
    glow(fb, fx, fy - 6, 78, AMBER, 0.75, only=[INK, NAVY, SLATE_D, SLATE, SLATE_L])
    rect(fb, fx - 14, fy + 6, fx + 14, fy + 10, AMBER_D)
    f = int(t * 8) % 3
    for x0, y0, x1, y1, c in [[(-8, 0, 8, 6, AMBER), (-6, -8, 6, 0, AMBER), (-3, -14, 3, -8, GOLD)],
                              [(-8, 0, 8, 6, AMBER), (-7, -10, 5, 0, AMBER), (-4, -18, 1, -10, GOLD)],
                              [(-8, 0, 8, 6, AMBER), (-5, -9, 7, 0, AMBER), (0, -16, 4, -9, GOLD)]][f]:
        rect(fb, fx + x0, fy + y0, fx + x1, fy + y1, c)
    sfx("fire", 26.0, 0.5)
    hx = 96
    hero(fb, hx, 470, t, pose="up" if t >= 26.35 else None)
    if t >= 26.35:
        px_ = hx + 25
        rect(fb, px_, 250, px_ + 3, 440, AMBER_D); rect(fb, px_ + 3, 250, px_ + 4, 440, INK)
        u = ease((t - 26.4) / 0.45)
        sfx("unfurl", 26.4, 0.8)
        window(fb, px_ + 4, 254, 12 + int(212 * u), 100, EMER, EMER_D)
        if u >= 1:
            text(fb, typed("ACCESS", 26.9, t, 16), px_ + 20, 270, "ps", CREAM)
            text(fb, typed("GRANTED", 27.3, t, 16), px_ + 20, 310, "ps", CYAN)
    if t >= 27.6:
        qy = 22 - max(0, int((1 - ease((t - 27.6) / 0.3)) * 150))
        window(fb, 18, qy, 324, 110)
        text(fb, "QUEST:", 32, qy + 18, "ps", CREAM)
        text(fb, "LOG IN", 32, qy + 62, "ps", CYAN)
        if t >= 28.3:
            flash = t - 28.3 < 3 / 24
            window(fb, 188, qy + 10, 146, 42, GOLD if flash else AMBER_D, GOLD if flash else AMBER)
            text(fb, "CLEAR", 200, qy + 20, "ps", INK if flash else CREAM)
            sfx("fanfare", 28.3, 1.0)
    return fb


CUTS = [(0.0, login), (3.6, tower), (10.0, hashing), (15.5, vault), (21.0, compare), (26.0, summit)]


def frame(t):
    for i, (t0, fn) in enumerate(CUTS):
        t1 = CUTS[i + 1][0] if i + 1 < len(CUTS) else 99
        if t < t1:
            break
    # mosaic dissolve 0.2 s out / 0.2 s in around each cut
    if i + 1 < len(CUTS) and t > t1 - 0.2:
        sfx("mosaic", t1 - 0.2, 0.5)
        return mosaic(fn(t), 1 + int(round(ease((t - (t1 - 0.2)) / 0.2) * 19)))
    if i > 0 and t < t0 + 0.2:
        return mosaic(fn(t), 1 + int(round(ease(1 - (t - t0) / 0.2) * 19)))
    return fn(t)




# ---- align the beats to the voice (sentence starts 0 / 4.4 / 8.4 / 13.3 / 18.3 / 24.0 s) ----
# The beats above are written on a design clock; VIDEO maps real time -> design time (piecewise linear),
# and every sfx cue is mapped back to real time so the sounds stay on the picture.
import kit as _kit
DESIGN = [0.0, 3.6, 10.0, 15.5, 21.0, 26.0, 30.0]
VIDEO = [0.0, 3.9, 8.25, 13.15, 18.15, 23.85, 30.0]
_frame_design = frame
_sfx0 = _kit.sfx


def _to_video(td):
    return float(np.interp(td, DESIGN, VIDEO))


def _sfx_mapped(name, t, vol=1.0):
    _sfx0(name, round(_to_video(t), 4), vol)


_kit.sfx = _sfx_mapped
sfx = _sfx_mapped


def frame(t):
    return _frame_design(float(np.interp(t, VIDEO, DESIGN)))
