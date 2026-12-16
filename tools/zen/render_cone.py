"""Calm 3D loop, variant CONE: same look/physics/sound as render.py (Zen_01, Ali 13.12.: "ruhig, harmonievoll, Physik
super, Hintergrund perfekt"), but the free-floating spiral narrows like a cone: 2 turns, wide at the top, tight at the
bottom, steps shrink as they go down. Balls hop down it, each touch = soft pentatonic bell.
Pure numpy + PIL + ffmpeg. Loop-perfect: everything periodic in T."""
import numpy as np, sys, os, subprocess, wave
from multiprocessing import Pool
from PIL import Image, ImageDraw, ImageFilter

W, H, SS, FPS = 1080, 1920, 2, 30
HOP = 0.55                 # seconds per hop (one touch per ball per hop)
P = 1.5 * HOP              # spawn period -> touches alternate on-/off-beat
NS = 48
T = NS * P                 # loop length 39.6 s
# breathing density: one lonely ball first, build up, full, thin out, empty track before the loop restarts
SPAWN = {0, 4, 7, 9, 11} | set(range(12, 28)) | {29, 31, 34}
def active(k): return (k % NS) in SPAWN
NF = int(round(T * FPS))
N = 20                     # tiles on the spiral (2 turns)
TURN = 2.0
R, DY, Y0 = 2.2, 0.36, 3.6
def RAD(i): return 2.55 - 1.45 * i / (N - 1)
YF = Y0 - (N - 1) * DY - 0.8   # mirror floor
BR = 0.20                  # ball radius
TW, TD, TH = 1.05, 0.75, 0.16  # tile size
LIFE = (N + 2.6) * HOP

PAL = np.array([(255,196,150),(255,140,140),(244,122,196),(176,140,255),(120,186,255),(128,226,204),(255,196,150)], float)
def pal(x):
    x = (x % 1.0) * (len(PAL) - 1); i = int(x); f = x - i
    f = f * f * (3 - 2 * f)
    return PAL[i] * (1 - f) + PAL[i + 1] * f

def tile_pos(i):
    a = i * 2 * np.pi * TURN / N
    return a, np.array([RAD(i) * np.cos(a), Y0 - i * DY + TH / 2, RAD(i) * np.sin(a)])  # top centre

def ball_state(age):
    """position + touched tile index for a ball of given age, or None."""
    if age < 0 or age > LIFE: return None
    k, f = divmod(age / HOP, 1.0)
    k = int(k)
    if k == 0:                                     # fall in from above onto tile 0
        _, p = tile_pos(0); p = p.copy(); p[1] += BR + 2.6 * (1 - f * f)
        return p, min(1, f * 3)
    if k <= N - 1:                                 # hop tile k-1 -> k
        a0, p0 = tile_pos(k - 1); a1, p1 = tile_pos(k)
        a = a0 + (a1 - a0) * f; r = RAD(k - 1) + (RAD(k) - RAD(k - 1)) * f
        y = p0[1] + (p1[1] - p0[1]) * f + 4 * 0.55 * f * (1 - f) + BR
        return np.array([r * np.cos(a), y, r * np.sin(a)]), 1.0
    g = (age - N * HOP) / (1.6 * HOP)              # last hop: outward down to the water
    if g > 1: return None
    a0, p0 = tile_pos(N - 1); a = a0 + 0.35 * g; r = RAD(N - 1) + 1.1 * g
    y = p0[1] + (YF - p0[1]) * g * g + 4 * 0.5 * g * (1 - g) + BR * (1 - g)
    return np.array([r * np.cos(a), y, r * np.sin(a)]), 1 - max(0, (g - 0.85) / 0.15)

