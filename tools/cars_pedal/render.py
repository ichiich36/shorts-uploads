"""How Cars Work - Part 30: Why does your brake pedal shake?, 3D full screen in 1440 x 2560.

   python3 render.py stills t... | range a b out.mp4
   The full-screen picture comes from shots.js (see README.md) as frames/00000.jpg ...; this file adds header, progress bar,
   badge, captions and the follow button."""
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
OUTRO = 0.3                     # voice ends at 68.7 s, 70.0 s in all
DUR = TL.duration + OUTRO
N_FRAMES = int(math.ceil(DUR * FPS))
LOOP = 0.6                      # last 0.6 s blend into frame 0 -> seamless loop


def ws(seg, key, nth=1):
    return TL.word(seg, key, nth)[0]


T = {s: TL.seg_start(s) for s, _ in S.SEGMENTS}
PART_S, FOLLOW_S = ws('A', 'part', 2), ws('K', 'follow')
GREEN, BLUE, ORANGE, RED = (74, 222, 128), (96, 165, 250), (251, 146, 60), (248, 72, 72)
NEXT_S = 1e9
exec(open(os.path.join(HERE, '_parts.py')).read())      # caption chunks + draw_caption

SPR_SERIES = text_sprite([('HOW CARS WORK', CYAN)], font(F_XBOLD, 34), tracking=7, shadow=0.4)
SPR_TITLE = fit(text_sprite([('PART 30: ', WHITE), ('BRAKE PEDAL SHAKES?', YEL)], font(F_BLACK, 70)))
SPR_FOLLOW = fit(text_sprite([('FOLLOW FOR PART 31', (10, 14, 24))], font(F_BLACK, 54), shadow=0), 560)


def badge(text, col=WHITE):
    spr = fit(text_sprite([(text, col)], font(F_XBOLD, 40), tracking=3), 820)      # on a dark pill, readable on any picture
    h, w = spr.shape[:2]
    m = np.zeros((h + 4, w + 40, 3), np.uint8)
    rrect(m, 8 / U, 16 / U, (w + 32) / U, (h - 12) / U, 26, (255, 255, 255))
    a = m[..., :1].astype(np.float32) / 255 * 0.74
    out = np.concatenate([a * np.array([9, 14, 26], np.float32), a], 2)
    y, x = 2, 20
    sa = spr[..., 3:4]
    out[y:y + h, x:x + w, :3] = spr[..., :3] + out[y:y + h, x:x + w, :3] * (1 - sa)
    out[y:y + h, x:x + w, 3:4] = sa + out[y:y + h, x:x + w, 3:4] * (1 - sa)
    return out


BADGES = [(0.0, badge('NORMAL OR WORN?', YEL)), (ws('A', 'and') - 0.1, badge('SOMETIMES WORN', RED)), (PART_S - 0.1, badge('HOW BRAKES TALK TO YOU', CYAN)),
          (T['B'] - 0.1, badge('HARD BRAKING = ABS', GREEN)), (T['C'] - 0.1, badge('INSIDE THE ABS UNIT', CYAN)), (ws('C', 'you') - 0.1, badge('THAT IS THE SHAKING', GREEN)), (T['D'] - 0.1, badge('WHAT TO DO', GREEN)),
          (T['E'] - 0.1, badge('GENTLE BRAKING = NOT ABS', ORANGE)), (T['F'] - 0.1, badge('THE BRAKE DISC', ORANGE)), (T['G'] - 0.1, badge('THINNER THAN A HAIR', YEL)),
          (ws('G', 'every') - 0.1, badge('WHAT YOUR FOOT FEELS', ORANGE)), (T['H'] - 0.1, badge('HOW IT STARTS', RED)), (T['I'] - 0.1, badge('MACHINE OR REPLACE?', CYAN)), (T['K'] - 0.1, badge('NEXT PART', YEL))]

# the 3D picture fills the whole screen; soft dark areas keep header and captions readable on snow and sky
_y = np.arange(H, dtype=np.float32)
_smooth = lambda x: np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1))
_dark = 0.58 * _smooth((560 - _y / U) / 480) + 0.45 * _smooth((_y / U - 1330) / 420)
SCRIM = np.repeat(np.repeat((255 * (1 - _dark))[:, None, None], W, 1), 3, 2).astype(np.uint8)


def load3d(t):
    p = os.path.join(FRAMES, f'{int(round(t * FPS)):05d}.jpg')
    im = cv2.imread(p)
    if im is None:
        sys.exit(f'missing 3D frame {p}: run cars_look/render.mjs first (see README)')
    return cv2.cvtColor(im, cv2.COLOR_BGR2RGB)


def base_frame(t):
    return cv2.multiply(load3d(t), SCRIM, scale=1 / 255)


def render_core(t):
    frame = base_frame(t)
    blit(frame, SPR_SERIES, 540, 168)
    blit(frame, SPR_TITLE, 540, 238)
    prog = min(1.0, t / max(DUR - LOOP, 1))
    rrect(frame, 140, 300, 940, 310, 5, C3(M_DARK))
    rrect(frame, 140, 300, 140 + max(12, 800 * prog), 310, 5, C3(CYAN))
    b0, spr = [b for b in BADGES if b[0] <= t][-1]
    k = 1.0 if b0 <= 0 else min(1.0, (t - b0) / 0.25)
    blit(frame, spr, 540, 376, opacity=k, scale=0.9 + 0.1 * ease_out3(k))
    if t >= FOLLOW_S - 0.1:
        fa = min(1, (t - FOLLOW_S + 0.1) / 0.25)
        pulse = 1 + 0.04 * math.sin((t - FOLLOW_S) * 8)
        tmp = frame.copy()
        rrect(tmp, 540 - 310 * pulse, 1300 - 54 * pulse, 540 + 310 * pulse, 1300 + 54 * pulse, 54, C3(YEL))
        frame = cv2.addWeighted(frame, 1 - fa, tmp, fa, 0)
        blit(frame, SPR_FOLLOW, 540, 1302, opacity=fa, scale=pulse)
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
            Image.fromarray(render_frame(float(ts))).save(f'/tmp/st/still_{float(ts):05.2f}.png')
        return
    a, b, out = int(sys.argv[2]), min(int(sys.argv[3]), N_FRAMES), sys.argv[4]
    proc = subprocess.Popen(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}',
                             '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p',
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
