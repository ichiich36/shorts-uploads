"""Low-res indexed framebuffer toolkit: palette, 4x4 Bayer dithering, pixel fonts, sprites, RPG windows."""
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import os

W, H = 360, 640
HERE = os.path.dirname(os.path.abspath(__file__))
FONTDIR = os.path.join(HERE, "fonts") if os.path.isdir(os.path.join(HERE, "fonts")) else os.path.join(HERE, "..", "fonts")

PAL_HEX = ["#050508", "#0d1321", "#3e5c76", "#f0ebd8", "#00f0ff", "#f4a261", "#2d6a4f", "#52b788",
           "#1b4332", "#b5651d", "#0b6e7a", "#e0409a", "#8a1f5c", "#ffd166", "#b8892a", "#9d4edd",
           "#5a189a", "#24384a", "#748cab"]
(INK, NAVY, SLATE, CREAM, CYAN, AMBER, EMER, EMER_L, EMER_D, AMBER_D, CYAN_D,
 MAG, MAG_D, GOLD, GOLD_D, VIO, VIO_D, SLATE_D, SLATE_L) = range(19)
T = 255  # transparent
PAL = np.array([[int(h[i:i + 2], 16) for i in (1, 3, 5)] for h in PAL_HEX], np.uint8)
LUT = np.zeros((256, 3), np.uint8); LUT[:len(PAL)] = PAL

