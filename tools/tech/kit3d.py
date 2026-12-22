"""3D-Baukasten für den Tech-Kanal: der sonnige Marktplatz, auf dem alle Physik-Spiele stehen (Blender Cycles über das Paket bpy).
Enthält: Materialien (Stein, Lackholz, Gold, Putz, Ziegel), Häuser, Bäume, Laternen, Himmel, Licht, Kamera, Keyframes, Renderlauf.
Benutzung siehe formate/riese/scene.py (Domino) und formate/plinko3d.py (Plinko), Ablauf in channels/tech_3d.md.

    import kit3d as K
    K.begin(ordner, zeitpunkte)        # Physikzeit je Videobild
    K.square(clear=[(x0, x1, y0, y1)]) # Marktplatz, freie Fläche ohne Laub
    ...eigene Objekte bauen, mit K.bake(objekt, orte, drehungen) bewegen...
    K.light(); K.camera(orte, ziele, brennweite=34, unschaerfe=.004)
    K.main(sys.argv[2:])               # still … | frames A B
"""
import sys, os, math, random, time
import numpy as np, bpy
from mathutils import Vector, Matrix, Quaternion
FPS = 30; DIR = '.'; TL = np.zeros(1); NF = 1; SKY, SUN = .085, 6.6
def begin(folder, timeline):
    global DIR, TL, NF
    DIR, TL, NF = folder, np.asarray(timeline, float), len(timeline)
    bpy.ops.wm.read_factory_settings(use_empty=True); materials()

# ---------- kleine Helfer ----------
D = bpy.data
def mat(name, col=(.8, .8, .8), rough=.5, metal=0., coat=0., build=None, **kw):
    m = D.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .08
    for k, v in kw.items(): b.inputs[k.replace('_', ' ')].default_value = v
    if build: build(G(nt), b)
    return m
class G:
    """Kurzschreibweise für Shader-Knoten."""
    def __init__(s, nt): s.nt = nt
    def n(s, typ, ins=None, **props):
        n = s.nt.nodes.new('ShaderNode' + typ)
        for k, v in props.items(): setattr(n, k, v)
        for k, v in (ins or {}).items(): s.set(n.inputs[k], v)
        return n
    def set(s, sock, v):
        if isinstance(v, bpy.types.NodeSocket): s.nt.links.new(v, sock)
        elif isinstance(v, bpy.types.Node): s.nt.links.new(v.outputs[0], sock)
        else: sock.default_value = v
    def pos(s, kind='Object'): return s.n('TexCoord').outputs[kind]
    def noise(s, scale, detail=4, rough=.55, vec=None):
        return s.n('TexNoise', {'Vector': vec or s.pos(), 'Scale': scale, 'Detail': detail, 'Roughness': rough}).outputs[0]
    def math(s, op, a, b=0.): return s.n('Math', {0: a, 1: b}, operation=op).outputs[0]
    def ramp(s, f, stops):
        n = s.n('ValToRGB', {0: f}); e = n.color_ramp.elements
        while len(e) < len(stops): e.new(.5)
        for el, (p, c) in zip(e, stops): el.position = p; el.color = (*c, 1) if len(c) == 3 else c
        return n.outputs[0]
    def mix(s, f, a, b, mode='MIX'):
        n = s.n('Mix', data_type='RGBA', blend_type=mode); s.set(n.inputs[0], f); s.set(n.inputs[6], a); s.set(n.inputs[7], b); return n.outputs[2]
    def bump(s, h, strength=.3, dist=.01, normal=None):
        n = s.n('Bump', {'Height': h, 'Strength': strength, 'Distance': dist})
        if normal: s.set(n.inputs['Normal'], normal)
        return n.outputs[0]
def rgb(*c): return (*c, 1)
def link(o, col=None): (col or bpy.context.scene.collection).objects.link(o); return o
class MB:
    """Sammelt Quader und Flächen mit Materialnummern zu einem Mesh."""
    def __init__(s): s.v, s.f, s.m = [], [], []
    def poly(s, pts, m=0):
        a = len(s.v); s.v += [tuple(p) for p in pts]; s.f.append(tuple(range(a, a + len(pts)))); s.m.append(m)
    def box(s, x0, x1, y0, y1, z0, z1, m=0):
        a = len(s.v); s.v += [(x, y, z) for z in (z0, z1) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))]
        for q in ((3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)): s.f.append(tuple(a + i for i in q)); s.m.append(m)
    def cyl(s, x, y, z0, z1, r0, r1=None, n=16, m=0, cap=True):
        r1 = r0 if r1 is None else r1; a = len(s.v)
        s.v += [(x + r * math.cos(6.28318 * i / n), y + r * math.sin(6.28318 * i / n), z) for r, z in ((r0, z0), (r1, z1)) for i in range(n)]
        for i in range(n): s.f.append((a + i, a + (i + 1) % n, a + n + (i + 1) % n, a + n + i)); s.m.append(m)
        if cap: s.f += [tuple(a + n + i for i in range(n)), tuple(a + i for i in reversed(range(n)))]; s.m += [m, m]
    def mesh(s, name, mats, smooth=False):
        me = D.meshes.new(name); me.from_pydata(s.v, [], s.f); me.materials.clear()
        for m in mats: me.materials.append(m)
        me.polygons.foreach_set('material_index', s.m); me.polygons.foreach_set('use_smooth', [smooth] * len(s.f)); me.update(); return me
