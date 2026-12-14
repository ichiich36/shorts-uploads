#!/usr/bin/env python3
"""Satz- und Wortzeiten einer Gemini-Stimme neu berechnen (Ep14, 14.12.2026).

vo_gemini.py setzt Satzgrenzen manchmal auf die falsche Pause (Ep12, Ep13, Ep14). Gemini macht zwischen Sätzen
ca. 0,8-1,1 s Pause, innerhalb eines Satzes (Komma, Doppelpunkt) nur 0,2-0,45 s. Dieses Skript nimmt daher die
N-1 längsten Pausen als Satzgrenzen, legt Komma-Teilsätze auf die inneren Pausen und verteilt die Wörter
nach Silben (an Pegel-Minima geschnappt).

Aufruf:  python3 retime.py vo/script.json vo/vo.wav vo/timing.json [--tempo 1.1]
--tempo teilt alle Zeiten (für ffmpeg atempo beim Säubern). Gibt die Satzzeiten zum Prüfen aus.
"""
import json, re, sys
import numpy as np
import soundfile as sf

args = sys.argv[1:]
tempo = 1.0
if '--tempo' in args:
    i = args.index('--tempo'); tempo = float(args[i + 1]); del args[i:i + 2]
script, wav, out = args
lines = json.load(open(script))['lines']
a, sr = sf.read(wav)
if a.ndim > 1: a = a.mean(1)
fr = int(0.01 * sr)
e = np.array([np.sqrt(np.mean(a[i:i + fr] ** 2)) for i in range(0, len(a) - fr, fr)])
quiet = e < 10 ** (-38 / 20)
gaps = []; i = 0
while i < len(quiet):
    if quiet[i]:
        j = i
        while j < len(quiet) and quiet[j]: j += 1
        if j - i >= 18: gaps.append((i * 0.01, j * 0.01))
        i = j
    else: i += 1
# drop the leading / trailing silence
lead = gaps[0][1] if gaps and gaps[0][0] == 0 else 0.0
end = gaps[-1][0] if gaps and gaps[-1][1] >= len(e) * 0.01 - 0.02 else len(e) * 0.01
gaps = [g for g in gaps if g[0] > lead and g[1] < end]
N = len(lines)
if len(gaps) < N - 1: sys.exit('nur %d Pausen gefunden, %d Satzgrenzen gebraucht' % (len(gaps), N - 1))
big = sorted(sorted(gaps, key=lambda g: g[0] - g[1])[:N - 1])
small = [g for g in gaps if g not in big]
bounds = [lead] + [x for g in big for x in g] + [end]

def syl(w):
    w = re.sub(r'[^a-z0-9]', '', w.lower())
    if w.isdigit(): return max(2, len(w) + 1)
    n = len(re.findall(r'[aeiouy]+', w))
    if w.endswith('e') and n > 1: n -= 1
    return max(1, n)

def spread(ws, s0, s1):
    w = np.array([syl(x) + 0.6 for x in ws]); c = np.concatenate([[0], np.cumsum(w)]) / w.sum() * (s1 - s0) + s0
    b = c.copy()
    for j in range(1, len(ws)):
        c0 = int(c[j] / 0.01); lo, hi = max(1, c0 - 10), min(len(e) - 1, c0 + 10)
        if hi > lo: b[j] = (lo + int(np.argmin(e[lo:hi]))) * 0.01
    b = np.maximum.accumulate(b); b[0] = s0; b[-1] = s1
    return [(x, b[j], b[j + 1]) for j, x in enumerate(ws)]

words, sents = [], []
for si, l in enumerate(lines):
    s0, s1 = bounds[2 * si], bounds[2 * si + 1]
    ws = l.split()
    inner = [g for g in small if s0 < g[0] and g[1] < s1]
    # split the sentence at punctuation; give each inner pause to the punctuation mark nearest its estimated time
    cuts = [j + 1 for j, x in enumerate(ws[:-1]) if re.search(r'[,;:]$', x)]
    wt = np.array([syl(x) + 0.6 for x in ws]); cum = np.concatenate([[0], np.cumsum(wt)]) / wt.sum()
    segs, used = [], set()
    for g in inner:
        rel = (g[0] - s0) / (s1 - s0)
        best = min((c for c in cuts if c not in used), key=lambda c: abs(cum[c] - rel), default=None)
        if best is not None and abs(cum[best] - rel) < 0.25: used.add(best); segs.append((best, g))
    segs.sort()
    k0, t0 = 0, s0
    for k, g in segs + [(len(ws), (s1, s1))]:
        words += [dict(s=si, w=x, a=round(p / tempo, 3), b=round(q / tempo, 3)) for x, p, q in spread(ws[k0:k], t0, g[0])]
        k0, t0 = k, g[1]
    sents.append((round(s0 / tempo, 3), round(s1 / tempo, 3), l))
json.dump(dict(words=words, sents=sents), open(out, 'w'))
for s0, s1, l in sents: print('%6.2f %6.2f  %4.1f W/s  %s' % (s0, s1, len(l.split()) / (s1 - s0), l[:44]))
print('Pausen im Satz genutzt:', sum(1 for _ in words) and len(small), '| Gesamt %.1f W/s' % (sum(len(l.split()) for l in lines) / (sents[-1][1] - sents[0][0])))
