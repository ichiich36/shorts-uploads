import math, random, subprocess, sys
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
from scipy.io import wavfile
from scipy.signal import resample
import eggdrop_sim as S

W, H, FPS, SR = 1080, 1920, 30, 44100
MASSES = [1, 3, 5, 8, 10, 15, 20, 30, 50, 100, 250, 500, 1000]
XL, XR, XC = 78, 1002, 540
L = XC - XL - 3
CORE = 15
FONT = "/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf"
rnd = random.Random(5)

# rainbow from cyan (top) to green (bottom), like the reference
hues = np.linspace(185, 100 + 360, S.NB) % 360
def hsv(h, s=0.65, v=0.95):
    c = cv2.cvtColor(np.uint8([[[h / 2, s * 255, v * 255]]]), cv2.COLOR_HSV2BGR)[0, 0]
    return tuple(int(x) for x in c[::-1])
COLS = [hsv(h) for h in hues]
LIGHT = [hsv(h, 0.35, 1.0) for h in hues]

# hairs per half: (s, side, length, tilt)
HAIRS = [[(rnd.uniform(0, L), rnd.choice((-1, 1)), rnd.uniform(5, 15), rnd.uniform(-0.6, 0.6)) for _ in range(230)]
         for _ in range(S.NB * 2)]

def text_sprite(txt, size, color=(255, 255, 255)):
    f = ImageFont.truetype(FONT, size)
    im = Image.new('RGBA', (1000, size + 60), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.text((500, (size + 60) // 2), txt, font=f, fill=color + (255,), anchor='mm', stroke_width=max(3, size // 14), stroke_fill=(0, 0, 0, 255))
    a = np.array(im); ys, xs = np.where(a[:, :, 3] > 0)
    return a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
def blit(img, spr, cx, cy):
    h, w = spr.shape[:2]; x0, y0 = int(cx - w / 2), int(cy - h / 2)
    x1, y1 = max(0, x0), max(0, y0); x2, y2 = min(W, x0 + w), min(H, y0 + h)
    if x2 <= x1 or y2 <= y1: return
    s = spr[y1 - y0:y2 - y0, x1 - x0:x2 - x0]; al = s[:, :, 3:4] / 255.0
    img[y1:y2, x1:x2] = (img[y1:y2, x1:x2] * (1 - al) + s[:, :, :3] * al).astype(np.uint8)

KG = {m: text_sprite(f"{m}kg", 84) for m in MASSES}
TITLE = text_sprite("How heavy to break them all?", 62, (255, 225, 90))

NSEG = 28
def draw_half(img, i, side, prof):
    """prof(u) -> downward offset at u in [0,1] (0 = wall, 1 = center tip)."""
    hy = S.BAR_Y[i]
    hx = XL if side == 0 else XR
    sg = 1 if side == 0 else -1
    us = np.linspace(0, 1, NSEG + 1)
    xs = hx + sg * us * L
    ys = hy + np.array([prof(u) for u in us])
    pts = np.stack([xs, ys], 1)
    tang = np.gradient(pts, axis=0); tang /= np.linalg.norm(tang, axis=1, keepdims=True)
    nrm = np.stack([-tang[:, 1], tang[:, 0]], 1)
    segs = []
    for s_, sd, ln, tl in HAIRS[2 * i + side]:
        u = s_ / L; k = min(NSEG, int(u * NSEG))
        p, n, tg = pts[k], nrm[k], tang[k]
        p0 = p + n * sd * CORE * 0.7
        p1 = p + n * sd * (CORE + ln) + tg * tl * ln
        segs.append(np.array([p0, p1], np.int32))
    cv2.polylines(img, segs, False, COLS[i], 2, cv2.LINE_AA)
    cv2.polylines(img, [pts.astype(np.int32)], False, COLS[i], CORE * 2, cv2.LINE_AA)
    hl = (pts - nrm * CORE * 0.35)[1:-1].astype(np.int32)
    cv2.polylines(img, [hl], False, LIGHT[i], 5, cv2.LINE_AA)

def draw_egg(img, ex, ey):
    cv2.ellipse(img, (int(ex), int(ey)), (54, S.EGG_HH + 1), 0, 0, 360, (255, 255, 255), -1, cv2.LINE_AA)
    for dy in (-13, 13):
        cv2.circle(img, (int(ex + 6), int(ey + dy)), 9, (15, 15, 15), -1, cv2.LINE_AA)

# ---- simulate everything
frames, events = [], []
t0 = 0.0
for r, m in enumerate(MASSES):
    def on_ev(t, i, r=r, t0=t0): events.append((t0 + t, r))
    def on_fr(t, ey, defl, broken, break_t, m=m):
        frames.append((m, t, ey, list(defl), list(broken), list(break_t)))
    dur, nb = S.run_round(m, on_event=on_ev, on_frame=on_fr, tmax=6.5)
    print(m, 'broken', nb, 'dur %.1f' % dur)
    t0 += dur
DUR = len(frames) / FPS
print('frames', len(frames), 'dur', DUR, 'events', len(events))

# ---- audio
sr, egg = wavfile.read(sys.argv[1]); egg = egg.astype(np.float32)
if egg.ndim > 1: egg = egg.mean(1)
a = np.abs(egg); idx = np.where(a > a.max() * 0.03)[0]
egg = egg[max(0, idx[0] - 200): idx[-1] + 1500]; egg /= np.abs(egg).max()
def pitched(x, semis): return resample(x, max(1, int(len(x) / 2 ** (semis / 12))))
voices = [pitched(egg, 4 - 1.4 * r) for r in range(len(MASSES))]
mix = np.zeros(int((DUR + 1.5) * SR), np.float32)
for t, r in events:
    s = int(t * SR); x = voices[r] * 0.6; e = min(len(mix), s + len(x)); mix[s:e] += x[:e - s]
mix = np.tanh(mix * 1.1) * 0.9
wavfile.write('eggdrop.wav', SR, (mix * 32767).astype(np.int16))

# ---- video
ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                       '-i', 'eggdrop.wav', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p',
                       '-c:a', 'aac', '-b:a', '192k', '-shortest', 'eggdrop.mp4'], stdin=subprocess.PIPE)
bg = np.zeros((H, W, 3), np.uint8); bg[:] = (8, 10, 28)
cv2.line(bg, (XL - 2, 300), (XL - 2, H - 60), (110, 110, 130), 4, cv2.LINE_AA)
cv2.line(bg, (XR + 2, 300), (XR + 2, H - 60), (110, 110, 130), 4, cv2.LINE_AA)
blit(bg, TITLE, W / 2, 1855)
for m, t, ey, defl, broken, break_t in frames:
    img = bg.copy()
    for i in range(S.NB):
        if broken[i]:
            dtb = t - break_t[i]
            k = min(1.0, dtb / 0.35)
            droop = S.DMAX + (105 - S.DMAX) * (1 - (1 - k) ** 2)
            droop += 18 * math.sin(dtb * 11) * math.exp(-dtb * 3.5)
            pr = lambda u, D=droop: D * u ** 2.2
        else:
            d = defl[i]
            pr = lambda u, D=d: D * u * u * (3 - 2 * u)
        draw_half(img, i, 0, pr); draw_half(img, i, 1, pr)
    if ey < H + 80:
        draw_egg(img, XC, ey)
        blit(img, KG[m], XC, ey - 105)
    ff.stdin.write(img.tobytes())
ff.stdin.close(); ff.wait()