def bevel(o, w, seg=3):
    b = o.modifiers.new('b', 'BEVEL'); b.width = w; b.segments = seg; b.limit_method = 'ANGLE'; b.harden_normals = False
def ob(name, me, loc=(0, 0, 0), rot=0., scale=1.): 
    o = link(D.objects.new(name, me)); o.location = loc; o.rotation_euler = (0, 0, rot); o.scale = (scale,) * 3; return o

# ---------- Materialien ----------
def ground_nodes(g, b):
    p = g.pos()
    wob = g.n('VectorMath', {0: p, 1: (0.0, 0.19, 0)}, operation='ADD').outputs[0]
    br = g.n('TexBrick', {'Vector': wob, 'Color1': rgb(.0, .0, .0), 'Color2': rgb(1, 1, 1), 'Mortar': rgb(.5, .5, .5), 'Scale': 1., 'Mortar Size': .006,
                          'Mortar Smooth': .25, 'Bias': 0., 'Brick Width': 1.2, 'Row Height': .6})
    slab = g.ramp(br.outputs[0], [(0, (.36, .33, .29)), (.35, (.47, .43, .38)), (.7, (.41, .385, .35)), (1, (.55, .50, .43))])
    big = g.noise(.35, 5); mid = g.noise(6, 6, .65); fine = g.noise(420, 3, .7); grain = g.noise(1900, 2, .7)
    c = g.mix(.55, slab, g.ramp(big, [(.3, (.62, .6, .58)), (.7, (1.15, 1.1, 1.05))]), 'MULTIPLY')
    c = g.mix(.5, c, g.ramp(mid, [(.3, (.6, .57, .53)), (.55, (1, 1, 1)), (.75, (1.2, 1.17, 1.1))]), 'MULTIPLY')
    c = g.mix(.75, c, g.ramp(fine, [(.33, (.28, .27, .27)), (.45, (1, 1, 1)), (.6, (1.05, 1.03, 1)), (.7, (1.6, 1.55, 1.5))]), 'MULTIPLY')
    c = g.mix(.35, c, g.ramp(grain, [(.35, (.5, .5, .5)), (.6, (1.25, 1.25, 1.25))]), 'MULTIPLY')
    moss = g.ramp(g.noise(1.1, 4), [(.45, (.13, .12, .1)), (.62, (.10, .15, .045))])
    c = g.mix(br.outputs[1], c, moss); g.set(b.inputs['Base Color'], c)
    g.set(b.inputs['Roughness'], g.ramp(mid, [(.3, (.42,) * 3), (.7, (.72,) * 3)]))
    wet = g.ramp(g.math('ADD', g.noise(.42, 3, .5), g.math('MULTIPLY', br.outputs[1], .02)), [(.60, (0,) * 3), (.635, (1,) * 3)])      # flache Pfützen
    g.set(b.inputs['Base Color'], g.mix(wet, c, g.mix(.62, c, rgb(.05, .048, .045)))); dry = g.math('SUBTRACT', 1., wet)
    g.set(b.inputs['Roughness'], g.mix(wet, g.ramp(mid, [(.3, (.42,) * 3), (.7, (.72,) * 3)]), rgb(.03, .03, .03)))
    j = g.math('MULTIPLY', br.outputs[1], -1.)
    n1 = g.bump(j, g.math('MULTIPLY', dry, .9), .012); n2 = g.bump(mid, g.math('MULTIPLY', dry, .35), .01, n1); g.set(b.inputs['Normal'], g.bump(fine, g.math('MULTIPLY', dry, .35), .0006, n2))
def wood_paint(col):
    def f(g, b):
        p = g.pos('Generated'); st = g.n('Mapping', {'Vector': p, 'Scale': (3, 26, 1.6)}).outputs[0]
        gr = g.noise(3.2, 6, .65, st); wear = g.noise(7, 5, .7, p)
        c = g.mix(.55, rgb(*col), g.ramp(gr, [(.3, (.55, .55, .55)), (.6, (1.15, 1.15, 1.15))]), 'MULTIPLY')
        g.set(b.inputs['Base Color'], c); g.set(b.inputs['Roughness'], g.ramp(wear, [(.35, (.22,) * 3), (.7, (.45,) * 3)]))
        g.set(b.inputs['Normal'], g.bump(gr, .12, .02))
    return f
def gold_nodes(g, b):
    p = g.pos(); g.set(b.inputs['Roughness'], g.ramp(g.noise(1.3, 6, .65, p), [(.3, (.16,) * 3), (.7, (.36,) * 3)]))
    g.set(b.inputs['Base Color'], g.ramp(g.noise(.8, 4, .6, p), [(.3, (.93, .55, .13)), (.7, (1., .70, .24))]))
    st = g.n('Mapping', {'Vector': p, 'Scale': (1, 1, 14)}).outputs[0]; g.set(b.inputs['Normal'], g.bump(g.noise(5, 3, .6, st), .07, .02))
