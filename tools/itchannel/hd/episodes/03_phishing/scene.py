"""IT 12 (Phishing) – the post room at night. New props and a new light mood for the IT channel (QUALITAET.md 10):
cold moon/rain light from the window, one warm desk lamp, lanterns. Colour code: cream = real letter, magenta = fake letter.
Left: pigeonhole sorting wall + mail sacks. Middle: sorting desk (lamp, letter stacks, scale, ink, stamps), notice board.
Right: rainy arched window, coat hook with mail bag, parcel crate. CLOSE = close-up of the fake letter under a magnifier."""
import math
from props import *

WW, FLOOR, FEET = 820, 480, 536
PAPER, PAPER_D, BRASS, BURLAP = (238, 226, 198), (204, 188, 156), (214, 168, 74), (170, 138, 96)
FAKE = (222, 70, 150)
r0 = np.random.default_rng(12)


def envelope(L, x, y, w, h, c=PAPER, ang=0, stamp=None, seal=None):
    """Envelope with flap lines, optional stamp and wax seal. ang: small tilt in px (top shifted)."""
    pts = [(x + ang, y), (x + w + ang, y), (x + w, y + h), (x, y + h)]
    L.poly(pts, c, edge=.3)
    L.cap(x + ang + 2, y + 2, x + w / 2 + ang / 2, y + h * .55, .6, .6, mix(c, INK, .3), edge=0)
    L.cap(x + w + ang - 2, y + 2, x + w / 2 + ang / 2, y + h * .55, .6, .6, mix(c, INK, .3), edge=0)
    if stamp:
        L.rect(x + w - 11 + ang * .2, y + 3, x + w - 3 + ang * .2, y + 12, stamp, bevel=1)
    if seal:
        L.ell(x + w / 2 + ang / 2, y + h * .55, 3.5, 3.5, seal, edge=.3)


def lamp_desk(L, x, y):
    """Green banker's desk lamp: base, arm, shade, bulb (emissive)."""
    L.ell(x, y - 3, 16, 5, mix(BRASS, INK, .2), flat=.3); L.rect(x - 14, y - 6, x + 14, y - 2, BRASS, bevel=2)
    L.cap(x, y - 6, x + 4, y - 44, 2.5, 2, BRASS)
    L.cap(x + 4, y - 44, x + 26, y - 56, 2, 2, BRASS)
    L.poly([(x + 8, y - 62), (x + 46, y - 62), (x + 50, y - 50), (x + 4, y - 50)], (40, 120, 84), n=(0, -.6, 1), edge=.35)
    L.rect(x + 6, y - 51, x + 48, y - 48, mix((40, 120, 84), INK, .4))
    L.ell(x + 27, y - 46, 8, 3, (255, 236, 180), em=1, edge=0)
    L.cap(x + 40, y - 50, x + 40, y - 36, .8, .8, BRASS, edge=0); L.ell(x + 40, y - 35, 1.6, 1.6, BRASS)


def scale_letters(L, x, y):
    L.rect(x - 16, y - 8, x + 16, y, mix(BRASS, INK, .3), bevel=2)
    L.cap(x, y - 8, x, y - 26, 2, 2, BRASS); L.ell(x, y - 34, 9, 9, (240, 232, 210), edge=.4)
    L.cap(x, y - 34, x + 5, y - 39, .7, .7, INK, edge=0)
    for a in range(-60, 61, 30):
        s, c = math.sin(math.radians(a)), math.cos(math.radians(a)); L.rect(x + s * 7, y - 34 - c * 7, x + s * 7 + 1, y - 33 - c * 7, INK)
    L.rect(x - 20, y - 46, x + 20, y - 43, BRASS, bevel=1); envelope(L, x - 14, y - 58, 28, 13, PAPER, stamp=(70, 120, 200))


