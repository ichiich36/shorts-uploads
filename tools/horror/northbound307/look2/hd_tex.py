# HD textures for the CC0 characters: smooth region-aware 8x upscale (no pixel steps), fabric detail, painted face structure.
import sys, numpy as np, cv2
from PIL import Image
SRC = '/tmp/ext/low-poly-characters-rigged-animated/textures/'
S = 8
lum = lambda c: (0.3 * c[..., 0] + 0.59 * c[..., 1] + 0.11 * c[..., 2])
JOBS = {
 'conductor': ('rival_team_owner_augusto', [((191, 171, 142), (58, 64, 82), 48, 'wool'), ((107, 91, 73), (38, 41, 52), 30, 'wool')], True),
 'marta': ('crowd_spectator_old_woman_navy_blazer', [((40, 70, 100), (52, 92, 58), 38, 'tweed')], True),
 'ivy': ('co_driver_fiona', [((43, 112, 53), (240, 190, 30), 45, 'coat')], False),
}
rng = np.random.default_rng(5)
def smooth_up(rgb, K=20):
    h, w = rgb.shape[:2]
    lab = cv2.cvtColor(rgb.astype(np.uint8), cv2.COLOR_RGB2LAB).reshape(-1, 3).astype(np.float32)
    _, lbl, _ = cv2.kmeans(lab, K, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 30, 0.5), 3, cv2.KMEANS_PP_CENTERS)
    lbl = lbl.reshape(h, w); out = np.zeros((h * S, w * S, 3), np.float32); best = np.full((h * S, w * S), -1, np.float32)
    for k in range(K):
        m = (lbl == k).astype(np.float32)
        if m.sum() == 0: continue
        mb = cv2.GaussianBlur(m, (0, 0), 0.7); cb = cv2.GaussianBlur(rgb * m[..., None], (0, 0), 0.7)
        col = np.where(mb[..., None] > 1e-3, cb / np.maximum(mb, 1e-3)[..., None], rgb)  # colour of this region, extended
        M = cv2.resize(cv2.GaussianBlur(m, (0, 0), 0.8), (w * S, h * S), interpolation=cv2.INTER_CUBIC)
        Mb = cv2.resize(cv2.GaussianBlur(m, (0, 0), 1.3), (w * S, h * S), interpolation=cv2.INTER_CUBIC); M[:236 * S] = Mb[:236 * S]
        C = cv2.resize(col, (w * S, h * S), interpolation=cv2.INTER_LINEAR)
        sel = M > best; best[sel] = M[sel]; out[sel] = C[sel]
    dif = np.zeros((h, w), np.float32); dif[:, 1:] += lbl[:, 1:] != lbl[:, :-1]; dif[1:, :] += lbl[1:, :] != lbl[:-1, :]
    noisy = cv2.resize(np.clip((cv2.blur(dif, (5, 5)) - 0.5) * 3, 0, 1), (w * S, h * S), interpolation=cv2.INTER_LINEAR)[..., None]
    bic = cv2.resize(rgb.astype(np.float32), (w * S, h * S), interpolation=cv2.INTER_CUBIC)
    out = cv2.GaussianBlur(out, (0, 0), 0.9)
    return out * (1 - noisy) + bic * noisy, lbl