def plaster(col):
    def f(g, b):
        p = g.pos(); d = g.noise(.5, 6, .65, p); s = g.n('Mapping', {'Vector': p, 'Scale': (1.6, 1.6, .16)}).outputs[0]
        c = g.mix(.6, rgb(*col), g.ramp(d, [(.3, (.72, .69, .66)), (.65, (1.08, 1.07, 1.05))]), 'MULTIPLY')
        c = g.mix(.4, c, g.ramp(g.noise(1.4, 5, .6, s), [(.36, (.55, .52, .48)), (.56, (1, 1, 1))]), 'MULTIPLY')
        g.set(b.inputs['Base Color'], c); g.set(b.inputs['Normal'], g.bump(g.noise(26, 4, .7, p), .35, .02))
    return f
def bricks(c1, c2):
    def f(g, b):
        p = g.pos(); sep = g.n('SeparateXYZ', {0: p}).outputs; v = g.n('CombineXYZ', {0: g.math('ADD', sep[0], sep[1]), 1: sep[2]}).outputs[0]
        br = g.n('TexBrick', {'Vector': v, 'Color1': rgb(*c1), 'Color2': rgb(*c2), 'Mortar': rgb(.55, .5, .44), 'Scale': 1., 'Mortar Size': .01, 'Brick Width': .26, 'Row Height': .085})
        g.set(b.inputs['Base Color'], g.mix(.5, br.outputs[0], g.ramp(g.noise(.7, 6), [(.3, (.6, .58, .55)), (.7, (1.15, 1.12, 1.1))]), 'MULTIPLY'))
        g.set(b.inputs['Normal'], g.bump(g.math('MULTIPLY', br.outputs[1], -1.), .6, .015))
    return f
def rooftile(g, b):
    p = g.pos(); sep = g.n('SeparateXYZ', {0: p}).outputs; v = g.n('CombineXYZ', {0: sep[0], 1: sep[2]}).outputs[0]
    br = g.n('TexBrick', {'Vector': v, 'Color1': rgb(.36, .10, .045), 'Color2': rgb(.56, .20, .09), 'Mortar': rgb(.1, .04, .03), 'Scale': 1., 'Mortar Size': .018, 'Brick Width': .3, 'Row Height': .24})
    g.set(b.inputs['Base Color'], g.mix(.6, br.outputs[0], g.ramp(g.noise(.8, 6), [(.3, (.5, .48, .45)), (.7, (1.2, 1.15, 1.1))]), 'MULTIPLY')); g.set(b.inputs['Normal'], g.bump(g.math('MULTIPLY', br.outputs[1], -1.), .8, .04))
def leafy(c1, c2):
    def f(g, b):
        r = g.n('ObjectInfo').outputs['Random']; n = g.noise(1.7, 3); g.set(b.inputs['Base Color'], g.mix(g.ramp(n, [(.35, (0, 0, 0)), (.65, (1, 1, 1))]), rgb(*c1), rgb(*c2)))
    return f
def glassy(g, b):
    p = g.pos(); g.set(b.inputs['Base Color'], g.ramp(g.noise(.9, 2, .5, p), [(.35, (.02, .03, .045)), (.65, (.10, .12, .14))])); g.set(b.inputs['Normal'], g.bump(g.noise(1.1, 2), .04, .05))