def ink_quill(L, x, y):
    L.ell(x, y - 7, 8, 8, (30, 34, 60), edge=.4, flat=.2); L.rect(x - 5, y - 17, x + 5, y - 12, (40, 44, 70), bevel=1)
    L.ell(x - 2, y - 9, 2, 3, (140, 150, 210), em=.4, edge=0)
    L.cap(x + 1, y - 14, x + 16, y - 50, 1, .6, (236, 232, 222), edge=.2)
    for k in range(9):
        u = k / 9; px, py = x + 3 + 12 * u, y - 20 - 28 * u; L.cap(px, py, px + 6 - 3 * u, py - 3, 1.4, .5, (246, 242, 232), edge=.15)


def stamp_rack(L, x, y):
    L.rect(x - 22, y - 6, x + 22, y, WOOD_D, bevel=2, tex=wood(6, 44, 91))
    for i, c in enumerate(((180, 40, 50), (50, 90, 170), (60, 140, 80))):
        px = x - 14 + i * 14
        L.cap(px, y - 6, px, y - 22, 3, 3, WOOD); L.ell(px, y - 25, 4, 4, c, edge=.35)


def ledger(L, x, y):
    L.poly([(x, y - 2), (x + 58, y - 2), (x + 62, y + 6), (x - 4, y + 6)], (120, 50, 46), n=(0, -.5, 1), edge=.3)
    L.poly([(x + 2, y - 5), (x + 28, y - 7), (x + 29, y + 3), (x, y + 4)], PAPER, n=(-.2, -.4, 1))
    L.poly([(x + 30, y - 7), (x + 56, y - 5), (x + 58, y + 4), (x + 31, y + 3)], PAPER, n=(.2, -.4, 1))
    for k in range(4):
        L.rect(x + 5, y - 3 + k * 2, x + 25, y - 2 + k * 2, (150, 140, 160)); L.rect(x + 34, y - 3 + k * 2, x + 54, y - 2 + k * 2, (150, 140, 160))


def sack(L, x, y, w, h):
    """Burlap mail sack standing on the floor, tied at the top, letters peeking out."""
    t = .8 + .35 * noise(int(h) + 4, int(w) + 4, 2, int(x))
    yy, xx = np.mgrid[0:int(h), 0:int(w)].astype(np.float32)
    u = (xx - w / 2) / (w / 2); v = yy / h
    prof = np.where(v < .25, .45 + v * 1.4, 1 - (v - .7).clip(0) * .6)
    m = np.abs(u) < prof
    n = np.stack([u / np.maximum(prof, .1), np.full_like(u, .15), np.ones_like(u)], -1)
    weave = ((xx.astype(int) + yy.astype(int)) % 4 < 2) * .08
    rgb = np.asarray(BURLAP, np.float32) * (t[:int(h), :int(w)] - weave)[..., None]
    L._put(int(y - h), int(x - w / 2), m, rgb, n, 0, .35)
    L.cap(x - w * .22, y - h * .78, x + w * .22, y - h * .8, 2, 2, (120, 84, 50))
    for k, dx in enumerate((-6, 3)):
        envelope(L, x + dx - 6, y - h - 6 + k * 3, 16, 10, PAPER if k else PAPER_D, ang=2 - 4 * k)
    L.text("MAIL", x, y - h * .48, "small", (90, 60, 40))


def parcel(L, x, y, w, h, c=(176, 130, 84)):
    L.rect(x, y - h, x + w, y, c, bevel=3, tex=.85 + .25 * noise(int(h) + 3, int(w) + 3, 3, int(x + y)), edge=.3)
    L.rect(x + w / 2 - 1, y - h, x + w / 2 + 1, y, (226, 210, 170)); L.rect(x, y - h / 2 - 1, x + w, y - h / 2 + 1, (226, 210, 170))
    L.rect(x + 4, y - h + 4, x + 18, y - h + 12, PAPER)