def hits():
    """all touch events in one loop: (time mod T, tile index or -1 for water, world pos)"""
    ev = []
    for k in range(-int(LIFE / P) - 2, int(T / P) + 1):
        if not active(k): continue
        s = k * P
        for i in range(N):
            ev.append(((s + (i + 1) * HOP) % T, i, tile_pos(i)[1]))
        a0, p0 = tile_pos(N - 1); a = a0 + 0.35
        ev.append(((s + N * HOP + 1.6 * HOP) % T, -1, np.array([(RAD(N - 1) + 1.1) * np.cos(a), YF, (RAD(N - 1) + 1.1) * np.sin(a)])))
    seen, out = set(), []
    for e in ev:
        key = (round(e[0], 4), e[1])
        if key not in seen: seen.add(key); out.append(e)
    return out
HITS = hits()

def pulse(t, i):
    v = 0.0
    for (th, ti, _) in HITS:
        if ti != i: continue
        d = (t - th) % T
        if d < 1.2: v = max(v, np.exp(-d / 0.22))
    return v

# camera
CAM = np.array([0.0, 6.0, -10.5]); TGT = np.array([0.0, -0.7, 0.0])
fw = TGT - CAM; fw /= np.linalg.norm(fw)
rt = np.cross(np.array([0, 1.0, 0]), fw); rt /= np.linalg.norm(rt)
up = np.cross(fw, rt)
FOC = 1.95 * W * SS / 2

def rot(p, th):
    c, s = np.cos(th), np.sin(th)
    return np.array([p[0] * c - p[2] * s, p[1], p[0] * s + p[2] * c])

def proj(p):
    d = p - CAM; z = d @ fw
    return (W * SS / 2 + FOC * (d @ rt) / z, H * SS * 0.5 - FOC * (d @ up) / z, z)

LIGHT = np.array([-0.4, 1.0, -0.5]); LIGHT /= np.linalg.norm(LIGHT)

# shaded sphere sprite (grayscale diffuse, specular, alpha)
S = 256
yy, xx = np.mgrid[-1:1:S * 1j, -1:1:S * 1j]
rr = xx ** 2 + yy ** 2; inside = rr <= 1
nz = np.sqrt(np.clip(1 - rr, 0, 1))
nrm = np.stack([xx, -yy, -nz], -1)
L2 = np.array([-0.45, 0.65, -0.6]); L2 /= np.linalg.norm(L2)
dif = np.clip(nrm @ L2, 0, 1) * 0.75 + 0.35
spec = np.clip(nrm @ ((L2 + np.array([0, 0, -1])) / np.linalg.norm(L2 + np.array([0, 0, -1]))), 0, 1) ** 40
rim = (1 - nz) ** 3 * 0.25
ALPHA = np.clip((1 - np.sqrt(rr)) * S / 2, 0, 1)

def sphere(col, d, alpha):
    d = max(4, int(d))
    rgb = col[None, None, :] * (dif + rim)[..., None] + 255 * spec[..., None] * 0.9
    img = np.dstack([np.clip(rgb, 0, 255), ALPHA * 255 * alpha]).astype(np.uint8)
    return Image.fromarray(img, 'RGBA').resize((d, d), Image.LANCZOS)