# ---------- Umgebung ----------
def house(w, depth, floors, wall, trim, accent, seed, gable):
    """Stadthaus, Fassade zeigt nach -y, Mitte unten im Ursprung."""
    r = random.Random(seed); b = MB(); fh = 3.1; g0 = 3.7; h = g0 + fh * floors
    WALL, TRIM, GLASS, ACC, ROOF, STONE, DARK = range(7)
    n = max(2, round(w / 2.3)); cw = w / n; ww, wh = 1.05, 1.75
    b.box(-w/2, w/2, .32, depth, 0, h, WALL)                               # Korpus hinter der Fassade
    def opening(cx, z0, ow, oh, zlo, zhi, m):                              # Wandfeld mit Loch
        x0, x1 = cx - cw/2, cx + cw/2
        b.box(x0, cx - ow/2, 0, .33, zlo, zhi, m); b.box(cx + ow/2, x1, 0, .33, zlo, zhi, m)
        if z0 > zlo: b.box(cx - ow/2, cx + ow/2, 0, .33, zlo, z0, m)
        b.box(cx - ow/2, cx + ow/2, 0, .33, z0 + oh, zhi, m)
        b.poly([(cx - ow/2, .24, z0), (cx + ow/2, .24, z0), (cx + ow/2, .24, z0 + oh), (cx - ow/2, .24, z0 + oh)], GLASS)
    for i in range(n):
        cx = -w/2 + cw * (i + .5)
        door = i == seed % n; ow, oh, z0 = (1.15, 2.6, .12) if door else (min(cw - .45, 1.9), 2.2, .6)
        opening(cx, z0, ow, oh, 0, g0, STONE)
        if door: b.box(cx - ow/2 + .06, cx + ow/2 - .06, .16, .22, z0, z0 + 2.05, ACC); b.box(cx - .42, cx + .42, .13, .16, z0 + .25, z0 + 1.0, ACC); b.box(cx + .38, cx + .43, .08, .16, z0 + .95, z0 + 1.15, TRIM); b.box(cx - .9, cx + .9, -.45, .1, 0, .12, STONE)
        for a in ((0, .5, 1) if not door else (0, 1)): u = cx - ow/2 + a * ow; b.box(u - .04, u + .04, .14, .24, z0, z0 + oh, TRIM)
        b.box(cx - ow/2, cx + ow/2, .14, .24, z0 + oh - .5, z0 + oh - .43, TRIM); b.box(cx - ow/2, cx + ow/2, .14, .24, z0 + oh - .07, z0 + oh, TRIM)
        for fl in range(floors):
            zb = g0 + fl * fh; z0 = zb + .75; opening(cx, z0, ww, wh, zb, zb + fh, WALL)
            for u in (-ww/2, -.03, ww/2 - .07): b.box(cx + u, cx + u + .07, .13, .23, z0, z0 + wh, TRIM)
            for zz in (0, wh * .62, wh - .07): b.box(cx - ww/2, cx + ww/2, .135, .225, z0 + zz, z0 + zz + .07, TRIM)
            b.box(cx - ww/2 - .16, cx + ww/2 + .16, -.14, .1, z0 - .12, z0, TRIM); b.box(cx - ww/2 - .14, cx + ww/2 + .14, -.07, .05, z0 + wh, z0 + wh + .16, TRIM)
            if seed % 3 != 1:                                              # Läden
                for sgn in (-1, 1):
                    xa = cx + sgn * (ww/2 + .29); b.box(xa - .25, xa + .25, -.06, .0, z0, z0 + wh, ACC)
                    for q in range(11): b.box(xa - .2, xa + .2, -.085, -.05, z0 + .1 + q * .145, z0 + .17 + q * .145, ACC)
            if (seed + i + fl) % 3 == 0:                                   # Blumenkasten
                b.box(cx - .5, cx + .5, -.36, -.12, z0 - .1, z0 + .1, DARK)
    if seed % 2 == 0:                                                      # Markise
        for q in range(int(w * .8 / .4)):
            xa = -w * .4 + q * .4; m = ACC if q % 2 else TRIM
            b.poly([(xa, -.02, 3.35), (xa, -1.7, 2.7), (xa + .4, -1.7, 2.7), (xa + .4, -.02, 3.35)], m); b.poly([(xa, -1.7, 2.7), (xa, -1.72, 2.45), (xa + .4, -1.72, 2.45), (xa + .4, -1.7, 2.7)], m)
    b.box(-w/2, w/2, -.12, .1, g0 - .16, g0 + .06, TRIM); b.box(-w/2 - .1, w/2 + .1, -.32, .2, h - .1, h + .18, TRIM); b.box(-w/2 - .1, w/2 + .1, -.2, .2, h - .32, h - .1, TRIM)
    z = h + .18; rh = depth * .42
    if gable:
        rh = w * .62; m = depth
        b.poly([(-w/2 - .2, -.35, z - .1), (0, -.35, z + rh), (0, m, z + rh), (-w/2 - .2, m, z - .1)], ROOF); b.poly([(0, -.35, z + rh), (w/2 + .2, -.35, z - .1), (w/2 + .2, m, z - .1), (0, m, z + rh)], ROOF)
        b.poly([(-w/2, 0, z), (w/2, 0, z), (0, 0, z + rh)], WALL); b.box(-.5, .5, -.05, .02, z + rh * .25, z + rh * .25 + 1.3, TRIM); b.box(-.4, .4, -.07, .0, z + rh * .25 + .1, z + rh * .25 + 1.2, GLASS)
    else:
        b.poly([(-w/2 - .15, -.4, z), (w/2 + .15, -.4, z), (w/2 + .15, depth/2, z + rh), (-w/2 - .15, depth/2, z + rh)], ROOF); b.poly([(-w/2, depth/2, z + rh), (w/2, depth/2, z + rh), (w/2, depth, z), (-w/2, depth, z)], ROOF)
        for sx in (-1, 1): b.poly([(sx * w/2, 0, z), (sx * w/2, depth, z), (sx * w/2, depth/2, z + rh)], WALL)
        for i in range(max(1, n // 2)):                                    # Gauben
            cx = -w/2 + w * (i + .5) / max(1, n // 2); b.box(cx - .65, cx + .65, .7, 3.5, z + .4, z + 2.1, WALL); b.box(cx - .45, cx + .45, .64, .72, z + .75, z + 1.85, GLASS)
            b.box(cx - .03, cx + .03, .6, .7, z + .75, z + 1.85, TRIM); b.box(cx - .85, cx + .85, .5, 3.6, z + 2.1, z + 2.25, ROOF)
    b.box(w * .22, w * .22 + .7, depth * .4, depth * .4 + .9, z + rh * .5, z + rh + 1.3, STONE)
    return b.mesh(f'house{seed}', [wall, trim, M['glass'], accent, M['roof'], M['stone'], M['dark']])
def leaves(n, rad, seed, size, squash=.8):
    rng = np.random.default_rng(seed); cl = rng.normal(size=(26, 3)); cl /= np.linalg.norm(cl, axis=1)[:, None]; cl *= rad * rng.uniform(.35, .8, (26, 1))
    c = cl[rng.integers(0, 26, n)]; d = rng.normal(size=(n, 3)); d /= np.linalg.norm(d, axis=1)[:, None]
    p = c + d * rad * .42 * rng.uniform(.6, 1, (n, 1)) ** .5; p[:, 2] *= squash
    a = rng.normal(size=(n, 3)) + d * .6; a /= np.linalg.norm(a, axis=1)[:, None]; u = np.cross(a, rng.normal(size=(n, 3))); u /= np.linalg.norm(u, axis=1)[:, None]; w = np.cross(a, u)
    s = size * rng.uniform(.6, 1.2, (n, 1)); v = np.stack([p - u * s, p - w * s * .5, p + u * s, p + w * s * .5], 1).reshape(-1, 3)
    return v, np.arange(4 * n).reshape(n, 4)
def tree_mesh(seed, th=2.7, rad=2.3, n=9000):
    b = MB(); r = random.Random(seed)
    def limb(p, q, r0, r1, k=9):
        p, q = Vector(p), Vector(q); d = (q - p).normalized(); u = d.orthogonal().normalized(); w = d.cross(u); a = len(b.v)
        for c, rr in ((p, r0), (q, r1)): b.v += [tuple(c + (u * math.cos(6.2832 * i / k) + w * math.sin(6.2832 * i / k)) * rr) for i in range(k)]
        for i in range(k): b.f.append((a + i, a + (i + 1) % k, a + k + (i + 1) % k, a + k + i)); b.m.append(0)
    top = (r.uniform(-.1, .1), r.uniform(-.1, .1), th); limb((0, 0, 0), top, .17, .12)
    for i in range(7): a = i * .9 + r.random(); limb(top, (math.cos(a) * rad * .6, math.sin(a) * rad * .6, th + rad * r.uniform(.4, 1.2)), .08, .025, 6)
    v, f = leaves(n, rad, seed, .13); o = len(b.v); b.v += [(x, y, z + th + rad * .75) for x, y, z in v]; b.f += [tuple(o + q) for q in f]; b.m += [1] * len(f)
    return b.mesh(f'tree{seed}', [M['bark'], M['leaf' + str(seed % 2)]])
def lamp_mesh():
    b = MB(); b.cyl(0, 0, 0, .5, .16, .11); b.cyl(0, 0, .5, .58, .13); b.cyl(0, 0, .58, 3.5, .055, .04); b.cyl(0, 0, 3.5, 3.56, .12, .16)
    b.cyl(0, 0, 3.56, 4.05, .13, .2, 6, 1); b.cyl(0, 0, 4.05, 4.3, .25, .03, 6); b.cyl(0, 0, 4.3, 4.42, .03, .01)
    b.box(-.45, .45, -.02, .02, 3.1, 3.14); return b.mesh('lamp', [M['iron'], M['milk']])
def bench_mesh():
    b = MB()
    for i in range(4): b.box(-.9, .9, -.24 + i * .125, -.14 + i * .125, .43, .47)
    for i in range(3): b.box(-.9, .9, .27 + i * .025, .30 + i * .025, .56 + i * .13, .66 + i * .13)
    for x in (-.7, .7): b.box(x - .03, x + .03, -.22, -.17, 0, .43, 1); b.box(x - .03, x + .03, .22, .27, 0, .92, 1); b.box(x - .03, x + .03, -.22, .27, .39, .43, 1)
    return b.mesh('bench', [M['wood'], M['iron']])
def planter_mesh(seed):
    b = MB(); b.box(-.75, .75, -.3, .3, 0, .5, 0); b.box(-.8, .8, -.35, .35, .5, .56, 0)
    v, f = leaves(1300, .42, seed, .055, .6); o = len(b.v); b.v += [(x * 1.7, y * .75, z + .74) for x, y, z in v]; b.f += [tuple(o + q) for q in f]
    rr = np.random.default_rng(seed); b.m += [1 if q > .33 else 2 for q in rr.random(len(f))]; return b.mesh(f'planter{seed}', [M['stone'], M['leaf0'], M['flower' + str(seed % 3)]])
def parasol_mesh():
    b = MB(); b.cyl(0, 0, 0, .08, .3); b.cyl(0, 0, .08, 2.7, .025)
    for i in range(8):
        a, c = i * math.pi / 4, (i + 1) * math.pi / 4
        b.poly([(1.5 * math.cos(a), 1.5 * math.sin(a), 2.2), (1.5 * math.cos(c), 1.5 * math.sin(c), 2.2), (0, 0, 2.72)], 1 + i % 2); b.poly([(1.5 * math.cos(a), 1.5 * math.sin(a), 2.02), (1.5 * math.cos(c), 1.5 * math.sin(c), 2.02), (1.5 * math.cos(c), 1.5 * math.sin(c), 2.2), (1.5 * math.cos(a), 1.5 * math.sin(a), 2.2)], 1 + i % 2)
    b.cyl(0, 0, .7, .74, .42, n=24, m=3)
    for a in (0.4, 2.5, 4.4):
        x, y = .85 * math.cos(a), .85 * math.sin(a); b.box(x - .2, x + .2, y - .2, y + .2, .43, .46, 3)
        for sx in (-.18, .18):
            for sy in (-.18, .18): b.box(x + sx - .012, x + sx + .012, y + sy - .012, y + sy + .012, 0, .43, 0)
        ux, uy = x + .19 * math.cos(a), y + .19 * math.sin(a); b.box(ux - .04 - .16 * abs(math.sin(a)), ux + .04 + .16 * abs(math.sin(a)), uy - .04 - .16 * abs(math.cos(a)), uy + .04 + .16 * abs(math.cos(a)), .46, .88, 3)
    return b.mesh('parasol', [M['iron'], M['cloth'], M['cloth2'], M['wood']])
M = {}
def materials():
    M.update(glass=mat('glass', rough=.06, build=glassy, Specular_IOR_Level=.8), roof=mat('roof', rough=.8, build=rooftile), dark=mat('dark', (.06, .035, .02), .7),
        stone=mat('stone', rough=.8, build=plaster((.52, .48, .42))), bark=mat('bark', rough=.9, build=plaster((.17, .115, .075))), iron=mat('iron', (.018, .024, .022), .35, .4),
        milk=mat('milk', (.95, .9, .78), .3, Emission_Color=(1, .85, .6, 1), Emission_Strength=.5), wood=mat('wood', rough=.5, build=wood_paint((.40, .20, .085))),
        cloth=mat('cloth', (.86, .82, .74), .9), cloth2=mat('cloth2', (.70, .09, .06), .9),
        leaf0=mat('leaf0', rough=.5, build=leafy((.055, .16, .022), (.16, .30, .045)), Subsurface_Weight=0.), leaf1=mat('leaf1', rough=.5, build=leafy((.075, .17, .02), (.25, .33, .05))),
        flower0=mat('f0', (.85, .06, .12), .6), flower1=mat('f1', (.95, .55, .04), .6), flower2=mat('f2', (.62, .12, .62), .6), pip=mat('pip', (.93, .92, .88), .3, coat=.5), pipd=mat('pipd', (.03, .02, .015), .25, coat=.5))
def square(clear=((-1, 3, -.7, .7),)):
    me = D.meshes.new('ground'); me.from_pydata([(-90, -90, 0), (110, -90, 0), (110, 90, 0), (-90, 90, 0)], [], [(0, 1, 2, 3)]); me.materials.append(mat('ground', build=ground_nodes)); ob('ground', me)
    walls = [mat(f'w{i}', rough=.85, build=plaster(c)) for i, c in enumerate([(.80, .56, .30), (.72, .33, .22), (.82, .76, .62), (.40, .53, .56), (.83, .64, .50), (.56, .62, .44)])] + [mat('w6', rough=.85, build=bricks((.42, .14, .08), (.55, .22, .13)))]
    trims = [mat('t0', (.85, .82, .75), .6), mat('t1', (.72, .68, .6), .6)]
    accs = [mat(f'a{i}', c, .45, build=None) for i, c in enumerate([(.05, .16, .13), (.30, .05, .04), (.06, .12, .24), (.24, .14, .07)])]
    kinds = [house(w, 10, fl, walls[wi], trims[i % 2], accs[ai], i, gb) for i, (w, fl, wi, ai, gb) in enumerate([(8, 3, 0, 0, False), (6.4, 3, 2, 1, True), (9.4, 2, 6, 2, False), (7, 4, 3, 3, False), (6.6, 3, 1, 0, True), (8.6, 3, 4, 2, False), (7.4, 3, 5, 1, False)])]
    wd = [8, 6.4, 9.4, 7, 6.6, 8.6, 7.4]
    def row(p, d, order, face):
        s = 0.
        for k in order: q = s + wd[k] / 2; ob('h', kinds[k], (p[0] + d[0] * q, p[1] + d[1] * q, 0), face); s += wd[k] + .02
    row((-24, 21, 0), (1, 0), [1, 0, 4, 2, 3, 5, 1, 6, 0, 4], 0.)                      # hinten
    row((46, 24, 0), (0, -1), [5, 1, 3, 0, 6, 4, 2, 5], -math.pi/2)                    # rechts (+x)
    row((-22, -34, 0), (0, 1), [2, 4, 3, 6, 1, 0, 5, 1], math.pi/2)                    # links (-x)
    row((50, -33, 0), (-1, 0), [3, 1, 5, 0, 4, 2, 6, 3, 1, 0], math.pi)                # hinter der Kamera, für die Spiegelung im Gold
    trees = [tree_mesh(1), tree_mesh(2, 2.4, 2.0, 7500), tree_mesh(3, 3.0, 2.6, 10500)]
    r = random.Random(4)
    for x, y in [(-14, 14), (-6, 14.6), (2, 14), (10, 14.6), (18, 14), (26, 14.6), (34, 14), (39, 6), (39, -2), (39.5, -10), (39, -19), (-15.5, 6), (-15.5, -3), (-15, -12), (-15.5, -22), (4, -25), (16, -26), (28, -25)]:
        ob('tree', trees[r.randrange(3)], (x, y, 0), r.random() * 6, r.uniform(.95, 1.35))
    lm, bm, pm = lamp_mesh(), bench_mesh(), parasol_mesh(); pl = [planter_mesh(i) for i in range(3)]
    for x, y in [(-10, 11), (-1, 11), (8, 11), (17, 11), (26, 11), (35, 10.5), (35.5, 2), (35.5, -7), (-12, 1), (-12, -8), (-12, -18)]: ob('lamp', lm, (x, y, 0), r.random())
    for x in (-5.5, 3.5, 12.5, 21.5, 30.5): ob('bench', bm, (x, 11.3, 0), 0.); ob('pl', pl[int(x) % 3], (x + 2.2, 11.3, 0), 0.); ob('pl', pl[int(x + 1) % 3], (x - 2.2, 11.3, 0), 0.)
    for y in (-14, -4, 6): ob('bench', bm, (36, y, 0), -math.pi/2); ob('pl', pl[y % 3], (36, y + 2, 0), math.pi/2); ob('bench', bm, (-12.6, y - 1, 0), math.pi/2); ob('pl', pl[(y + 1) % 3], (-12.6, y + 1.2, 0), math.pi/2)
    for x, y in [(-9, 17.3), (-5.6, 17.8), (13, 17.4), (16.5, 17.7), (20, 17.2), (30, 17.6), (42.6, 3), (42.4, -.8), (42.7, -13)]: ob('parasol', pm, (x, y, 0), r.random() * 3)
    # einzelne Blätter auf dem Platz
    rng = np.random.default_rng(9); b = MB()
    for _ in range(520):
        x, y = rng.uniform(-10, 32), rng.uniform(-9, 11)
        if any(a < x < b_ and c < y < d for a, b_, c, d in clear): continue
        a, s = rng.uniform(0, 6.28), rng.uniform(.022, .045); c, d = math.cos(a) * s, math.sin(a) * s; z = .004
        b.poly([(x - c, y - d, z), (x + d * .55, y - c * .55, z + s * .3), (x + c, y + d, z + s * .15), (x - d * .55, y + c * .55, z + s * .35)], int(rng.integers(0, 3)))
    ob('litter', b.mesh('litter', [mat('l0', (.42, .20, .04), .7), mat('l1', (.55, .36, .06), .7), mat('l2', (.22, .24, .05), .7)]))
# ---------- Bewegung, Licht, Kamera, Rendern ----------
PIPS = {1: [(0, 0)], 2: [(-1, 1), (1, -1)], 3: [(-1, 1), (0, 0), (1, -1)], 4: [(-1, 1), (1, 1), (-1, -1), (1, -1)], 5: [(-1, 1), (1, 1), (0, 0), (-1, -1), (1, -1)], 6: [(-1, 1), (1, 1), (-1, 0), (1, 0), (-1, -1), (1, -1)]}
def bake(o, P, R=None):
    """Bewegung als lineare Keyframes, ein Schlüssel pro Bild."""
    fr = np.arange(len(P), dtype=np.float32)
    if R is not None: o.rotation_mode = 'QUATERNION'
    o.keyframe_insert('location', frame=0)
    if R is not None: o.keyframe_insert('rotation_quaternion', frame=0)
    fill(o, {'location': P, 'rotation_quaternion': R}, fr)
def fcurves(idb): a = idb.animation_data; return a.action.layers[0].strips[0].channelbag(a.action_slot).fcurves
def fill(idb, data, fr):
    for fc in fcurves(idb):
        v = data.get(fc.data_path)
        if v is None: continue
        v = np.asarray(v, np.float32); v = v[:, fc.array_index] if v.ndim > 1 else v
        fc.keyframe_points.clear(); fc.keyframe_points.add(len(fr)); fc.keyframe_points.foreach_set('co', np.stack([fr, v], 1).ravel())
        fc.keyframe_points.foreach_set('interpolation', [1] * len(fr)); fc.update()
def samp(T0, Q0):
    k = np.clip(np.searchsorted(T0, TL), 1, len(T0) - 1); f = np.clip((TL - T0[k - 1]) / (T0[k] - T0[k - 1]), 0, 1).reshape(-1, *[1] * (Q0.ndim - 1))
    a, b = Q0[k - 1], Q0[k]; s = np.sign((a[..., 3:] * b[..., 3:]).sum(-1, keepdims=True)); s[s == 0] = 1
    q = a[..., 3:] * (1 - f) + b[..., 3:] * s * f; q /= np.linalg.norm(q, axis=-1, keepdims=True)
    for i in range(1, len(q)): d = (q[i] * q[i - 1]).sum(-1, keepdims=True); q[i] *= np.where(d < 0, -1, 1)
    return np.concatenate([a[..., :3] * (1 - f) + b[..., :3] * f, q], -1)
def camera(POS, TGT, lens=34, blur=.004, focus=None, clip=.004):
    """Kamerafahrt: Ort und Ziel je Bild. blur = Blendenöffnung relativ zum Abstand (0 = alles scharf), focus = Schärfeabstand in m."""
    s = bpy.context.scene; POS, TGT = np.asarray(POS, float), np.asarray(TGT, float); DIST = np.linalg.norm(POS - TGT, axis=1)
    focus = DIST if focus is None else np.broadcast_to(np.asarray(focus, float), NF); blur = np.maximum(np.broadcast_to(np.asarray(blur, float), NF), 1e-5)
    cam = D.cameras.new('cam'); c = ob('cam', cam); s.camera = c; cam.sensor_fit = 'VERTICAL'; cam.sensor_height = 36; cam.lens = lens; cam.clip_start = clip; cam.clip_end = 400
    R = np.array([(Vector(POS[f]) - Vector(TGT[f])).to_track_quat('Z', 'Y') for f in range(NF)])
    for i in range(1, NF): R[i] *= 1 if (R[i] * R[i - 1]).sum() >= 0 else -1
    bake(c, POS, R); cam.dof.use_dof = True; cam.dof.keyframe_insert('focus_distance', frame=0); cam.dof.keyframe_insert('aperture_fstop', frame=0); fr = np.arange(NF, dtype=np.float32)
    fill(cam, {'dof.focus_distance': focus, 'dof.aperture_fstop': lens / 1000 / (2 * blur * DIST)}, fr); return c
def sphere(name, r, m, loc=(0, 0, 0), seg=48):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=r, location=loc); o = bpy.context.object; o.name = name
    if m: o.data.materials.append(m)
    o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return o
def smooth(a, n):
    k = np.hanning(2 * n + 1); k /= k.sum(); return np.convolve(np.pad(np.asarray(a, float), n, 'edge'), k, 'valid')
def bake_sky(s, w, g, bg):
    """Himmel mit Wolken einmal als 360-Grad-Bild rechnen, danach ist jeder Blick in den Himmel nur noch ein Texturzugriff."""
    p = f'{DIR}/sky.exr'
    if not os.path.exists(p):
        c = D.cameras.new('pano'); o = ob('pano', c, (0, 0, 60)); o.rotation_euler = (math.pi/2, 0, -math.pi/2); c.type = 'PANO'; c.panorama_type = 'EQUIRECTANGULAR'
        r = s.render; r.engine = 'CYCLES'; s.camera = o; r.resolution_x, r.resolution_y, r.resolution_percentage = 6144, 3072, 100; s.cycles.samples = 1; s.cycles.use_denoising = False
        hide = [q for q in s.objects if q.type == 'MESH']
        for q in hide: q.hide_render = True
        f = r.image_settings; f.file_format = 'OPEN_EXR'; bg.inputs[1].default_value = 1.; r.filepath = p; bpy.ops.render.render(write_still=True)
        for q in hide: q.hide_render = False
        D.objects.remove(o)
    n = g.n('TexEnvironment', {'Vector': g.pos('Generated')}); n.image = D.images.load(p); g.set(bg.inputs[0], n.outputs[0]); bg.inputs[1].default_value = SKY
    w.cycles.sampling_method = 'NONE'
def light(sun_az=232, sun_el=36):
    """Sonne schräg hinter der Kamera; sun_az ist die Himmelsrichtung, aus der sie scheint (Grad, 270 = von -y)."""
    s = bpy.context.scene; w = D.worlds.new('w'); s.world = w; w.use_nodes = True; g = G(w.node_tree); bg = w.node_tree.nodes['Background']
    el, az = math.radians(sun_el), math.radians(sun_az)                             # Sonne schräg hinter der Kamera, lange Schatten
    sky = g.n('TexSky', sky_type='MULTIPLE_SCATTERING', sun_disc=False, sun_elevation=el, sun_rotation=math.pi/2 - az, aerosol_density=1.2)
    v = g.pos('Generated'); sp = g.n('SeparateXYZ', {0: v}).outputs; z = g.math('MAXIMUM', sp[2], .06)
    uv = g.n('CombineXYZ', {0: g.math('DIVIDE', sp[0], z), 1: g.math('DIVIDE', sp[1], z), 2: 3.1}).outputs[0]
    n = g.noise(.62, 9, .6, uv); cl = g.math('MULTIPLY', g.ramp(n, [(.50, (0,) * 3), (.72, (1,) * 3)]), g.ramp(sp[2], [(.05, (0,) * 3), (.2, (1,) * 3)]))
    g.set(bg.inputs[0], g.mix(g.math('MULTIPLY', cl, .85), sky.outputs[0], rgb(9.5, 9.7, 10.2))); bg.inputs[1].default_value = SKY
    bake_sky(s, w, g, bg)
    L = D.lights.new('sun', 'SUN'); L.energy = SUN; L.angle = math.radians(.9); L.color = (1, .87, .70); o = ob('sun', L)
    o.rotation_euler = Vector((math.cos(el) * math.cos(az), math.cos(el) * math.sin(az), math.sin(el))).to_track_quat('Z', 'Y').to_euler()
def render_settings():
    s = bpy.context.scene
    r = s.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = 1080, 1920; r.resolution_percentage = int(os.environ.get('RS', 100)); r.fps = FPS
    r.use_motion_blur = True; r.motion_blur_shutter = .45; r.use_persistent_data = True; r.image_settings.file_format = 'PNG'; r.image_settings.compression = 15; s.frame_end = NF
    c = s.cycles; c.samples = int(os.environ.get('SPP', 5)); c.use_adaptive_sampling = False; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_prefilter = 'FAST'
    c.max_bounces = 3; c.diffuse_bounces = 1; c.glossy_bounces = 2; c.transparent_max_bounces = 24; c.use_light_tree = False; c.sample_clamp_indirect = 4; c.caustics_reflective = False
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = float(os.environ.get('EXP', 0))
    for m in D.materials: m.cycles.emission_sampling = 'NONE'
    return s
def main(a):
    """still NR… | frames A B : rendert nach DIR/st bzw. DIR/f, fertige Bilder werden übersprungen (Lauf darf abbrechen)."""
    s = render_settings(); st = a[0] == 'still'; fs = [int(x) for x in a[1:]] if st else range(int(a[1]), min(int(a[2]), NF))
    print('Bilder gesamt', NF, flush=True)
    for f in fs:
        p = f'{DIR}/{"st" if st else "f"}/{f:04d}.png'
        if os.path.exists(p) and not st: continue
        t = time.time(); s.frame_set(f); s.render.filepath = p + '.part.png'; bpy.ops.render.render(write_still=True); os.replace(p + '.part.png', p); print(f, round(time.time() - t, 1), 's', flush=True)
