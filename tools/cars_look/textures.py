"""Procedural, seamless PBR textures for the 'How Cars Work' 3D look (no stock files, so no licences).

    python3 textures.py        -> tex/<name>_c.jpg (colour), _n.jpg (normal, OpenGL y-up), _r.jpg (roughness)

Every noise field is filtered in the frequency domain, so all tiles repeat without a seam."""
import os

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'tex')
N = 1024
FONT = '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'


def noise(beta, seed, n=N, lo=1, hi=1e9, sx=1.0, sy=1.0):
    """periodic 1/f^beta noise, 0..1; sx/sy > 1 stretch it along x/y"""
    rng = np.random.default_rng(seed)
    f = np.hypot(np.fft.fftfreq(n)[:, None] * n * sy, np.fft.fftfreq(n)[None, :] * n * sx)
    amp = np.where((f >= lo) & (f <= hi), 1 / np.maximum(f, 1) ** beta, 0)
    v = np.fft.ifft2(np.fft.fft2(rng.standard_normal((n, n))) * amp).real
    a, b = np.percentile(v, (0.5, 99.5))
    return np.clip((v - a) / (b - a), 0, 1).astype(np.float32)


def cells(count, seed, n=N):
    """periodic Worley noise: distance to nearest, second nearest, id of the nearest point"""
    rng = np.random.default_rng(seed)
    p = rng.random((count, 2))
    tree = cKDTree(p, boxsize=1.0)
    g = (np.arange(n) + 0.5) / n
    q = np.stack(np.meshgrid(g, g), -1).reshape(-1, 2)
    d, i = tree.query(q, k=2, workers=-1)
    s = np.sqrt(count)
    return (d[:, 0] * s).reshape(n, n), (d[:, 1] * s).reshape(n, n), i[:, 0].reshape(n, n), rng


def normal(h, strength):
    """height field (0..1) -> tangent-space normal map"""
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * strength
    dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * strength
    v = np.stack([-dx, dy, np.ones_like(h)], -1)
    v /= np.linalg.norm(v, axis=-1, keepdims=True)
    return ((v * 0.5 + 0.5) * 255).astype(np.uint8)


def ramp(v, *stops):
    """piecewise linear colour ramp: stops = (position, (r, g, b))"""
    pos = [s[0] for s in stops]
    return np.stack([np.interp(v, pos, [s[1][c] for s in stops]) for c in range(3)], -1)


def smooth(a, b, x):
    x = np.clip((x - a) / (b - a), 0, 1)
    return x * x * (3 - 2 * x)


def save(name, col, h, strength, rough):
    os.makedirs(OUT, exist_ok=True)
    for suffix, arr in (('c', np.clip(col, 0, 255).astype(np.uint8)), ('n', normal(h, strength)),
                        ('r', np.clip(np.broadcast_to(rough, h.shape) * 255, 0, 255).astype(np.uint8))):
        Image.fromarray(arr).save(os.path.join(OUT, f'{name}_{suffix}.jpg'), quality=88)
    print(name)


def asphalt():
    d1, d2, idx, rng = cells(9000, 1)
    stone = smooth(0.02, 0.35, d2 - d1)
    tone = rng.random(9000)[idx]
    big = noise(1.6, 2)
    h = stone * (0.55 + 0.45 * tone)
    v = 46 + 34 * tone * stone + 22 * (big - 0.5)
    warm = (rng.random(9000)[idx] - 0.5) * 10
    col = np.stack([v + warm * 0.6, v, v + 3 - warm * 0.4], -1)
    save('asphalt', col, h, 2.4, 0.93 - 0.18 * stone * tone)
    # frost sits on top of the stones and in patches
    fr = smooth(0.35, 0.75, noise(1.3, 5) * 0.75 + 0.35 * h) * (0.55 + 0.45 * noise(0.5, 6))
    col = col * (1 - fr[..., None] * 0.8) + np.array([214, 226, 240]) * fr[..., None] * 0.8
    save('asphalt_frost', col, h + 0.2 * fr, 2.2, 0.82 - 0.25 * fr)


def snow():
    h = 0.75 * noise(2.1, 11) + 0.18 * noise(1.2, 12, lo=20) + 0.07 * noise(0.2, 13, lo=120)
    col = ramp(h, (0, (212, 224, 242)), (0.5, (234, 240, 249)), (1, (252, 253, 255)))
    save('snow', col, h, 9, 0.78 - 0.3 * (noise(0, 14) > 0.93))


