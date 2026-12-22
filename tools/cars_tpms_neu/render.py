"""How Cars Work - Part 25: Tire light in winter, new 3D look.

   python3 render.py stills t... | range a b out.mp4
   The picture panel comes from shots.js (see README.md) as frames/00000.jpg ...; this file adds header, progress bar,
   badge, captions, the follow button and the light that the picture throws on the background."""
import math
import os
import subprocess
import sys

import cv2
import numpy as np
from PIL import Image

import script as S
from common import *

HERE = os.path.dirname(os.path.abspath(__file__))
FRAMES = os.path.join(HERE, 'frames')
_tl = S.load_timeline(os.path.join(HERE, 'timeline.json'))
TL = S.Timeline(_tl['words'], _tl['duration'])
OUTRO = max(2.0, 63.5 - TL.duration)
DUR = TL.duration + OUTRO
N_FRAMES = int(math.ceil(DUR * FPS))
LOOP = 0.6                      # last 0.6 s blend into frame 0 -> seamless loop


def ws(seg, key, nth=1):
    return TL.word(seg, key, nth)[0]


T = {s: TL.seg_start(s) for s, _ in S.SEGMENTS}
PART_S, FOLLOW_S = ws('A', 'part'), ws('K', 'follow')
GREEN, BLUE, ORANGE, RED = (74, 222, 128), (96, 165, 250), (251, 146, 60), (248, 72, 72)
NEXT_S = 1e9
exec(open(os.path.join(HERE, '_parts.py')).read())      # caption chunks + draw_caption

SPR_SERIES = text_sprite([('HOW CARS WORK', CYAN)], font(F_XBOLD, 34), tracking=7, shadow=0.4)
SPR_TITLE = fit(text_sprite([('PART 25: ', WHITE), ('TIRE LIGHT', YEL)], font(F_BLACK, 70)))
SPR_FOLLOW = fit(text_sprite([('FOLLOW FOR PART 26', (10, 14, 24))], font(F_BLACK, 54), shadow=0), 560)


def badge(text, col=WHITE):
    return fit(text_sprite([(text, col)], font(F_XBOLD, 40), tracking=3))


BADGES = [(0.0, badge('FIRST FROST: TIRE LIGHT ON', ORANGE)), (T['B'] - 0.1, badge('COLD AIR SHRINKS', BLUE)),
          (T['C'] - 0.1, badge('THE SENSOR IN YOUR WHEEL', CYAN)), (T['D'] - 0.1, badge('SAME TIRE, ONE NIGHT LATER', BLUE)),
          (T['E'] - 0.1, badge('NO SENSOR? THE ABS TRICK', ORANGE)), (T['F'] - 0.1, badge('THE 25 % RULE', RED)),
          (T['G'], badge('COLD NIGHTS ADD UP', BLUE)), (T['H'] - 0.15, badge('WARM TIRES FOOL THE LIGHT', ORANGE)),
          (T['I'] - 0.1, badge('WHICH NUMBER IS RIGHT?', GREEN)), (ws('I', 'do') - 0.1, badge('YOUR CALL', CYAN)),
          (T['K'] - 0.1, badge('NEXT PART', YEL))]

