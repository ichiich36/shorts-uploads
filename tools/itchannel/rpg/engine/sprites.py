"""Hand-placed pixel sprites (1px ink outline added automatically, 3-tone stepped shading)."""
import numpy as np
from px import *


def spr2(rows):
    """Sprite art at 2x pixel scale with a 1px ink outline."""
    return outline(np.kron(parse(rows), np.ones((2, 2), np.uint8)))


HERO_TOP = [
    "....dddd........",
    "...ddddddd......",
    "..ddddddddd.....",
    "..dddaaaaad.....",
    "..ddaaaaKaa.....",
    "...daaaaaaa.....",
    "....aaaaa.......",
    "...LLEEEEE......",
    "..LLEEEEEEcc....",
    "..aLEEEEeCCCc...",
    "..aEEEEeeCPCc...",
    "...EEEEeeCCCc...",
    "...ddddddcc.....",
]
LEGS = {
    "idle": ["...NNNNNN.......",
             "...NN..NN.......",
             "...NN..NN.......",
             "...sS..sS.......",
             "..ssS.ssSS......"],
    "r0": ["...NNNNNN.......",
           "..NN....NN......",
           ".NN......NN.....",
           ".sS.......sS....",
           "ssS.......ssSS.."],
    "r1": ["...NNNNNN.......",
           "....NNNNN.......",
           "....NNNN........",
           "....sSS.........",
           "...ssSSS........"],
}
HERO = {k: spr2(HERO_TOP + v) for k, v in LEGS.items()}
HERO["r2"] = HERO["r0"]; HERO["r3"] = HERO["r1"]
# arms raised (item get / banner) pose
_up = ["." * 16, "." * 16] + HERO_TOP + LEGS["idle"]
_up = [list(r.ljust(16, ".")) for r in _up]
_up[0][1] = _up[0][11] = "a"; _up[1][1] = _up[1][11] = "a"
for r in range(2, 11):
    for x, c in ((1, "L"), (11, "E")):
        if _up[r][x] == ".":
            _up[r][x] = c
_up = ["".join(r) for r in _up]
HERO["up"] = spr2(_up)


def hero_frame(t, running):
    if not running:
        return HERO["idle"], 0
    f = int(t * 8) % 4
    return HERO["r%d" % f], (-2 if f in (0, 2) else 0)


ELDER = spr2([
    "......SSSS......",
    ".....SSSSSS.....",
    "....SSSSSSSS....",
    "....SsaaaaaS....",
    "....SaaKaKaS....",
    "....SaPPPPaS..C.",
    "...SSPPPPPPSS.d.",
    "..SSSSPPPPSSSSd.",
    "..SSSSSPPSSSssa.",
    "..SSSSSSSSSSssd.",
    "..lSSSSSSSSsssd.",
    "..lSSSSSSSSsss d".replace(" ", "."),
    "..lSSSSSSSSsssd.",
    "..lSSSSSSSSsssd.",
    "..lSSSSSSSSsssd.",
    "..SSSSSSSSSsssd.",
    "..sssssssssss.d.",
    "...KK...KK....d.",
])

MAGE = spr2([
    ".....M......",
    "....MMM.....",
    "...MMMMm....",
    "..MMMMMMm...",
    ".mmmmmmmmm..",
    "...aaaaa....",
    "...aKaKa....",
    "...aaaaa....",
    "..MMMMMMm...",
    ".MMMMMMMmm.C",
    "aMMMMMMMmmCC",
    "..MMMMMMm.cc",
    "..mmmmmmm...",
])
COURIER = spr2([
    "...ddddd....",
    "..ddddddd...",
    "..daaaaad...",
    "..aaKaKaa...",
    "...aaaaa....",
    "..GGGGGGECE.",
    ".GGGGGGgEEE.",
    "aGGGGGGgCEC.",
    "..GGGGGg EEE".replace(" ", "."),
    "..ggggggg...",
    "..dd...dd...",
])
ROGUE = spr2([
    "...VVVVV....",
    "..VVVVVVV...",
    ".VVvvvvvVV..",
    ".VvaKaKavV..",
    ".VvaaaaavV..",
    "..VvvvvvV...",
    "..VVVVVVvl.l",
    ".aVVVVVVvlll",
    "..VVVVVVv.l.",
    "..vvvvvvv...",
    "..vv...vv...",
])

PAINT = spr2([
    "..SSSSSS..",
    ".sllllllS.",
    ".PMMMMMMP.",
    ".PMMMMMmP.",
    ".PMMMMMmP.",
    ".PPPPPPPP.",
    "..PPPPPP..",
])
TILE = spr2([
    "PPPPPPPPPP",
    "PNNNNNNPNP",
    "PNNNNNNNNP",
    "PNNNNENNNP",
    "PNNNEEENNP",
    "PNNEEEEENP",
    "PEEEEEEEEP",
    "PPPPPPPPPP",
])
GEAR = spr2([
    "...ll...",
    ".l.ll.l.",
    "..llll..",
    "lllvvlll",
    "lllvvlll",
    "..llll..",
    ".l.ll.l.",
    "...ll...",
])
SCROLL = spr2([
    "dd..........dd",
    "dPPPPPPPPPPPPd",
    "dPCCCCCCCCPPPd",
    "dPPPPPPPPPPPPd",
    "dPCCCCCCPPPPPd",
    "dPPPPPPPPPPPPd",
    "dd..........dd",
])
CHECK = spr2([
    ".......C",
    "......CC",
    "C....CC.",
    "CC..CC..",
    ".CCCC...",
    "..CC....",
])
NOTE = spr2([
    "..CCC",
    "..C.C",
    "..C..",
    "CCC..",
    "CCC..",
])
FLAG = spr2([
    "CCCCCC",
    "CCCCC.",
    "CCCC..",
    "CCCCC.",
    "CCCCCC",
])


def pine(h, main=EMER, light=EMER_L, dark=EMER_D, trunk=AMBER_D):
    """Procedural 3-tier pine with stepped shading."""
    w = h * 2 // 3 | 1
    a = np.full((h, w), T, np.uint8)
    c = w // 2
    tiers = 3
    th = (h - 3) // tiers
    for i in range(tiers):
        top = i * th * 2 // 3
        for r in range(th + 2):
            y = top + r
            if y >= h - 3:
                break
            half = int((r + 1) * (c * (0.55 + 0.45 * i / 2)) / (th + 2)) + 1
            for x in range(c - half, c + half + 1):
                if 0 <= x < w:
                    a[y, x] = light if x < c - half * 0.4 else (dark if x > c + half * 0.3 else main)
    for y in range(h - 1, -1, -1):
        if (a[y, c - 1:c + 1] != T).all():
            break
        a[y, c - 1:c + 1] = trunk
    return outline(a)


PINES = {h: pine(h) for h in (28, 36, 44, 58, 70)}
DARKPINES = {h: pine(h, EMER_D, EMER, INK, INK) for h in (90, 120)}
