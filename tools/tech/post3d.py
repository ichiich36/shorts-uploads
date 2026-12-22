"""Schrift und Ton für die 3D-Folgen: legt Texte über die gerenderten Bilder und baut das fertige Video.
    import post3d as P
    P.video(bilder, zeichnen, 'ton.wav', 'aus.mp4')   # zeichnen(T, i) ruft T.text / T.pill auf
    m = P.Mix(dauer); m.add('impact/wood', t, gain, speed=1., lp=900); m.save('ton.wav')   # -20 LUFS, weich
"""
import os, sys, subprocess, glob
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
W, H, FPS = 1080, 1920, 30
_f = {}
def font(size, w='Black'):
    k = (size, w)
    if k not in _f: _f[k] = ImageFont.truetype(f'/usr/share/fonts/opentype/inter/InterDisplay-{w}.otf', size)
    return _f[k]
def ease(x): x = max(0., min(1., x)); return x * x * (3 - 2 * x)
class Layer:
    def __init__(s): s.im = Image.new('RGBA', (W, H)); s.used = False
    def _put(s, tile, x, y, a):
        if a < 1: tile.putalpha(tile.getchannel('A').point(lambda v: int(v * a)))
        s.im.alpha_composite(tile, (max(0, int(x)), max(0, int(y)))); s.used = True
    def text(s, t, cx, y, size, col=(255, 255, 255), a=1., pop=1.):
        """Fette Schrift, mittig um cx, mit weichem Schatten. pop < 1 lässt sie aufspringen."""
        if a <= .01: return
        f = font(max(4, int(size * pop))); l, t0, r, b = f.getbbox(t); w, h = r - l, b - t0; m = 40
        sh = Image.new('L', (w + 2 * m, h + 2 * m)); ImageDraw.Draw(sh).text((m - l, m - t0 + 4), t, 255, f, stroke_width=5, stroke_fill=255)
        sh = sh.filter(ImageFilter.GaussianBlur(11)).point(lambda v: min(255, int(v * 1.05)))
        tile = Image.new('RGBA', sh.size, (10, 14, 26, 0)); tile.putalpha(sh.point(lambda v: int(v * .72)))
        ImageDraw.Draw(tile).text((m - l, m - t0), t, (*col, 255), f, stroke_width=3, stroke_fill=(16, 20, 34, 255)); s._put(tile, cx - w / 2 - m, y - h / 2 - m, a)
    def pill(s, t, cx, y, size=54, a=1., bg=(255, 255, 255), fg=(18, 22, 36)):
        if a <= .01: return
        f = font(size, 'ExtraBold'); w = int(f.getlength(t)); pw, ph = w + 72, int(size * 1.62)
        tile = Image.new('RGBA', (pw * 2, ph * 2)); ImageDraw.Draw(tile).rounded_rectangle((0, 0, pw * 2 - 1, ph * 2 - 1), ph, (*bg, 240)); tile = tile.resize((pw, ph), Image.LANCZOS)
        ImageDraw.Draw(tile).text((pw / 2, ph / 2), t, (*fg, 255), f, anchor='mm'); s._put(tile, cx - pw / 2, y - ph / 2, a)
def compose(path, draw, i):
    im = Image.open(path).convert('RGB')
    if im.size != (W, H): im = im.resize((W, H), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2, 45, 2))
    T = Layer(); draw(T, i)
    if T.used: im.paste(T.im, (0, 0), T.im)
    return im
def video(frames, draw, wav, out, crf=17):
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', wav, '-c:v', 'libx264', '-preset', 'medium',
                          '-crf', str(crf), '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-vf', 'scale=out_color_matrix=bt709', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', out], stdin=subprocess.PIPE)
    for i, f in enumerate(frames): p.stdin.write(compose(f, draw, i).tobytes())
    p.stdin.close(); assert p.wait() == 0
class Mix:
    def __init__(s, dur):
        import sfxlib; s.A = sfxlib; s.SR = sfxlib.SR; s.b = np.zeros(int(dur * s.SR)); s.c = {}
    def clip(s, cat, k=0, speed=1., lp=None, dur=None, fade=.05):
        """Geräusch holen, Tempo/Tonhöhe ändern, Höhen wegnehmen, kürzen."""
        key = (cat, k, round(speed, 2), lp, dur)
        if key not in s.c:
            x = s.A.sfx(cat, k=k); x = np.interp(np.arange(0, len(x) - 1, speed), np.arange(len(x)), x)
            if dur: x = x[:int(dur * s.SR)].copy(); n = min(len(x), int(fade * s.SR)); x[-n:] *= np.linspace(1, 0, n)
            if lp: F = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / s.SR); x = np.fft.irfft(F / (1 + (q / lp) ** 4), len(x))
            s.c[key] = x / (np.abs(x).max() + 1e-9)
        return s.c[key]
    def put(s, x, t, g):
        i = int(t * s.SR); j = max(0, -i); i = max(i, 0); n = min(len(x) - j, len(s.b) - i)
        if n > 0: s.b[i:i + n] += x[j:j + n] * g
    def add(s, cat, t, g, k=0, **kw): s.put(s.clip(cat, k, **kw), t, g)
    def bed(s, cat, g, k=0, lp=2500):
        """Ruhiges Hintergrundgeräusch über die ganze Länge."""
        x = s.clip(cat, k, lp=lp); x = np.tile(x, len(s.b) // len(x) + 1)[:len(s.b)]; s.b += x * g
    def save(s, out, lufs=-20):
        import wave
        n = int(.5 * s.SR); s.b[-n:] *= np.linspace(1, 0, n); s.b[:480] *= np.linspace(0, 1, 480); x = s.b / (np.abs(s.b).max() + 1e-9) * .7
        with wave.open(out + '.raw.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(s.SR); w.writeframes((x * 32767).astype('<i2').tobytes())
        import re                                             # gleichmäßig anheben statt zu verdichten, damit leise Klacks leise bleiben
        r = subprocess.run(['ffmpeg', '-hide_banner', '-i', out + '.raw.wav', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
        g = lufs - float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1])
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', out + '.raw.wav', '-af', f'volume={g}dB,alimiter=limit=0.7:level=false', '-ar', '48000', '-ac', '2', out], check=True); os.remove(out + '.raw.wav')
