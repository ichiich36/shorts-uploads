"""Domino-Riese, Bild: Marktplatz am Nachmittag, gerendert mit Blender Cycles (Paket bpy, kein Blender nötig).
  python3 scene.py ORDNER still 0 40 200 …    einzelne Bilder (NNNN.png)
  python3 scene.py ORDNER frames A B          Bilder A bis B-1, fertige werden übersprungen
ORDNER enthält sim.npz und balls.npz aus sim.py. Umgebungsvariable RS=50 rendert halb so groß.
"""
import sys, os, math, random, colorsys
import numpy as np, bpy
from mathutils import Vector, Matrix
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
import kit3d as K
from kit3d import *
FPS = 30
DIR = sys.argv[1]
S = np.load(f'{DIR}/sim.npz'); H, X, T, Q = S['h'], S['x'], S['T'], S['Q']; N = len(H)
TH = np.degrees(2 * np.arctan2(Q[:, :N, 5], Q[:, :N, 3]))
START = np.array([T[np.argmax(TH[:, i] > 1)] for i in range(N)])
SLAM = float(T[np.argmax(TH[:, -1] > 89)])

# ---------- Zeitlupe: Videozeit -> Physikzeit ----------
def rate(t):
    s = lambda a, b: (lambda u: u * u * (3 - 2 * u))(min(max((t - a) / (b - a), 0), 1))
    r = 0.13 + 0.87 * s(0.24, 1.3)
    r *= 1 - 0.55 * s(SLAM - 0.45, SLAM - 0.15) * (1 - s(SLAM + 0.25, SLAM + 0.8))
    return r
def timeline(t0=0.09, t1=None):
    t1 = t1 or SLAM + 1.95
    out, t = [], t0
    while t < t1:
        out.append(t)
        for _ in range(20): t += rate(t) / FPS / 20
    return np.array(out)
TL = timeline(); NF = len(TL); np.save(f'{DIR}/tl.npy', TL)

# ---------- Kamera: läuft mit der Welle mit, Abstand wächst mit der Steingröße ----------
def path():
    act = np.interp(TL, np.r_[0, START, SLAM], np.r_[0, np.arange(N), N - 0.2])
    act = smooth(act, 14); i = np.arange(N)
    lh = np.log(H); lh2 = np.r_[lh, lh[-1]]; ii = np.r_[i, N]
    h = np.exp(np.interp(act, ii, lh2)); x = np.interp(act, ii, np.r_[X, X[-1] + 3.0])
    u = act / N
    az = np.radians(np.interp(u, [0, .1, .3, .5, .85, 1], [189, 200, 245, 290, 308, 326]))
    az = smooth(az, 20)
    k = smooth(np.interp(u, [0, .1, .35, .75, .93, 1], [4.4, 4.0, 3.2, 2.9, 1.8, 1.42]), 20)
    zc = smooth(np.interp(u, [0, .15, .5, .8, 1], [1.05, 1.25, 1.1, .5, .30]), 20)
    zt = smooth(np.interp(u, [0, .12, .4, .8, .95, 1], [1.45, 1.05, .72, .6, .47, .34]), 20)
    tgt = np.stack([x + 0.35 * h, -.35 * h * np.interp(u, [0, .14], [1, 0]), zt * h], 1)
    pos = np.stack([tgt[:, 0] + k * h * np.cos(az), k * h * np.sin(az), zc * h], 1)
    n = np.random.default_rng(3).normal(size=(NF, 3))          # Erschütterung beim Aufprall
    e = np.where(TL > SLAM, np.exp(-(TL - SLAM) / 0.22), 0)[:, None]
    tgt = tgt + n * e * 0.16
    return pos, tgt, k * h
POS, TGT, DIST = path()