BAYER = (np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) + 0.5) / 16.0
BT = np.tile(BAYER, (H // 4, W // 4))
YY, XX = np.mgrid[0:H, 0:W]


def new(c=NAVY):
    return np.full((H, W), c, np.uint8)


def to_rgb(fb):
    return LUT[fb]


def _clip(x0, y0, x1, y1):
    return max(0, x0), max(0, y0), min(W, x1), min(H, y1)


def rect(fb, x0, y0, x1, y1, c):
    a, b, cc, d = _clip(int(x0), int(y0), int(x1), int(y1))
    if a < cc and b < d:
        fb[b:d, a:cc] = c


def drect(fb, x0, y0, x1, y1, ca, cb, t):
    """Fill rect: Bayer threshold picks cb where t > threshold. t: scalar or fn(yy, xx)->array."""
    a, b, cc, d = _clip(int(x0), int(y0), int(x1), int(y1))
    if a >= cc or b >= d:
        return
    tt = t(YY[b:d, a:cc], XX[b:d, a:cc]) if callable(t) else t
    fb[b:d, a:cc] = np.where(tt > BT[b:d, a:cc], cb, ca)


def dover(fb, x0, y0, x1, y1, c, t, only=None):
    """Overlay colour c through the Bayer pattern (light / fog / glow). only: restrict to these base colours."""
    a, b, cc, d = _clip(int(x0), int(y0), int(x1), int(y1))
    if a >= cc or b >= d:
        return
    tt = t(YY[b:d, a:cc], XX[b:d, a:cc]) if callable(t) else t
    m = tt > BT[b:d, a:cc]
    reg = fb[b:d, a:cc]
    if only is not None:
        m &= np.isin(reg, only)
    reg[m] = c


def glow(fb, cx, cy, r, c, amt=1.0, only=None, core=0.0):
    def f(yy, xx):
        dd = np.hypot(yy - cy, xx - cx) / r
        return np.clip((1 - dd) * amt + core * (dd < 0.35), 0, 1)
    dover(fb, cx - r, cy - r, cx + r + 1, cy + r + 1, c, f, only)


def mosaic(fb, b):
    b = int(b)
    if b <= 1:
        return fb
    ys = (np.arange(H) // b) * b
    xs = (np.arange(W) // b) * b
    return fb[ys][:, xs]


# ---------------- fonts ----------------
FONTS = {"ps": ImageFont.truetype(os.path.join(FONTDIR, "PressStart2P-Regular.ttf"), 24),
         "ss": ImageFont.truetype(os.path.join(FONTDIR, "Silkscreen-Regular.ttf"), 16),
         "ssb": ImageFont.truetype(os.path.join(FONTDIR, "Silkscreen-Bold.ttf"), 16)}
_tc = {}


def tmask(s, f):
    k = (s, f)
    if k not in _tc:
        font = FONTS[f]
        x0, y0, x1, y1 = font.getbbox(s)
        im = Image.new("L", (max(1, x1) + 2, max(1, y1) + 2), 0)
        d = ImageDraw.Draw(im)
        d.fontmode = "1"
        d.text((0, 0), s, font=font, fill=255)
        m = np.array(im) > 127
        rows = np.where(m.any(1))[0]
        top = 0 if f == "ps" else 0
        _tc[k] = m[top:] if len(rows) else m
    return _tc[k]


def tw(s, f="ps"):
    m = tmask(s, f)
    cols = np.where(m.any(0))[0]
    return int(cols[-1] + 1) if len(cols) else 0


def blitmask(fb, m, x, y, c):
    x, y = int(x), int(y)
    h, w = m.shape
    a, b, cc, d = _clip(x, y, x + w, y + h)
    if a >= cc or b >= d:
        return
    sub = m[b - y:d - y, a - x:cc - x]
    fb[b:d, a:cc][sub] = c


def text(fb, s, x, y, f="ps", c=CREAM, shadow=INK):
    if not s:
        return
    m = tmask(s, f)
    if shadow is not None:
        o = 3 if f == "ps" else 1
        blitmask(fb, m, x + o, y + o, shadow)
    blitmask(fb, m, x, y, c)


# ---------------- sprites ----------------
CH = {".": T, "K": INK, "N": NAVY, "S": SLATE, "P": CREAM, "C": CYAN, "c": CYAN_D, "a": AMBER, "d": AMBER_D,
      "E": EMER, "L": EMER_L, "e": EMER_D, "M": MAG, "m": MAG_D, "G": GOLD, "g": GOLD_D, "V": VIO, "v": VIO_D,
      "s": SLATE_D, "l": SLATE_L}


def parse(rows):
    w = max(len(r) for r in rows)
    return np.array([[CH[ch] for ch in r.ljust(w, ".")] for r in rows], np.uint8)


def outline(a):
    a2 = np.pad(a, 1, constant_values=T)
    m = a2 != T
    d = np.zeros_like(m)
    d[1:, :] |= m[:-1, :]; d[:-1, :] |= m[1:, :]; d[:, 1:] |= m[:, :-1]; d[:, :-1] |= m[:, 1:]
    a2[d & ~m] = INK
    return a2


def spr(rows, ol=True):
    a = parse(rows)
    return outline(a) if ol else a


def blit(fb, s, x, y, flip=False):
    x, y = int(x), int(y)
    if flip:
        s = s[:, ::-1]
    h, w = s.shape
    a, b, cc, d = _clip(x, y, x + w, y + h)
    if a >= cc or b >= d:
        return
    sub = s[b - y:d - y, a - x:cc - x]
    m = sub != T
    fb[b:d, a:cc][m] = sub[m]


# ---------------- UI windows ----------------
def window(fb, x, y, w, h, fill=NAVY, fill2=SLATE_D):
    """1px ink frame, 1px bevel (cream top-left, slate bottom-right), ink inner rule, dithered fill."""
    x, y, w, h = int(x), int(y), int(w), int(h)
    rect(fb, x, y, x + w, y + h, INK)
    rect(fb, x + 1, y + 1, x + w - 1, y + h - 1, SLATE)
    rect(fb, x + 1, y + 1, x + w - 1, y + 2, CREAM)
    rect(fb, x + 1, y + 1, x + 2, y + h - 1, CREAM)
    rect(fb, x + 2, y + 2, x + w - 1, y + 3, SLATE_L)
    rect(fb, x + 2, y + 2, x + 3, y + h - 1, SLATE_L)
    rect(fb, x + 3, y + 3, x + w - 3, y + h - 3, INK)
    y0 = y + 4
    drect(fb, x + 4, y + 4, x + w - 4, y + h - 4, fill, fill2,
          lambda yy, xx: np.clip((yy - y0) / max(1, h - 8) * 0.55, 0, 1))


ARROW = spr(["CCCCCCC", ".CCCCC.", "..CCC..", "...C..."])
FINGER = outline(np.kron(parse(["..PP........",
              ".PPPPPPPPPP.",
              "PPPPPPPPPPPP",
              "PPPPPPPllll.",
              "PPPPPPPP....",
              ".PPPPPPl....",
              "..llll......"]), np.ones((2, 2), np.uint8)))


def blink_arrow(fb, x, y, t):
    if int(t * 4) % 2 == 0:
        blit(fb, ARROW, x, y + (int(t * 8) % 2))
