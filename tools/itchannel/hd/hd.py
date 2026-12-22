"""HD pixel engine: every pixel carries colour + surface normal, lamps light the scene per frame, light is quantised
with a 4x4 Bayer pattern so it still reads as pixel art. Native 360x640, shown x3 at 1080x1920."""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H = 360, 640
FD = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fonts")
FONT = {"big": ImageFont.truetype(FD + "/PressStart2P-Regular.ttf", 24),
        "mid": ImageFont.truetype(FD + "/PressStart2P-Regular.ttf", 16),
        "small": ImageFont.truetype(FD + "/Silkscreen-Bold.ttf", 16)}
BAYER = ((np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) + 0.5) / 16).astype(np.float32)
BT = np.tile(BAYER, (H // 4, W // 4))
INK = (18, 14, 28)


def ease(u):
    u = min(1.0, max(0.0, u)); return u * u * (3 - 2 * u)


def seg(t, a, b):
    return ease((t - a) / (b - a))


def lerp(a, b, u):
    return a + (b - a) * u


def mix(c, d, u):
    return tuple(lerp(a, b, u) for a, b in zip(c, d))


def noise(h, w, cell, seed, stretch=(1, 1)):
    """Smooth value noise 0..1."""
    r = np.random.default_rng(seed)
    gh, gw = int(h / (cell * stretch[0])) + 2, int(w / (cell * stretch[1])) + 2
    im = Image.fromarray((r.random((gh, gw)) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
    return np.asarray(im, np.float32) / 255


class Layer:
    """rgb albedo, normal, emission (0 = lit by lamps, 1 = glows by itself), occlusion, mask."""
    def __init__(s, w, h, fill=None):
        s.w, s.h = w, h
        s.rgb = np.zeros((h, w, 3), np.float32)
        s.n = np.zeros((h, w, 3), np.float32); s.n[..., 2] = 1
        s.em = np.zeros((h, w), np.float32)
        s.ao = np.ones((h, w), np.float32)
        s.m = np.zeros((h, w), bool)
        if fill is not None:
            s.rgb[:] = fill; s.m[:] = True

    def copy(s):
        o = Layer.__new__(Layer); o.w, o.h = s.w, s.h
        for k in ("rgb", "n", "em", "ao", "m"):
            setattr(o, k, getattr(s, k).copy())
        return o

    def crop(s, x, w):
        o = Layer.__new__(Layer); o.w, o.h = w, s.h
        for k in ("rgb", "n", "em", "ao", "m"):
            setattr(o, k, getattr(s, k)[:, x:x + w].copy())
        return o

    def _put(s, y0, x0, m, rgb, n=None, em=0.0, edge=0.0):
        """Write masked pixels. m, rgb, n are arrays of the box starting at (y0, x0)."""
        h, w = m.shape
        a, b, c, d = max(0, y0), min(s.h, y0 + h), max(0, x0), min(s.w, x0 + w)
        if a >= b or c >= d:
            return
        sl = (slice(a - y0, b - y0), slice(c - x0, d - x0)); mm = m[sl]
        col = np.broadcast_to(np.asarray(rgb, np.float32), (h, w, 3))
        if edge:  # darker rim separates neighbouring parts
            p = np.pad(m, 1); inner = p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]
            col = np.where((m & ~inner)[..., None], col * (1 - edge), col)
        s.rgb[a:b, c:d][mm] = col[sl][mm]
        s.n[a:b, c:d][mm] = (0, 0, 1) if n is None else n[sl][mm]
        s.em[a:b, c:d][mm] = em
        s.ao[a:b, c:d][mm] = 1
        s.m[a:b, c:d][mm] = True

    def rect(s, x0, y0, x1, y1, c, bevel=0, em=0.0, tex=None, edge=0.0):
        x0, y0, x1, y1 = (int(round(v)) for v in (x0, y0, x1, y1))
        h, w = y1 - y0, x1 - x0
        if h <= 0 or w <= 0:
            return
        n = np.zeros((h, w, 3), np.float32); n[..., 2] = 1
        for k in range(abs(bevel)):
            v = 0.9 * np.sign(bevel) * (1 - k / abs(bevel) * 0.6)
            n[k:h - k, k, 0] = -v; n[k:h - k, w - 1 - k, 0] = v
            n[k, k:w - k, 1] = -v; n[h - 1 - k, k:w - k, 1] = v
        rgb = np.broadcast_to(np.asarray(c, np.float32), (h, w, 3))
        if tex is not None:
            rgb = rgb * tex[:h, :w, None]
        s._put(y0, x0, np.ones((h, w), bool), rgb, n, em, edge)

    def ell(s, cx, cy, rx, ry, c, em=0.0, edge=0.35, flat=0.0):
        x0, y0 = int(np.floor(cx - rx)), int(np.floor(cy - ry))
        h, w = int(np.ceil(2 * ry)) + 2, int(np.ceil(2 * rx)) + 2
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
        u, v = (xx + x0 + .5 - cx) / rx, (yy + y0 + .5 - cy) / ry
        d = u * u + v * v
        z = np.sqrt(np.clip(1 - d, 0, 1)) + flat
        s._put(y0, x0, d <= 1, c, np.stack([u, v, z], -1), em, edge)

    def cap(s, x0, y0, x1, y1, r0, r1, c, em=0.0, edge=0.35):
        """Tapered capsule (limbs)."""
        r = max(r0, r1); bx, by = int(min(x0, x1) - r - 1), int(min(y0, y1) - r - 1)
        w, h = int(max(x0, x1) + r + 2) - bx, int(max(y0, y1) + r + 2) - by
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); xx += bx + .5; yy += by + .5
        dx, dy = x1 - x0, y1 - y0; L = dx * dx + dy * dy + 1e-6
        u = np.clip(((xx - x0) * dx + (yy - y0) * dy) / L, 0, 1)
        rr = r0 + (r1 - r0) * u
        nx, ny = (xx - x0 - u * dx) / rr, (yy - y0 - u * dy) / rr
        d = nx * nx + ny * ny
        s._put(by, bx, d <= 1, c, np.stack([nx, ny, np.sqrt(np.clip(1 - d, 0, 1)) + .1], -1), em, edge)

    def poly(s, pts, c, n=(0, 0, 1), em=0.0, edge=0.0):
        xs, ys = [p[0] for p in pts], [p[1] for p in pts]
        x0, y0 = int(np.floor(min(xs))), int(np.floor(min(ys)))
        im = Image.new("1", (int(max(xs)) - x0 + 2, int(max(ys)) - y0 + 2))
        ImageDraw.Draw(im).polygon([(x - x0, y - y0) for x, y in pts], fill=1)
        m = np.asarray(im); s._put(y0, x0, m, c, np.broadcast_to(np.asarray(n, np.float32), m.shape + (3,)), em, edge)

    def stamp(s, x, y, im, c, em=0.0):
        s._put(int(y), int(x), np.asarray(im) > 0, c, None, em)

    def text(s, str_, cx, y, f, c, em=0.0, shadow=None):
        m = tmask(str_, f); x = int(round(cx - m.shape[1] / 2))
        if shadow is not None:
            s.stamp(x + 2, y + 2, m, shadow, em)
        s.stamp(x, y, m, c, em)

    def outline(s, c=INK):
        p = np.pad(s.m, 1)
        o = (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]) & ~s.m
        s.rgb[o] = c; s.n[o] = (0, 0, 1); s.em[o] = 0; s.m |= o
        return s

    def flip(s):
        for k in ("rgb", "n", "em", "ao", "m"):
            setattr(s, k, getattr(s, k)[:, ::-1].copy())
        s.n[..., 0] *= -1
        return s

    def blit(s, o, x, y):
        x, y = int(round(x)), int(round(y))
        a, b, c, d = max(0, y), min(s.h, y + o.h), max(0, x), min(s.w, x + o.w)
        if a >= b or c >= d:
            return
        sl = (slice(a - y, b - y), slice(c - x, d - x)); m = o.m[sl]
        for k in ("rgb", "n", "em", "ao"):
            getattr(s, k)[a:b, c:d][m] = getattr(o, k)[sl][m]
        s.m[a:b, c:d][m] = True

    def bump(s, x0, y0, x1, y1, height, k=1.0):
        """Normals from a height map (stone, wood grain)."""
        gy, gx = np.gradient(height); r = s.n[y0:y1, x0:x1]
        r[..., 0] -= gx * k; r[..., 1] -= gy * k

    def shade(s, x0, y0, x1, y1, a):
        """Soft occlusion: multiply ao inside a box by array or scalar."""
        x0, y0, x1, y1 = (int(v) for v in (x0, y0, x1, y1))
        X0, Y0, X1, Y1 = max(0, x0), max(0, y0), min(s.w, x1), min(s.h, y1)
        if X0 < X1 and Y0 < Y1:
            s.ao[Y0:Y1, X0:X1] *= a if np.isscalar(a) else a[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0]


_tm = {}


def tmask(t, f):
    if (t, f) not in _tm:
        b = FONT[f].getbbox(t); im = Image.new("1", (b[2] - b[0], b[3] - b[1]))
        d = ImageDraw.Draw(im); d.fontmode = "1"; d.text((-b[0], -b[1]), t, 1, font=FONT[f])
        _tm[(t, f)] = np.asarray(im)
    return _tm[(t, f)]


YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)