def props():
    """Vergleichsgrößen neben den Steinen: Münze, Bleistift, Tennisball, Tasse, Fußball, Hütchen."""
    b = MB(); b.cyl(0, 0, 0, .0021, .0121, n=64); o = ob('coin', b.mesh('coin', [mat('coin', (.80, .42, .20), .28, 1., build=lambda g, q: g.set(q.inputs['Normal'], g.bump(g.noise(330, 3), .5, .0006)))]), (.004, .021, 0)); bevel(o, .0004)
    b = MB(); b.cyl(0, 0, 0, .15, .0037, n=6, m=0); b.cyl(0, 0, .15, .168, .0037, .0009, 12, 1); b.cyl(0, 0, .168, .1715, .0009, .0002, 8, 2); b.cyl(0, 0, -.012, 0, .0037, n=16, m=3); b.cyl(0, 0, -.022, -.012, .0036, n=16, m=4)
    o = ob('pencil', b.mesh('pencil', [mat('p0', (.95, .58, .03), .3, coat=.6), mat('p1', (.80, .58, .36), .7), mat('p2', (.03, .03, .03), .4), mat('p3', (.75, .75, .72), .25, 1.), mat('p4', (.88, .32, .32), .8)]), (.035, .062, .0037)); o.rotation_euler = (0, math.radians(90), math.radians(14))
    def ball(r, loc, m):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=r, location=loc); o = bpy.context.object; o.data.materials.append(m); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return o
    def fuzz(g, q):
        p = g.pos(); s = g.n('SeparateXYZ', {0: p}).outputs; u = g.math('ABSOLUTE', g.math('SUBTRACT', g.math('MULTIPLY', s[2], 30.), g.math('MULTIPLY', g.math('MULTIPLY', s[0], s[1]), 1400.)))
        g.set(q.inputs['Base Color'], g.mix(g.ramp(u, [(.07, (0, 0, 0)), (.10, (1, 1, 1))]), rgb(.9, .9, .85), rgb(.62, .80, .06))); g.set(q.inputs['Normal'], g.bump(g.noise(700, 3), .8, .002))
    ball(.033, (.42, .135, .033), mat('tennis', rough=.95, build=fuzz))
    b = MB(); b.cyl(0, 0, 0, .095, .034, .041, 40, 0, False); b.cyl(0, 0, .001, .006, .034, n=40); b.cyl(0, 0, .095, .0951, .041, .037, 40, 0, False); b.cyl(0, 0, .0951, .02, .037, .031, 40, 0, False); b.cyl(0, 0, .078, .0785, .0365, n=40, m=1)
    for i in range(14):
        a0, a1 = -1.45 + i * .207, -1.45 + (i + 1) * .207
        p = [(.036 + .03 * math.cos(a), .048 + .03 * math.sin(a)) for a in (a0, a1)]; q = [(.036 + .022 * math.cos(a), .048 + .022 * math.sin(a)) for a in (a0, a1)]
        for sy in (-.006, .006): b.poly([(p[0][0], sy, p[0][1]), (p[1][0], sy, p[1][1]), (q[1][0], sy, q[1][1]), (q[0][0], sy, q[0][1])])
        b.poly([(p[0][0], -.006, p[0][1]), (p[0][0], .006, p[0][1]), (p[1][0], .006, p[1][1]), (p[1][0], -.006, p[1][1])]); b.poly([(q[0][0], -.006, q[0][1]), (q[0][0], .006, q[0][1]), (q[1][0], .006, q[1][1]), (q[1][0], -.006, q[1][1])])
    ob('mug', b.mesh('mug', [mat('mug', (.10, .28, .52), .15, coat=.6), mat('coffee', (.05, .018, .006), .05)], True), (.88, .27, 0), -.7)
    def foot(g, q):
        v = g.n('TexVoronoi', {'Vector': g.pos(), 'Scale': 9.}, feature='F1'); e = g.n('TexVoronoi', {'Vector': g.pos(), 'Scale': 9.}, feature='DISTANCE_TO_EDGE')
        g.set(q.inputs['Base Color'], g.ramp(v.outputs['Color'], [(.36, (.015, .015, .018)), (.38, (.88, .88, .86))])); g.set(q.inputs['Normal'], g.bump(g.ramp(e.outputs[0], [(0, (0,) * 3), (.06, (1,) * 3)]), .6, .006))
    ball(.11, (1.75, .62, .11), mat('foot', rough=.35, build=foot, coat=.3))
    b = MB(); b.box(-.19, .19, -.19, .19, 0, .03, 0)
    for z0, z1, m in ((.03, .2, 0), (.2, .33, 1), (.33, .45, 0), (.45, .55, 1), (.55, .7, 0)): b.cyl(0, 0, z0, z1, .15 - .17 * z0, .15 - .17 * z1, 32, m, z1 == .7)
    c = b.mesh('cone', [mat('cone', (.95, .20, .02), .5), M['cloth']], False)
    ob('cone', c, (3.6, 1.35, 0), .3); ob('cone', c, (6.6, 2.4, 0), .8)