BOX = [(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]
FACES = [((3,2,6,7),(0,1,0)),((0,1,5,4),(0,-1,0)),((0,3,7,4),(-1,0,0)),((1,2,6,5),(1,0,0)),((0,1,2,3),(0,0,-1)),((4,5,6,7),(0,0,1))]

def scene_items(t, th, mirror):
    items = []
    sgn = -1 if mirror else 1
    def M(p):
        p = rot(p, th)
        if mirror: p = np.array([p[0], 2 * YF - p[1], p[2]])
        return p
    for i in range(N):
        a, top = tile_pos(i)
        pu = pulse(t, i)
        c = pal(i / N * 0.55 + t / T) * (0.85 + 0.35 * pu) + 40 * pu
        ctr = top - np.array([0, TH / 2 + 0.05 * pu, 0])
        ta = np.array([-np.sin(a), 0, np.cos(a)]); ra = np.array([np.cos(a), 0, np.sin(a)])
        sc_ = RAD(i) / 2.2; corners = [M(ctr + ta * bx * TW * sc_ / 2 + np.array([0, by * TH / 2, 0]) + ra * bz * TD * (0.5 + 0.5 * sc_) / 2) for bx, by, bz in BOX]
        cc = M(ctr)
        polys = []
        for idx, (nx, ny, nz_) in FACES:
            n = ta * nx + np.array([0, ny * sgn, 0]) + ra * nz_ if ny == 0 else np.array([0, ny * sgn, 0])
            if ny == 0: n = ta * nx + ra * nz_
            n = rot(n, th)
            fc = np.mean([corners[j] for j in idx], 0)
            if n @ (CAM - fc) <= 0: continue
            lam = 0.45 + 0.6 * max(0, n @ LIGHT * (1 if not mirror else 1))
            if ny == 1 and not mirror: lam = 1.05
            col = tuple(int(v) for v in np.clip(c * lam, 0, 255))
            polys.append(([proj(corners[j])[:2] for j in idx], col))
        items.append((proj(cc)[2] + 0.35, 'tile', polys))
    k0 = int(np.floor((t - LIFE) / P)) - 1
    for k in range(k0, int(np.floor(t / P)) + 2):
        if not active(k): continue
        st = ball_state(t - k * P)
        if st is None: continue
        p, al = st
        prog = (t - k * P) / HOP
        c = pal(prog / N * 0.55 + t / T + 0.04)
        q = M(p); x, y, z = proj(q)
        items.append((z, 'ball', (x, y, 2 * BR * FOC / z, c, al)))
    return items

def draw(img, items):
    dr = ImageDraw.Draw(img)
    for _, kind, d in sorted(items, key=lambda it: -it[0]):
        if kind == 'tile':
            for pts, col in d: dr.polygon([tuple(p) for p in pts], fill=col)
        else:
            x, y, dd, c, al = d
            sp = sphere(c, dd, al)
            img.paste(sp, (int(x - sp.width / 2), int(y - sp.height / 2)), sp)

GY = np.linspace(0, 1, H * SS)[:, None]
def background(t):
    c = pal(t / T + 0.3)
    top = np.array([10, 9, 24.0]); bot = np.array([26, 16, 38.0])
    g = top * (1 - GY) + bot * GY
    ys, xs = np.mgrid[0:H * SS:8, 0:W * SS:8]
    rad = np.exp(-(((xs - W * SS / 2) / (W * SS * 0.55)) ** 2 + ((ys - H * SS * 0.42) / (H * SS * 0.35)) ** 2))
    glow = Image.fromarray((rad * 255).astype(np.uint8)).resize((W * SS, H * SS), Image.BILINEAR)
    glow = np.asarray(glow, float)[..., None] / 255
    arr = g[:, None, :] + glow * c * 0.16
    return arr

def ripple_layer(t, th, img):
    ov = Image.new('RGBA', img.size, (0, 0, 0, 0)); dr = ImageDraw.Draw(ov)
    for (tt, ti, pos) in HITS:
        if ti != -1: continue
        d = (t - tt) % T
        if d > 2.2: continue
        for ring in range(3):
            dd = d - ring * 0.25
            if dd <= 0: continue
            rad = 0.15 + dd * 0.55; a = np.exp(-dd / 0.6) * (1 - ring * 0.3)
            pts = []
            for ang in np.linspace(0, 2 * np.pi, 64):
                q = rot(pos + np.array([rad * np.cos(ang), 0, rad * np.sin(ang)]), th)
                pts.append(proj(q)[:2])
            c = pal(t / T + 0.6)
            dr.line([tuple(p) for p in pts] + [tuple(pts[0])], fill=(int(c[0]), int(c[1]), int(c[2]), int(200 * a)), width=4)
    img.alpha_composite(ov)

def frame(f):
    t = f / FPS; th = -2 * np.pi * t / T
    bg = background(t)
    base = Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8)).convert('RGBA')
    # mirrored reflection on calm water
    refl = Image.new('RGBA', base.size, (0, 0, 0, 0))
    draw(refl, scene_items(t, th, True))
    refl = refl.filter(ImageFilter.GaussianBlur(5))
    _, yfl, _ = proj(rot(np.array([0, YF, 0]), 0))
    fade = np.clip(1 - (np.arange(H * SS) - yfl + 200) / (H * SS * 0.35), 0, 1) * 0.30
    ra = np.asarray(refl).copy(); ra[..., 3] = (ra[..., 3] * fade[:, None]).astype(np.uint8)
    base.alpha_composite(Image.fromarray(ra))
    ripple_layer(t, th, base)
    draw(base, scene_items(t, th, False))
    img = base.convert('RGB').resize((W, H), Image.LANCZOS)
    a = np.asarray(img, float)
    small = img.resize((W // 8, H // 8), Image.BILINEAR)
    sm = np.clip(np.asarray(small, float) - 70, 0, 255).astype(np.uint8)
    gl = Image.fromarray(sm).filter(ImageFilter.GaussianBlur(6)).resize((W, H), Image.BILINEAR)
    a = 255 - (255 - a) * (255 - np.asarray(gl, float) * 0.9) / 255
    vy, vx = np.mgrid[0:H, 0:W]
    return np.clip(a, 0, 255).astype(np.uint8)

def audio(path, sr=48000):
    n = int(round(T * sr)); L = np.zeros(n); Rr = np.zeros(n)
    semis = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33, 36, 38, 40, 43, 45]
    base = 220 * 2 ** (3 / 12) / 2   # C3
    dur = int(2.5 * sr); tt = np.arange(dur) / sr
    for (th, ti, pos) in HITS:
        if ti == -1: fr, vol, tau = base / 2, 0.22, 1.6
        else: fr, vol, tau = base * 2 ** (semis[N - 1 - ti] / 12), 0.15, 0.9
        env = (1 - np.exp(-tt / 0.006)) * np.exp(-tt / tau)
        sig = env * (np.sin(2 * np.pi * fr * tt) + 0.25 * np.sin(2 * np.pi * 2 * fr * tt) * np.exp(-tt / 0.3)
                     + 0.08 * np.sin(2 * np.pi * 3.01 * fr * tt) * np.exp(-tt / 0.15)) * vol
        x = rot(pos, -2 * np.pi * th / T)[0]
        pan = np.clip(0.5 + x / 6, 0.15, 0.85)
        idx = (int(round(th * sr)) + np.arange(dur)) % n
        np.add.at(L, idx, sig * np.sqrt(1 - pan)); np.add.at(Rr, idx, sig * np.sqrt(pan))
    t = np.arange(n) / sr
    pad = 0.035 * (np.sin(2 * np.pi * base / 4 * t) + 0.6 * np.sin(2 * np.pi * base * 1.5 / 4 * t)) * (0.75 + 0.25 * np.sin(2 * np.pi * 3 * t / T))
    L += pad; Rr += pad
    rng = np.random.default_rng(1)
    irn = int(2.2 * sr); ir = rng.standard_normal(irn) * np.exp(-np.arange(irn) / sr / 0.55)
    irp = np.zeros(n); irp[:irn] = ir / np.sqrt((ir ** 2).sum())
    IR = np.fft.rfft(irp)
    out = []
    for ch in (L, Rr):
        wet = np.fft.irfft(np.fft.rfft(ch) * IR, n)   # circular -> loop-perfect tail
        out.append(ch * 0.8 + wet * 0.35)
    st = np.stack(out, 1); st /= np.abs(st).max() / 0.85
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes((st * 32767).astype('<i2').tobytes())

if __name__ == '__main__':
    out = sys.argv[1]
    if len(sys.argv) > 2:   # stills
        for f in map(int, sys.argv[2:]): Image.fromarray(frame(f)).save(f'{out}_{f}.png')
        sys.exit()
    audio('/tmp/zen.wav')
    ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                           '-i', '/tmp/zen.wav', '-c:v', 'libx264', '-crf', '18', '-preset', 'slow', '-pix_fmt', 'yuv420p',
                           '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    with Pool(4) as pool:
        for i, fr in enumerate(pool.imap(frame, range(NF), chunksize=4)):
            ff.stdin.write(fr.tobytes())
            if i % 100 == 0: print(i, flush=True)
    ff.stdin.close(); ff.wait()
