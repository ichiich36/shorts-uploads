# Kokoro voiceover for How It Was Built.  python3 vo.py script.json  -> vo.wav + timing.json (in the cwd)
# Ali 07.12.2026: sentence-by-sentence synthesis sounded monotone (every sentence starts and ends the same).
# So the script is spoken in chunks of several sentences at once (one model pass each = natural flow
# across sentences). Sentence starts are found from the pauses the model leaves, words by syllable weight
# snapped to energy dips.
import soundfile as sf, numpy as np, json, re, os, sys
from kokoro_onnx import Kokoro
KDIR = os.environ.get("KOKORO_DIR", "/tmp/kok")
SPEED = float(os.environ.get("SPEED", "0.88")); VOICE = os.environ.get("VOICE", "bm_fable")
MAXPH = 470  # phonemes per chunk (model limit 510)
k = Kokoro(KDIR + "/kokoro-v1.0.onnx", KDIR + "/voices-v1.0.bin")
lines = json.load(open(sys.argv[1]))['lines']
sr = 24000

def syl(w):
    w = re.sub(r'[^a-z0-9]', '', w.lower())
    if w.isdigit(): return len(w)
    n = len(re.findall(r'[aeiouy]+', w))
    if w.endswith('e') and n > 1: n -= 1
    return max(1, n)

def env_db(a, hop=0.01):
    fr = int(hop * sr)
    e = np.array([np.sqrt(np.mean(a[i:i + fr] ** 2)) for i in range(0, len(a) - fr, fr)])
    return 20 * np.log10(e + 1e-9)

# group sentences into chunks under the phoneme limit
nph = [len(k.tokenizer.phonemize(l, "en-gb")) for l in lines]
chunks, cur, size = [], [], 0
for i, n in enumerate(nph):
    if cur and size + n + 1 > MAXPH: chunks.append(cur); cur, size = [], 0
    cur.append(i); size += n + 1
chunks.append(cur)

out = [np.zeros(int(0.3 * sr), np.float32)]; t = 0.3; words = []; sents = []
for ci, idx in enumerate(chunks):
    text = " ".join(lines[i] for i in idx)
    a, _ = k.create(text, voice=VOICE, speed=SPEED, lang="en-gb", sentence_pause=0.25, clause_pause=0.08)
    a = a.astype(np.float32)
    db = env_db(a); peak = np.percentile(db, 95)
    # pauses: frames 30 dB under the peak, runs merged across tiny gaps
    sil = db < peak - 30
    runs, j = [], 0
    while j < len(sil):
        if sil[j]:
            s0 = j
            while j < len(sil) and (sil[j] or (j + 3 < len(sil) and sil[j + 1:j + 4].any())): j += 1
            runs.append((s0, j))
        else: j += 1
    d = len(a) / sr
    wts = [sum(syl(w) + 0.6 for w in lines[i].split()) for i in idx]
    cum = np.cumsum(wts) / sum(wts) * d
    cuts = []
    for b_ in cum[:-1]:
        cand = [r for r in runs if abs((r[0] + r[1]) / 2 * 0.01 - b_) < 1.2 and r[1] - r[0] >= 8]
        r = max(cand, key=lambda r: (r[1] - r[0]) - abs((r[0] + r[1]) / 2 * 0.01 - b_) * 10) if cand else None
        cuts.append(r)
    # the breath noise inside every real pause is gated to digital silence (it reads as hiss after the master)
    g = np.ones(len(a), np.float32); fade = int(0.012 * sr)
    for r in runs:
        if r[1] - r[0] < 8: continue
        i0, i1 = r[0] * 240 + fade, r[1] * 240 - fade
        if i1 > i0:
            g[i0:i1] = 0; g[i0 - fade:i0] = np.linspace(1, 0, fade); g[i1:i1 + fade] = np.minimum(g[i1:i1 + fade], np.linspace(0, 1, len(g[i1:i1 + fade])))
    a = a * g
    # split the chunk into sentences at those pauses; every sentence pause becomes at least MINP long
    MINP = float(os.environ.get("MINP", "0.45"))
    edges = [0] + [((r[0] + r[1]) // 2) * 240 if r else int(b_ * sr) for r, b_ in zip(cuts, cum[:-1])] + [len(a)]
    for k_, si in enumerate(idx):
        seg = a[edges[k_]:edges[k_ + 1]]
        nz = np.where(np.abs(seg) > 0.004)[0]
        lead = nz[0] if len(nz) else 0; tail = len(seg) - (nz[-1] + 1) if len(nz) else 0
        seg = seg[lead:len(seg) - tail]
        if k_ > 0 or ci > 0: out.append(np.zeros(int(MINP * sr), np.float32)); t += MINP
        sd = len(seg) / sr; sdb = env_db(seg) if len(seg) > 480 else np.zeros(1)
        ws = lines[si].split(); wt = np.array([syl(w) + 0.6 for w in ws], float)
        cumw = np.concatenate([[0], np.cumsum(wt)]) / wt.sum() * sd
        bw = cumw.copy()
        for jj in range(1, len(ws)):
            c0 = int(cumw[jj] / 0.01); lo, hi = max(1, c0 - 12), min(len(sdb) - 1, c0 + 12)
            if hi > lo: bw[jj] = (lo + int(np.argmin(sdb[lo:hi]))) * 0.01
        for jj, w in enumerate(ws): words.append(dict(s=si, w=w, a=round(t + bw[jj], 3), b=round(t + bw[jj + 1], 3)))
        sents.append((round(t, 3), round(t + sd, 3), lines[si]))
        out.append(seg.astype(np.float32)); t += sd
    print('chunk', ci, 'pauses found', sum(1 for r in cuts if r), 'of', len(cuts))
sf.write("vo.wav", np.concatenate(out), sr); json.dump(dict(words=words, sents=sents), open("timing.json", "w"))
print(round(t, 2), len(words), 'chunks', [len(c) for c in chunks]); [print(round(a, 2), round(b, 2), l[:40]) for a, b, l in sents]
