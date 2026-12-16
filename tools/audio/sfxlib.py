"""Gemeinsame Audio-Bibliothek für alle Kanäle: echte, lizenzfreie Soundeffekte und Musik.

Nutzung in jedem Ton-Skript (statt Sinus/Rauschen selbst zu bauen):

    import sys; sys.path.insert(0, '<repo>/tools/audio')
    import sfxlib as A
    sig = A.sfx('whoosh')            # zufällige (aber reproduzierbare) Variante der Kategorie
    sig = A.sfx('impact/heavy', k=2) # bestimmte Variante
    A.place(buf, sig, t0, gain)      # mono oder stereo Puffer
    bed = A.music('epic', dur)       # Musik geloopt mit Fades, gleiche Länge wie das Video
    bed = A.duck(bed, voice)         # Musik unter der Stimme absenken

Alle Dateien liegen in tools/audio/sfx/<kategorie>/ und tools/audio/music/<stimmung>/.
Herkunft + Lizenz jeder Datei: tools/audio/LICENSES.md (nur CC0 oder Pixabay Content License,
beide: kommerziell nutzbar auf YouTube/TikTok/Instagram, keine Namensnennung nötig).
`python3 sfxlib.py` listet alle Kategorien.
"""
import os, glob, subprocess, hashlib
import numpy as np

ROOT = os.path.dirname(os.path.abspath(__file__))
SR = 48000
_cache = {}
EXT = ('.ogg', '.wav', '.mp3', '.flac')


def kind_is_sfx(path):
    return os.sep + 'sfx' + os.sep in path


def _decode(path, sr):
    key = (path, sr)
    if key not in _cache:
        raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', path, '-ac', '1', '-ar', str(sr),
                              '-f', 'f32le', '-'], capture_output=True, check=True).stdout
        x = np.frombuffer(raw, np.float32).astype(np.float64)
        pk = np.abs(x).max() if len(x) else 1.0
        if kind_is_sfx(path):                 # Stille am Anfang abschneiden, damit der Sound genau auf dem Event sitzt
            nz = np.nonzero(np.abs(x) > 0.02 * pk)[0]
            if len(nz): x = x[max(0, nz[0] - int(0.003 * sr)):]
        _cache[key] = x / (pk + 1e-9)          # auf Spitze 1.0 normiert, Lautstärke über gain
    return _cache[key].copy()


def files(cat, kind='sfx'):
    base = os.path.join(ROOT, kind, cat)
    return sorted(f for f in glob.glob(os.path.join(base, '**', '*'), recursive=True) if f.lower().endswith(EXT))


def categories(kind='sfx'):
    out = {}
    for f in glob.glob(os.path.join(ROOT, kind, '**', '*'), recursive=True):
        if f.lower().endswith(EXT):
            c = os.path.relpath(os.path.dirname(f), os.path.join(ROOT, kind))
            out[c] = out.get(c, 0) + 1
    return dict(sorted(out.items()))


_counter = {}


def sfx(cat, k=None, sr=SR, pitch=1.0):
    """Ein Sound aus Kategorie `cat` (z.B. 'whoosh', 'impact/stone'). Ohne k: reihum durch die
    Varianten, damit wiederholte Effekte nicht identisch klingen. pitch<1 = tiefer/langsamer."""
    fs = files(cat)
    if not fs:
        raise FileNotFoundError(f'keine Sounds in Kategorie {cat!r}; vorhanden: {list(categories())}')
    if k is None:
        k = _counter.get(cat, int(hashlib.md5(cat.encode()).hexdigest(), 16) % len(fs))
        _counter[cat] = k + 1
    x = _decode(fs[k % len(fs)], int(round(sr / pitch)))
    return x


<<<<<<< HEAD
def music(mood, dur, sr=SR, k=0, fade_in=0.8, fade_out=2.0, start=0.0):
    """Musikbett: Track `k` aus music/<mood>/, ab `start` s, auf `dur` s geloopt (Crossfade), mit Fades."""
    fs = files(mood, 'music')
