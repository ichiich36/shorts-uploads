"""Reusable cast and props: hero, data blocks with icons, lantern, room, plates."""
import math
from functools import lru_cache
from hd import *

SKIN, HAIR, TUNIC, PANTS, BOOT = (244, 190, 150), (158, 90, 48), (52, 172, 108), (92, 72, 84), (120, 74, 44)
CYAN, GOLD, CREAM, TEAL, MAG = (70, 232, 245), (255, 196, 70), (250, 240, 216), (46, 150, 166), (222, 70, 150)
OLD = (128, 122, 140)
WOOD, WOOD_D = (166, 104, 62), (112, 68, 46)


def icon(kind):
    im = Image.new("1", (30, 30)); d = ImageDraw.Draw(im)
    if kind == "photo":
        d.rectangle((1, 4, 28, 25), fill=1); d.rectangle((4, 7, 25, 22), fill=0)
        d.polygon([(4, 22), (11, 12), (16, 18), (19, 15), (25, 22)], fill=1); d.ellipse((18, 8, 22, 12), fill=1)
    elif kind == "mail":
        d.rectangle((1, 5, 28, 24), fill=1); d.line((2, 6, 14, 16), fill=0, width=2); d.line((27, 6, 15, 16), fill=0, width=2)
    elif kind == "music":
        d.ellipse((3, 19, 11, 26), fill=1); d.ellipse((17, 16, 25, 23), fill=1)
        d.rectangle((9, 5, 11, 22), fill=1); d.rectangle((23, 2, 25, 19), fill=1); d.polygon([(9, 5), (25, 2), (25, 8), (9, 11)], fill=1)
    elif kind == "chat":
        d.rounded_rectangle((1, 3, 28, 20), 5, fill=1); d.polygon([(6, 19), (6, 27), (15, 19)], fill=1)
        for x in (8, 14, 20):
            d.rectangle((x, 10, x + 2, 12), fill=0)
    elif kind == "globe":
        d.ellipse((2, 2, 27, 27), fill=1); d.ellipse((9, 2, 20, 27), outline=0); d.line((2, 14, 27, 14), fill=0)
        d.line((5, 8, 24, 8), fill=0); d.line((5, 20, 24, 20), fill=0)
    elif kind == "doc":
        d.polygon([(5, 1), (18, 1), (25, 8), (25, 28), (5, 28)], fill=1)
        for y in (11, 16, 21):
            d.rectangle((9, y, 21, y + 1), fill=0)
    elif kind == "video":
        d.rounded_rectangle((1, 4, 28, 25), 4, fill=1); d.polygon([(11, 9), (11, 20), (20, 14)], fill=0)
    elif kind == "cal":
        d.rectangle((3, 4, 26, 27), fill=1); d.rectangle((6, 11, 23, 24), fill=0)
        for x in (8, 13, 18):
            for y in (13, 19):
                d.rectangle((x, y, x + 2, y + 2), fill=1)
    elif kind == "heart":
        d.ellipse((2, 4, 15, 17), fill=1); d.ellipse((14, 4, 27, 17), fill=1); d.polygon([(3, 13), (26, 13), (14, 27)], fill=1)
    elif kind == "lock":
        d.rectangle((5, 13, 24, 28), fill=1); d.arc((8, 2, 21, 20), 180, 360, fill=1, width=3)
        d.rectangle((8, 10, 10, 14), fill=1); d.rectangle((19, 10, 21, 14), fill=1); d.rectangle((13, 18, 16, 24), fill=0)
    elif kind == "disk":
        d.polygon([(2, 2), (23, 2), (28, 7), (28, 28), (2, 28)], fill=1); d.rectangle((7, 2, 20, 10), fill=0)
        d.rectangle((15, 4, 18, 8), fill=1); d.rectangle((6, 15, 24, 25), fill=0)
    elif kind == "key":
        d.ellipse((1, 9, 13, 21), fill=1); d.ellipse((5, 13, 9, 17), fill=0); d.rectangle((12, 13, 28, 16), fill=1)
        d.rectangle((22, 16, 24, 21), fill=1); d.rectangle((26, 16, 28, 19), fill=1)
    elif kind == "game":
        d.rounded_rectangle((0, 7, 29, 22), 7, fill=1); d.rectangle((6, 11, 8, 18), fill=0); d.rectangle((4, 13, 11, 15), fill=0)
        d.rectangle((19, 15, 21, 17), fill=0); d.rectangle((23, 11, 25, 13), fill=0)
    return im


