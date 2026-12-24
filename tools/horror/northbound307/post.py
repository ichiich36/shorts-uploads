"""Overlays (PART 1 badge, title, speaker subtitles with one green word, choice card) on rendered frames -> video; plus the sound mix.
python3 post.py fr out.mp4"""
import json, sys, glob, subprocess, re, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

FR, OUT = sys.argv[1], sys.argv[2]
W, H, FPS = 1080, 1920, 30
TL = json.load(open('timeline.json'))
END = 64.5
B = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
f_sub, f_badge, f_title, f_part, f_big, f_btn, f_small = (ImageFont.truetype(B, s) for s in (70, 30, 66, 30, 62, 64, 34))
BADGE = {"YOU": (40, 110, 230), "CONDUCTOR": (225, 120, 30), "GIRL": (235, 185, 20), "SPEAKER": (215, 40, 40), "NARRATOR": (120, 70, 200)}
GREEN = (120, 235, 60)
STOP = set("a an the i you me my he she it is to of in at do does and or with that's i'm".split())


def chunks(line):
    words = line["text"].split(); out = []; cur = []
    for w in words:
        cur.append(w)
        if len(cur) == 3 or len(" ".join(cur)) > 15 or w[-1] in ".?!":
            out.append(cur); cur = []
    if cur: out.append(cur)
    n = sum(len(" ".join(c)) for c in out); t = line["t0"]; res = []
    for c in out:
        d = (line["t1"] - line["t0"]) * len(" ".join(c)) / n
        cand = [w for w in c if re.sub(r"\W", "", w).lower() not in STOP] or c
        res.append((t, t + d, c, max(cand, key=lambda w: len(re.sub(r"\W", "", w)))))
        t += d
    return res


SUBS = [(l["who"], ch) for l in TL for ch in chunks(l)]


def stroke_text(d, xy, s, font, fill, sw=7, anchor="la"):
    d.text(xy, s, font=font, fill=fill, stroke_width=sw, stroke_fill=(0, 0, 0), anchor=anchor)


def subtitle(im, t):
    for who, (a, b, words, hi) in SUBS:
        if a <= t < b + (0.25 if who != "NARRATOR" else 0):
            d = ImageDraw.Draw(im); y = 1200
            if t > TL[-1]["t0"] + 3.9: return   # the choice card takes over
            widths = [d.textlength(w + " ", font=f_sub) for w in words]; x = (W - sum(widths) + d.textlength(" ", font=f_sub)) / 2
            pop = min(1, (t - a) / 0.08)
            # speaker badge
            bw = d.textlength(who, font=f_badge) + 28; bx = (W - bw) / 2
            d.rounded_rectangle([bx, y - 62, bx + bw, y - 22], 10, fill=BADGE[who], outline=(0, 0, 0), width=3)
            d.text((W / 2, y - 42), who, font=f_badge, fill=(255, 255, 255), anchor="mm")
            for w, ww in zip(words, widths):
                stroke_text(d, (x, y + (1 - pop) * 10), w, f_sub, GREEN if w == hi else (255, 255, 255)); x += ww
            return


def badge(im):
    d = ImageDraw.Draw(im); d.rounded_rectangle([40, 70, 172, 116], 12, fill=(20, 20, 26), outline=(255, 255, 255), width=2)
    d.text((106, 93), "PART 1", font=f_part, fill=(255, 255, 255), anchor="mm")


def title(im, t):
    if not (0.25 < t < 3.6): return
    u = min(1, (t - 0.25) / 0.2) * min(1, (3.6 - t) / 0.2); d = ImageDraw.Draw(im)
    s = "NORTHBOUND 307"; w = d.textlength(s, font=f_title) + 70; x = (W - w) / 2; y = 170 - (1 - u) * 30
    d.rounded_rectangle([x, y, x + w, y + 110], 26, fill=(14, 14, 18), outline=(235, 185, 20), width=6)
    d.text((W / 2, y + 56), s, font=f_title, fill=(255, 255, 255), anchor="mm")


def card(im, t):
    t0 = TL[-1]["t0"] + 3.9
    if t < t0: return im
    u = min(1, (t - t0) / 0.35)
    dark = Image.new("RGB", im.size, (0, 0, 0)); im = Image.blend(im, dark, 0.45 * u); d = ImageDraw.Draw(im)
    y0 = 560 + (1 - u) * 60
    stroke_text(d, (W / 2, y0), "WHAT WOULD YOU CHOOSE?", f_big, (255, 255, 255), 8, "mm")
    for k, (lab, sub, col) in enumerate([("A: GET OFF", "follow the girl", (226, 64, 40)), ("B: STAY", "trust the conductor", (40, 110, 230))]):
        uu = min(1, max(0, (t - t0 - 0.15 - k * 0.2) / 0.25)); yy = y0 + 120 + k * 230 + (1 - uu) * 40
        if uu <= 0: continue
        d.rounded_rectangle([150, yy, W - 150, yy + 190], 30, fill=col, outline=(255, 255, 255), width=6)
        d.text((W / 2, yy + 72), lab, font=f_btn, fill=(255, 255, 255), anchor="mm"); d.text((W / 2, yy + 140), sub, font=f_small, fill=(255, 255, 255), anchor="mm")
    yy = y0 + 600
    d.text((W / 2, yy), "Comment A or B", font=f_small, fill=(255, 255, 255), anchor="mm")
    d.rounded_rectangle([150, yy + 40, W - 150, yy + 120], 40, fill=(255, 255, 255))
    typed = "I would choose..."[:max(0, int((t - t0 - 1.2) * 9))]
    d.text((200, yy + 80), typed + ("|" if int(t * 2) % 2 else ""), font=f_small, fill=(90, 90, 100), anchor="lm")
    return im


import os
if os.environ.get("STILLS"):
    for t in map(float, os.environ["STILLS"].split(",")):
        i = int(t * FPS); im = Image.open(f"{FR}/{i:05d}.jpg").convert("RGB"); badge(im); title(im, t); subtitle(im, t); im = card(im, t); im.resize((360, 640)).save(f"/tmp/nb/ov_{t}.jpg")
    sys.exit()
meta = {}
for m in glob.glob(FR + "/meta_*.json"): meta.update({int(k): v for k, v in json.load(open(m)).items()})
n = int(END * FPS)
p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", "mix.wav",
                      "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", OUT], stdin=subprocess.PIPE)
for i in range(n):
    t = i / FPS; f = f"{FR}/{min(i, 1934):05d}.jpg"
    im = Image.open(f).convert("RGB")
    bl = meta.get(i, {}).get("blur", 0)
    if bl > 0.02: im = im.filter(ImageFilter.GaussianBlur(bl * 14))
    if t < 0.3: im = Image.blend(Image.new("RGB", im.size), im, t / 0.3)
    badge(im); title(im, t); subtitle(im, t); im = card(im, t)
    p.stdin.write(im.tobytes())
p.stdin.close(); p.wait()