=======
# Tracks with a YouTube Content ID claim: never use again (see LICENSES.md).
BLOCKED_MUSIC = {
    '01_history_documentary.mp3',  # 15.12.2026 claimed as "Ancient Monuments - LowMile" (We Are Era Music AB), Autos Part 14 blocked worldwide
}


def music(mood, dur, sr=SR, k=0, fade_in=0.8, fade_out=2.0, start=0.0):
    """Musikbett: Track `k` aus music/<mood>/, ab `start` s, auf `dur` s geloopt (Crossfade), mit Fades."""
    fs = [f for f in files(mood, 'music') if os.path.basename(f) not in BLOCKED_MUSIC]
>>>>>>> origin/main
    if not fs:
        raise FileNotFoundError(f'keine Musik in {mood!r}; vorhanden: {list(categories("music"))}')
    x = _decode(fs[k % len(fs)], sr)[int(start * sr):]
    n = int(dur * sr)
    xf = int(1.5 * sr)
    out = x[:n]
    while len(out) < n:
        nxt = x
        r = np.linspace(0, 1, xf)
        out = np.concatenate([out[:-xf], out[-xf:] * (1 - r) + nxt[:xf] * r, nxt[xf:]])
        out = out[:n]
    out = out.copy()
    fi, fo = int(fade_in * sr), int(fade_out * sr)
    if fi: out[:fi] *= np.linspace(0, 1, fi)
    if fo: out[-fo:] *= np.linspace(1, 0, fo)
    return out


def duck(bed, voice, sr=SR, depth=0.6, thresh=0.04, att=0.08, rel=0.35):
    """Musik unter der Stimme absenken (Sidechain). bed/voice mono oder stereo."""
    v = voice if voice.ndim == 1 else voice.mean(1)
    v = np.pad(v, (0, max(0, len(bed) - len(v))))[:len(bed)]
    w = int(0.05 * sr)
    env = np.sqrt(np.convolve(v ** 2, np.ones(w) / w, 'same'))
    tgt = np.clip(env / thresh, 0, 1)
    g = np.empty_like(tgt); s = 0.0
    a, r = 1 - np.exp(-1 / (att * sr)), 1 - np.exp(-1 / (rel * sr))
    for i in range(0, len(tgt), 64):                      # blockweise, schnell genug
        c = tgt[i]; s += (a if c > s else r) * 64 * (c - s); s = min(max(s, 0), 1); g[i:i + 64] = s
    gain = 1 - depth * g
    return bed * (gain if bed.ndim == 1 else gain[:, None])


def place(buf, sig, t0, gain=1.0, pan=0.0, sr=SR):
    """Sound bei t0 Sekunden in buf mischen (mono: shape (N,), stereo: (N,2))."""
    i0 = int(round(t0 * sr))
    if i0 < 0: sig, i0 = sig[-i0:], 0
    if i0 >= len(buf) or len(sig) == 0: return buf
    sig = sig[:len(buf) - i0] * gain
    if buf.ndim == 1:
        buf[i0:i0 + len(sig)] += sig
    else:
        a = (pan + 1) * np.pi / 4
        buf[i0:i0 + len(sig), 0] += sig * np.cos(a); buf[i0:i0 + len(sig), 1] += sig * np.sin(a)
    return buf


if __name__ == '__main__':
    print('SFX:'); [print(f'  {c:28s} {n}') for c, n in categories().items()]
    print('Musik:'); [print(f'  {c:28s} {n}') for c, n in categories('music').items()]


# ---------------------------------------------------------------------------------------------
# Drop-in-Ersatz für die alten Synth-Helfer (thump, swell, whoosh, pluck, click, ...).
# Ein bestehendes Ton-Skript wird umgestellt, indem man NACH seinen eigenen def-Zeilen schreibt:
#     import sfxlib as A; globals().update(A.compat(SR))
# Dann liefern dieselben Aufrufe echte Aufnahmen statt Sinus/Rauschen. Zeiten und Lautstärken bleiben gleich.
# ---------------------------------------------------------------------------------------------
def _p(f, ref):          # Tonhöhen-Hinweis aus der alten Frequenz, sanft begrenzt
    try: return float(np.clip((float(f) / ref) ** 0.5, 0.8, 1.25))
    except Exception: return 1.0