# ---------- Dominos, Murmel, Bälle ----------
def domino(i):
    h = H[i]; t, w = .10 * h, .5 * h; gold = i == N - 1; b = MB(); b.box(-t/2, t/2, -w/2, w/2, -h/2, h/2, 0)
    col = colorsys.hsv_to_rgb((i * .82 / (N - 2)) % 1, .90, .86); col = tuple(c ** 2.2 for c in col)
    o = ob(f'd{i}', b.mesh(f'd{i}', [mat('gold', metal=1., build=gold_nodes) if gold else mat(f'd{i}', col, coat=.55, build=wood_paint(col))])); bevel(o, .012 * h, 4)
    b = MB(); e = .0012 * h; pm = 0; top, bot = (6, 6) if gold else (i % 6 + 1, (i + 2) % 6 + 1)
    def disc(y, z, r, sx):
        n = 28; x = sx * (t/2 + e); b.poly([(x, y + r * math.cos(6.28318 * k / n) * sx, z + r * math.sin(6.28318 * k / n)) for k in range(n)])
    for sx in (-1, 1):
        for cz, num in ((h * .25, top), (-h * .25, bot)):
            for py, pz in PIPS[num]: disc(py * h * .135, cz + pz * h * .135, h * .042, sx)
        x = sx * (t/2 + e); y, z = w * .40, h * .008; b.poly([(x, -y * sx, -z), (x, y * sx, -z), (x, y * sx, z), (x, -y * sx, z)])
    p = ob(f'p{i}', b.mesh(f'p{i}', [M['pipd'] if gold else M['pip']])); p.parent = o; return o
def actors():
    V = samp(T, Q)
    for i in range(N): bake(domino(i), V[:, i, :3], V[:, i, 3:])
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=.006); o = bpy.context.object; o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
    o.data.materials.append(mat('marble', rough=.05, coat=1., build=lambda g, b: g.set(b.inputs['Base Color'], g.ramp(g.noise(170, 2), [(.42, (.02, .20, .75)), (.5, (.85, .93, 1.)), (.58, (.03, .42, .85))])))); bake(o, V[:, N, :3], V[:, N, 3:])
    B = np.load(f'{DIR}/balls.npz'); W = samp(B['T'], B['Q']); base = o.data.copy(); base.materials.clear(); base.transform(Matrix.Scale(1 / .006, 4))
    cols = [(.90, .05, .05), (1., .38, .02), (1., .75, .03), (.10, .55, .12), (.03, .28, .85), (.80, .08, .45), (.92, .92, .92)]; kinds = []
    for c in cols:
        def stripes(g, b, c=c):
            s = g.n('SeparateXYZ', {0: g.pos()}).outputs; a = g.math('ARCTAN2', s[1], s[0]); k = g.math('GREATER_THAN', g.math('SINE', g.math('MULTIPLY', a, 3.)), 0.)
            g.set(b.inputs['Base Color'], g.mix(k, rgb(*c), rgb(.92, .91, .88)))
        me = base.copy(); me.materials.append(mat('beach', rough=.22, coat=.4, build=stripes)); kinds.append(me)
        me = base.copy(); me.materials.append(mat('ball', c, .25, coat=.4)); kinds.append(me)
    for i, r in enumerate(B['R']): o = ob('b', kinds[(i * 5) % len(kinds)], scale=float(r)); bake(o, W[:, i, :3], W[:, i, 3:])