def fabric(kind, h, w):
    n = rng.normal(0, 1, (h, w)).astype(np.float32)
    if kind == 'wool':   # fine twill + fibre noise + faint pinstripe
        y, x = np.mgrid[0:h, 0:w]; tw = np.sin((x + y) * 2 * np.pi / 5.0) * 0.5
        d = 0.05 * cv2.GaussianBlur(n, (0, 0), 0.8) / 0.25 + 0.035 * tw
        d += 0.05 * cv2.GaussianBlur(rng.normal(0, 1, (h // 8 + 1, w // 8 + 1)).astype(np.float32), (0, 0), 1)[y // 8, x // 8]
        d += 0.06 * ((x % 44) < 2)
    elif kind == 'tweed':  # herringbone + coloured flecks
        y, x = np.mgrid[0:h, 0:w]; hb = np.sin(((x % 24 < 12) * 2 - 1) * (y - x) * 2 * np.pi / 6) * 0.5
        d = 0.07 * hb + 0.06 * cv2.GaussianBlur(n, (0, 0), 0.7) / 0.3
        d += 0.25 * (rng.random((h, w)) > 0.996)
    else:                  # rubber rain coat: smooth, soft blotches, tiny grain
        y, x = np.mgrid[0:h, 0:w]
        d = 0.04 * cv2.resize(rng.normal(0, 1, (h // 32 + 1, w // 32 + 1)).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC) + 0.012 * n
        d *= 0.5
    return d.astype(np.float32)
def ellipse_soft(img, c, ax, color, alpha, blur, ang=0):
    lay = np.zeros(img.shape[:2], np.float32); cv2.ellipse(lay, (int(c[0]), int(c[1])), (max(1, int(ax[0])), max(1, int(ax[1]))), ang, 0, 360, 1, -1, cv2.LINE_AA)
    lay = cv2.GaussianBlur(lay, (0, 0), blur) * alpha; img[:] = img * (1 - lay[..., None]) + np.array(color, np.float32) * lay[..., None]
def stroke(img, pts, color, alpha, th, blur):
    lay = np.zeros(img.shape[:2], np.float32); cv2.polylines(lay, [np.int32(pts)], False, 1, th, cv2.LINE_AA)
    lay = cv2.GaussianBlur(lay, (0, 0), blur) * alpha; img[:] = img * (1 - lay[..., None]) + np.array(color, np.float32) * lay[..., None]
def face_structure(img, src, old):
    # main face block: src x 0..128, y 256..392. Find the pupils (darkest blobs in the eye rows) and the mouth.
    f = src[256:392, 0:128].astype(np.float32); L = lum(f)
    eyes = []
    for x0, x1 in ((0, 64), (64, 128)):
        sub = L[30:60, x0:x1]; yy, xx = np.unravel_index(np.argmin(cv2.GaussianBlur(sub, (0, 0), 1.2)), sub.shape); eyes.append(((x0 + xx) * S, (256 + 30 + yy) * S))
    red = (f[..., 0] - f[..., 2] > 45) & (np.arange(136)[:, None] > 80)
    ys, xs = np.where(red); mouth = ((xs.mean() if len(xs) else 64) * S, (256 + (ys.mean() if len(ys) else 100)) * S)
    skin = f[100:110, 10:20].reshape(-1, 3).mean(0); sh = skin * np.array([0.72, 0.6, 0.58]); hl = np.minimum(skin * 1.12, 255)
    (lx, ly), (rx, ry) = eyes; cx = (lx + rx) / 2; ed = rx - lx; mx, my = mouth
    x0, x1 = 0, 128 * S
    for ya, yb in ((ly + ed * .11, my - ed * (.17 if old else .1)), (my + ed * .14, my + ed * .55)):
        ya, yb = int(ya), int(yb); band = img[ya:yb, x0:x1].copy(); bl = cv2.GaussianBlur(band, (0, 0), ed * .12)
        wgt = np.ones(band.shape[:2], np.float32); r = int(ed * .06); wgt[:r] *= np.linspace(0, 1, r)[:, None]; wgt[-r:] *= np.linspace(1, 0, r)[:, None]
        img[ya:yb, x0:x1] = band * (1 - wgt[..., None]) + bl * wgt[..., None]
    for ex, ey in eyes:
        bx0, bx1, by0, by1 = int(ex - ed * .34), int(ex + ed * .34), int(ey - ed * .16), int(ey + ed * .16)
        reg = img[by0:by1, bx0:bx1]; al = np.zeros(reg.shape[:2], np.float32)
        cv2.ellipse(al, (int(ex - bx0), int(ey - by0 + ed * .01)), (int(ed * .235), int(ed * .092)), 0, 0, 360, 1, -1, cv2.LINE_AA); al = cv2.GaussianBlur(al, (0, 0), 1.5)
        light = ((lum(reg) > lum(skin) + 12) & (reg.max(-1) - reg.min(-1) < 40)).astype(np.float32); light = cv2.GaussianBlur(light, (0, 0), 1.0)
        fill = (1 - al) * light; reg[:] = reg * (1 - fill[..., None]) + (skin * 0.92) * fill[..., None]
    for ex, ey in eyes:   # eye sockets, lids, catchlights
        ellipse_soft(img, (ex, ey - ed * .05), (ed * .3, ed * .2), sh, 0.28, ed * .07)
        stroke(img, [(ex - ed * .25, ey - ed * .07), (ex, ey - ed * .15), (ex + ed * .25, ey - ed * .07)], (40, 25, 20), 0.55, max(2, int(ed * .025)), 1.2)
        ellipse_soft(img, (ex + ed * .035, ey - ed * .04), (ed * .025, ed * .025), (255, 255, 255), 0.95, 1.0)
        ellipse_soft(img, (ex, ey + ed * .17), (ed * .2, ed * .05), sh, 0.25, ed * .04)
    # nose: bridge highlight, side shadows, nostrils
    ny = (ly + my) / 2 + ed * .05
    ellipse_soft(img, (cx, (ly + ny) / 2), (ed * .05, ed * .3), hl, 0.35, ed * .04)
    ellipse_soft(img, (cx - ed * .12, ny - ed * .12), (ed * .05, ed * .24), sh, 0.45, ed * .05); ellipse_soft(img, (cx + ed * .12, ny - ed * .12), (ed * .05, ed * .24), sh, 0.45, ed * .05)
    ellipse_soft(img, (cx, ny + ed * .1), (ed * .17, ed * .05), sh, 0.4, ed * .04)
    for s in (-1, 1): ellipse_soft(img, (cx + s * ed * .07, ny + ed * .08), (ed * .03, ed * .018), (70, 40, 35), 0.6, 2)
    # cheekbones + jaw shading, lip shadow
    for s in (-1, 1):
        ellipse_soft(img, (cx + s * ed * .62, ly + ed * .45), (ed * .2, ed * .3), sh, 0.22, ed * .1)
        ellipse_soft(img, (cx + s * ed * .5, ly + ed * .3), (ed * .18, ed * .1), hl, 0.18, ed * .06)
    ellipse_soft(img, (mx, my + ed * .16), (ed * .18, ed * .05), sh, 0.35, ed * .05)
    if old:  # laugh lines, crow's feet, forehead lines
        for s in (-1, 1):
            stroke(img, [(cx + s * ed * .25, ny), (cx + s * ed * .33, (ny + my) / 2 + ed * .05), (cx + s * ed * .3, my + ed * .12)], sh * .8, 0.45, 3, 2.2)
            for k in (-1, 0, 1): stroke(img, [(cx + s * ed * .72, ly + k * ed * .05), (cx + s * ed * .85, ly + k * ed * .09)], sh * .8, 0.35, 2, 1.5)
        for k in range(3): stroke(img, [(cx - ed * .5, ly - ed * (.55 + k * .12)), (cx, ly - ed * (.6 + k * .12)), (cx + ed * .5, ly - ed * (.55 + k * .12))], sh * .85, 0.28, 2, 1.8)
    return eyes, mouth, ed, cx, ny
for out, (src, rules, old) in JOBS.items():
    a = np.asarray(Image.open(SRC + src + '.png').convert('RGBA')).astype(np.float32); rgb = a[..., :3].copy(); h, w = rgb.shape[:2]
    top = np.zeros((h, w), bool); top[:236] = True; masks = []
    for ref, tgt, tol, kind in rules:
        ref = np.array(ref, np.float32); ch = rgb / np.maximum(lum(rgb), 1)[..., None]; cr = ref / lum(ref)
        m = top & ((np.linalg.norm(rgb - ref, axis=-1) < tol) | ((np.linalg.norm(ch - cr, axis=-1) < 0.09) & (lum(rgb) > lum(ref) * 0.35) & (lum(rgb) < lum(ref) * 1.3)))
        m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)).astype(bool) & top
        k = (lum(rgb) / lum(ref))[..., None]; rgb[m] = np.clip(np.array(tgt, np.float32) * k, 0, 255)[m]; masks.append((m, kind))
    up, _ = smooth_up(rgb)
    if out in ('conductor', 'marta'):   # redraw the shirt V as clean vector shapes (no stair steps)
        t = rgb[96:176, 0:128]; wm = ((lum(t) > 190) & (t.max(-1) - t.min(-1) < 30)) | ((t[..., 0] - t[..., 2] > 60) & (t[..., 0] > 100))
        n_, cc = cv2.connectedComponents(wm.astype(np.uint8)); ys, xs = np.where(wm); y0 = ys.min(); k0 = cc[y0, xs[ys == y0][0]]
        ys, xs = np.where(cc == k0); top = xs[ys <= y0 + 1]; y1 = ys.max(); xa = xs[ys >= y1 - 1].mean()
        P = lambda x, y: (x * S + S / 2, (96 + y) * S + S / 2)
        tri = np.float32([P(top.min() - .5, y0 - .5), P(top.max() + .5, y0 - .5), P(xa, y1 + .5)])
        suit = np.median(rgb[110:170, 10:40].reshape(-1, 3), 0)
        big = np.float32([tri[0] + (-3 * S, 0), tri[1] + (3 * S, 0), tri[2] + (0, 3 * S)])
        lay = np.zeros(up.shape[:2], np.uint8); cv2.fillPoly(lay, [np.int32(big)], 1); up[lay > 0] = suit
        lay = np.zeros(up.shape[:2], np.float32); cv2.fillPoly(lay, [np.int32(tri * 4)], 1, cv2.LINE_AA, shift=2); lay = cv2.GaussianBlur(lay, (0, 0), 1.2)
        up[:] = up * (1 - lay[..., None]) + np.float32([236, 234, 228]) * lay[..., None]
        for pa_, pb_ in ((tri[0], tri[2]), (tri[1], tri[2])): stroke(up, [pa_, pb_], suit * .55, 0.8, 5, 2)
        if out == 'conductor':
            cx = (tri[0][0] + tri[1][0]) / 2; tie = np.float32([(cx - 14, tri[0][1]), (cx + 14, tri[0][1]), (cx + 10, tri[0][1] + 40), (cx + 18, tri[2][1] - 30), (cx, tri[2][1] - 6), (cx - 18, tri[2][1] - 30), (cx - 10, tri[0][1] + 40)])
            lay = np.zeros(up.shape[:2], np.float32); cv2.fillPoly(lay, [np.int32(tie * 4)], 1, cv2.LINE_AA, shift=2); lay = cv2.GaussianBlur(lay, (0, 0), 1.0)
            up[:] = up * (1 - lay[..., None]) + np.float32([120, 22, 30]) * lay[..., None]
    for m, kind in masks:   # fabric detail inside the (smoothly upscaled) clothing mask, darker seams at its border
        M = cv2.resize(cv2.GaussianBlur(m.astype(np.float32), (0, 0), 0.6), (w * S, h * S), interpolation=cv2.INTER_CUBIC); M = np.clip((M - .35) * 4, 0, 1)
        d = fabric(kind, h * S, w * S); up *= (1 + d * M)[..., None]
        edge = np.clip(M * (1 - cv2.GaussianBlur(M, (0, 0), 6)) * 3, 0, 1); up *= (1 - 0.25 * edge)[..., None]
    if out == 'conductor':  # brass buttons + breast-pocket line on the jacket front (torso front: src x 0..128, y 96..176)
        for yb in (128, 145, 162): ellipse_soft(up, (52 * S, yb * S), (11, 11), (150, 112, 40), 1, 1.2); ellipse_soft(up, (51 * S, yb * S - 3), (4, 4), (250, 220, 140), 0.9, 1.5)
        stroke(up, [(84 * S, 118 * S), (104 * S, 117 * S)], (25, 28, 36), 0.7, 3, 1)
    # enlarge eyes (with brows) and mouth on the main face so they read at phone size
    def zoom(cx_, cy_, hw, ht, hb, f):
        x0, x1, y0, y1 = int(cx_ - hw), int(cx_ + hw), int(cy_ - ht), int(cy_ + hb); patch = up[y0:y1, x0:x1].copy()
        M_ = cv2.getRotationMatrix2D((cx_ - x0, cy_ - y0), 0, f); z = cv2.warpAffine(patch, M_, (x1 - x0, y1 - y0), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
        wy = np.minimum(np.linspace(0, 1, y1 - y0) / .25, np.linspace(1, 0, y1 - y0) / .25).clip(0, 1); wx = np.minimum(np.linspace(0, 1, x1 - x0) / .25, np.linspace(1, 0, x1 - x0) / .25).clip(0, 1)
        wgt = (wy[:, None] * wx[None, :])[..., None]; up[y0:y1, x0:x1] = patch * (1 - wgt) + z * wgt
    E = 47 * S
    for exs in (40 * S, 87 * S): zoom(exs, 304 * S, E * .4, E * .5, E * .3, 1.3)
    zoom(64 * S, 356 * S, E * .5, E * .2, E * .2, 1.2)
    eyes, mouth, ed, cx, ny = face_structure(up, a[..., :3], old)
    (lx, ly), (rx, ry) = eyes; mx, my = mouth
    if out == 'conductor':   # grey moustache, drawn strand by strand
        for i in range(140):
            u = rng.uniform(-1, 1); x = mx + u * ed * .3; y = my - ed * .2 + abs(u) * ed * .04 + rng.normal(0, ed * .012)
            g = rng.uniform(120, 175); stroke(up, [(x, y - ed * .03), (x + u * ed * .03, y + ed * .03)], (g, g, g * 1.02), 0.7, 3, 0.8)
    if out == 'marta':       # thin gold-rimmed glasses (old square frames painted out first)
        skin = up[int(ly + ed * .45), int(cx - ed * .35)]; L8 = lum(up); sat = up.max(-1) - up.min(-1); mk = ((L8 < lum(skin) - 25) & (sat < 60)).astype(np.uint8)
        band = np.zeros_like(mk); band[int(ly - ed * .19):int(ly + ed * .22), :128 * S] = 1
        for ex, ey in eyes: band[int(ey - ed * .1):int(ey + ed * .1), int(ex - ed * .21):int(ex + ed * .21)] = 0
        mk = cv2.dilate(mk * band, np.ones((5, 5), np.uint8))
        y0_, y1_ = int(ly - ed * .3), int(ly + ed * .3); sub = np.clip(up[y0_:y1_, :128 * S], 0, 255).astype(np.uint8)
        up[y0_:y1_, :128 * S] = cv2.inpaint(sub, mk[y0_:y1_, :128 * S], 7, cv2.INPAINT_TELEA).astype(np.float32)
        for ex, ey in eyes:
            lay = np.zeros(up.shape[:2], np.float32); cv2.ellipse(lay, (int(ex), int(ey)), (int(ed * .25), int(ed * .17)), 0, 0, 360, 1, 5, cv2.LINE_AA)
            lay = cv2.GaussianBlur(lay, (0, 0), 1.0) * .9; up[:] = up * (1 - lay[..., None]) + np.float32([110, 80, 40]) * lay[..., None]
        stroke(up, [(lx + ed * .25, ly - ed * .02), (cx, ly - ed * .06), (rx - ed * .25, ly - ed * .02)], (110, 80, 40), 0.9, 5, 1)
        for ex, s_ in ((lx, -1), (rx, 1)): stroke(up, [(ex + s_ * ed * .25, ly - ed * .03), (ex + s_ * ed * .7, ly - ed * .05)], (110, 80, 40), 0.9, 5, 1)
    up = np.clip(up, 0, 255).astype(np.uint8); A = cv2.resize(a[..., 3], (w * S, h * S), interpolation=cv2.INTER_NEAREST).astype(np.uint8)
    Image.fromarray(np.dstack([up, A]), 'RGBA').save(f'/tmp/nb2/hd/{out}.png'); print(out, eyes, mouth)