def _fit(x, d, sr):      # auf Länge d kürzen mit kurzem Fade, falls d angegeben
    if d is None: return x
    n = int(d * sr)
    if len(x) > n:
        x = x[:n].copy(); f = min(len(x), int(0.04 * sr)); x[-f:] *= np.linspace(1, 0, f)
    return x


class Snd(np.ndarray):
    """Array, das sich mit anderen Sounds verschiedener Länge addieren lässt (kürzerer wird aufgefüllt)."""
    def _pad(self, o):
        if isinstance(o, np.ndarray) and o.ndim == 1 and self.ndim == 1 and len(o) != len(self):
            n = max(len(o), len(self))
            return np.pad(np.asarray(self), (0, n - len(self))), np.pad(np.asarray(o), (0, n - len(o)))
        return np.asarray(self), o
    def __add__(self, o): a, b = self._pad(o); return (a + b).view(Snd)
    __radd__ = __add__


def compat(sr=SR, level=0.7):
    _L = level
    class _Lv:                                 # Pegel-Multiplikator, der Snd zurückgibt
        def __mul__(self, x): return (np.asarray(x) * _L).view(Snd)
        __rmul__ = __mul__
    L = _Lv()
    def thump(f0=95, f1=48, dec=0.09, *a, **k):
        return L * sfx('impact/wood' if f0 >= 120 else 'punch', sr=sr, pitch=_p(f0, 95))
    def thud(*a, **k): return L * sfx('impact/stone', sr=sr)
    def swell(d=0.5, fc=2000, *a, **k): return L * 0.8 * _fit(sfx('whoosh', sr=sr), max(d, 0.4) + 0.3, sr)
    def whoosh(d=0.35, *a, **k): return L * 0.8 * _fit(sfx('whoosh', sr=sr), max(d, 0.4) + 0.3, sr)
    def sweep(f0=300, f1=900, d=0.6, *a, **k):
        return L * 0.6 * _fit(sfx('riser' if f1 > f0 else 'whoosh', sr=sr), d + 0.3, sr)
    def pluck(f=440, d=0.5, *a, **k): return L * 0.6 * sfx('ui/pop', sr=sr, pitch=_p(f, 600))
    def ping(f=1200, d=0.7, *a, **k): return L * 0.7 * sfx('ui/ding', sr=sr, pitch=_p(f, 1200))
    def chime(*a, **k): return L * sfx('ui/success', sr=sr)
    def pop(*a, **k): return L * sfx('ui/pop', sr=sr)
    def bubble(f=900, *a, **k): return L * sfx('ui/pop', sr=sr, pitch=_p(f, 900))
    def click(*a, **k): return L * sfx('ui/click', sr=sr)
    def clink(*a, **k): return L * 0.8 * sfx('impact/metal', sr=sr)
    def zap(d=0.3, f0=300, *a, **k): return L * 0.6 * _fit(sfx('ui/sparkle', sr=sr), max(d, 0.25) + 0.2, sr)
    def breath(d=1.0, fc=1400, *a, **k): return L * _fit(sfx('ambience/wind', sr=sr), d, sr)
    def buzz(f=110, d=0.28, *a, **k): return L * 0.6 * _fit(sfx('ambience/wind', k=2, sr=sr), max(d, 0.15), sr)
    def boing(f=200, d=0.6, *a, **k): return L * sfx('cartoon/boing', sr=sr, pitch=_p(f, 200))
    def squeal(d=0.6, *a, **k): return L * _fit(sfx('rope', sr=sr), d, sr)
    def drip(*a, **k): return L * sfx('water', sr=sr)
    out = {}
    for k, v in list(locals().items()):
        if callable(v) and not k.startswith('_') and k not in ('L',):
            out[k] = (lambda f: (lambda *a, **kw: np.asarray(f(*a, **kw)).view(Snd)))(v)
    return out
