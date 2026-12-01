"""Story_03: 'The Pig War' (1859) - Mia & Leo walk through the story (style v2, copy of ../story2.py).
Voice: voice/pig_war/NN.mp3 (ElevenLabs eleven_v4, 1 take per line). Word times come from a pause/syllable
alignment of each line (align_line), so pictures + SFX land on the spoken word.
python3 pig_war.py info | stills t1 t2 ... | audio | video start end part
"""
import sys, os, math, subprocess, wave, re
import numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import toon as TOON
from toon import *

W, H, FPS, SR = 1080, 1920, 30, 44100
NAME = 'pig_war'
VOICE = os.path.join(HERE, 'voice', NAME)
OUT = os.path.join(HERE, 'out', NAME)
TITLE = ('America vs Britain', 'over ONE PIG')

# ---------------- cast ----------------
MIA = Char(SKIN[0], 'curly', C('#c9502e'), C('#1f9e9a'), C('#178a86'), C('#2f3a6b'), lashes=True)
LEO = Char(SKIN[1], 'short', C('#3b2a22'), C('#e8b636'), C('#d4a020'), C('#36415e'))
FARMER = Char(SKIN[0], 'short', C('#7a4b2a'), C('#6b9a4f'), None, C('#3f5f8f'), beard=True)
REDCOAT = Char(SKIN[3], 'short', C('#c9a66b'), C('#c23b2e'), C('#000000'), C('#20263a'), mustache=True, tie=C('#f4f1ea'))
PICKETT = Char(SKIN[0], 'long', C('#6b4423'), C('#2b4581'), C('#000000'), C('#5b7fb8'), mustache=True, tie=C('#1d1d1d'))
ADMIRAL = Char(SKIN[3], 'bald', C('#e3e3e3'), C('#1d2742'), C('#000000'), C('#1d2742'), tie=C('#f4f1ea'), belly=1.15)
KAISER = Char(SKIN[0], 'bald', C('#f2f2f2'), C('#27344f'), C('#000000'), C('#1a1a1a'), mustache=True, beard=True, tie=C('#c9a15b'))
SOLD = [Char(SKIN[k % 4], 'short', C(hc), C('#2b4581'), C('#000000'), C('#5b7fb8'), tie=C('#1d1d1d'))
        for k, hc in enumerate(('#3b2a22', '#6b4423', '#1d1d1d', '#8a6a3a'))]
ARM_POSES['toastR'] = ((10, 4), (40, 60))   # right arm raised inwards (glass)
ARM_POSES['toastL'] = ((40, 60), (10, 4))
ARM_POSES['aim'] = ((10, 4), (55, 0))

# ---------------- script ----------------
# (file, speaker, spoken text (as sent to ElevenLabs), captions [(first token, caption text)])
LINES = [
    ('01', 'M', "Leo, America and Britain almost went to war... over a pig!",
     [('Leo,', "Leo, America and Britain almost went to war..."), ('over', "...over a PIG!")]),
    ('02', 'L', "[laughs] A pig? How?", [('A', "A pig? How?")]),
    ('03', 'M', "1859. An island between the U.S. and Canada. Both countries claimed it. An American farmer caught a British pig eating his potatoes... and shot it.",
     [('1859.', "1859."), ('An', "An island between the U.S. and Canada."), ('Both', "Both countries claimed it."),
      ('An', "An American farmer caught a British pig eating his potatoes..."), ('and', "...and shot it.")]),
    ('04', 'L', "Okay, rude. But that's not a war.", [('Okay,', "Okay, rude."), ('But', "But that's not a war.")]),
    ('05', 'M', "The British threatened to arrest him, so settlers called the U.S. Army. Captain Pickett landed with 64 soldiers.",
     [('The', "The British threatened to arrest him,"), ('so', "so settlers called the U.S. Army."), ('Captain', "Captain Pickett landed with 64 soldiers.")]),
    ('06', 'L', "For one pig?!", [('For', "For one pig?!")]),
    ('07', 'M', "Britain sent warships. By late August, 461 Americans and 14 cannons faced five warships and over 2,000 British troops.",
     [('Britain', "Britain sent warships."), ('By', "By late August,"), ('461', "461 Americans and 14 cannons"),
      ('faced', "faced five warships"), ('and', "and over 2,000 British troops.")]),
    ('08', 'L', "Okay... now it's serious.", [('Okay...', "Okay... now it's serious.")]),
    ('09', 'M', "But the British admiral refused to fight. He said he would not involve two great nations in a war... over a squabble about a pig.",
     [('But', "But the British admiral refused to fight."), ('He', "He said he would not involve two great nations in a war..."),
      ('over', "...over a squabble about a pig.")]),
    ('10', 'L', "So everybody went home?", [('So', "So everybody went home?")]),
    ('11', 'M', "Nope! Both armies stayed. For twelve years! The officers even went to church together and shared whisky and cigars.",
     [('Nope!', "Nope!"), ('Both', "Both armies stayed."), ('For', "For twelve years!"),
      ('The', "The officers even went to church together"), ('and', "and shared whisky and cigars.")]),
    ('12', 'L', "[laughs] Best war ever.", [('Best', "Best war ever.")]),
    ('13', 'M', "In 1872, the German Kaiser decided: the island goes to America. And the only casualty of the war... was the pig.",
     [('In', "In 1872, the German Kaiser decided:"), ('the@2', "the island goes to America."),
      ('And', "And the only casualty of the war..."), ('was', "...was the PIG.")]),
    ('14', 'L', "Poor pig. Team farmer or team pig? Follow for more crazy true stories!",
     [('Poor', "Poor pig."), ('Team', "Team farmer or team pig?"), ('Follow', "Follow for more crazy true stories!")]),
]
# pause after each line: short inside a scene, a bit longer before a scene change
GAP = {'01': 0.15, '02': 0.32, '03': 0.15, '04': 0.15, '05': 0.15, '06': 0.32, '07': 0.15, '08': 0.32,
       '09': 0.15, '10': 0.32, '11': 0.15, '12': 0.32, '13': 0.32}
START = 0.2   # first word almost immediately (hook)
TAIL = 1.6

def load_audio(path, sr=SR):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()

# ---------------- word alignment (pauses <-> punctuation, syllables in between) ----------------
SYL_OVR = {'1859': 5, '1872': 6, '64': 3, '461': 6, '14': 2, '2000': 3, 'us': 2, '[laughs]': 3, 'leo': 2, 'okay': 2}
def tkey(tok): return re.sub(r'[^a-z0-9]', '', tok.lower())
def syl(tok):
    k = re.sub(r'[^a-z0-9\[\]]', '', tok.lower())
    if k in SYL_OVR: return SYL_OVR[k]
    w = re.sub(r'[^a-z]', '', k)
    if not w: return 1
    n = len(re.findall(r'[aeiouy]+', w))
    if w.endswith('e') and not w.endswith(('le', 'ee')) and n > 1: n -= 1
    return max(1, n)
def brk(tok):
    if tok.startswith('['): return 1.0
    if tok.lower() == 'u.s.': return 0.0
    if tok.endswith('...') or tok[-1:] in '.!?': return 1.0
    if tok[-1:] in ',:;': return 0.7
    return 0.0
def _runs(m, v):
    out, i = [], 0
    while i < len(m):
        if m[i] == v:
            j = i
            while j < len(m) and m[j] == v: j += 1
            out.append((i, j)); i = j
        else: i += 1
    return out