def light(L, lamps, ambient, levels=9):
    """lamps: (x, y, z, (r, g, b), strength, radius)."""
    n = L.n / np.sqrt((L.n ** 2).sum(-1, keepdims=True) + 1e-6)
    acc = np.empty((H, W, 3), np.float32); acc[:] = ambient
    for x, y, z, c, k, rad in lamps:
        if k <= 0.01:
            continue
        dx, dy = x - XX, y - YY
        d2 = dx * dx + dy * dy + z * z
        dif = np.clip((n[..., 0] * dx + n[..., 1] * dy + n[..., 2] * z) / np.sqrt(d2), 0, 1)
        a = k * dif / (1 + d2 / (rad * rad)) ** 1.5
        for i in range(3):
            acc[..., i] += a * c[i]
    acc *= L.ao[..., None]
    lum = acc.max(-1)
    q = np.floor(np.sqrt(np.clip(lum, 0, 1.9)) * levels + BT * .9) / levels
    acc *= (q * q / np.maximum(lum, 1e-4))[..., None]
    e = L.em[..., None]
    return L.rgb * (acc * (1 - e) + e)


def add_glow(out, x, y, r, c, k):
    """Dithered halo around a lamp."""
    x0, y0, x1, y1 = max(0, int(x - r)), max(0, int(y - r)), min(W, int(x + r)), min(H, int(y + r))
    if x0 >= x1 or y0 >= y1:
        return
    d = np.hypot(XX[y0:y1, x0:x1] - x, YY[y0:y1, x0:x1] - y) / r
    a = np.clip(1 - d, 0, 1) ** 2 * k
    a = np.floor(a * 8 + BT[y0:y1, x0:x1]) / 8
    out[y0:y1, x0:x1] += a[..., None] * np.asarray(c, np.float32)