def concrete():
    big, fine = noise(1.7, 21), noise(0.5, 22, lo=30)
    pits = smooth(0.80, 0.9, noise(0.9, 23, lo=40))
    v = 158 + 34 * (big - 0.5) + 20 * (fine - 0.5) - 45 * pits
    save('concrete', np.stack([v + 3, v, v - 6], -1), 0.4 * fine + 0.3 * big - 0.6 * pits, 2.0, 0.85 - 0.25 * smooth(0.55, 0.9, big))


def planks(name, seed, light, dark, rows, gap, strength, rough):
    """wood boards running along x"""
    y = np.arange(N)
    row = (y * rows // N)
    rng = np.random.default_rng(seed)
    g = noise(1.0, seed + 1, sx=14, sy=1)
    ring = noise(1.7, seed + 2, sx=9, sy=1)
    grain = np.zeros((N, N), np.float32)
    for r in range(rows):
        m = row == r
        s = int(rng.integers(N))
        grain[m] = (0.55 * (0.5 + 0.5 * np.sin(np.roll(ring, s, 1) * 46 + r * 2)) + 0.45 * np.roll(g, s, 1))[m]
    tone = (rng.random(rows) - 0.5)[row][:, None] * 26
    e = (y * rows / N) % 1
    edge = smooth(0, gap, np.minimum(e, 1 - e))[:, None]
    col = (np.array(dark) * (1 - grain[..., None]) + np.array(light) * grain[..., None] + tone[..., None]) * (0.25 + 0.75 * edge[..., None])
    save(name, col, 0.35 * grain + edge, strength, rough + 0.15 * (1 - grain))


def siding():
    """painted clapboards: each board leans out toward its lower edge"""
    rows = 8
    e = (np.arange(N) * rows / N) % 1
    lap = np.broadcast_to((e ** 0.9)[:, None], (N, N)) * smooth(0, 0.03, 1 - e)[:, None]
    g = noise(1.0, 41, sx=1, sy=1)
    grain = noise(0.8, 42, sx=1, sy=14)
    shade = 1 - 0.45 * smooth(0.10, 0, e)[:, None]
    v = (226 + 12 * (g - 0.5) + 10 * (grain - 0.5)) * shade
    save('siding', np.stack([v, v, v], -1), lap * 6 + 0.12 * grain, 1.4, 0.62)


def brick():
    rows, cols = 16, 8
    yy, xx = np.mgrid[0:N, 0:N] / N
    r = np.floor(yy * rows)
    x = (xx * cols + 0.5 * (r % 2)) % cols
    c = np.floor(x)
    fx, fy = x % 1, (yy * rows) % 1
    wob = (noise(1.0, 51, lo=8) - 0.5) * 0.05
    m = smooth(0.02, 0.07, np.minimum(fx, 1 - fx) * 2 + wob) * smooth(0.05, 0.16, np.minimum(fy, 1 - fy) * 2 + wob)
    rng = np.random.default_rng(52)
    tone = rng.random((rows, cols))[r.astype(int), c.astype(int)]
    g = noise(0.8, 53, lo=6)
    b = ramp(np.clip(tone * 0.8 + 0.2 * g, 0, 1), (0, (112, 52, 40)), (0.5, (150, 74, 54)), (1, (176, 100, 74))) * (0.8 + 0.35 * g[..., None])
    mo = np.array([176, 170, 160]) * (0.85 + 0.2 * g[..., None])
    save('brick', b * m[..., None] + mo * (1 - m[..., None]), m + 0.25 * g, 3.5, 0.88)


def rubber():
    g = noise(0.3, 61, lo=40)
    b = noise(1.5, 62)
    v = 30 + 10 * (g - 0.5) + 14 * smooth(0.5, 0.95, b)
    save('rubber', np.stack([v, v, v + 1.5], -1), g, 1.2, 0.80 - 0.12 * b)


def brushed():
    g = 0.7 * noise(0.35, 71, sx=60, sy=1) + 0.3 * noise(0.2, 72, sx=20, sy=1)
    b = noise(1.8, 73)
    v = 196 + 26 * (g - 0.5) + 12 * (b - 0.5)
    save('brushed', np.stack([v, v + 1, v + 4], -1), g, 0.7, 0.30 + 0.16 * g + 0.08 * b)


def leather():
    d1, d2, _, _ = cells(5200, 81)
    p = smooth(0.0, 0.4, d2 - d1)
    b = noise(1.5, 82)
    v = 44 + 14 * p + 10 * (b - 0.5)
    save('leather', np.stack([v, v, v + 3], -1), p, 2.4, 0.66 - 0.14 * p)


def frost():
    """window frost: feathery crystals; alpha-like mask in the colour map"""
    rng = np.random.default_rng(91)
    img = Image.new('L', (N, N), 0)
    d = ImageDraw.Draw(img)

    def fern(x, y, a, length, depth):
        steps = int(length / 9)
        for i in range(steps):
            a += rng.normal(0, 0.05)
            x2, y2 = x + 9 * np.cos(a), y + 9 * np.sin(a)
            for ox in (-N, 0, N):
                for oy in (-N, 0, N):
                    if -40 < x + ox < N + 40 and -40 < y + oy < N + 40:
                        d.line((x + ox, y + oy, x2 + ox, y2 + oy), fill=int(120 + 100 * rng.random()), width=1 + depth)
            x, y = x2, y2
            if depth and i % 2:
                for s in (-1, 1):
                    fern(x, y, a + s * (0.85 + rng.normal(0, 0.1)), length * 0.42 * (1 - i / steps) + 8, depth - 1)
    for _ in range(26):
        fern(rng.random() * N, rng.random() * N, rng.random() * 6.3, 300 + 200 * rng.random(), 2)
    f = np.asarray(img, np.float32) / 255
    f = np.clip(f + 1.2 * gaussian_filter(f, 5, mode='wrap') + 0.25 * noise(0.8, 92), 0, 1)
    save('frost', np.stack([f * 255] * 3, -1), f, 2, 0.6 - 0.2 * f)


def sidewall():
    """tyre sidewall, u = angle (0..1), v = bead (0, bottom row) .. shoulder (1): raised lettering, ribs, rings; 4096 x 512"""
    w, hgt = 4096, 512
    img = Image.new('L', (w, hgt), 0)
    d = ImageDraw.Draw(img)

    def text(s, x, y, size, track=6):
        f = ImageFont.truetype(FONT, size)
        for ch in s:
            d.text((x, y), ch, font=f, fill=255, anchor='lm')
            x += f.getlength(ch) + track
        return x
    for k in range(2):
        o = k * w // 2
        text('ALPTREAD', o + 130, 250, 180, 14)
        text('225/45 R17  94V', o + 1230, 215, 88, 4)
        text('MAX PRESS 350 kPa (51 PSI)', o + 1230, 330, 46, 3)
    a = np.asarray(img, np.float32) / 255
    v = 1 - np.arange(hgt)[:, None] / hgt      # row 0 = shoulder, so the letters stand with their feet on the rim
    u = np.arange(w)[None, :]
    rib = (0.5 + 0.5 * np.sin(u * 2 * np.pi * 360 / w)) * (smooth(0.80, 0.82, v) - smooth(0.93, 0.95, v))
    rings = sum(np.exp(-((v - p) / 0.006) ** 2) for p in (0.08, 0.13, 0.76, 0.965))
    rng = np.random.default_rng(5)
    grain = gaussian_filter(rng.standard_normal((hgt, w)), 1.2, mode='wrap')
    a = gaussian_filter(a, 1.0)
    h = a + 0.55 * rib + 0.8 * rings + 0.02 * grain
    c = 33 + 20 * a + 7 * rib + 5 * rings + 2.0 * grain + 6 * v
    save('sidewall', np.stack([c, c, c + 1.5], -1), h, 2.6, 0.78 - 0.16 * a)


def main():
    asphalt(); snow(); concrete(); siding(); brick(); rubber(); brushed(); leather(); frost(); sidewall()
    planks('wood', 31, (190, 140, 92), (112, 72, 42), 6, 0.03, 2.2, 0.55)
    planks('fence', 35, (232, 232, 230), (206, 208, 210), 1, 0.002, 1.0, 0.7)


if __name__ == '__main__':
    main()