def build():
    L = room(WW, FLOOR)
    # ---------- pigeonhole sorting wall (left)
    x0, x1, y0, y1 = 22, 250, 150, 470
    cast(L, x0, y0, x1, y1, 20, .55)
    L.rect(x0 - 6, y0 - 12, x1 + 6, y0, WOOD_D, bevel=3, tex=wood(12, x1 - x0 + 12, 101))
    L.rect(x0, y0, x1, y1, WOOD_D, bevel=4, tex=wood(y1 - y0, x1 - x0, 102, True))
    cw, ch = (x1 - x0 - 8) / 5, (y1 - y0 - 30) / 6
    for r in range(6):
        for c in range(5):
            cx0, cy0 = x0 + 4 + c * cw, y0 + 4 + r * ch
            L.rect(cx0 + 2, cy0 + 2, cx0 + cw - 2, cy0 + ch - 6, (40, 26, 22), bevel=-3)
            k = int(r0.integers(0, 6))
            if k < 4:      # letters standing in the cell, some leaning
                for j in range(k % 3 + 1):
                    a = int(r0.integers(-3, 4)); col = PAPER if r0.random() > .25 else mix(PAPER, (200, 220, 240), .5)
                    envelope(L, cx0 + 5 + j * 3, cy0 + 9 + j * 2, cw - 14, ch - 18, col, ang=a,
                             stamp=[(70, 120, 200), (200, 70, 60), (60, 150, 90)][int(r0.integers(0, 3))])
            elif k == 4:   # small parcel
                parcel(L, cx0 + 6, cy0 + ch - 8, cw - 14, ch - 20)
            L.rect(cx0 + cw / 2 - 7, cy0 + ch - 6, cx0 + cw / 2 + 7, cy0 + ch - 2, BRASS, bevel=1)
    L.rect(x0, y1 - 26, x1, y1, WOOD, bevel=3, tex=wood(26, x1 - x0, 103))
    for gx in (x0 + 40, x1 - 40):
        L.ell(gx, y1 - 13, 6, 3, BRASS)
    plate(L, "SORTING", (x0 + x1) / 2, y0 - 34, (255, 236, 190), (90, 50, 40))
    sack(L, 70, FEET - 2, 66, 74); sack(L, 140, FEET + 6, 54, 58)
    for k in range(5):                                 # letters spilled on the floor
        envelope(L, 180 + k * 17, FEET + 4 + (k % 2) * 6, 18, 11, PAPER if k != 3 else PAPER_D, ang=(k % 3) - 1)
    # ---------- notice board + clock above the desk
    L.rect(300, 160, 450, 300, WOOD_D, bevel=3); L.rect(306, 166, 444, 294, (176, 126, 80), tex=.8 + .4 * noise(132, 142, 2, 7))
    L.rect(316, 176, 372, 248, PAPER, bevel=1)          # poster: fish on a hook
    L.text("WANTED", 344, 180, "small", (150, 30, 40))
    L.ell(344, 218, 18, 9, (90, 160, 200), edge=.35); L.poly([(326, 218), (316, 210), (316, 226)], (90, 160, 200), edge=.35)
    L.ell(354, 215, 2, 2, INK); L.cap(344, 190, 344, 206, .7, .7, (90, 90, 100), edge=0); L.cap(344, 206, 348, 212, .7, .7, (90, 90, 100), edge=0)
    L.text("PHISH", 344, 232, "small", INK)
    L.rect(382, 178, 432, 214, (240, 236, 228), bevel=1)  # calendar
    L.rect(382, 178, 432, 186, (190, 50, 60))
    for i in range(12):
        L.rect(386 + (i % 6) * 7, 190 + (i // 6) * 9, 390 + (i % 6) * 7, 194 + (i // 6) * 9, (120, 120, 130))
    L.rect(384, 226, 436, 284, (220, 210, 170), bevel=1)  # map with route
    for (a, b), (c, d) in zip(((390, 270), (402, 246), (418, 260), (430, 236)), ((402, 246), (418, 260), (430, 236), (430, 236))):
        L.cap(a, b, c, d, .8, .8, (190, 60, 60), edge=0)
    for px, py, c in ((344, 168, (200, 50, 50)), (407, 172, (50, 110, 200)), (410, 222, (60, 160, 80))):
        L.ell(px, py, 3, 3, c)
    L.ell(500, 120, 22, 22, WOOD_D); L.ell(500, 120, 18, 18, (240, 232, 214), flat=.4)
    L.cap(500, 120, 500, 106, 1.2, 1, INK, edge=0); L.cap(500, 120, 510, 124, 1.2, 1, INK, edge=0)
    for a in range(0, 360, 30):
        L.rect(500 + 15 * math.sin(math.radians(a)), 120 - 15 * math.cos(math.radians(a)), 501 + 15 * math.sin(math.radians(a)), 121 - 15 * math.cos(math.radians(a)), INK)
    # ---------- sorting desk (middle)
    cast(L, 284, 330, 576, 500, 18, .5)
    L.rect(292, 412, 568, 504, WOOD_D, bevel=4, tex=wood(92, 276, 111))
    for i in range(3):
        dx0 = 300 + i * 89; L.rect(dx0, 420, dx0 + 82, 456, WOOD, bevel=3, tex=wood(36, 82, 112 + i)); L.rect(dx0 + 32, 434, dx0 + 50, 438, BRASS, bevel=1)
        L.rect(dx0, 462, dx0 + 82, 498, WOOD, bevel=3, tex=wood(36, 82, 120 + i)); L.rect(dx0 + 32, 476, dx0 + 50, 480, BRASS, bevel=1)
    L.rect(284, 398, 576, 412, (186, 120, 74), bevel=3, tex=wood(14, 292, 130)); L.shade(292, 412, 568, 422, .55)
    lamp_desk(L, 306, 399)
    for k in range(6):                                  # letter stacks
        envelope(L, 366 + (k % 2) * 2, 392 - k * 4, 38, 14, PAPER if k % 3 else PAPER_D, ang=(k % 2) * 2 - 1, stamp=(70, 120, 200) if k == 5 else None)
    for k in range(3):
        envelope(L, 414, 393 - k * 4, 36, 13, PAPER, ang=1 - k)
    ink_quill(L, 470, 399); stamp_rack(L, 506, 399); scale_letters(L, 548, 399); ledger(L, 440, 404)
    # ---------- rainy window (right)
    WX = 680
    cast(L, WX - 66, 180, WX + 66, 390, 14, .35)
    yy, xx = np.mgrid[0:H, 0:WW]
    arch = lambda r, y1: ((np.abs(xx + .5 - WX) < r) & (yy >= 236) & (yy < y1)) | (np.hypot(xx + .5 - WX, yy - 236) < r)
    fr = arch(64, 384); L.rgb[fr] = np.array((150, 140, 150)) * (.85 + .3 * noise(H, WW, 5, 150))[fr][:, None]
    L.glass = arch(52, 376)
    L.bar = L.glass & ((np.abs(xx + .5 - WX) < 2.5) | (np.abs(yy - 256) < 2.5) | (np.abs(yy - 316) < 2.5))
    for a in range(-80, 81, 20):
        s, c = math.sin(math.radians(a + 10)), math.cos(math.radians(a + 10)); L.cap(WX + s * 53, 236 - c * 53, WX + s * 63, 236 - c * 63, .9, .9, (104, 96, 104), edge=0)
    L.rect(WX - 76, 380, WX + 76, 392, (170, 156, 150), bevel=3); L.shade(WX - 70, 392, WX + 70, 404, .7)
    L.rect(WX - 40, 366, WX - 30, 380, (240, 232, 210), bevel=1); L.ell(WX - 35, 362, 2.5, 4, (255, 210, 120), em=1, edge=0)  # candle
    # coat hook with mail bag and cap, parcel crate, plant
    L.rect(568, 196, 600, 204, WOOD_D, bevel=2); L.cap(578, 204, 584, 214, 1.5, 1.5, BRASS); L.cap(592, 204, 598, 214, 1.5, 1.5, BRASS)
    L.cap(582, 212, 566, 300, 2, 2, (110, 70, 44)); L.cap(582, 212, 600, 300, 2, 2, (110, 70, 44))
    L.rect(556, 296, 610, 346, (120, 78, 50), bevel=4, tex=.85 + .3 * noise(54, 58, 3, 200), edge=.3)
    L.rect(556, 296, 610, 312, (104, 66, 42), bevel=3); L.rect(578, 306, 588, 316, BRASS, bevel=1)
    L.ell(596, 220, 14, 6, (40, 50, 90), flat=.2); L.rect(582, 214, 610, 222, (40, 50, 90), bevel=2); L.rect(590, 214, 602, 218, BRASS)
    L.rect(700, 468, 800, 536, (150, 104, 64), bevel=4, tex=wood(68, 100, 210)); L.rect(700, 490, 800, 494, mix(WOOD_D, INK, .4))
    parcel(L, 712, 470, 40, 30); parcel(L, 752, 470, 36, 24, (190, 150, 100)); parcel(L, 730, 446, 30, 22, (166, 120, 80))
    L.poly([(610, 500), (636, 500), (632, 532), (614, 532)], (180, 88, 60), n=(.2, 0, 1), edge=.35)
    for a, l in ((-50, 30), (-25, 40), (0, 46), (25, 38), (52, 28)):
        L.cap(623, 500, 623 + math.sin(math.radians(a)) * l, 500 - math.cos(math.radians(a)) * l, 3, 6, (64, 140, 84))
    # ---------- waste basket right of the desk
    L.poly([(578, 500), (614, 500), (608, 538), (584, 538)], (150, 112, 70), n=(0, 0, 1), edge=.35)
    for k in range(5):
        L.rect(579 + k * .8, 506 + k * 7, 613 - k * .8, 508 + k * 7, (112, 80, 50))
    L.rect(576, 497, 616, 502, (122, 88, 56), bevel=1)
    envelope(L, 588, 490, 16, 10, PAPER_D, ang=2)
    # ---------- front floor: rug, stool, trolley, dropped letters (no empty lower half)
    L.poly([(300, 548), (590, 548), (620, 616), (270, 616)], (96, 40, 56), n=(0, -.45, 1), edge=.4)
    L.poly([(310, 554), (580, 554), (606, 610), (284, 610)], (196, 150, 90), n=(0, -.45, 1))
    L.poly([(316, 558), (574, 558), (598, 606), (292, 606)], (120, 46, 64), n=(0, -.45, 1))
    for k in range(7):
        x = 330 + k * 36; L.poly([(x, 572), (x + 14, 572), (x + 18, 592), (x + 4, 592)], (160, 70, 80), n=(0, -.45, 1))
    L.ell(520, 582, 22, 6, mix(WOOD_D, INK, .2), flat=.3); L.rect(500, 572, 540, 580, WOOD, bevel=2, tex=wood(8, 40, 401))     # stool
    for lx in (504, 534):
        L.rect(lx, 580, lx + 4, 612, WOOD_D, bevel=1)
    L.rect(502, 598, 540, 601, WOOD_D)
    L.rect(222, 560, 282, 590, (110, 74, 50), bevel=3, tex=wood(30, 60, 402))                                              # trolley
    L.cap(282, 562, 296, 530, 2, 2, (80, 80, 92)); L.ell(232, 596, 7, 7, (50, 50, 60)); L.ell(272, 596, 7, 7, (50, 50, 60))
    for k in range(4):
        envelope(L, 226 + k * 13, 548 - (k % 2) * 4, 16, 14, PAPER if k != 2 else PAPER_D, ang=1 - (k % 3))
    for k, (x, y) in enumerate(((60, 598), (110, 610), (160, 590), (420, 620), (650, 600), (700, 616), (760, 596))):
        envelope(L, x, y, 20, 12, PAPER if k % 3 else PAPER_D, ang=(k % 3) - 1, stamp=(200, 70, 60) if k % 2 else None)
    # lanterns
    lantern(L, 150, 58, (255, 190, 110), 30); lantern(L, 640, 58, (150, 170, 255), 30)
    L.m[:] = True
    return L


BASE = build()
RAIN = noise(H * 2, WW, 3, 77, (6, 1))


def night_window(L, cam, t):
    g = BASE.glass[:, cam:cam + W]; b = BASE.bar[:, cam:cam + W]
    if not g.any():
        return
    v = np.clip((YY - 180) / 200, 0, 1); v = np.floor(v * 9 + BT) / 9
    a, c = np.array((16, 22, 52)), np.array((58, 74, 120)); sky = a + (c - a) * v[..., None]
    roof = 330 + 14 * ((((XX + cam) // 22) % 3) == 0) - 8 * ((((XX + cam) // 13) % 4) == 1)
    sky[YY > roof] = (26, 30, 52)
    for wx in range(0, WW, 37):                         # lit windows over the street
        m = (np.abs(XX + cam - wx) < 3) & (np.abs(YY - (roof + 16)) < 4) & ((wx // 37) % 3 != 1)
        sky[m] = (255, 206, 120)
    off = int(t * 260) % H
    streak = RAIN[off:off + H, cam:cam + W] > .82
    sky[streak] = sky[streak] * .5 + np.array((170, 190, 230)) * .5
    sky[(YY < 210) & (np.abs(XX + cam - 700) < 10) & (np.abs(YY - 200) < 10) & (np.hypot(XX + cam - 700, YY - 200) < 9)] = (236, 236, 214)  # moon
    V = Layer(W, H); V.rgb = sky.astype(np.float32); V.em[:] = 1
    q = g & ~b
    for k in ("rgb", "n", "em"):
        getattr(L, k)[q] = getattr(V, k)[q]
    L.rgb[b] = (90, 70, 60); L.em[b] = 0; L.n[b] = (0, 0, 1)


def fake_letter_tile(gold=False):
    return ("mail", 0, False, FAKE)


def frame(t, cam, hero_x=430, mood="calm", hold=True, look=1.2, cap=None, step=None, face=-1, walk=None):
    L = BASE.crop(cam, W); td = math.floor(t * 12) / 12
    night_window(L, cam, t)
    put_hero(L, hero_x - cam, FEET, hero(td, walk, [("mail", 0, False, FAKE)] if hold else None, None, look, face, mood))
    fl = 1 + .03 * math.sin(t * 9)
    lamps = [(306 + 27 - cam, 356, 40, (1.0, .82, .55), 2.3 * fl, 150),             # desk lamp: the warm island
             (150 - cam, 90, 100, (1.0, .78, .5), .9 * fl, 220), (640 - cam, 90, 100, (.6, .7, 1.0), .9, 220),
             (680 - cam, 290, 120, (.55, .65, 1.0), 1.1, 260),                     # moonlight from the window
             (645 - cam, 362, 26, (1, .72, .4), .7, 60),                             # candle
             (hero_x - cam - 50, 380, 150, (1, .92, .84), .45, 160)]
    if hold:
        lamps.append((hero_x - cam - 44, FEET - 40, 36, (1, .3, .7), .9, 50))
    out = light(L, lamps, np.array((.20, .22, .34)))
    add_glow(out, 306 + 27 - cam, 352, 70, (255, 200, 120), .45); add_glow(out, 150 - cam, 60, 80, (255, 180, 90), .4)
    add_glow(out, 640 - cam, 60, 80, (140, 160, 255), .35); add_glow(out, 645 - cam, 360, 22, (255, 190, 100), .6)
    v = (YY - 250) / 300; bx = XX + cam - 680 + 120 * v            # cold moon beam on the floor
    beam = np.clip(1 - np.abs(bx) / (48 + 40 * v), 0, 1) * np.clip(1.1 - v, 0, 1) * (v > 0) * (YY < 600)
    out += (np.floor(np.clip(beam * 1.3, 0, 1) * 5 + BT) / 5)[..., None] * np.array((14, 22, 46), np.float32)
    r = np.random.default_rng(5)
    for i in range(40):                                              # dust in the lamp light
        px = 290 + r.uniform(0, 120) + 5 * math.sin(t + i) - cam; py = 340 + (r.uniform(0, 90) - t * 4) % 90
        if 0 <= px < W:
            out[int(py), int(px)] += (60, 50, 30)
    if cap:
        caption(out, cap, 1, step, (255, 120, 170) if "?" in cap else CREAM)
    return np.clip(out, 0, 255).astype(np.uint8)


# ---------------- close-up: the fake letter on the desk ----------------
LX0, LY0, LX1, LY1 = 30, 200, 300, 520
SPOT = {"from": (205, 281), "urgent": (165, 219), "24h": (222, 421), "button": (165, 461)}


def close_base():
    L = Layer(W, H)
    L.rect(0, 0, W, H, (118, 74, 46), tex=wood(H, W, 300, True) * (.85 + .3 * noise(H, W, 40, 303)))   # desk top seen from above
    for x in range(0, W, 72):
        L.rect(x, 0, x + 2, H, (96, 60, 40))
    L.bump(0, 0, W, H, noise(H, W, 2, 301, (12, 1)) * 2, .5)
    yy0, xx0 = np.mgrid[0:H, 0:W]; ring = np.abs(np.hypot(xx0 - 70, yy0 - 570) - 30) < 2.2
    L.rgb[ring] *= .72                                                              # old cup ring
    L.poly([(196, 150), (352, 168), (338, 330), (182, 312)], PAPER_D, n=(0, 0, 1), edge=.3)   # a real letter underneath
    L.rect(300, 176, 326, 206, (70, 120, 200), bevel=2); L.rect(304, 180, 322, 202, (120, 170, 230))
    lx0, ly0, lx1, ly1 = LX0, LY0, LX1, LY1
    L.shade(lx0 + 8, ly0 + 10, lx1 + 10, ly1 + 12, .55)
    L.rect(lx0, ly0, lx1, ly1, (246, 236, 214), bevel=2, tex=.92 + .12 * noise(ly1 - ly0 + 4, lx1 - lx0 + 4, 4, 302))
    L.rect(lx0, ly0, lx1, ly0 + 38, FAKE, bevel=2)
    L.text("URGENT!", (lx0 + lx1) / 2, ly0 + 10, "mid", (255, 240, 248))
    L.text("FROM:", lx0 + 44, ly0 + 52, "small", (110, 100, 110))
    L.text("SUPPORT@B4NK.XYZ", (lx0 + lx1) / 2, ly0 + 74, "small", INK)
    for k, w in enumerate((200, 220, 170, 210)):                 # body text lines
        L.rect(lx0 + 22, ly0 + 108 + k * 18, lx0 + 22 + w, ly0 + 113 + k * 18, (130, 124, 138))
    L.text("VERIFY YOUR", (lx0 + lx1) / 2, ly0 + 196, "small", INK); L.text("ACCOUNT IN 24H", (lx0 + lx1) / 2, ly0 + 214, "small", INK)
    L.rect(lx0 + 60, ly0 + 244, lx1 - 60, ly0 + 278, (220, 50, 70), bevel=3)
    L.text("CLICK HERE", (lx0 + lx1) / 2, ly0 + 254, "small", (255, 240, 240))
    L.ell(lx1 - 34, ly1 - 30, 18, 18, (170, 30, 40), edge=.3); L.ell(lx1 - 30, ly1 - 33, 11, 9, (200, 50, 60), edge=0)   # smudged seal
    L.poly([(lx1 - 52, ly1 - 22), (lx1 - 60, ly1 - 6), (lx1 - 44, ly1 - 14)], (170, 30, 40))
    L.ell(320, 590, 26, 26, (30, 34, 60), edge=.4); L.ell(320, 590, 16, 16, (14, 16, 30), edge=0); L.ell(314, 582, 5, 4, (140, 150, 210), em=.5, edge=0)
    L.shade(186, 580, 300, 600, .7)                                                    # pencil with eraser and shadow
    L.cap(290, 566, 196, 606, 5, 5, (236, 186, 60)); L.cap(290, 566, 302, 561, 5, 5, (220, 120, 130))
    L.cap(284, 568, 288, 567, 5.3, 5.3, (190, 190, 200), edge=.2)
    L.poly([(198, 600), (196, 611), (184, 612)], (236, 210, 170)); L.poly([(189, 609), (184, 612), (188, 607)], INK)
    L.cap(40, 196, 40, 236, 2, 2, (180, 184, 196)); L.cap(48, 200, 48, 228, 2, 2, (180, 184, 196))
    L.m[:] = True
    return L


CBASE = close_base()
_cache = {}


def mark(out, box, c, a):
    """Tint a text area (x0, y0, x1, y1) towards c by a (0..1): highlights the suspicious part."""
    x0, y0, x1, y1 = box
    if a > 0:
        out[y0:y1, x0:x1] = out[y0:y1, x0:x1] * (1 - .45 * a) + np.asarray(c, np.float32) * .45 * a


def close(t=0.0, cap=None, step=None, mag=None, marks=(), cursor=None, tip=0.0):
    """mag: (x, y) of the magnifier or None. marks: [(box, colour, amount)]. cursor: (x, y) arrow tip. tip: tooltip 0..1."""
    L = CBASE.copy()
    if mag:
        mx, my = mag; R = 58
        L.shade(mx + 30, my + 40, mx + 120, my + 160, .75)
        L.cap(mx + 40, my + 46, mx + 104, my + 150, 9, 8, (90, 52, 36))
        for k in range(4):
            L.rect(mx + 50 + k * 14, my + 62 + k * 23, mx + 58 + k * 14, my + 66 + k * 23, (70, 40, 28))
        L.ell(mx, my, R + 7, R + 7, BRASS, edge=.4)
    lamps = [(80, 40, 160, (1.0, .82, .55), 2.4, 520), (380, 640, 200, (.5, .6, 1.0), .7, 420)]
    out = light(L, lamps, np.array((.22, .22, .32)))
    for box, c, a in marks:
        mark(out, box, c, a)
    if mag:                                                     # the lens magnifies the desk under it (x1.8), lens-free render as source
        mx, my = int(mag[0]), int(mag[1]); R = 58
        if "plain" not in _cache:
            _cache["plain"] = light(CBASE.copy(), lamps, np.array((.22, .22, .32)))
        src = _cache["plain"].copy()
        for box, c, a in marks:
            mark(src, box, c, a)
        yy, xx = np.mgrid[-R:R + 1, -R:R + 1]; m = xx * xx + yy * yy < (R - 1) ** 2
        sy = np.clip(my + (yy / 1.8).astype(int), 0, H - 1); sx = np.clip(mx + (xx / 1.8).astype(int), 0, W - 1)
        ty, tx = my + yy, mx + xx; ok = m & (ty >= 0) & (ty < H) & (tx >= 0) & (tx < W)
        out[ty[ok], tx[ok]] = src[sy[ok], sx[ok]] * 1.08 + 6
        add_glow(out, mx - 24, my - 24, 22, (255, 255, 255), .35)
    if cursor:                                                  # pixel mouse arrow
        cx, cy = int(cursor[0]), int(cursor[1])
        arrow = ["X", "XX", "X.X", "X..X", "X...X", "X....X", "X.....X", "X......X", "X.......X", "X....XXXX", "X..X.X", "X.X X.X", "XX  X.X", "X    X.X", "     XX"]
        for j, row in enumerate(arrow):
            for i, ch in enumerate(row):
                if ch in "X.":
                    out[cy + j * 2:cy + j * 2 + 2, cx + i * 2:cx + i * 2 + 2] = INK if ch == "X" else (255, 255, 255)
    if tip > 0:                                                 # where the link really goes
        m = tmask("B4NK-LOGIN.XYZ", "small"); w, h = m.shape[1] + 16, m.shape[0] + 12
        x0, y0 = 165 - w // 2, 490 + int((1 - tip) * 8)
        keep = tip * 1.001 > BT[y0:y0 + h, x0:x0 + w]
        box = np.empty((h, w, 3), np.float32); box[:] = (252, 246, 228); box[:2] = box[-2:] = box[:, :2] = box[:, -2:] = INK
        box[6:6 + m.shape[0], 8:8 + m.shape[1]][m] = (200, 30, 60)
        out[y0:y0 + h, x0:x0 + w][keep] = box[keep]
    if cap:
        caption(out, cap, 1, step, CREAM)
    return np.clip(out, 0, 255).astype(np.uint8)