@lru_cache(None)
def _block(kind, a8, gold, col=None):
    """56x56 data tile. a8: 0 fresh .. 8 old and dusty. col: base colour override (e.g. red = locked by ransomware)."""
    u = a8 / 8
    L = Layer(58, 58); base = col if col else (GOLD if gold else mix(TEAL, OLD, u))
    im = Image.new("1", (56, 56)); ImageDraw.Draw(im).rounded_rectangle((0, 0, 55, 55), 6, fill=1); m = np.asarray(im)
    n = np.zeros((56, 56, 3), np.float32); n[..., 2] = 1
    for k in range(5):
        v = 1.1 - k * .18
        n[k:56 - k, k, 0] = -v; n[k:56 - k, 55 - k, 0] = v; n[k, k:56 - k, 1] = -v; n[55 - k, k:56 - k, 1] = v
    tex = 0.9 + 0.2 * noise(56, 56, 5, len(kind))
    L._put(1, 1, m, np.asarray(base, np.float32) * tex[..., None], n)
    L.rect(8, 8, 50, 50, mix(base, INK, .42), bevel=-3)
    for x, y in ((5, 5), (52, 5), (5, 52), (52, 52)):
        L.ell(x + .5, y + .5, 1.6, 1.6, mix(base, CREAM, .5), edge=0)
    ic = np.asarray(icon(kind))
    L.stamp(15, 16, ic, INK); L.stamp(14, 14, ic, mix(CREAM, (176, 170, 180), u), em=.45 * (1 - u))
    if u > 0:
        d = noise(58, 58, 3, 5); top = np.linspace(1, 0, 58)[:, None]
        dm = L.m & (d * .7 + top * .5 > 1.15 - .33 * u); L.rgb[dm] = L.rgb[dm] * .4 + np.array((196, 190, 200)) * .6
        if u > .6:  # cobweb in the corner
            im = Image.new("1", (58, 58)); q = ImageDraw.Draw(im)
            for a in (0, 22, 45, 68, 90):
                q.line((56, 2, 56 - 24 * math.cos(math.radians(a)), 2 + 24 * math.sin(math.radians(a))), fill=1)
            for r in (10, 18):
                pts = [(56 - r * math.cos(math.radians(a)), 2 + r * math.sin(math.radians(a))) for a in (0, 22, 45, 68, 90)]; q.line(pts, fill=1)
            L.stamp(0, 0, np.asarray(im) & L.m, (222, 218, 228))
    return L.outline()


def block(L, kind, cx, cy, old=0.0, gold=False, col=None):
    L.blit(_block(kind, int(round(old * 8)), gold, col), cx - 29, cy - 29)