PX0, PY0, PX1, PY1 = 50, 455, 1030, 1395          # picture panel
_pm = np.zeros((H, W, 3), np.uint8)
rrect(_pm, PX0, PY0, PX1, PY1, 30, (255, 255, 255))
PMASK = _pm[PY0:PY1, PX0:PX1, :1].astype(np.float32) / 255
_glow = np.zeros((H // 8, W // 8), np.float32)     # where the picture lights the background: strong at its edge, gone at the screen border
_glow[PY0 // 8:PY1 // 8, PX0 // 8:PX1 // 8] = 1
GLOW = np.clip(cv2.GaussianBlur(_glow, (0, 0), 17) * 1.15, 0, 1)[..., None]
_sh = np.zeros((H, W), np.float32)
_sh[PY0 + 14:PY1 + 14, PX0 + 4:PX1 + 4] = 1
SHADOW = (1 - 0.55 * cv2.GaussianBlur(_sh, (0, 0), 14))[..., None]


def load3d(t):
    p = os.path.join(FRAMES, f'{int(round(t * FPS)):05d}.jpg')
    im = cv2.imread(p)
    if im is None:
        sys.exit(f'missing 3D frame {p}: run cars_look/render.mjs first (see README)')
    return cv2.cvtColor(im, cv2.COLOR_BGR2RGB)


def base_frame(t):
    inner = load3d(t)
    small = np.zeros((H // 8, W // 8, 3), np.uint8)
    small[:] = cv2.resize(cv2.resize(inner, (24, 24), interpolation=cv2.INTER_AREA), (W // 8, H // 8), interpolation=cv2.INTER_CUBIC)
    light = cv2.GaussianBlur(small, (0, 0), 12).astype(np.float32) * GLOW * 0.42
    frame = cv2.add(BG, cv2.resize(light, (W, H), interpolation=cv2.INTER_LINEAR).astype(np.uint8))
    frame = (frame * SHADOW).astype(np.uint8)
    reg = frame[PY0:PY1, PX0:PX1].astype(np.float32)
    frame[PY0:PY1, PX0:PX1] = (reg * (1 - PMASK) + inner * PMASK).astype(np.uint8)
    rrect_outline(frame, PX0, PY0, PX1, PY1, 30, M_LIGHT, 4)
    return frame


def render_core(t):
    frame = base_frame(t)
    blit(frame, SPR_SERIES, W / 2, 168)
    blit(frame, SPR_TITLE, W / 2, 238)
    prog = min(1.0, t / max(DUR - LOOP, 1))
    rrect(frame, 140, 300, 940, 310, 5, C3(M_DARK))
    rrect(frame, 140, 300, 140 + max(12, 800 * prog), 310, 5, C3(CYAN))
    b0, spr = [b for b in BADGES if b[0] <= t][-1]
    k = 1.0 if b0 <= 0 else min(1.0, (t - b0) / 0.25)
    blit(frame, spr, W / 2, 395, opacity=k, scale=0.9 + 0.1 * ease_out3(k))
    if t >= FOLLOW_S - 0.1:
        fa = min(1, (t - FOLLOW_S + 0.1) / 0.25)
        pulse = 1 + 0.04 * math.sin((t - FOLLOW_S) * 8)
        tmp = frame.copy()
        rrect(tmp, W / 2 - 310 * pulse, 1300 - 54 * pulse, W / 2 + 310 * pulse, 1300 + 54 * pulse, 54, C3(YEL))
        frame = cv2.addWeighted(frame, 1 - fa, tmp, fa, 0)
        blit(frame, SPR_FOLLOW, W / 2, 1302, opacity=fa, scale=pulse)
    draw_caption(frame, t)
    return frame


_F0 = None


def render_frame(t):
    global _F0
    f = render_core(t)
    if t > DUR - LOOP:
        if _F0 is None:
            _F0 = render_core(0.0)
        a = ease_io((t - (DUR - LOOP)) / LOOP)
        f = cv2.addWeighted(f, 1 - a, _F0, a, 0)
    return f


def main():
    if sys.argv[1] == 'stills':
        for ts in sys.argv[2:]:
            Image.fromarray(render_frame(float(ts))).save(f'still_{float(ts):05.2f}.png')
        return
    a, b, out = int(sys.argv[2]), min(int(sys.argv[3]), N_FRAMES), sys.argv[4]
    proc = subprocess.Popen(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}',
                             '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p',
                             '-threads', '2', out + '.tmp.mp4'], stdin=subprocess.PIPE)
    for i in range(a, b):
        proc.stdin.write(render_frame(i / FPS).tobytes())
    proc.stdin.close()
    if proc.wait():
        sys.exit('ffmpeg failed')
    os.replace(out + '.tmp.mp4', out)
    print('done', a, b, out)


if __name__ == '__main__':
    main()