def dust():
    """Staubwolken am Rand der Landefläche, weiche durchscheinende Scheiben zur Kamera gedreht."""
    m = D.materials.new('dust'); m.use_nodes = True; g = G(m.node_tree); out = m.node_tree.nodes['Material Output']; m.node_tree.nodes.remove(m.node_tree.nodes['Principled BSDF'])
    p = g.pos(); r = g.n('VectorMath', {0: p}, operation='LENGTH').outputs['Value']; info = g.n('ObjectInfo').outputs
    off = g.n('CombineXYZ', {0: g.math('MULTIPLY', info['Random'], 50.)}).outputs[0]; nz = g.noise(1.7, 5, .6, g.n('VectorMath', {0: p, 1: off}, operation='ADD').outputs[0])
    a = g.ramp(g.math('ADD', r, g.math('MULTIPLY', g.math('SUBTRACT', nz, .5), 1.5)), [(.1, (1,) * 3), (.85, (0,) * 3)]); a = g.math('MULTIPLY', a, info['Alpha'])
    dif = g.n('Emission', {0: rgb(.80, .72, .61), 1: 1.15}); g.set(out.inputs[0], g.n('MixShader', {0: a, 1: g.n('BsdfTransparent'), 2: dif}))
    me = D.meshes.new('dust'); me.from_pydata([(-1, -1, 0), (1, -1, 0), (1, 1, 0), (-1, 1, 0)], [], [(0, 1, 2, 3)]); me.materials.append(m)
    rng = np.random.default_rng(2); tip = Q[np.searchsorted(T, SLAM + .1), N - 1, 0]; x0, x1, w = tip - 4.6, tip + 5, 2.5; fr = np.arange(NF); age = np.maximum(TL - SLAM + .07, 0)
    for i in range(64):
        u = rng.random(); s = rng.integers(0, 3)
        q, d = ((x1, rng.uniform(-w, w)), (1, rng.normal() * .4)) if s == 0 else ((rng.uniform(x0, x1), w * (1 if s == 1 else -1)), (rng.normal() * .35, 1 if s == 1 else -1))
        v = rng.uniform(2.2, 6.5); k = 2.6; tr = v / k * (1 - np.exp(-k * age)); P = np.stack([q[0] + d[0] * tr, q[1] + d[1] * tr, .15 + rng.uniform(.15, .75) * tr], 1)
        sz = .25 + rng.uniform(.8, 1.7) * (1 - np.exp(-1.7 * age)); al = np.where(age > 0, np.clip(age / .05, 0, 1) * np.exp(-age * 1.35) * rng.uniform(.25, .55), 0)
        o = ob('dust', me); o.visible_shadow = False; o.visible_glossy = False; o.visible_diffuse = False
        R = np.array([(Vector(POS[f]) - Vector(P[f])).to_track_quat('Z', 'Y') for f in fr]); bake(o, P, R)
        o.scale = (0, 0, 0); o.keyframe_insert('scale', frame=0); o.keyframe_insert('color', frame=0); fill(o, {'scale': np.stack([sz * (age > 0)] * 3, 1), 'color': np.stack([al * 0 + 1] * 3 + [al], 1)}, fr.astype(np.float32))
if __name__ == '__main__':
    K.begin(DIR, TL); K.square(); props(); actors(); dust(); K.light()
    K.camera(POS, TGT, 34, np.interp(DIST, [.1, 1, 6, 20], [.011, .009, .004, .0012]), DIST * .93); K.main(sys.argv[2:])