def plate(L, s, cx, y, c=CREAM, base=WOOD_D, w=None, em=.5, f="small"):
    m = tmask(s, f); w = w or m.shape[1] + 18
    L.rect(cx - w / 2 - 1, y - 1, cx + w / 2 + 1, y + 23, INK)
    L.rect(cx - w / 2, y, cx + w / 2, y + 22, base, bevel=3)
    L.text(s, cx, y + 11 - m.shape[0] // 2, f, c, em=em)


def hero(t, walk=None, hold=None, reach=None, look=0.0, face=1, mood="calm", bob=0.0):
    """Layer 150x170, feet at (75, 160). walk: phase or None. hold: list of (kind, old, gold) carried in front.
    reach: hand target relative to the feet (x forward, y up negative). mood: calm / happy / tired / scared."""
    L = Layer(150, 170); fx, fy = 75, 160
    tired = mood == "tired"
    lean = 5 if tired else (4 if walk is not None else 0)
    if walk is not None:
        a = math.sin(walk); b = math.cos(walk); by = -abs(b) * 3 + 1
        feet = [(a * 15, max(0, b) * 8), (-a * 15, max(0, -b) * 8)]
    else:
        by = math.sin(t * 2.6) * 1.2; feet = [(7, 0), (-7, 0)]
    by += bob + (4 if tired else 0)
    P = lambda x, y: (fx + x, fy + y)
    hip = by - 36; sho = by - 60; hx = lean * .5
    # cape-scarf tail behind
    w = math.sin(t * 5) * 3 + (-10 if walk is not None else 0)
    L.cap(*P(hx - 8, sho - 4), *P(hx - 24 + w * .6, sho + 6), 5, 5, (54, 190, 206)); L.cap(*P(hx - 24 + w * .6, sho + 6), *P(hx - 32 + w, sho + 18 - abs(w) * .7), 5, 3, (54, 190, 206))
    if hold:
        hf, hn = (24, by - 40), (26, by - 24)
    elif reach:
        hf, hn = reach, (reach[0] - 7, reach[1] + 3)
    elif mood == "happy":
        k = math.sin(t * 9) * 3; hf, hn = (22, by - 98 + k), (-24, by - 96 - k)
    elif mood == "scared":
        hf, hn = (17, by - 58), (7, by - 56)
    elif walk is not None:
        hf, hn = (hx - math.sin(walk) * 17, by - 36), (hx + math.sin(walk) * 17, by - 36)
    else:
        hf, hn = (17, by - 34), (-15, by - 34)
    def arm(sx, hand, c):
        s = P(sx, sho + 3); h = P(*hand)
        mx, my = (s[0] + h[0]) / 2 - 2, (s[1] + h[1]) / 2 + (5 if hand[1] > sho else 0)
        L.cap(*s, mx, my, 6, 5.5, c); L.cap(mx, my, *h, 5.5, 4.5, c); L.ell(*h, 5.5, 5.5, SKIN)
    arm(hx + 9, hf, mix(TUNIC, INK, .2))
    for i in (1, 0):  # legs, far one darker
        px, up = feet[i]; c = mix(PANTS, INK, .3 * i); bc = mix(BOOT, INK, .3 * i)
        k = P((px + hx) * .5 + 3, (hip - up) * .5 - 2)
        L.cap(*P(hx + (4 if i == 0 else -4), hip), *k, 8, 6.5, c); L.cap(*k, *P(px, -9 - up), 6.5, 6, bc)
        L.ell(*P(px + 4, -5 - up), 11, 6, bc); L.rect(fx + px - 6, fy - 17 - up, fx + px + 7, fy - 14 - up, mix(bc, CREAM, .35))
    # satchel, body, belt
    L.poly([P(hx - 14, hip + 11), P(hx + 15, hip + 11), P(hx + 12, hip - 10), P(hx - 11, hip - 10)], TUNIC, n=(0, .35, 1), edge=.35)
    L.cap(*P(hx, hip - 2), *P(hx + lean * .4, sho + 2), 14, 12, TUNIC)
    for k in (-7, 1, 8):
        L.cap(*P(hx + k, hip + 9), *P(hx + k * .8, hip + 1), .8, .8, mix(TUNIC, INK, .45), edge=0)
    L.rect(fx + hx - 14, fy + hip - 6, fx + hx + 15, fy + hip - 1, (98, 58, 40), bevel=1); L.rect(fx + hx + 1, fy + hip - 7, fx + hx + 8, fy + hip, GOLD, bevel=1)
    L.cap(*P(hx + 9, sho), *P(hx - 13, hip - 4), 1.6, 1.6, (98, 58, 40), edge=0)
    L.rect(fx + hx - 25, fy + hip - 10, fx + hx - 7, fy + hip + 6, (110, 70, 48), bevel=3, edge=.4)
    g = .8 + .2 * math.sin(t * 4); L.rect(fx + hx - 19, fy + hip - 5, fx + hx - 13, fy + hip + 1, mix((30, 120, 140), CYAN, g), em=.9)
    # head
    cx, cy = hx + lean * .8 + 1, by - 85 + (3 if tired else 0)
    L.cap(*P(hx + 1, sho - 1), *P(cx, sho - 5), 11, 10, (62, 206, 220))
    L.ell(*P(cx - 5, cy - 1), 23, 22, mix(HAIR, INK, .15))
    L.ell(*P(cx + 2, cy + 3), 20, 18.5, SKIN, flat=.25)
    L.ell(*P(cx - 10, cy + 5), 4.5, 5.5, mix(SKIN, HAIR, .2))
    L.ell(*P(cx - 1, cy - 12), 23, 12.5, HAIR)
    for a, b_, c_, d_ in ((-15, -17, -25, -15), (-6, -21, -13, -27), (5, -21, 6, -29), (14, -16, 22, -22)):  # tufts
        L.cap(*P(cx + a, cy + b_), *P(cx + c_, cy + d_), 7, 2, HAIR, edge=.18)
    L.ell(*P(cx - 2, cy - 14), 19, 9, HAIR, edge=0)
    for a, l in ((-12, 5), (-4, 8), (5, 6), (13, 8)):  # fringe
        L.cap(*P(cx + a, cy - 9), *P(cx + a + 4, cy - 9 + l), 5, 1.5, mix(HAIR, (255, 200, 130), .12), edge=.18)
    ex, ey = cx + 5 + (1 if walk is not None else 0), cy + 1 - look * 3
    blink = (t % 2.9) > 2.78
    for d in (0, 11):
        x, y = P(ex + d - 1, ey + 1); x, y = int(x), int(y)
        if blink or (mood == "happy"):
            L.rect(x, y + 3, x + 5, y + 5, INK)
        elif tired:
            L.rect(x, y + 3, x + 4, y + 7, INK); L.rect(x - 1, y + 2, x + 5, y + 3, INK)
        else:
            k = 1 if mood == "scared" else 0
            L.rect(x, y - k, x + 4, y + 8 + k, INK); L.rect(x + 1, y + 1 - k, x + 3, y + 3 - k, (255, 255, 255), em=.5)
    x, y = P(ex + 6, cy + 13); x, y = int(x), int(y)
    if mood == "happy":
        L.rect(x - 3, y - 2, x + 5, y + 2, (150, 50, 60))
    elif mood in ("scared", "tired"):
        L.rect(x - 1, y - 1, x + 3, y + 2, (120, 50, 60))
    else:
        L.rect(x - 2, y, x + 4, y + 1, (150, 80, 70))
    for d in (-4, 9):
        L.ell(*P(ex + d, cy + 10), 3, 1.8, (240, 150, 125), edge=0, flat=1)
    L.em[L.m] = np.maximum(L.em[L.m], .16)  # small fill so the hero always reads
    if hold:
        for i, h in enumerate(hold):
            k, o, g = h[:3]; b = _block(k, int(o * 8), g, h[3] if len(h) > 3 else None); b = b if face > 0 else b.copy().flip()  # icon stays readable after the mirror
            L.blit(b, fx + 44 - 29, fy + by - 38 - 29 - 56 * i)
        hn = (24, by - 14)
    arm(hx - 6, hn, TUNIC)
    L.outline()
    return L if face > 0 else L.flip()


def put_hero(L, x, y, lay):
    """Feet at x, y with a contact shadow."""
    a = np.ones((14, 76), np.float32); yy, xx = np.mgrid[0:14, 0:76]
    d = ((xx - 38) / 36) ** 2 + ((yy - 7) / 6.5) ** 2
    a[d < 1] = .62; a[d < .5] = .45
    L.shade(round(x) - 38, y - 8, round(x) + 38, y + 6, a)
    L.blit(lay, x - 75, y - 160)


def lantern(L, x, y, c, top=0):
    L.rect(x - 1, top, x + 1, y - 18, (70, 56, 60)); L.poly([(x - 11, y - 10), (x + 11, y - 10), (x + 4, y - 19), (x - 4, y - 19)], (96, 76, 72), n=(0, -.5, 1), edge=.3)
    L.rect(x - 9, y - 10, x + 9, y + 12, mix(c, (255, 255, 255), .45), em=1); L.ell(x, y + 2, 4, 7, (255, 255, 240), em=1, edge=0)
    for d in (-9, 0, 8):
        L.rect(x + d, y - 10, x + d + 1, y + 12, (82, 62, 62))
    L.rect(x - 11, y + 12, x + 11, y + 16, (96, 76, 72), bevel=1)


def wood(h, w, seed, vertical=False):
    g = noise(h, w, 2, seed, (10, 1) if vertical else (1, 12)); f = noise(h, w, 14, seed + 1)
    return .78 + .3 * g + .14 * f


def room(w, floor):
    """Stone wall, ceiling beam, wainscot and plank floor with real surface relief."""
    r = np.random.default_rng(7); L = Layer(w, H, (150, 132, 128))
    hgt = noise(floor, w, 4, 1) * 1.2 + noise(floor, w, 14, 2) * 2
    y, row = 24, 0
    while y < floor:
        h = 26; x = -int(r.integers(0, 30)) - (row % 2) * 24
        while x < w:
            bw = int(r.integers(42, 66)); a, b = max(0, x), min(w, x + bw)
            if b > a:
                tone = r.normal(1, .055); tint = np.array((1 + r.normal(0, .025), 1, 1 + r.normal(0, .03)))
                L.rgb[y:min(floor, y + h), a:b] *= tone * tint
                L.rgb[y:min(floor, y + 2), a:b] *= .62; L.rgb[y:floor, a:min(b, a + 2)][:h] *= .62
                hgt[y:min(floor, y + 2), a:b] -= 2; hgt[y:min(floor, y + h), a:min(b, a + 2)] -= 2
            x += bw
        y += h; row += 1
    L.rgb[:floor] *= (.86 + .28 * noise(floor, w, 9, 4))[..., None]
    L.bump(0, 0, w, floor, hgt, .42)
    # ceiling beam and baseboard
    L.rect(0, 0, w, 30, WOOD_D, bevel=4, tex=wood(30, w, 9))
    L.shade(0, 30, w, 70, np.repeat(np.linspace(.5, 1, 40, dtype=np.float32)[:, None], w, 1))
    L.rect(0, floor - 26, w, floor, WOOD_D, bevel=3, tex=wood(26, w, 11)); L.rect(0, floor - 21, w, floor - 19, mix(WOOD_D, INK, .4))
    # planks get wider towards the viewer
    y = floor; k = 0
    while y < H:
        h = 9 + k * 5; e = min(H, y + h)
        L.rect(0, y, w, y + h, WOOD, tex=wood(h, w, 20 + k)); L.rgb[y:min(H, y + 2)] *= .55
        x = int(r.integers(0, 120))
        while x < w:
            L.rgb[y:e, x:x + 2] *= .6; L.rgb[y:e, x + 2:] *= r.normal(1, .05); x += int(r.integers(110, 190))
        L.bump(0, y, w, e, noise(e - y, w, 2, 40 + k, (1, 8)) * 1.2, .35) if e - y > 1 else None
        y += h; k += 1
    L.n[floor:, :, 1] -= .55
    L.shade(0, floor, w, floor + 16, np.repeat(np.linspace(.55, 1, 16, dtype=np.float32)[:, None], w, 1))
    return L


def cast(L, x0, y0, x1, y1, r=16, k=.5):
    """Soft shadow of a furniture box on the wall."""
    h, w = y1 - y0 + 2 * r, x1 - x0 + 2 * r
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    dx = np.maximum(np.maximum(r - xx, xx - (w - r)), 0); dy = np.maximum(np.maximum(r - yy, yy - (h - r)), 0)
    a = 1 - k * np.clip(1 - np.hypot(dx, dy) / r, 0, 1)
    L.shade(x0 - r, y0 - r, x1 + r, y1 + r, a)


def caption(out, s, u=1.0, step=None, c=CREAM):
    """The one headline on screen. Always the same place, never two at once. out: rgb frame."""
    if u <= 0:
        return
    m = tmask(s, "big"); h = 46; bw = 40 if step else 0; w = m.shape[1] + 30 + bw
    y0 = 98 + int(round((1 - u) * -14)); x0 = (W - w) // 2
    y, x = np.mgrid[0:h, 0:w]; keep = u * 1.001 > BT[y0:y0 + h, x0:x0 + w]
    box = np.empty((h, w, 3), np.float32); box[:] = (30, 24, 44); box[:2] = box[-2:] = box[:, :2] = box[:, -2:] = (96, 80, 112)
    keep[0, 0] = keep[0, -1] = keep[-1, 0] = keep[-1, -1] = False
    if step:
        box[2:-2, 2:bw] = GOLD; n = tmask(step, "big"); a, b = (h - n.shape[0]) // 2, 2 + (bw - n.shape[1]) // 2
        box[a:a + n.shape[0], b:b + n.shape[1]][n] = INK
    a, b = (h - m.shape[0]) // 2, bw + 15
    box[a + 2:a + 2 + m.shape[0], b + 2:b + 2 + m.shape[1]][m] = (10, 8, 16)
    box[a:a + m.shape[0], b:b + m.shape[1]][m] = c
    out[y0:y0 + h, x0:x0 + w][keep] = box[keep]