def speech_info(a):
    hop, win = SR // 100, int(0.03 * SR)
    n = max(1, (len(a) - win) // hop)
    idx = np.arange(win)[None, :] + hop * np.arange(n)[:, None]
    e = np.sqrt(np.mean(a[idx] ** 2, axis=1) + 1e-12)
    db = 20 * np.log10(e + 1e-9)
    db = np.convolve(np.pad(db, 2, mode='edge'), np.ones(5) / 5, mode='valid')
    fl, pk = np.percentile(db, 8), np.percentile(db, 95)
    m = db > fl + 0.30 * (pk - fl)
    dt = hop / SR
    sp = _runs(m, True)
    on, off = sp[0][0] * dt, sp[-1][1] * dt
    pauses = [(p * dt, q * dt) for p, q in _runs(m, False) if p * dt > on and q * dt < off and (q - p) * dt >= 0.10]
    return on, off, pauses

def align_line(toks, on, off, pauses):
    sy = np.array([syl(t) + 0.6 for t in toks], float)
    cands = [i for i, t in enumerate(toks[:-1]) if brk(t) > 0]
    M, K = len(cands), len(pauses)
    R = sy.sum() / max(0.3, (off - on) - sum(b - a for a, b in pauses))
    cs = np.concatenate([[0], np.cumsum(sy)])
    def cost(j0, k0, j1, k1):
        wf = 0 if j0 < 0 else cands[j0] + 1
        wt = len(toks) - 1 if j1 >= M else cands[j1]
        S_ = cs[wt + 1] - cs[wf]
        tf = on if k0 < 0 else pauses[k0][1]
        tt_ = off if k1 >= K else pauses[k1][0]
        sk = pauses[k0 + 1:k1] if k1 > k0 + 1 else []
        Tm = (tt_ - tf) - sum(b - a for a, b in sk)
        if Tm <= 0.05 or S_ <= 0: return 1e9
        c = 3.0 * math.log((S_ / Tm) / R) ** 2 * min(1.0, S_ / 10.0)
        c += sum({1.0: 0.8, 0.7: 0.5}.get(brk(toks[cands[j]]), 0.3) for j in range(j0 + 1, min(j1, M)))
        c += sum(0.2 if b - a < 0.25 else 0.5 for a, b in sk)
        return c
    best = {(-1, -1): (0.0, None)}
    for (j, k) in sorted([(j, k) for j in range(M) for k in range(K)]) + [(M, K)]:
        bc, bp = 1e18, None
        for (pj, pk), (pc, _) in best.items():
            if pj < j and pk < k and pc < 1e17:
                c = pc + cost(pj, pk, j, k)
                if c < bc: bc, bp = c, (pj, pk)
        best[(j, k)] = (bc, bp)
    matches, node = [], best[(M, K)][1]
    while node and node != (-1, -1):
        matches.append((cands[node[0]], pauses[node[1]])); node = best[node][1]
    st, en = [None] * len(toks), [None] * len(toks)
    st[0], en[-1] = on, off
    for wi, (a, b) in matches: en[wi] = a; st[wi + 1] = b
    i = 0
    while i < len(toks):
        j = i
        while en[j] is None: j += 1
        s0, e0 = st[i], en[j]
        w = sy[i:j + 1]; c = np.concatenate([[0], np.cumsum(w)]) / w.sum()
        for n_ in range(i, j + 1):
            st[n_] = s0 + (e0 - s0) * c[n_ - i]; en[n_] = s0 + (e0 - s0) * c[n_ - i + 1]
        i = j + 1
    return st, en

VO = []
t = START
for fid, spk, text, caps in LINES:
    a = load_audio(os.path.join(VOICE, fid + '.mp3'))
    on, off, pauses = speech_info(a)
    toks = text.split()
    st, en = align_line(toks, on, off, pauses)
    words = [dict(tok=tk, key=tkey(tk), start=s_, end=e_) for tk, s_, e_ in zip(toks, st, en)]
    ci, k0 = [], -1
    for key, ctext in caps:   # 'tok@N' = N-th occurrence of tok in the line
        if '@' in key:
            key, occ = key.split('@'); k = [j for j, tk in enumerate(toks) if tk == key][int(occ) - 1]
        else:
            k = next(j for j in range(k0 + 1, len(toks)) if toks[j] == key)
        ci.append((k, ctext)); k0 = k
    hop = SR // FPS
    env = np.array([np.sqrt(np.mean(a[k * hop:(k + 1) * hop] ** 2) + 1e-12) for k in range(int(math.ceil(len(a) / hop)))])
    env = np.clip(np.nan_to_num(env) / (np.percentile(env, 95) + 1e-6), 0, 1.2)
    VO.append(dict(id=fid, spk=spk, caps=ci, t0=t, dur=len(a) / SR, off=off, t_end=t + off, audio=a, env=env, words=words))
    t += off + GAP.get(fid, 0.0)
END_SPEECH = VO[-1]['t_end']
DURATION = END_SPEECH + TAIL
L = {v['id']: v for v in VO}

def T(fid, rel=0.0): return L[fid]['t0'] + rel
def _word(fid, key, occ):
    n = 0
    for w in L[fid]['words']:
        if w['key'] == key:
            n += 1
            if n == occ: return w
    raise KeyError((fid, key, occ))
def WT(fid, key, occ=1): return L[fid]['t0'] + _word(fid, key, occ)['start']
def WE(fid, key, occ=1): return L[fid]['t0'] + _word(fid, key, occ)['end']

SCENES = [
    ('room', 0.0), ('map', T('03') - 0.25), ('farm', WT('03', 'an', 2) - 0.3), ('beach', WT('05', 'captain') - 0.25),
    ('standoff', T('07') - 0.25), ('admiral', T('09') - 0.25), ('camp', T('11') - 0.25), ('pals', WT('11', 'the') - 0.25),
    ('kaiser', T('13') - 0.25), ('rip', WT('13', 'and') - 0.25), ('end', WT('14', 'team') - 0.3),
]
def scene_at(tt):
    cur = (SCENES[0][0], SCENES[0][1], 0)
    for i, s in enumerate(SCENES):
        if tt >= s[1]: cur = (s[0], s[1], i)
    return cur

def speaking(spk, tt):
    for v in VO:
        if v['spk'] == spk and v['t0'] <= tt < v['t0'] + v['dur']:
            k = int((tt - v['t0']) * FPS)
            return float(v['env'][min(k, len(v['env']) - 1)])
    return 0.0

def caption_at(tt):
    if tt < VO[0]['t0']:                       # hook text already on frame 0
        return (VO[0]['caps'][0][1], -1.0, VO[0]['spk'])
    cur = None
    for i, v in enumerate(VO):
        if tt >= v['t0'] - 0.06: cur = i
    v = VO[cur]
    nxt = VO[cur + 1]['t0'] if cur + 1 < len(VO) else 1e9
    if tt > v['t_end'] + 0.45 and tt < nxt - 0.06: return None
    res = None
    for n_, (wi, txt) in enumerate(v['caps']):
        ts_ = v['t0'] if n_ == 0 else v['t0'] + v['words'][wi]['start'] - 0.06
        if tt >= ts_ or n_ == 0: res = (txt, ts_, v['spk'])
    if cur == 0 and res[1] == VO[0]['t0']: res = (res[0], -1.0, res[2])
    return res

def blink(tt, seed):
    p = (tt + seed * 1.37) % 3.7
    return 1.0 if p < 0.12 else 0.0

def ease(x): x = max(0.0, min(1.0, x)); return 1 - (1 - x) ** 3
def easeio(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)
def pop(tt, t0, d=0.35):
    x = (tt - t0) / d
    if x <= 0: return 0.0
    if x >= 1: return 1.0
    return 1 + 0.25 * math.sin(x * math.pi) * (1 - x) + (ease(x) - 1)
def win(tt, a, b, fi=0.25, fo=0.25):   # visibility window with fades
    return min(ease((tt - a) / fi), 1 - ease((tt - b) / fo))

def blit_once(img, s, *a, **k):   # for counters: do not grow the text cache
    blit_text(img, s, *a, **k)
    for key in [k_ for k_ in TOON._tc if k_[0] == s]: TOON._tc.pop(key, None)

# ---------------- helpers: backgrounds ----------------
_bg = {}
def vgrad(c0, c1, y0=0, y1=H):
    ys = np.clip((np.arange(H) - y0) / max(1, (y1 - y0)), 0, 1)[:, None, None]
    return (np.array(c0, np.float32) * (1 - ys) + np.array(c1, np.float32) * ys).repeat(W, 1)

def floor_planks(img, y0, col):
    rect(img, 0, y0, W, H, col)
    for y in range(y0, H, 70):
        line(img, (0, y), (W, y), shade(col, 0.85), 3)
        off = ((y - y0) // 70) % 2 * 120
        for x in range(off, W, 240):
            line(img, (x, y), (x, y + 70), shade(col, 0.85), 3)

def pines(img, xs, base, h, col):
    for i, x in enumerate(xs):
        hh = h * (0.8 + 0.35 * ((i * 37) % 7) / 7)
        rect(img, x - 6, base - 20, x + 6, base, C('#5a3a28'))
        for k in range(3):
            w_ = hh * (0.42 - k * 0.1)
            y0 = base - 15 - k * hh * 0.25
            poly(img, [(x - w_, y0), (x + w_, y0), (x, y0 - hh * 0.5)], col)

def bg_room():
    img = np.full((H, W, 3), C('#f3dcaa'), np.uint8)
    for x in range(0, W, 64): rect(img, x, 0, x + 30, 1060, C('#ecd197'))
    rect(img, 0, 1000, W, 1080, C('#c98f5b')); rect(img, 0, 1000, W, 1012, C('#a8703f'))
    floor_planks(img, 1080, C('#b5734a'))
    ell(img, 540, 1500, 470, 120, C('#c4524a')); ell(img, 540, 1500, 400, 92, C('#d9694f'), th=8)
    rect(img, 610, 380, 990, 690, C('#4b3c86'))
    for i, (x, h) in enumerate([(620, 120), (690, 180), (760, 90), (820, 150), (900, 200), (950, 110)]):
        rect(img, x, 690 - h, x + 60, 690, C('#2e2556'))
        for wy in range(690 - h + 20, 690, 36): rect(img, x + 15, wy, x + 25, wy + 12, C('#f2c94c'))
    circ(img, 920, 440, 28, C('#f5f0d6'))
    rect(img, 610, 525, 990, 537, C('#ffffff')); rect(img, 793, 380, 807, 690, C('#ffffff'))
    cv2.rectangle(img, (604, 374), (996, 696), C('#ffffff'), 12)
    rect(img, 590, 696, 1010, 716, C('#f3f3f3'))
    for x0 in (560, 960): rect(img, x0, 350, x0 + 60, 760, C('#ec7a64'))
    rect(img, 545, 345, 1035, 360, C('#a8703f'))
    rr(img, 90, 400, 510, 660, 16, C('#2b2b33')); rect(img, 108, 418, 492, 642, C('#87b6e0'))
    rect(img, 200, 660, 400, 680, C('#2b2b33')); rr(img, 120, 900, 480, 1000, 10, C('#7a4e32'))
    rr(img, 990, 900, 1070, 1000, 8, C('#e0784e'))
    for a in range(-60, 61, 30):
        ell(img, 1030 + a * 0.6, 840, 22, 70, C('#3f9a5c'), a)
    line(img, (540, 0), (540, 230), C('#333333'), 4)
    poly(img, [(470, 300), (610, 300), (580, 230), (500, 230)], C('#f2c94c'))
    circ(img, 540, 480, 52, C('#ffffff')); circ(img, 540, 480, 52, C('#c4524a'), 8)
    line(img, (540, 480), (540, 448), C('#333333'), 5); line(img, (540, 480), (565, 492), C('#333333'), 5)
    return img

SEA, SEA2 = C('#4fa6dc'), C('#2f7fbf')
CANADA = [(0, 0), (720, 0), (720, 330), (650, 400), (530, 450), (410, 520), (270, 600), (130, 640), (0, 660)]
USA_R = [(W, 640), (985, 660), (890, 740), (850, 860), (880, 980), (965, 1060), (W, 1090)]
USA_B = [(0, 1250), (300, 1215), (560, 1245), (760, 1205), (W, 1185), (W, H), (0, H)]
def island_pts(cx, cy, rx, ry, seed=3):
    rng_ = np.random.default_rng(seed)
    pts = []
    for k in range(28):
        a = 2 * math.pi * k / 28
        r = 1 + 0.12 * math.sin(3 * a + 1) + 0.07 * math.sin(7 * a) + 0.03 * rng_.standard_normal()
        pts.append((cx + math.cos(a) * rx * r, cy + math.sin(a) * ry * r))
    return pts
ISLAND = island_pts(520, 885, 200, 105)
def bg_map():
    img = vgrad(SEA, SEA2, 300, 1400).astype(np.uint8)
    for pts, col in ((CANADA, C('#86c27a')), (USA_R, C('#86c27a')), (USA_B, C('#7ab86f'))):
        cv2.polylines(img, [P(*pts)], True, C('#f0dca0'), 22, AA)
        poly(img, pts, col)
    pines(img, [80, 170, 250, 330, 120, 420], 560, 90, C('#4d8f4f'))
    sand = [(520 + (x - 520) * 1.09, 885 + (y - 885) * 1.12) for x, y in ISLAND]
    poly(img, sand, C('#f0dca0')); poly(img, ISLAND, C('#8fd07e'))
    for (x, y) in ((430, 900), (470, 860), (600, 920), (650, 880), (540, 930)):
        circ(img, x, y, 26, C('#5fa35a')); circ(img, x + 18, y + 10, 20, C('#5fa35a'))
    blit_text(img, 'CANADA', 230, 405, 54, (255, 255, 255), stroke=5, stroke_col=C('#2b5a2b'))
    blit_text(img, '(British)', 230, 468, 34, (255, 255, 255), stroke=4, stroke_col=C('#2b5a2b'))
    blit_text(img, 'USA', 975, 830, 54, (255, 255, 255), stroke=5, stroke_col=C('#2b5a2b'))
    return img
WAVE_PTS = None
def waves(img, tt, bgname, n=26, seed=5):
    global WAVE_PTS
    if WAVE_PTS is None or WAVE_PTS[0] != bgname:
        b = BG(bgname); rng_ = np.random.default_rng(seed); pts = []
        while len(pts) < n:
            x, y = rng_.uniform(40, W - 40), rng_.uniform(340, 1380)
            px = b[int(y), int(x)].astype(int)
            if px[0] > px[1] + 20 and px[0] > 150: pts.append((x, y, rng_.uniform(0, 6)))
        WAVE_PTS = (bgname, pts)
    for x, y, ph in WAVE_PTS[1]:
        dx = 10 * math.sin(tt * 1.3 + ph)
        ell(img, x + dx, y, 20, 6, C('#d8f0ff'), 0, 200, 340, th=3)

def bg_farm():
    img = vgrad(C('#8fd0f5'), C('#e3f5ff'), 0, 1000).astype(np.uint8)
    for (cx, cy, r, col) in ((180, 1080, 420, C('#a9d18e')), (820, 1120, 520, C('#9cc986')), (520, 1150, 450, C('#b3d99a'))):
        circ(img, cx, cy, r, col)
    pines(img, [40, 120, 210, 880, 960, 1040, 300, 790], 870, 230, C('#4d8f4f'))
    ell(img, 250, 330, 120, 36, C('#ffffff')); ell(img, 820, 270, 150, 40, C('#ffffff'))
    rect(img, 0, 1000, W, H, C('#86bf62'))
    # log cabin
    rect(img, 30, 760, 330, 1030, C('#a0683c'))
    for y in range(770, 1030, 34): line(img, (30, y), (330, y), C('#7d4f2c'), 5)
    poly(img, [(10, 770), (350, 770), (180, 640)], C('#6e4a30'))
    rect(img, 140, 900, 220, 1030, C('#5a3a22')); rect(img, 250, 840, 310, 900, C('#bfe1ff'))
    rect(img, 270, 640, 300, 720, C('#7a6a66'))
    # fence
    for x in range(360, 1080, 90): rect(img, x, 960, x + 14, 1040, C('#c9a26b'))
    rect(img, 350, 975, W, 988, C('#c9a26b')); rect(img, 350, 1010, W, 1022, C('#c9a26b'))
    # potato patch
    for k, y in enumerate(range(1080, 1250, 42)):
        ell(img, 700, y, 260, 16, C('#7a5233'))
        for x in range(470 + (k % 2) * 30, 940, 62):
            for dx, dy in ((-10, -14), (8, -18), (0, -26)): circ(img, x + dx, y + dy, 11, C('#4f9a45'))
    return img

def bg_beach():
    img = vgrad(C('#7fc4ef'), C('#d9f1ff'), 0, 820).astype(np.uint8)
    rect(img, 0, 800, W, 1180, SEA)
    pines(img, [30, 110, 190, 260, 70, 160], 980, 260, C('#3f7f45'))
    poly(img, [(0, 900), (330, 930), (520, 1010), (720, 1100), (W, 1160), (W, H), (0, H)], C('#efd9a0'))
    poly(img, [(0, 1260), (W, 1300), (W, H), (0, H)], C('#e6cc8c'))
    ell(img, 300, 300, 120, 34, C('#ffffff')); ell(img, 760, 240, 150, 40, C('#ffffff'))
    return img

def bg_standoff():
    img = vgrad(C('#8cc8f0'), C('#e6f6ff'), 0, 780).astype(np.uint8)
    rect(img, 0, 770, W, 1330, SEA)
    poly(img, [(0, 760), (380, 740), (520, 800), (600, 920), (640, 1080), (560, 1200), (0, 1220)], C('#7fb85e'))
    poly(img, [(520, 800), (600, 920), (640, 1080), (560, 1200), (520, 1200), (580, 1060), (560, 930)], C('#9c8a6a'))
    rect(img, 0, 1320, W, H, C('#6f9e52'))
    ell(img, 860, 640, 140, 30, C('#ffffff'))
    return img

def bg_deck():
    img = vgrad(C('#79b8ef'), C('#dff3ff'), 0, 920).astype(np.uint8)
    rect(img, 0, 900, W, 1010, SEA)
    floor_planks(img, 1060, C('#b07a4a'))
    rect(img, 0, 1000, W, 1065, C('#7a4e32'))
    for x in range(20, W, 70): rect(img, x, 960, x + 18, 1010, C('#8a5a3a'))
    rect(img, 0, 950, W, 966, C('#8a5a3a'))
    rect(img, 900, 330, 930, 1010, C('#6e4a30')); rect(img, 800, 470, 1030, 486, C('#6e4a30'))
    for x in (800, 1030): line(img, (915, 330), (x, 990), C('#4a3326'), 3)
    ell(img, 915, 500, 115, 26, C('#efe7d2'))
    return img

def bg_camp():
    img = vgrad(C('#8fd0f5'), C('#e3f5ff'), 0, 640).astype(np.uint8)
    rect(img, 0, 600, W, 760, SEA)
    poly(img, [(0, 700), (300, 640), (560, 690), (820, 630), (W, 670), (W, H), (0, H)], C('#86bf62'))
    pines(img, [480, 540, 600, 660], 760, 180, C('#4d8f4f'))
    rect(img, 0, 1250, W, H, C('#7cb257'))
    return img

def bg_church():
    img = vgrad(C('#9fd6f6'), C('#eaf7ff'), 0, 1000).astype(np.uint8)
    circ(img, 860, 1180, 520, C('#a9d18e')); circ(img, 200, 1150, 460, C('#b3d99a'))
    rect(img, 0, 1060, W, H, C('#8cc368'))
    pines(img, [700, 780, 1000, 1060], 1000, 200, C('#4d8f4f'))
    ell(img, 760, 330, 130, 34, C('#ffffff'))
    return img

def bg_palace():
    img = np.full((H, W, 3), C('#7a2232'), np.uint8)
    for x in range(30, W, 120):
        rect(img, x, 0, x + 10, 1100, C('#8f3444'))
        for y in range(60, 1100, 160): ell(img, x + 5, y, 14, 24, C('#c9a15b'))
    rect(img, 0, 1060, W, H, C('#4a1a22'))
    for x0, x1 in ((0, 90), (990, W)):
        rect(img, x0, 0, x1, 1060, C('#d6a73c'))
        for x in range(x0 + 18, x1, 26): line(img, (x, 0), (x, 1060), C('#b88a28'), 5)
    return img

def bg_rip():
    img = vgrad(C('#ff9b7a'), C('#ffe0a8'), 0, 940).astype(np.uint8)
    circ(img, 540, 900, 110, C('#fff1c4'))
    rect(img, 0, 900, W, 1000, C('#5b84c4'))
    for y in range(915, 995, 22):
        for x in range(30 + (y // 22) % 2 * 40, W, 140): ell(img, x, y, 26, 5, C('#9fc1ee'), 0, 200, 340, th=3)
    poly(img, [(0, 990), (300, 960), (620, 985), (W, 950), (W, H), (0, H)], C('#6fae5a'))
    ell(img, 540, 1230, 210, 46, C('#5e9a4c'))
    return img

BG_FN = {'room': bg_room, 'end': bg_room, 'map': bg_map, 'farm': bg_farm, 'beach': bg_beach, 'standoff': bg_standoff,
         'admiral': bg_deck, 'camp': bg_camp, 'pals': bg_church, 'kaiser': bg_palace, 'rip': bg_rip}
def BG(name):
    if name not in _bg: _bg[name] = BG_FN[name]()
    return _bg[name]

# ---------------- props ----------------
def make_us(w, h):
    f = np.zeros((h, w, 3), np.uint8)
    for k in range(7):
        f[int(k * h / 7):int((k + 1) * h / 7)] = C('#c8102e') if k % 2 == 0 else (255, 255, 255)
    cw, ch = int(w * 0.42), int(h * 4 / 7)
    f[:ch, :cw] = C('#1f3b8c')
    for r_ in range(3):
        for c_ in range(4):
            cv2.circle(f, (int(cw * (c_ + 0.5) / 4), int(ch * (r_ + 0.5) / 3)), max(1, int(h * 0.04)), (255, 255, 255), -1, AA)
    return f
def make_uk(w, h):
    f = np.zeros((h, w, 3), np.uint8); f[:] = C('#1f3b8c')
    th = max(2, int(h * 0.2))
    for p0, p1 in (((0, 0), (w, h)), ((0, h), (w, 0))):
        cv2.line(f, p0, p1, (255, 255, 255), th, AA); cv2.line(f, p0, p1, C('#c8102e'), max(1, th // 3), AA)
    a, b = max(1, int(h * 0.17)), max(1, int(h * 0.09))
    cv2.rectangle(f, (w // 2 - a, 0), (w // 2 + a, h), (255, 255, 255), -1); cv2.rectangle(f, (0, h // 2 - a), (w, h // 2 + a), (255, 255, 255), -1)
    cv2.rectangle(f, (w // 2 - b, 0), (w // 2 + b, h), C('#c8102e'), -1); cv2.rectangle(f, (0, h // 2 - b), (w, h // 2 + b), C('#c8102e'), -1)
    return f
_flags = {}
def flag(img, kind, x, y, w, h, tt=0.0, alpha=1.0, wave=True):
    """flag with top-left corner at (x, y), gently waving"""
    if alpha <= 0.01 or w < 4 or h < 3: return
    k = (kind, int(w), int(h))
    if k not in _flags: _flags[k] = make_us(int(w), int(h)) if kind == 'us' else make_uk(int(w), int(h))
    f = _flags[k]; h, w = f.shape[:2]
    A = max(2, int(h * 0.09)) if wave else 0
    can = np.zeros((h + 2 * A, w, 3), np.float32); msk = np.zeros((h + 2 * A, w, 1), np.float32)
    for c_ in range(w):
        ph = tt * 6 - c_ / w * 6
        d = int(round(A + A * math.sin(ph) * (c_ / w))) if wave else 0
        can[d:d + h, c_] = f[:, c_] * (0.9 + 0.1 * math.cos(ph)); msk[d:d + h, c_] = 1.0
    x0, y0 = int(x), int(y) - A
    xa, ya, xb, yb = max(0, x0), max(0, y0), min(W, x0 + w), min(H, y0 + h + 2 * A)
    if xa >= xb or ya >= yb: return
    m = msk[ya - y0:yb - y0, xa - x0:xb - x0] * alpha
    reg = img[ya:yb, xa:xb].astype(np.float32)
    img[ya:yb, xa:xb] = (reg * (1 - m) + can[ya - y0:yb - y0, xa - x0:xb - x0] * m).astype(np.uint8)
def flagpole(img, kind, x, ground, pole_h, w, h, tt, alpha=1.0, sc=1.0):
    if alpha <= 0.01 or sc <= 0.01: return
    top = ground - pole_h * sc
    line(img, (x, ground), (x, top), C('#5a4a40'), max(2, 6 * sc)); circ(img, x, top, 6 * sc, C('#e0b84a'))
    flag(img, kind, x + 3, top + 4, w * sc, h * sc, tt, alpha)

PINK, PINK2, HOOF = C('#f7a8bb'), C('#e8869f'), C('#7a4a52')
def pig(img, x, y, s=1.0, face=1, t=0.0, walking=False, root=0.0, dead=False, halo=False, wings=False, look=0.0, hop=0.0):
    """side-view pig standing on ground y (dead: lying on its back)"""
    f = face; sy = -1 if dead else 1
    base = y - 112 * s if dead else y - hop
    def Q(dx, dy): return (x + f * dx * s, base + sy * dy * s)
    if wings:
        for k, (dx, dy, a) in enumerate(((-30, -118, -25), (-55, -110, -45))):
            p = Q(dx, dy); flap = 10 * math.sin(t * 9 + k)
            ell(img, p[0], p[1], 46 * s, 22 * s, (255, 255, 255) if k == 0 else C('#e9eef5'), (a + flap) * f)
    for k, dx in enumerate((-52, -28, 30, 54)):
        sw = 9 * math.sin(t * 12 + k * math.pi) if walking else 0
        if dead: sw = 6 * math.sin(t * 25 + k) * max(0, 1 - t / 1.5)
        p0, p1 = Q(dx, -45), Q(dx + sw, -6)
        limb(img, p0, p1, PINK2 if k in (1, 2) else PINK, 20 * s)
        ell(img, p1[0], p1[1] + sy * 2 * s, 11 * s, 7 * s, HOOF)
    c = Q(0, -72); ell(img, c[0], c[1], 86 * s, 52 * s, PINK)
    tl_ = Q(-86, -86)
    pts = [(tl_[0] - f * (6 + 10 * math.cos(a)) * s, tl_[1] - sy * (8 + 10 * math.sin(a)) * s) for a in np.linspace(0, 2 * math.pi * 1.2, 14)]
    for p0, p1 in zip(pts[:-1], pts[1:]): line(img, p0, p1, PINK2, 5 * s)
    hd = Q(76, -92 + root * 26)
    ear_b = [Q(52, -118 + root * 26), Q(70, -120 + root * 26), Q(50, -150 + root * 26)]
    poly(img, ear_b, PINK2)
    circ(img, hd[0], hd[1], 44 * s, PINK)
    sn = Q(116, -86 + root * 30)
    ell(img, sn[0], sn[1], 14 * s, 18 * s, PINK2)
    for d in (-6, 6): ell(img, sn[0] + f * 2 * s, sn[1] + d * s, 3 * s, 4 * s, C('#9c4a5e'))
    poly(img, [Q(64, -124 + root * 26), Q(86, -124 + root * 26), Q(70, -156 + root * 26)], PINK)
    ey = Q(88, -104 + root * 26)
    if dead:
        for d in (-1, 1):
            line(img, (ey[0] - 9 * s, ey[1] - 9 * s * d), (ey[0] + 9 * s, ey[1] + 9 * s * d), C('#3a2a30'), 4 * s)
        tg = Q(104, -62); ell(img, tg[0], tg[1], 7 * s, 11 * s, C('#e35a74'))
    else:
        ell(img, ey[0], ey[1], 11 * s, 13 * s, (255, 255, 255))
        circ(img, ey[0] + f * (2 + look * 3) * s, ey[1] + 2 * s, 7 * s, (45, 35, 40))
        circ(img, ey[0] + f * 4 * s, ey[1] - 2 * s, 2.5 * s, (255, 255, 255))
        ch = Q(98, -78 + root * 26); ell(img, ch[0], ch[1], 10 * s, 6 * s, C('#f28aa6'))
    if halo:
        hp = Q(70, -160)
        ell(img, hp[0], hp[1], 34 * s, 10 * s, C('#ffd84a'), th=int(max(2, 7 * s)))
    return hd

def pig_face(img, x, y, r):
    for sx in (-1, 1): poly(img, [(x + sx * r * 0.35, y - r * 0.7), (x + sx * r * 0.95, y - r * 0.95), (x + sx * r * 0.85, y - r * 0.25)], PINK2)
    circ(img, x, y, r, PINK)
    ell(img, x, y + r * 0.28, r * 0.42, r * 0.3, PINK2)
    for sx in (-1, 1):
        ell(img, x + sx * r * 0.15, y + r * 0.28, r * 0.07, r * 0.11, C('#9c4a5e'))
        ell(img, x + sx * r * 0.36, y - r * 0.2, r * 0.13, r * 0.16, (255, 255, 255)); circ(img, x + sx * r * 0.36, y - r * 0.17, r * 0.08, (45, 35, 40))

def star(img, x, y, r, col, rot=0.0):
    poly(img, [(x + math.cos(math.radians(-90 + rot + k * 36)) * (r if k % 2 == 0 else r * 0.45),
                y + math.sin(math.radians(-90 + rot + k * 36)) * (r if k % 2 == 0 else r * 0.45)) for k in range(10)], col)

def flash(img, x, y, r, rot=0.0):
    poly(img, [(x + math.cos(math.radians(rot + k * 22.5)) * (r if k % 2 == 0 else r * 0.42),
                y + math.sin(math.radians(rot + k * 22.5)) * (r if k % 2 == 0 else r * 0.42)) for k in range(16)], C('#ffad2e'))
    circ(img, x, y, r * 0.38, C('#fff4b8'))

def puff(img, x, y, r, col=C('#d9d9d9')):
    for dx, dy, k in ((-0.5, 0.1, 0.7), (0.45, 0.05, 0.75), (0, -0.35, 0.8), (0, 0.15, 0.9)):
        circ(img, x + dx * r, y + dy * r, r * k, col)

def rifle(img, p0, p1):
    """stock at p0 (shoulder), muzzle at p1"""
    dx, dy = p1[0] - p0[0], p1[1] - p0[1]; L_ = math.hypot(dx, dy); ux, uy = dx / L_, dy / L_
    nx, ny = -uy, ux
    s0 = (p0[0] - ux * 10, p0[1] - uy * 10); s1 = (p0[0] + ux * 70, p0[1] + uy * 70)
    poly(img, [(s0[0] + nx * 16, s0[1] + ny * 16), (s0[0] - nx * 12, s0[1] - ny * 12), (s1[0] - nx * 9, s1[1] - ny * 9), (s1[0] + nx * 9, s1[1] + ny * 9)], C('#8a5530'))
    line(img, s1, p1, C('#2b2b33'), 10)
    line(img, (s1[0] + ux * 10, s1[1] + uy * 10), (s1[0] + ux * 90, s1[1] + uy * 90), C('#8a5530'), 13)

def potato(img, x, y, s=1.0, a=0):
    ell(img, x, y, 16 * s, 11 * s, C('#c8995e'), a); circ(img, x - 4 * s, y - 2 * s, 2 * s, C('#9c7240'))

def hat_straw(img, hx, hy, hr):
    col = C('#e6c473')
    ell(img, hx, hy - hr * 0.62, hr * 1.5, hr * 0.24, col)
    rr(img, hx - hr * 0.66, hy - hr * 1.22, hx + hr * 0.66, hy - hr * 0.56, int(hr * 0.25), col)
    rect(img, hx - hr * 0.66, hy - hr * 0.8, hx + hr * 0.66, hy - hr * 0.66, C('#a8483a'))
def hat_kepi(img, hx, hy, hr, col=C('#22356b')):
    poly(img, [(hx - hr * 0.86, hy - hr * 0.55), (hx + hr * 0.86, hy - hr * 0.55), (hx + hr * 0.6, hy - hr * 1.3), (hx - hr * 0.8, hy - hr * 1.12)], col)
    ell(img, hx + hr * 0.05, hy - hr * 0.55, hr * 0.95, hr * 0.17, C('#141414'), 0, 0, 180)
    rect(img, hx - hr * 0.86, hy - hr * 0.72, hx + hr * 0.86, hy - hr * 0.6, shade(col, 0.7))
    circ(img, hx, hy - hr * 0.9, hr * 0.11, C('#e0b84a'))
def hat_shako(img, hx, hy, hr):
    blk = C('#1b1b22')
    poly(img, [(hx - hr * 0.74, hy - hr * 0.58), (hx + hr * 0.74, hy - hr * 0.58), (hx + hr * 0.62, hy - hr * 1.58), (hx - hr * 0.62, hy - hr * 1.58)], blk)
    ell(img, hx, hy - hr * 0.57, hr * 0.92, hr * 0.15, blk, 0, 0, 180)
    circ(img, hx, hy - hr * 1.02, hr * 0.17, C('#e0b84a'))
    ell(img, hx, hy - hr * 1.68, hr * 0.17, hr * 0.26, C('#f4f1ea'))
def hat_bicorne(img, hx, hy, hr):
    ell(img, hx, hy - hr * 0.6, hr * 1.6, hr * 0.66, C('#15151c'), 0, 180, 360)
    line(img, (hx - hr * 1.55, hy - hr * 0.6), (hx + hr * 1.55, hy - hr * 0.6), C('#d9b44a'), max(2, hr * 0.08))
    circ(img, hx, hy - hr * 0.95, hr * 0.16, C('#d9b44a'))
def hat_pickel(img, hx, hy, hr):
    blk, gold = C('#18181f'), C('#d9b44a')
    ell(img, hx, hy - hr * 0.6, hr * 0.98, hr * 0.78, blk, 0, 180, 360)
    rect(img, hx - hr * 0.98, hy - hr * 0.66, hx + hr * 0.98, hy - hr * 0.56, blk)
    poly(img, [(hx - hr * 0.13, hy - hr * 1.32), (hx + hr * 0.13, hy - hr * 1.32), (hx, hy - hr * 1.88)], gold)
    rect(img, hx - hr * 0.17, hy - hr * 1.4, hx + hr * 0.17, hy - hr * 1.3, gold)
    ell(img, hx, hy - hr * 0.98, hr * 0.27, hr * 0.23, gold)
    ell(img, hx, hy - hr * 0.56, hr * 1.02, hr * 0.13, blk, 0, 0, 180)

def body_geom(ch, x, fy, s, bounce=0.0):
    u = s * ch.height
    hip_y = fy - bounce - 150 * u
    return u, hip_y, hip_y - 175 * u + 22 * u, 140 * u * ch.belly / 2
def epaulettes(img, ch, x, fy, s, bounce=0.0):
    u, hip_y, sh_y, tw2 = body_geom(ch, x, fy, s, bounce)
    for sx in (-1, 1):
        ex = x + sx * tw2 * 0.86
        ell(img, ex, sh_y - 16 * u, 30 * u, 12 * u, C('#e0b84a'))
        for k in range(5):
            xx = ex - 22 * u + k * 11 * u
            line(img, (xx, sh_y - 8 * u), (xx, sh_y + 8 * u), C('#c99a2e'), 4 * u)
def buttons(img, ch, x, fy, s, bounce=0.0, n=3):
    u, hip_y, sh_y, tw2 = body_geom(ch, x, fy, s, bounce)
    for k in range(n):
        circ(img, x, sh_y + 88 * u + k * (hip_y - sh_y - 110 * u) / max(1, n - 1), 6 * u, C('#e0b84a'))
def belt(img, ch, x, fy, s, bounce=0.0, col=(250, 250, 250)):
    u, hip_y, sh_y, tw2 = body_geom(ch, x, fy, s, bounce)
    rect(img, x - tw2 * 0.95, hip_y - 30 * u, x + tw2 * 0.95, hip_y - 14 * u, col)
def overalls(img, ch, x, fy, s, bounce=0.0):
    u, hip_y, sh_y, tw2 = body_geom(ch, x, fy, s, bounce)
    den = C('#3f5f8f')
    rr(img, x - 46 * u, sh_y + 50 * u, x + 46 * u, hip_y + 6 * u, int(8 * u), den)
    for sx in (-1, 1):
        line(img, (x + sx * 40 * u, sh_y + 56 * u), (x + sx * tw2 * 0.6, sh_y - 16 * u), den, 14 * u)
        circ(img, x + sx * 34 * u, sh_y + 64 * u, 6 * u, C('#e0b84a'))

def soldier(img, k, x, fy, s, tt, walking=False, arms='idle', look=0.0):
    ch = SOLD[k % len(SOLD)]
    hx, hy, hr = ch.draw(img, x, fy, s, look=look, walk=tt * 9 + k, walking=walking, arms=arms, blink=blink(tt, 7 + k), smile=0.5)
    hat_kepi(img, hx, hy, hr)
def draw_farmer(img, x, fy, s, tt, **kw):
    hx, hy, hr = FARMER.draw(img, x, fy, s, blink=blink(tt, 3), **kw)
    overalls(img, FARMER, x, fy, s, kw.get('bounce', 0.0)); hat_straw(img, hx, hy, hr)
    return hx, hy, hr
def draw_redcoat(img, x, fy, s, tt, **kw):
    hx, hy, hr = REDCOAT.draw(img, x, fy, s, blink=blink(tt, 4), **kw)
    belt(img, REDCOAT, x, fy, s); epaulettes(img, REDCOAT, x, fy, s); hat_shako(img, hx, hy, hr)
    return hx, hy, hr
def draw_pickett(img, x, fy, s, tt, **kw):
    hx, hy, hr = PICKETT.draw(img, x, fy, s, blink=blink(tt, 5), **kw)
    buttons(img, PICKETT, x, fy, s); epaulettes(img, PICKETT, x, fy, s); hat_kepi(img, hx, hy, hr)
    return hx, hy, hr

def warship(img, x, y, s, tt, sea=SEA):
    y = y + 4 * s * math.sin(tt * 2.2 + x * 0.013)
    hull = C('#4a3326')
    for k, (mx, mh) in enumerate(((-70, 230), (25, 270), (110, 200))):
        line(img, (x + mx * s, y - 40 * s), (x + mx * s, y - (40 + mh) * s), C('#5a3a28'), max(2, 7 * s))
        for j, (w0, w1, hh) in enumerate(((52, 62, 0.3), (40, 50, 0.27))):
            yb = y - (55 + mh * (0.06 + j * 0.36)) * s; yt = yb - mh * hh * s
            poly(img, [(x + (mx - w1) * s, yb), (x + (mx + w1) * s, yb), (x + (mx + w0) * s, yt), (x + (mx - w0) * s, yt)], C('#f3eee0'))
    poly(img, [(x - 155 * s, y - 44 * s), (x + 175 * s, y - 44 * s), (x + 135 * s, y + 18 * s), (x - 128 * s, y + 18 * s)], hull)
    rect(img, x - 148 * s, y - 34 * s, x + 165 * s, y - 24 * s, C('#e8c36a'))
    for k in range(7): rect(img, x - 112 * s + k * 38 * s, y - 16 * s, x - 98 * s + k * 38 * s, y - 4 * s, C('#1b1b1b'))
    ell(img, x, y + 16 * s, 175 * s, 12 * s, sea)
    flag(img, 'uk', x + 25 * s + 3, y - 310 * s, int(60 * s), int(36 * s), tt)

def rowboat(img, x, y, s, tt):
    y = y + 3 * math.sin(tt * 2.5)
    poly(img, [(x - 110 * s, y - 30 * s), (x + 120 * s, y - 30 * s), (x + 80 * s, y + 20 * s), (x - 85 * s, y + 20 * s)], C('#8a5a3c'))
    rect(img, x - 100 * s, y - 30 * s, x + 110 * s, y - 20 * s, C('#c9a26b'))
    line(img, (x - 40 * s, y - 40 * s), (x - 150 * s, y + 30 * s), C('#c9a26b'), 6 * s)

def cannon(img, x, y, s, face=1, ang=-14, kick=0.0):
    c_, sn = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    L_ = 115 * s; x = x - face * kick * c_
    x1, y1 = x + face * c_ * L_ * 0.75, y + sn * L_ * 0.75 - 16 * s
    x0, y0 = x - face * c_ * L_ * 0.3, y - sn * L_ * 0.3 - 16 * s
    line(img, (x0, y0), (x1, y1), C('#2b2b33'), max(2, 26 * s)); circ(img, x1, y1, 14 * s, C('#2b2b33'))
    circ(img, x0, y0, 15 * s, C('#2b2b33'))
    circ(img, x, y, 24 * s, C('#6e4a30')); circ(img, x, y, 8 * s, C('#3a2a1e'))

def tent(img, x, y, s, col=C('#efe6cf')):
    poly(img, [(x - 90 * s, y), (x + 90 * s, y), (x, y - 112 * s)], col)
    poly(img, [(x - 24 * s, y), (x + 24 * s, y), (x, y - 72 * s)], shade(col, 0.55))
    line(img, (x, y - 112 * s), (x, y - 134 * s), C('#6e4a30'), max(2, 4 * s))

def campfire(img, x, y, tt):
    for k in range(3): line(img, (x - 26 + k * 6, y + 4), (x + 26 - k * 8, y - 6 + k * 4), C('#6e4a30'), 7)
    fl = 1 + 0.15 * math.sin(tt * 17)
    poly(img, [(x - 18, y), (x + 18, y), (x + 4, y - 44 * fl), (x - 4, y - 30 * fl)], C('#ff8c2e'))
    poly(img, [(x - 9, y), (x + 9, y), (x, y - 26 * fl)], C('#ffe066'))
    for k in range(4):
        ph = (tt * 0.6 + k * 0.25) % 1
        circ(img, x + 14 * math.sin(ph * 5 + k), y - 60 - ph * 200, 10 + ph * 22, C('#e3e3e3') if ph < 0.7 else C('#eeeeee'))

def church(img, x, y, s, bell=0.0):
    wall, roof = C('#f6f3ec'), C('#b5523b')
    rect(img, x - 115 * s, y - 230 * s, x + 115 * s, y, wall)
    poly(img, [(x - 135 * s, y - 228 * s), (x + 135 * s, y - 228 * s), (x, y - 330 * s)], roof)
    rect(img, x - 42 * s, y - 430 * s, x + 42 * s, y - 228 * s, wall)
    poly(img, [(x - 55 * s, y - 428 * s), (x + 55 * s, y - 428 * s), (x, y - 555 * s)], roof)
    rr(img, x - 28 * s, y - 410 * s, x + 28 * s, y - 330 * s, int(24 * s), C('#3a2f2a'))
    bx, by = x + 16 * s * math.sin(bell), y - 372 * s
    ell(img, bx, by, 20 * s, 24 * s, C('#e0b84a'), 0, 180, 360); rect(img, bx - 20 * s, by, bx + 20 * s, by + 10 * s, C('#e0b84a'))
    line(img, (x, y - 555 * s), (x, y - 610 * s), C('#6e4a30'), 6 * s); line(img, (x - 16 * s, y - 592 * s), (x + 16 * s, y - 592 * s), C('#6e4a30'), 6 * s)
    rr(img, x - 32 * s, y - 120 * s, x + 32 * s, y, int(30 * s), C('#7a4e32'))
    for dx in (-72, 72): rr(img, x + dx * s - 17 * s, y - 200 * s, x + dx * s + 17 * s, y - 135 * s, int(15 * s), C('#8fc3e8'))

def whisky(img, x, y, s=1.0):
    rect(img, x - 15 * s, y - 36 * s, x + 15 * s, y, C('#dff1f8'))
    rect(img, x - 12 * s, y - 20 * s, x + 12 * s, y - 3 * s, C('#d98c2b'))
def cigar(img, x, y, s, face, tt):
    x1 = x + face * 46 * s
    line(img, (x, y), (x1, y + 6 * s), C('#6b3f22'), 9 * s); circ(img, x1, y + 6 * s, 5 * s, C('#ff7a2e'))
    for k in range(3):
        ph = (tt * 0.7 + k / 3) % 1.0
        circ(img, x1 + face * 8 * s + 9 * s * math.sin(ph * 6 + k), y - 10 * s - ph * 110 * s, (5 + ph * 12) * s, C('#e6e6e6'))

def trophy(img, x, y, s):
    gold, dk = C('#f2c94c'), C('#d4a020')
    for sx in (-1, 1): ell(img, x + sx * 72 * s, y - 20 * s, 30 * s, 34 * s, dk, th=int(10 * s))
    poly(img, [(x - 75 * s, y - 70 * s), (x + 75 * s, y - 70 * s), (x + 48 * s, y + 30 * s), (x - 48 * s, y + 30 * s)], gold)
    ell(img, x, y - 70 * s, 75 * s, 16 * s, dk)
    rect(img, x - 14 * s, y + 30 * s, x + 14 * s, y + 70 * s, dk); rr(img, x - 60 * s, y + 66 * s, x + 60 * s, y + 96 * s, int(8 * s), dk)
    star(img, x, y - 20 * s, 26 * s, (255, 255, 255))

def grave(img, x, y, s):
    stone = C('#b9bcc8')
    rect(img, x - 85 * s, y - 165 * s, x + 85 * s, y, stone); ell(img, x, y - 165 * s, 85 * s, 62 * s, stone, 0, 180, 360)
    blit_text(img, 'R.I.P.', x, y - 205 * s, int(32 * s), C('#5a5d6b'))
    blit_text(img, 'PIG', x, y - 158 * s, int(56 * s), C('#5a5d6b'))
    blit_text(img, '1859', x, y - 85 * s, int(36 * s), C('#5a5d6b'))
    for k, dx in enumerate((-110, -80, 90, 118)):
        line(img, (x + dx * s, y + 10 * s), (x + dx * s, y - 30 * s), C('#3f7f3f'), 4 * s)
        circ(img, x + dx * s, y - 34 * s, 11 * s, (C('#ff6f91'), C('#ffd84a'), C('#ffffff'), C('#ff6f91'))[k])

def handcuffs(img, x, y, s=1.0):
    for dx in (-24, 24): circ(img, x + dx * s, y, 17 * s, C('#9aa0ad'), int(7 * s))
    line(img, (x - 8 * s, y - 2 * s), (x + 8 * s, y - 2 * s), C('#9aa0ad'), 6 * s)

def panel(img, x0, y0, x1, y1, col, al=0.88, r=26):
    x0, y0, x1, y1 = [int(v) for v in (x0, y0, x1, y1)]
    reg = img[y0:y1, x0:x1]
    ov = reg.copy(); rr(ov, 0, 0, x1 - x0 - 1, y1 - y0 - 1, r, col)
    cv2.addWeighted(ov, al, reg, 1 - al, 0, reg)

def stamp_mark(img, cx, cy, txt, col, al, ang=-12, sz=56):
    if al <= 0: return
    tw = text_w(txt, sz) + 40
    ov = img.copy()
    box = cv2.boxPoints(((cx, cy), (tw, sz * 1.5), ang)).astype(np.int32)
    cv2.polylines(ov, [box], True, col, 8, AA)
    rgb, a = text_img(txt, sz, col)
    p_ = 40
    rgb = cv2.copyMakeBorder(rgb, p_, p_, p_, p_, cv2.BORDER_CONSTANT, value=0)
    a = cv2.copyMakeBorder(a[..., 0], p_, p_, p_, p_, cv2.BORDER_CONSTANT, value=0)[..., None]
    hh, ww = a.shape[:2]
    M = cv2.getRotationMatrix2D((ww / 2, hh / 2), -ang, 1.0)
    rgb2 = cv2.warpAffine(rgb, M, (ww, hh)); a2 = cv2.warpAffine(a[..., 0], M, (ww, hh))[..., None]
    x0, y0 = int(cx - ww / 2), int(cy - hh / 2)
    reg = ov[y0:y0 + hh, x0:x0 + ww].astype(np.float32)
    ov[y0:y0 + hh, x0:x0 + ww] = (reg * (1 - a2) + rgb2 * a2).astype(np.uint8)
    cv2.addWeighted(ov, al, img, 1 - al, 0, img)

def bubble(img, x, y, r, al, tail=(-1, 1)):
    if al <= 0: return
    ov = img.copy()
    ell(ov, x, y, r * 1.25, r, (255, 255, 255))
    for dx, dy, rr_ in ((tail[0] * r * 0.9, tail[1] * r * 1.1, 24), (tail[0] * r * 1.25, tail[1] * r * 1.5, 15)):
        circ(ov, x + dx, y + dy, rr_, (255, 255, 255))
    cv2.addWeighted(ov, al, img, 1 - al, 0, img)

def follow_button(img, tt, t0):
    s = pop(tt, t0, 0.4)
    if s <= 0.01: return
    w, h = 520 * s, 120 * s
    cx, cy = 540, 735
    rr(img, cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2, int(60 * s), C('#fe2c55'))
    blit_text(img, '+ FOLLOW', cx, cy - 34 * s, max(10, int(64 * s)), (255, 255, 255))

def tv_pig(img, tt, slam):
    sub = img[418:642, 108:492]
    sub[:] = C('#a7d8f5')
    ell(sub, 280, 40, 50, 14, (255, 255, 255)); ell(sub, 90, 70, 40, 11, (255, 255, 255))
    rect(sub, 0, 150, 384, 224, C('#7cc06a')); ell(sub, 192, 156, 260, 26, C('#7cc06a'))
    ph = (tt * 0.16) % 1.0
    k = ph * 2 if ph < 0.5 else 2 - ph * 2
    face = 1 if ph < 0.5 else -1
    x = 75 + 155 * easeio(k)
    hop = 0.0
    if tt >= slam: hop = 30 * max(0, math.sin(min(1, (tt - slam) / 0.35) * math.pi))
    pig(sub, x, 160, 0.55, face=face, t=tt, walking=True, hop=hop)
    sc = 1.0 + (0.35 * max(0.0, 1 - (tt - slam) / 0.3) if tt >= slam else 0.0) + 0.04 * math.sin(tt * 5)
    stamp_mark(img, 398, 452, 'WAR?', C('#d33b3b'), 1.0, ang=-12, sz=int(44 * sc))

# ---------------- hosts ----------------
def hosts(img, tt, mode='side', mia_arms='idle', leo_arms='idle', mia_look=1, leo_look=-1, leo_brows=0.0, mia_brows=0.0, leo_smile=0.4, mia_smile=0.5):
    mm, lm = speaking('M', tt), speaking('L', tt)
    if mode == 'side':
        MIA.draw(img, 150, 1610, 0.95, look=mia_look, mouth=mm, blink=blink(tt, 1), arms=mia_arms, arm_anim=tt, bounce=6 * mm, brows=mia_brows, smile=mia_smile)
        LEO.draw(img, 930, 1610, 0.95, look=leo_look, mouth=lm, blink=blink(tt, 2), arms=leo_arms, arm_anim=tt, bounce=6 * lm, brows=leo_brows, smile=leo_smile)
    else:
        MIA.draw(img, 330, 1440, 1.08, look=mia_look, mouth=mm, blink=blink(tt, 1), arms=mia_arms, arm_anim=tt, bounce=8 * mm, brows=mia_brows, smile=mia_smile)
        LEO.draw(img, 760, 1440, 1.08, look=leo_look, mouth=lm, blink=blink(tt, 2), arms=leo_arms, arm_anim=tt, bounce=8 * lm, brows=leo_brows, smile=leo_smile)

def label(img, txt, x, y, sz, col, al=1.0, sc=1.0, stroke=5):
    blit_text(img, txt, x, y, sz, col, alpha=al, stroke=stroke, stroke_col=C('#2b2b33'), scale=max(0.01, sc))

# ---------------- scenes ----------------
def scene(name, tt, ts):
    img = BG(name).copy()
    tl = tt - ts
    cap_y = 1440
    if name in ('room', 'end'):
        slam = WT('01', 'pig') if name == 'room' else 1e9
        tv_pig(img, tt, slam)
        cap_y = 580
        if name == 'room':
            hw = WT('02', 'how')
            mia_arms = 'present' if tt < WT('01', 'over') + 0.6 else 'hips'
            leo_arms = 'idle' if tt < T('02') else ('shrug' if tt < hw else 'think')
            hosts(img, tt, 'center', mia_arms=mia_arms, leo_arms=leo_arms, mia_look=-1 if tt < WT('01', 'over') else 1, leo_look=-1,
                  leo_brows=1.0 if tt >= WT('01', 'pig') - 0.1 else 0.0, leo_smile=1.0 if tt >= T('02') else 0.5)
            if tt >= hw:
                label(img, '?', 860, 760, 110, (255, 255, 255), sc=pop(tt, hw))
        else:
            r = tt - T('14')
            t_team1, t_team2, t_fol = WT('14', 'team'), WT('14', 'team', 2), WT('14', 'follow')
            if tt < t_team1: la = 'idle'
            elif tt < t_team2: la = 'point'
            elif tt < t_fol: la = 'point2'
            elif tt < t_fol + 1.6: la = 'cheer'
            else: la = 'wave'
            hosts(img, tt, 'center', leo_arms=la, mia_arms='hips' if tt < t_fol else 'wave', leo_look=0 if tt >= t_fol else -1,
                  leo_smile=-0.6 if tt < t_team1 else 1.0, leo_brows=-0.8 if tt < t_team1 else 0.0, mia_smile=0.2 if tt < t_team1 else 1.0,
                  mia_brows=-0.6 if tt < t_team1 else 0.0)
            al = win(tt, t_team1, t_fol - 0.2, 0.2, 0.2)
            if al > 0.01:
                for k, (x0, txt, col, tk) in enumerate(((95, 'TEAM FARMER', C('#3f5f8f'), t_team1), (565, 'TEAM PIG', C('#e8869f'), t_team2))):
                    s = pop(tt, tk, 0.3)
                    if s <= 0.01: continue
                    cx, cy = x0 + 210, 765
                    rr(img, cx - 205 * s, cy - 70 * s, cx + 205 * s, cy + 70 * s, int(40 * s), col)
                    if k == 0: hat_straw(img, cx - 140 * s, cy + 52 * s, 44 * s)
                    else: pig_face(img, cx - 140 * s, cy + 2 * s, 40 * s)
                    blit_text(img, txt, cx + 45 * s, cy - 26 * s, max(10, int(40 * s)), (255, 255, 255), alpha=al)
            follow_button(img, tt, t_fol)
    elif name == 'map':
        waves(img, tt, 'map')
        for pts, tk in ((USA_R, WT('03', 'us')), (CANADA, WT('03', 'canada'))):
            a = win(tt, tk, tk + 1.1, 0.12, 0.4)
            if a > 0.01:
                ov = img.copy(); cv2.polylines(ov, [P(*pts)], True, C('#ffde59'), 12, AA); cv2.addWeighted(ov, a, img, 1 - a, 0, img)
        label(img, '1859', 540, 380, 84, C('#ffde59'), sc=pop(tt, T('03', 0.05)), stroke=6)
        ti = WT('03', 'island')
        label(img, 'SAN JUAN ISLAND', 520, 1000, 42, (255, 255, 255), al=ease((tt - ti) / 0.25), sc=pop(tt, ti))
        for kind, x, tk, col in (('uk', 425, WT('03', 'both'), C('#ff6b6b')), ('us', 610, WT('03', 'claimed'), C('#7fb2ff'))):
            s = pop(tt, tk, 0.3)
            if s > 0.01:
                flagpole(img, kind, x, 870, 150, 100, 64, tt, sc=s)
                label(img, 'MINE!', x + 50, 648, 50, (255, 255, 255), sc=s, stroke=6)
        hosts(img, tt, 'side', mia_arms='present2', leo_arms='think' if tt > WT('03', 'claimed') else 'idle', mia_look=1, leo_look=-1,
              leo_brows=0.8 if tt > WT('03', 'claimed') else 0.0)
    elif name == 'farm':
        t_caught, t_and, t_shot = WT('03', 'caught'), WT('03', 'and', 2), WT('03', 'shot')
        t_red, t_so, t_called = T('05'), WT('05', 'so'), WT('05', 'called')
        dead = tt >= t_shot + 0.08
        px, pyg = 650, 1182
        # pig + flying potatoes
        if not dead:
            root = 0.5 + 0.5 * math.sin(tt * 9) if tt < t_caught + 0.2 else 0.0
            pig(img, px, pyg, 0.9, face=-1, t=tt, root=root, look=-1 if tt >= t_caught else 0)
            if tt < t_shot:
                for k in range(4):
                    ph = (tt * 1.3 + k * 0.25) % 1.0
                    if tt < t_caught + 0.6:
                        potato(img, px - 120 + 70 * ph * (1 if k % 2 else -0.6), pyg - 50 - 260 * ph + 330 * ph * ph, 1.0, a=ph * 300)
            if tt >= t_caught - 0.05:
                label(img, '!', px - 60, pyg - 260, 90, C('#ffde59'), sc=pop(tt, t_caught), al=1 - ease((tt - t_and) / 0.2))
        else:
            dt_ = tt - t_shot
            pig(img, px, pyg, 0.9, face=-1, t=dt_, dead=True)
            if dt_ < 0.45:
                for sx in (-1, 1): puff(img, px + sx * (70 + 90 * dt_), pyg - 12 - 30 * dt_, 18 + 30 * dt_, C('#e8e2d4'))
            if dt_ > 0.3 and tt < t_red + 1.0:
                for k in range(3):
                    a = tt * 4 + k * 2.094
                    star(img, px - 70 + 55 * math.cos(a), pyg - 150 + 14 * math.sin(a), 13, C('#ffde59'), rot=tt * 200)
        # farmer
        fx, ffy = 360, 1175
        if tt < t_red:
            aiming = t_and - 0.15 <= tt < t_shot + 1.3
            if tt >= t_shot + 1.3:
                rifle(img, (430, 1196), (650 - 120, 1192))
                draw_farmer(img, fx, ffy, 1.0, tt, look=1, arms='hips', brows=0.4, smile=0.9)
            elif aiming:
                kick = 14 * max(0.0, 1 - (tt - t_shot) / 0.15) if tt >= t_shot else 0.0
                u, hip_y, sh_y, tw2 = body_geom(FARMER, fx, ffy, 1.0)
                shx, shy = fx + tw2 * 0.86 + 4, sh_y
                tx, ty = px - 20, pyg - 70
                ang = math.degrees(math.atan2(tx - shx, ty - shy))
                ARM_POSES['aim'] = ((10, 4), (ang, 0))
                draw_farmer(img, fx - kick * 0.5, ffy, 1.0, tt, look=1, arms='aim', brows=1.0, smile=-0.5)
                dx, dy = tx - shx, ty - shy; d = math.hypot(dx, dy); ux, uy = dx / d, dy / d
                p0 = (shx - kick * ux - 20 * ux, shy - kick * uy - 20 * uy)
                p1 = (shx + 195 * ux - kick * ux, shy + 195 * uy - kick * uy)
                rifle(img, p0, p1)
                if t_shot <= tt < t_shot + 0.1: flash(img, p1[0] + ux * 18, p1[1] + uy * 18, 46, rot=tt * 900)
                if t_shot <= tt < t_shot + 0.14:
                    q = (tt - t_shot) / 0.14
                    a0 = (p1[0] + (tx - p1[0]) * max(0, q - 0.4), p1[1] + (ty - p1[1]) * max(0, q - 0.4))
                    line(img, a0, (p1[0] + (tx - p1[0]) * min(1, q * 1.6), p1[1] + (ty - p1[1]) * min(1, q * 1.6)), C('#fff1a6'), 7)
                if t_shot + 0.05 <= tt < t_shot + 1.4:
                    q = (tt - t_shot) / 1.4
                    puff(img, p1[0] + 10 + 30 * q, p1[1] - 20 - 90 * q, 16 + 26 * q, C('#ececec'))
                label(img, 'BANG!', 640, 740, 96, C('#ffde59'), sc=pop(tt, t_shot, 0.25), al=1 - ease((tt - t_shot - 1.0) / 0.3), stroke=7)
            else:
                draw_farmer(img, fx, ffy, 1.0, tt, look=1, arms='hips' if tt >= t_caught else 'idle', brows=1.0 if tt >= t_caught else 0.0,
                            smile=-0.5 if tt >= t_caught else 0.4)
        else:
            rifle(img, (430, 1196), (650 - 120, 1192))
            if tt < t_so:
                draw_farmer(img, fx, ffy, 1.0, tt, look=1, arms='up', brows=-1.0, smile=-0.6)
                for k in range(2):
                    ph = (tt * 1.6 + k * 0.5) % 1
                    ell(img, fx + (60 if k else -62), 710 + 60 * ph, 8, 12, C('#7fd3ff'))
            else:
                draw_farmer(img, fx, ffy, 1.0, tt, look=-1, arms='wave', brows=1.0, smile=-0.3, arm_anim=tt)
                a = ease((tt - t_so) / 0.25)
                bubble(img, 380, 500, 110, a, tail=(0.1, 1))
                if a > 0.02:
                    label(img, 'HELP!', 380, 445, 56, C('#d33b3b'), al=a, stroke=0)
                    flag(img, 'us', 322, 515, 60, 38, tt, alpha=a)
                    blit_text(img, 'ARMY', 425, 510, 34, C('#1f3b8c'), alpha=a)
            # redcoat walks in and points
            k = easeio((tt - t_red) / 1.2)
            rx = 1180 - 390 * k
            walking = k < 1
            draw_redcoat(img, rx, 1175, 1.0, tt, look=-1, arms='point' if not walking else 'idle', walk=tt * 7, walking=walking, brows=1.0, smile=-0.4)
            if not walking:
                hx_, hy_ = REDCOAT.hands[1]
                handcuffs(img, hx_ + 4, hy_ + 26, 1.0)
            ab = win(tt, t_red + 1.1, t_so - 0.05, 0.2, 0.2)
            bubble(img, 790, 480, 110, ab, tail=(-0.1, 1))
            if ab > 0.02:
                label(img, 'ARREST', 790, 435, 50, C('#c23b2e'), al=ab, stroke=0)
                label(img, 'HIM!', 790, 490, 50, C('#c23b2e'), al=ab, stroke=0)
        lb = 'Lyman Cutlar, farmer'
        label(img, lb, 540, 380, 44, (255, 255, 255), al=win(tt, ts + 0.3, t_and - 0.3, 0.3, 0.3), stroke=4)
        hosts(img, tt, 'side', mia_arms='point2' if t_and - 0.2 < tt < t_shot + 0.8 else 'idle',
              leo_arms='shrug' if T('04') <= tt < T('04') + 3.3 else ('face' if t_shot + 0.1 < tt < T('04') else 'idle'),
              leo_brows=1.0 if tt >= t_shot else 0.0, mia_brows=1.0 if t_shot < tt < t_shot + 1.0 else 0.0)
    elif name == 'beach':
        t_land, t_64e = WT('05', 'landed'), WE('05', '64')
        rowboat(img, 830, 1150, 1.0, tt)
        n_count = int(round(64 * easeio((tt - t_land) / max(0.3, t_64e - t_land))))
        nsold = int(math.ceil(12 * n_count / 64))
        for k in range(nsold):
            t_spawn = t_land + (t_64e - t_land) * k / 12
            q = easeio((tt - t_spawn) / 1.2)
            sx = 760 - (760 - (140 + k * 52)) * q
            soldier(img, k, sx, 1090 + (k % 2) * 14, 0.42, tt, walking=q < 1, look=-1)
        kp = easeio(tl / 1.4)
        draw_pickett(img, 800 - 290 * kp, 1270, 1.0, tt, look=-1, walk=tt * 7, walking=kp < 1, arms='point' if kp >= 1 else 'idle', smile=0.8, brows=0.3)
        panel(img, 300, 340, 780, 500, C('#1f3b8c'))
        blit_text(img, 'U.S. SOLDIERS', 540, 355, 38, (255, 255, 255))
        blit_once(img, str(n_count), 540, 395, 84, C('#ffde59'), scale=1.0 + 0.12 * max(0, 1 - abs(tt - t_64e) / 0.25))
        label(img, 'Capt. George Pickett', 540, 560, 44, (255, 255, 255), al=win(tt, ts + 0.5, T('06') - 0.1, 0.3, 0.3), stroke=4)
        if tt >= T('06'):
            s = pop(tt, T('06'))
            bubble(img, 540, 640, 115, ease((tt - T('06')) / 0.2), tail=(0.6, 1))
            pig_face(img, 500, 640, 62 * s)
            label(img, '?!', 615, 590, 80, C('#d33b3b'), sc=s, stroke=0)
        hosts(img, tt, 'side', mia_arms='present2' if tt < T('06') else 'idle', leo_arms='up' if tt >= T('06') else 'idle', leo_brows=1.0 if tt >= T('06') else 0.3)
    elif name == 'standoff':
        ships = [(720, 905, 0.6), (900, 868, 0.5), (1035, 935, 0.62), (790, 1045, 0.85), (985, 1080, 0.8)]
        t_bw = WT('07', 'britain'); t_war = WE('07', 'warships')
        t_five = WT('07', 'five')
        arr = [t_bw + 0.1, t_bw + 0.45, t_war - 0.1, t_five - 0.6, t_five - 0.3]
        nships = 0
        order = [1, 2, 0, 3, 4]
        for idx in order:
            x, y, s = ships[idx]
            q = easeio((tt - arr[idx]) / 1.0)
            if tt >= arr[idx]:
                warship(img, x + 520 * (1 - q), y, s, tt)
                if q > 0.6: nships += 1
        t461, t461e = WT('07', '461'), WE('07', '461')
        t14, t14e = WT('07', '14'), WE('07', '14')
        t2k, t2ke = WT('07', '2000'), WE('07', '2000')
        nus = int(round(64 + (461 - 64) * easeio((tt - t461) / max(0.3, t461e - t461))))
        ncan = int(round(14 * easeio((tt - t14) / max(0.3, t14e - t14 + 0.2))))
        ntr = int(round(2000 * easeio((tt - t2k) / max(0.4, t2ke - t2k + 0.3))))
        # American side: tents, flag, soldiers, cannons
        flagpole(img, 'us', 110, 800, 230, 110, 70, tt)
        tent(img, 250, 790, 0.8); tent(img, 400, 800, 0.7)
        ns = int(5 + 19 * (nus - 64) / (461 - 64))
        for k in range(ns):
            row, col_ = divmod(k, 8)
            soldier(img, k, 70 + col_ * 58 + row * 18, 890 + row * 46, 0.3, tt, look=1)
        for k in range(ncan):
            row, col_ = divmod(k, 7)
            cannon(img, 70 + col_ * 68 + row * 34, 1062 + row * 66, 0.58, face=1, kick=0)
        panel(img, 40, 345, 520, 560, C('#1f3b8c'))
        panel(img, 560, 345, 1040, 560, C('#a8323e'))
        flag(img, 'us', 70, 365, 66, 42, tt, wave=False); blit_text(img, 'AMERICA', 300, 362, 44, (255, 255, 255))
        flag(img, 'uk', 590, 365, 66, 42, tt, wave=False); blit_text(img, 'BRITAIN', 820, 362, 44, (255, 255, 255))
        blit_text(img, 'SOLDIERS', 160, 435, 30, C('#cfe0ff'), left=70); blit_once(img, f'{nus}', 0, 418, 62, C('#ffde59'), left=330)
        blit_text(img, 'CANNONS', 160, 495, 30, C('#cfe0ff'), left=70); blit_once(img, f'{ncan}', 0, 478, 62, C('#ffde59'), left=330)
        blit_text(img, 'WARSHIPS', 0, 435, 30, C('#ffd6d6'), left=590); blit_once(img, f'{nships}', 0, 418, 62, C('#ffde59'), left=800)
        trs = f'{ntr:,}' + ('+' if ntr >= 2000 else '')
        blit_text(img, 'TROOPS', 0, 495, 30, C('#ffd6d6'), left=590); blit_once(img, trs, 0, 482, 56, C('#ffde59'), left=800)
        ta = WT('07', 'august')
        label(img, 'AUGUST 1859', 540, 600, 50, (255, 255, 255), al=win(tt, ta - 0.1, ta + 2.0, 0.2, 0.3), sc=pop(tt, ta - 0.1))
        serious = tt >= T('08')
        if serious:
            a = 0.18 + 0.12 * math.sin((tt - T('08')) * 7)
            ov = img.copy(); cv2.rectangle(ov, (0, 0), (W, H), C('#b0102a'), 90); cv2.addWeighted(ov, a, img, 1 - a, 0, img)
        hosts(img, tt, 'side', mia_arms='present2' if tt < T('08') else 'hips', leo_arms='hold' if serious else 'idle',
              leo_brows=-0.9 if serious else 0.6, leo_smile=-0.5 if serious else 0.3)
    elif name == 'admiral':
        t_ref, t_he = WT('09', 'refused'), WT('09', 'he')
        t_two, t_pig = WT('09', 'two'), WT('09', 'pig')
        flagpole(img, 'uk', 110, 960, 560, 150, 92, tt)
        shake = 0.9 * math.sin((tt - t_ref) * 16) if t_ref <= tt < t_ref + 0.9 else 0.0
        arms = 'hips'
        if tt >= t_pig - 0.1: arms = 'shrug'
        if tt >= T('10'): arms = 'hips'
        hx, hy, hr = ADMIRAL.draw(img, 540, 1290, 1.0, look=0, blink=blink(tt, 6), arms=arms, tilt=shake, brows=0.6 if tt >= t_ref else 0.0,
                                  smile=-0.4 if t_ref <= tt < t_he else 0.4)
        epaulettes(img, ADMIRAL, 540, 1290, 1.0); buttons(img, ADMIRAL, 540, 1290, 1.0); hat_bicorne(img, hx, hy, hr)
        label(img, 'Rear Admiral Baynes', 540, 575, 42, (255, 255, 255), al=win(tt, ts + 0.3, t_ref + 0.9, 0.3, 0.3), stroke=4)
        stamp_mark(img, 540, 440, 'NO FIGHT!', C('#d33b3b'), win(tt, t_ref, t_two - 0.3, 0.12, 0.25), ang=-10, sz=70)
        ac = win(tt, t_two - 0.1, 1e9, 0.25)
        if ac > 0.01:
            panel(img, 150, 350, 930, 610, C('#fbf6e8'), al=0.95 * ac)
            s1 = pop(tt, t_two - 0.1)
            flag(img, 'us', 200, 410, int(170 * s1) + 1, int(110 * s1) + 1, tt, alpha=ac)
            flag(img, 'uk', 710, 410, int(170 * s1) + 1, int(110 * s1) + 1, tt, alpha=ac)
            if tt < t_pig:
                label(img, 'WAR?', 540, 430, 64, C('#d33b3b'), al=ac, stroke=0)
            else:
                pig_face(img, 540, 470, 62 * pop(tt, t_pig))
                label(img, '?!', 640, 400, 60, C('#d33b3b'), sc=pop(tt, t_pig), stroke=0)
        hosts(img, tt, 'side', leo_arms='shrug' if tt >= T('10') else 'idle', leo_brows=1.0 if tt >= T('10') else 0.3, mia_arms='point2' if t_ref <= tt < t_he else 'idle')
    elif name == 'camp':
        t_both, t_for, t_yrs = WT('11', 'both'), WT('11', 'for'), WE('11', 'years')
        for x, s in ((120, 0.7), (310, 0.8)): tent(img, x, 980, s)
        for x, s in ((770, 0.8), (960, 0.7)): tent(img, x, 980, s, C('#f3e3e3'))
        flagpole(img, 'us', 215, 1000, 260, 120, 76, tt); flagpole(img, 'uk', 865, 1000, 260, 120, 76, tt)
        campfire(img, 230, 1060, tt); campfire(img, 850, 1060, tt + 0.5)
        for k, (x, s) in enumerate(((120, 0.42), (330, 0.42))): soldier(img, k, x, 1130, s, tt, look=1)
        for k, x in enumerate((760, 960)):
            hx, hy, hr = REDCOAT.draw(img, x, 1130, 0.42, look=-1, blink=blink(tt, 8 + k), smile=0.5)
            hat_shako(img, hx, hy, hr)
        label(img, 'AMERICAN CAMP', 250, 650, 38, C('#cfe0ff'), sc=pop(tt, t_both), stroke=5)
        label(img, 'ENGLISH CAMP', 830, 650, 38, C('#ffd6d6'), sc=pop(tt, t_both + 0.25), stroke=5)
        label(img, 'NOPE!', 540, 480, 96, C('#ffde59'), sc=pop(tt, T('11')), al=1 - ease((tt - t_both + 0.1) / 0.2), stroke=7)
        if tt >= t_for - 0.1:
            yr = 1 + int(11 * easeio((tt - t_for) / max(0.5, t_yrs - t_for)))
            s = pop(tt, t_for - 0.1)
            panel(img, 380, 390, 700, 610, C('#fbf6e8'), al=0.96)
            rect(img, 380, 390, 700, 440, C('#d33b3b'))
            blit_text(img, 'YEARS', 540, 394, 36, (255, 255, 255))
            blit_once(img, str(yr), 540, 445, 120, C('#2b2b33'), scale=max(0.01, s))
        hosts(img, tt, 'side', mia_arms='hips', leo_arms='up' if tt >= t_for else 'idle', leo_brows=1.0 if tt >= t_for else 0.4)
    elif name == 'pals':
        t_ch, t_sh = WT('11', 'church'), WT('11', 'shared')
        bell = math.sin((tt - t_ch) * 7) * max(0, 1 - (tt - t_ch) / 2.2) if tt >= t_ch else 0.0
        church(img, 290, 1150, 0.95, bell)
        toast = tt >= t_sh
        a1 = 'toastR' if toast else 'idle'; a2 = 'toastL' if toast else 'idle'
        hx, hy, hr = draw_pickett(img, 500, 1265, 0.95, tt, look=1 if toast else -1, arms=a1, smile=1.0 if toast else 0.6)
        if toast:
            gx, gy = PICKETT.hands[1]; whisky(img, gx, gy - 6, 1.1)
            cigar(img, hx - 14 * 0.95, hy + 58 * 0.95, 0.95, -1, tt)
        hx2, hy2, hr2 = draw_redcoat(img, 790, 1265, 0.95, tt, look=-1, arms=a2, smile=1.0 if toast else 0.6)
        if toast:
            gx2, gy2 = REDCOAT.hands[0]; whisky(img, gx2, gy2 - 6, 1.1)
            cigar(img, hx2 + 14 * 0.95, hy2 + 58 * 0.95, 0.95, 1, tt)
            if t_sh + 0.15 <= tt < t_sh + 0.6:
                star(img, (gx + gx2) / 2, min(gy, gy2) - 50, 26, C('#ffde59'), rot=tt * 300)
        if t_ch <= tt < t_ch + 2.0:   # ringing bell: sound arcs
            bx, by = 290, 1150 - 372 * 0.95
            for k in range(2):
                r = 40 + 26 * k + 22 * (((tt - t_ch) * 2.5) % 1.0)
                ell(img, bx, by, r, r, C('#2b2b33'), 0, -40, 40, th=4); ell(img, bx, by, r, r, C('#2b2b33'), 0, 140, 220, th=4)
        if tt >= T('12'):
            s = pop(tt, T('12') + 0.05, 0.4)
            panel(img, 230, 350, 850, 640, C('#2b2b33'), al=0.8 * min(1, s))
            trophy(img, 540, 470, 0.95 * s)
            label(img, 'BEST WAR EVER', 540, 568, 50, C('#ffde59'), sc=s, stroke=0)
        hosts(img, tt, 'side', mia_arms='present2' if tt < T('12') else 'hips', leo_arms='cheer' if tt >= T('12') else 'idle', leo_smile=1.0 if tt >= T('12') else 0.5)
    elif name == 'kaiser':
        t_dec, t_us = WT('13', 'decided'), WT('13', 'america')
        # map on the wall
        rr(img, 240, 340, 840, 650, 14, C('#c9a15b')); rect(img, 256, 356, 824, 634, C('#4fa6dc'))
        isl = [(540 + (x - 520) * 0.9, 505 + (y - 885) * 0.9) for x, y in ISLAND]
        poly(img, isl, C('#8fd07e'))
        blit_text(img, '1872', 330, 365, 40, (255, 255, 255), stroke=4, stroke_col=C('#2b2b33'))
        stamped = tt >= t_us + 0.25
        if not stamped:
            flag(img, 'uk', 450, 440, 70, 44, tt); flag(img, 'us', 560, 440, 70, 44, tt)
            label(img, '?', 540, 520, 70, (255, 255, 255), stroke=5)
        else:
            flag(img, 'us', 470, 450, 140, 88, tt)
            stamp_mark(img, 680, 590, 'USA', C('#d33b3b'), 0.95, ang=-14, sz=60)
        sd = tt - t_us
        if -0.25 < sd < 0.25 + 0.55:
            if sd < 0.25: yy = 360 + 180 * ease((sd + 0.25) / 0.5)
            else: yy = 540 - 230 * ease((sd - 0.25) / 0.5)
            rr(img, 615, yy - 110, 745, yy - 55, 12, C('#6e4a30')); rect(img, 662, yy - 55, 698, yy - 5, C('#3a3a3a')); rect(img, 625, yy - 5, 735, yy + 14, C('#a8323e'))
        arms = 'hold'
        if tt >= t_dec - 0.1: arms = 'finger'
        if tt >= t_us - 0.2: arms = 'hips'
        hx, hy, hr = KAISER.draw(img, 540, 1330, 1.0, look=0, blink=blink(tt, 9), arms=arms, brows=0.6 if tt >= t_dec else 0.0, smile=0.9 if tt >= t_us else 0.2)
        epaulettes(img, KAISER, 540, 1330, 1.0); hat_pickel(img, hx, hy, hr)
        rect(img, 120, 1150, 960, 1380, C('#5c3b28')); rect(img, 100, 1130, 980, 1160, C('#7a4e32'))
        rr(img, 330, 1190, 750, 1260, 10, C('#d9b44a'))
        blit_text(img, 'KAISER WILHELM I', 540, 1200, 40, C('#3a2a1e'))
        label(img, 'GERMANY', 540, 700, 40, (255, 255, 255), al=win(tt, ts + 0.3, t_us - 0.3, 0.3, 0.3), stroke=4)
        hosts(img, tt, 'side', mia_arms='present2' if tt < t_us else 'hips', leo_arms='cheer' if tt >= t_us + 0.2 else 'idle', leo_smile=1.0 if tt >= t_us else 0.5)
    elif name == 'rip':
        t_cas, t_pig = WT('13', 'casualty'), WT('13', 'pig')
        grave(img, 540, 1190, 1.25)
        if tt >= t_pig - 0.05:
            q = ease((tt - t_pig + 0.05) / 1.6)
            y = 1150 - 400 * q + 10 * math.sin(tt * 3)
            pig(img, 540, y, 0.85, face=1, t=tt, halo=True, wings=True)
        s = pop(tt, t_cas)
        if s > 0.01:
            panel(img, 300, 350, 780, 520, C('#2b2b33'), al=0.85 * min(1, s))
            blit_text(img, 'CASUALTIES', 540, 362, 40, (255, 255, 255), scale=max(0.01, s))
            label(img, '1', 540, 405, 96, C('#ffde59'), sc=s, stroke=0)
        hosts(img, tt, 'side', mia_arms='idle', leo_arms='face' if tt >= t_pig else 'idle', leo_brows=-0.8, leo_smile=-0.5, mia_brows=-0.5, mia_smile=0.1)
    return img, cap_y

def caption(img, tt, cap_y):
    c = caption_at(tt)
    if not c: return
    txt, t0, spk = c
    col = C('#7fe3dc') if spk == 'M' else C('#ffd35a')
    words = txt.split(); lines = []; cur = ''
    maxw = 860 if cap_y < 1000 else 520
    for w_ in words:
        test = (cur + ' ' + w_).strip()
        if text_w(test, 46) > maxw and cur: lines.append(cur); cur = w_
        else: cur = test
    lines.append(cur)
    s = pop(tt, t0, 0.25)
    if s <= 0.01: return
    name = 'MIA' if spk == 'M' else 'LEO'
    blit_text(img, name, 540, cap_y - 44, 30, col, stroke=3, stroke_col=(20, 20, 20), scale=max(0.01, s))
    for i, ln in enumerate(lines):
        blit_text(img, ln, 540, cap_y + i * 60, 46, (255, 255, 255), stroke=5, stroke_col=(25, 20, 30), scale=max(0.01, s))

def frame(tt):
    name, ts, idx = scene_at(tt)
    img, cap_y = scene(name, tt, ts)
    if idx > 0 and tt - ts < 0.22:
        pn, pts_ = SCENES[idx - 1]
        prev, _ = scene(pn, tt, pts_)
        a = (tt - ts) / 0.22
        img = cv2.addWeighted(img, a, prev, 1 - a, 0)
    z = 1.0 + 0.035 * min(1, (tt - ts) / 6)
    if z > 1.001:
        M = cv2.getRotationMatrix2D((W / 2, H * 0.55), 0, z)
        img = cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    caption(img, tt, cap_y)
    blit_text(img, TITLE[0], 540, 210, 52, (255, 255, 255), stroke=5, stroke_col=C('#2b2b33'))
    blit_text(img, TITLE[1], 540, 272, 52, C('#ffde59'), stroke=5, stroke_col=C('#2b2b33'))
    return img

# ---------------- audio ----------------
def synth_audio(path):
    n = int((DURATION + 0.5) * SR)
    mus = np.zeros(n); vo = np.zeros(n); sfx = np.zeros(n)
    for v in VO:
        a = v['audio']; s = int(v['t0'] * SR); e = min(n, s + len(a)); vo[s:e] += a[:e - s]
    bpm = 120; beat = 60 / bpm
    prog = [('C', [48, 52, 55, 59]), ('A', [45, 52, 55, 60]), ('D', [50, 53, 57, 60]), ('G', [43, 53, 55, 59])]
    def note(f, dur, kind):
        m = int(dur * SR); x = np.arange(m) / SR
        if kind == 'bass': return (np.sin(2 * np.pi * f * x) + 0.3 * np.sin(4 * np.pi * f * x)) * np.exp(-x * 6)
        return (np.sin(2 * np.pi * f * x) + 0.4 * np.sin(4 * np.pi * f * x) + 0.15 * np.sin(6 * np.pi * f * x)) * np.exp(-x * 3.5)
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    rng = np.random.default_rng(3)
    for b in range(int(DURATION / beat) + 1):
        root, ch = prog[(b // 4) % 4]
        t0 = b * beat; s = int(t0 * SR)
        walk = [ch[0], ch[0] + 4, ch[0] + 7, ch[0] + 5][b % 4]
        y = note(hz(walk), beat * 0.95, 'bass') * 0.22
        e = min(n, s + len(y)); mus[s:e] += y[:e - s]
        if b % 2 == 1:
            for m in ch[1:]:
                y = note(hz(m + 12), beat * 0.9, 'keys') * 0.06
                e = min(n, s + len(y)); mus[s:e] += y[:e - s]
        for off in (0, beat * 0.66):
            s3 = int((t0 + off) * SR); m = int(0.07 * SR)
            y = rng.standard_normal(m) * np.exp(-np.arange(m) / (0.015 * SR)) * (0.03 if off else 0.05)
            e = min(n, s3 + m); mus[s3:e] += y[:e - s3]
    env = np.convolve(np.abs(vo), np.ones(2205) / 2205, 'same')
    duck = 1 - 0.55 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
    mus *= np.convolve(duck, np.ones(4410) / 4410, 'same')
    def add(t0, y):
        s = int(t0 * SR)
        if s < 0: y = y[-s:]; s = 0
        e = min(n, s + len(y)); sfx[s:e] += y[:e - s]
    def whoosh(d=0.35):
        m = int(d * SR); x = np.arange(m) / m
        y = np.convolve(rng.standard_normal(m), np.ones(20) / 20, 'same')
        return y * np.sin(np.pi * x) ** 2 * 0.18
    def thud():
        m = int(0.4 * SR); x = np.arange(m) / SR
        return np.sin(2 * np.pi * (70 + 120 * np.exp(-x * 30)) * x) * np.exp(-x * 10) * 0.6 + rng.standard_normal(m) * np.exp(-x * 60) * 0.15
    def ding(fs=(1568, 2093, 2637), dec=4, amp=0.09, d=1.0):
        m = int(d * SR); x = np.arange(m) / SR
        return sum(np.sin(2 * np.pi * f * x) for f in fs) * np.exp(-x * dec) * amp
    def popsnd():
        m = int(0.15 * SR); x = np.arange(m) / SR
        return np.sin(2 * np.pi * (400 + 900 * x / 0.15) * x) * np.exp(-x * 25) * 0.2
    def gunshot():
        m = int(0.7 * SR); x = np.arange(m) / SR
        y = np.convolve(rng.standard_normal(m), np.ones(6) / 6, 'same') * np.exp(-x * 30) * 0.9
        y += np.sin(2 * np.pi * (50 + 110 * np.exp(-x * 22)) * x) * np.exp(-x * 8) * 0.7
        return y * 0.5
    def tick():
        m = int(0.012 * SR); return rng.standard_normal(m) * np.exp(-np.arange(m) / (0.002 * SR)) * 0.1
    def bugle():
        out = np.zeros(int(0.9 * SR)); pos = 0
        for f, d in ((392, 0.16), (523, 0.16), (659, 0.45)):
            m = int(d * SR); x = np.arange(m) / SR
            y = sum(np.sin(2 * np.pi * f * h * x * (1 + 0.004 * np.sin(2 * np.pi * 5 * x))) / h for h in (1, 2, 3, 4))
            y *= np.minimum(1, x / 0.02) * np.minimum(1, (d - x) / 0.03)
            out[pos:pos + m] += y; pos += m
        return out * 0.07
    def thump():
        m = int(0.25 * SR); x = np.arange(m) / SR
        return np.sin(2 * np.pi * 55 * x) * np.exp(-x * 16) * 0.45
    def clink():
        m = int(0.4 * SR); x = np.arange(m) / SR
        return (np.sin(2 * np.pi * 3150 * x) + 0.7 * np.sin(2 * np.pi * 4230 * x)) * np.exp(-x * 12) * 0.07
    def harp():
        out = np.zeros(int(1.6 * SR))
        for k, m_ in enumerate((72, 76, 79, 84, 88)):
            y = ding((hz(m_), hz(m_) * 2), 3, 0.05, 1.0)
            s = int(k * 0.09 * SR); out[s:s + len(y)] += y[:len(out) - s]
        return out
    def snare_roll(d):
        m = int(d * SR); out = np.zeros(m); k = 0
        while k * SR / 16 < m - 1500:
            s = int(k * SR / 16); a = 0.012 + 0.035 * k / (d * 16)
            out[s:s + 1500] += rng.standard_normal(1500) * np.exp(-np.arange(1500) / 250) * a; k += 1
        return out
    for nm, ts_ in SCENES[1:]: add(ts_ - 0.1, whoosh())
    # room
    add(WT('01', 'pig'), thud()); add(WT('02', 'how'), popsnd())
    # map
    add(T('03', 0.05), popsnd()); add(WT('03', 'island'), popsnd()); add(WT('03', 'both'), popsnd()); add(WT('03', 'claimed'), popsnd())
    # farm
    t_shot = WT('03', 'shot')
    k = SCENES[2][1] + 0.3
    while k < WT('03', 'caught'):
        add(k, popsnd() * 0.35); k += 0.38
    add(WT('03', 'caught'), popsnd()); add(t_shot, gunshot()); add(t_shot + 0.12, thud() * 0.6)
    for j in range(int(1.2 / 0.3)):
        add(T('05') + j * 0.3, tick() * 2.5)
    add(T('05') + 1.1, popsnd()); add(WT('05', 'called'), bugle())
    # beach
    t_land, t_64e = WT('05', 'landed'), WE('05', '64')
    k = SCENES[3][1] + 0.2
    while k < t_64e + 0.6:
        add(k, thump() * 0.5); k += 0.32
    add(T('06'), popsnd())
    # standoff
    t_bw = WT('07', 'britain'); t_five = WT('07', 'five')
    for a_ in (t_bw + 0.6, t_bw + 0.95, WE('07', 'warships') + 0.4, t_five + 0.35, t_five + 0.75): add(a_, thud() * 0.45)
    add(WT('07', '461'), snare_roll(WE('07', '2000') - WT('07', '461') + 0.4))
    add(WT('07', 'august') - 0.1, popsnd())
    for j in range(3): add(T('08') + j * 0.75, thump()); add(T('08') + j * 0.75 + 0.2, thump() * 0.6)
    # admiral
    add(WT('09', 'refused'), thud()); add(WT('09', 'two') - 0.1, popsnd()); add(WT('09', 'pig'), popsnd())
    # camp
    add(T('11'), popsnd()); add(WT('11', 'both'), popsnd() * 0.6)
    t_for, t_yrs = WT('11', 'for'), WE('11', 'years')
    for j in range(12): add(t_for + (t_yrs - t_for) * j / 11 * 0.9, tick())
    # pals
    t_ch = WT('11', 'church')
    add(t_ch, ding((392, 784, 1176), 2.2, 0.1, 1.6)); add(t_ch + 0.7, ding((392, 784, 1176), 2.2, 0.08, 1.6))
    add(WT('11', 'shared') + 0.15, clink()); add(T('12') + 0.05, ding())
    # kaiser
    add(WT('13', 'america'), thud()); add(WT('13', 'america') + 0.1, ding())
    # rip
    add(WT('13', 'casualty'), popsnd()); add(WT('13', 'pig'), harp())
    # end
    add(WT('14', 'team'), popsnd()); add(WT('14', 'team', 2), popsnd()); add(WT('14', 'follow'), popsnd())
    mix = vo * 1.0 + mus * 0.9 + sfx
    fade = int(1.0 * SR); endi = int(DURATION * SR)
    mix[endi - fade:endi] *= np.linspace(1, 0, fade); mix = mix[:endi]
    mix /= np.abs(mix).max() * 1.05
    st = np.stack([mix, mix], 1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    m = sys.argv[1]
    if m == 'info':
        print('duration', round(DURATION, 2), 'end speech', round(END_SPEECH, 2))
        print([(s, round(t_, 2)) for s, t_ in SCENES])
        for v in VO:
            print(v['id'], round(v['t0'], 2), round(v['t_end'], 2), ' | '.join(f"{w['tok']}@{w['start']:.2f}" for w in v['words']))
    elif m == 'stills':
        for s in sys.argv[2:]: cv2.imwrite(os.path.join(OUT, f's_{float(s):06.2f}.png'), frame(float(s)))
    elif m == 'audio':
        synth_audio(os.path.join(OUT, 'mix.wav'))
    elif m == 'video':
        a, b, part = float(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
        out = os.path.join(OUT, f'part{part}.mp4'); tmp = out + '.tmp.mp4'
        p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                              '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p', tmp], stdin=subprocess.PIPE)
        for i in range(int(round(a * FPS)), int(round(b * FPS))):
            p.stdin.write(frame(i / FPS).tobytes())
        p.stdin.close(); p.wait(); os.replace(tmp, out)
