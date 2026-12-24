"""Grosse Halle fuer die Autovergleiche, mit Cycles ausgeleuchtet (weiches Fensterlicht, Leuchtstoffroehren, Sonnenstreifen).
/opt/b/bin/python halle/bau.py werk|sammler [--probe]   -> models/halle_<name>.bin/.json/_licht.jpg
Koordinaten wie in three.js: x nach vorne, y oben, z rechts; Ursprung = Platz der beiden Vergleichsautos.
Huelle (Boden, Waende, Decke): Lichtkarte. Alles andere: Licht je Eckpunkt. Keine Zufaelle ausser fester Saat."""
import sys, json, math, time, os
import numpy as np, bpy
from teile import *
from mathutils import Matrix
WAS = sys.argv[1]; PROBE = '--probe' in sys.argv; T0 = time.time(); sag = lambda *a: print(f'{time.time()-T0:6.1f}s', *a, flush=True)
H = Bau(); getattr(__import__(WAS), 'baue')(H); sag('gebaut', len(H.teile), 'Teile')
# ---------- nach Blender ----------
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
lin = lambda c: tuple(((v / 255) / 12.92 if v / 255 <= .04045 else ((v / 255 + .055) / 1.055) ** 2.4) for v in ((c >> 16) & 255, (c >> 8) & 255, c & 255))
mats = {}
def mat(n):
    if n not in mats:
        d = H.M[n]; m = bpy.data.materials.new(n); m.use_nodes = True; N = m.node_tree.nodes; N.clear(); L = m.node_tree.links; o = N.new('ShaderNodeOutputMaterial')
        if d.get('licht'): b = N.new('ShaderNodeEmission'); b.inputs[0].default_value = (*lin(d['farbe']), 1); b.inputs[1].default_value = d['licht']
        else: b = N.new('ShaderNodeBsdfDiffuse'); b.inputs[0].default_value = (*[min(.85, v) for v in d.get('mittel', lin(d['farbe']))], 1)
        L.new(b.outputs[0], o.inputs[0]); t = N.new('ShaderNodeTexImage'); N.active = t; m['tex'] = t.name; mats[n] = m
    return mats[n]
to_b = lambda P: np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1)
def obj(name, P, F, m, uv=None):
    me = bpy.data.meshes.new(name); me.vertices.add(len(P)); me.vertices.foreach_set('co', to_b(P).astype(np.float32).ravel())
    k = F.shape[1]; n = len(F); me.loops.add(n * k); me.loops.foreach_set('vertex_index', F.astype(np.int32).ravel()); me.polygons.add(n); me.polygons.foreach_set('loop_start', np.arange(n, dtype=np.int32) * k); me.update(); 
    if uv is not None: l = me.uv_layers.new(name='l'); l.data.foreach_set('uv', uv[F.ravel()].astype(np.float32).ravel())
    me.materials.append(mat(m)); o = bpy.data.objects.new(name, me)
    if H.M[m].get('durch'): o.visible_shadow = o.visible_diffuse = o.visible_glossy = False   # Fensterflaechen: nur sichtbar, das Licht kommt von Sonne und Flaechenlichtern
    sc.collection.objects.link(o); return o
# Huelle: Rechtecke in eine Lichtkarte packen
AT = 1536 if PROBE else 2560; W = H.waende; tot = sum((w['w'] + .3) * (w['h'] + .3) * w['fein'] ** 2 for w in W); ppm = math.sqrt(AT * AT * .80 / tot)
while True:
    x = y = zh = 0; ok = True
    for w in sorted(W, key=lambda w: -w['h'] * w['fein']):
        a, b = int(w['w'] * ppm * w['fein']) + 8, int(w['h'] * ppm * w['fein']) + 8
        if a > AT: ok = False; break
        if x + a > AT: x = 0; y += zh; zh = 0
        w['at'] = (x + 4, y + 4, a - 8, b - 8); x += a; zh = max(zh, b)
    if ok and y + zh <= AT: break
    ppm *= .97
sag('Lichtkarte', round(ppm, 1), 'px/m')
huelle = []
for i, w in enumerate(W):
    P, U = w['P'], w['U']; a = w['at']; w['L'] = np.stack([(a[0] + U[:, 0] * a[2]) / AT, 1 - (a[1] + (1 - U[:, 1]) * a[3]) / AT], 1); huelle.append(obj(f'w{i}', P, w['F'], w['mat'], w['L']))
# Teile je (Gruppe, Material) zusammenfassen
G = {}
for t in H.teile: G.setdefault((t['g'], t['mat']), []).append(t)
netze = []
for (g, m), L in G.items():
    o = 0; P, N, U, F, C = [], [], [], [], []
    for t in L: P.append(t['P']); N.append(t['N']); U.append(t['U']); C.append(np.broadcast_to(np.asarray(t['ton'], float), (len(t['P']),)) if np.ndim(t['ton']) < 1 else t['ton']); F.append(t['F'] + o); o += len(t['P'])
    netze.append(dict(g=g, mat=m, P=np.concatenate(P), N=np.concatenate(N), U=np.concatenate(U), F=np.concatenate(F), C=np.concatenate(C)))
teile = []
for i, q in enumerate(netze): q['o'] = obj(f't{i}', q['P'], q['F'], q['mat']); teile.append(q)
sitz = {}
for q in netze: sitz.setdefault(q['g'], []).append(q['P'])
for n, L in sitz.items():
    P = np.concatenate(L); a, b_ = P.min(0), P.max(0); H.gruppen[n] = [round(float(v), 3) for v in (a + b_) / 2]; H.extra.setdefault('sitz', {})[n] = H.gruppen[n] + [round(float(max(b_[0] - a[0], b_[2] - a[2]) * .45), 2)]
sag('Netze', len(netze), sum(len(q['F']) for q in netze) // 1000, 'k Dreiecke')
# ---------- Licht ----------
v3 = lambda p: (p[0], -p[2], p[1])
for l in H.lichter:
    d = bpy.data.lights.new('l', l['art']); d.color = lin(l['farbe']); d.energy = l['kraft']; o = bpy.data.objects.new('l', d); sc.collection.objects.link(o)
    if l['art'] == 'SUN': d.angle = l['winkel']; o.rotation_mode = 'QUATERNION'; from mathutils import Vector; o.rotation_quaternion = Vector(v3(l['dir'])).to_track_quat('-Z', 'Y')
    else:
        d.shape = 'RECTANGLE'; d.size, d.size_y = l['groesse']; from mathutils import Vector; o.location = v3(l['p']); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector(v3(l['dir'])).to_track_quat('-Z', 'Y' if abs(l['dir'][1]) < .9 else ('X' if l.get('laengs') else 'Y'))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (*lin(H.himmel[0]), 1); w.node_tree.nodes['Background'].inputs[1].default_value = H.himmel[1]
w_n = w.node_tree.nodes['Background']; sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.max_bounces = cy.diffuse_bounces = 6; cy.sample_clamp_indirect = 3; cy.max_bounces = cy.diffuse_bounces = 4; cy.use_denoising = False; sc.render.threads_mode = 'AUTO'
b = sc.render.bake; b.use_pass_direct = b.use_pass_indirect = True; b.use_pass_color = False; b.margin = 6; b.use_clear = True
img = bpy.data.images.new('licht', AT, AT, float_buffer=True, is_data=True)
for m in mats.values(): m.node_tree.nodes[m['tex']].image = img
def waehle(L):
    bpy.ops.object.select_all(action='DESELECT')
    for o in L: o.select_set(True)
    bpy.context.view_layer.objects.active = L[0]
def vereint(L):
    waehle(L); bpy.ops.object.join(); return bpy.context.view_layer.objects.active      # Blender bereitet die Szene je Objekt neu auf, deshalb nur zwei Objekte
mal = vereint([o for o, w in zip(huelle, W) if not H.M[w['mat']].get('licht')])
dunkel = [q for q in teile if not H.M[q['mat']].get('licht')]; alle = vereint([q['o'] for q in dunkel]); sag('vereint', len(alle.data.polygons))
_v = np.empty(len(alle.data.vertices) * 3, np.float32); alle.data.vertices.foreach_get('co', _v); assert np.abs(_v.reshape(-1, 3) - to_b(np.concatenate([q['P'] for q in dunkel]))).max() < 1e-3, 'Reihenfolge nach dem Vereinen'
waehle([mal]); cy.samples = 24 if PROBE else 48; b.target = 'IMAGE_TEXTURES'; bpy.ops.object.bake(type='DIFFUSE'); sag('Huelle gebacken')
def bildpunkte(): A = np.empty(AT * AT * 4, np.float32); img.pixels.foreach_get(A); return A.reshape(AT, AT, 4)[::-1, :, :3].copy()
A = bildpunkte(); SO = 0
if any(l['art'] == 'SUN' for l in H.lichter):      # Sonnenflecken extra (scharf und rauschfrei), der Rest darf kraeftig geglaettet werden
    for o in sc.objects:
        if o.type == 'LIGHT' and o.data.type != 'SUN': o.hide_render = True
    st = w_n.inputs[1].default_value; w_n.inputs[1].default_value = 0; b.use_pass_indirect = False; cy.samples = 16; bpy.ops.object.bake(type='DIFFUSE'); SO = bildpunkte(); b.use_pass_indirect = True; w_n.inputs[1].default_value = st
    for o in sc.objects: o.hide_render = False
    A = np.clip(A - SO, 0, None); sag('Sonne gebacken')
import cv2
A = np.clip(A, 0, 16).copy(); L0 = np.log1p(A * 4).astype(np.float32)
for _ in range(3): L0 = cv2.bilateralFilter(L0, 11, .30, 4)
L0 = cv2.GaussianBlur(L0, (0, 0), 1.6)
A = np.expm1(L0) / 4 + SO
MAX = 4.0; enc = lambda a: np.clip(np.sqrt(np.clip(a, 0, MAX) / MAX) * 255 + .5, 0, 255).astype(np.uint8)
cv2.imwrite(f'models/halle_{WAS}_licht.jpg', enc(A)[:, :, ::-1], [cv2.IMWRITE_JPEG_QUALITY, 95])
# Licht je Eckpunkt: winziges unsichtbares Dreieck an jedem Punkt, ein Bildpunkt je Dreieck
P = np.concatenate([q['P'] for q in dunkel]); N = np.concatenate([q['N'] for q in dunkel]); n = len(P); BR = math.ceil(math.sqrt(n)); a_ = np.where(np.abs(N[:, 1:2]) < .9, [[0., 1, 0]], [[1., 0, 0]]); u = np.cross(a_, N); u /= np.maximum(1e-9, np.linalg.norm(u, axis=1))[:, None]; v = np.cross(N, u); c = P + N * .003; e = .0015
Q = np.stack([c - u * e - v * e, c + u * e - v * e, c + v * e], 1).reshape(-1, 3); ix, iy = np.arange(n) % BR, np.arange(n) // BR; UV = np.stack([np.stack([(ix + a) / BR, (iy + b_) / BR], 1) for a, b_ in ((.02, .02), (1.2, .02), (.02, 1.2))], 1).reshape(-1, 2)
UV = np.stack([np.stack([(ix + a) / BR, (iy + b_) / BR], 1) for a, b_ in ((.05, .05), (.95, .05), (.5, .95))], 1).reshape(-1, 2); H.M['probe'] = dict(farbe=0xffffff); pr = obj('probe', Q, np.arange(3 * n).reshape(-1, 3), 'probe', UV)
for k in ('camera', 'diffuse', 'glossy', 'transmission', 'volume_scatter', 'shadow'): setattr(pr, 'visible_' + k, False)
im2 = bpy.data.images.new('punkte', BR, BR, float_buffer=True, is_data=True); mats['probe'].node_tree.nodes[mats['probe']['tex']].image = im2; b.margin = 0; cy.samples = 40 if PROBE else 96; waehle([pr]); bpy.ops.object.bake(type='DIFFUSE'); sag('Teile gebacken', n)
farb = np.empty(BR * BR * 4, np.float32); im2.pixels.foreach_get(farb); farb = farb.reshape(-1, 4)[:n, :3]; ab = 0; del H.M['probe']
aus = open(f'models/halle_{WAS}.bin', 'wb'); J = dict(max=MAX, mat=H.M, gruppen=H.gruppen, waende=[], netze=[], extra=H.extra)
def schreib(a): 
    o = aus.tell(); aus.write(a.tobytes()); aus.write(b'\0' * (-aus.tell() % 4)); return o
for q in teile:
    n = len(q['P'])
    if not H.M[q['mat']].get('licht'):
        s = np.clip(farb[ab:ab + n], 0, 16); ab += n; 
        # Rauschen glaetten: Nachbarn mit aehnlicher Normale mitteln
        E = np.concatenate([q['F'][:, [0, 1]], q['F'][:, [1, 2]], q['F'][:, [2, 0]]]); w_ = np.clip((q['N'][E[:, 0]] * q['N'][E[:, 1]]).sum(1), 0, 1) ** 8
        for _ in range(3):
            z = s * 1.5; g_ = np.full(n, 1.5)
            for a, b_ in ((0, 1), (1, 0)):
                g_ += np.bincount(E[:, a], w_, n)
                for k in range(3): z[:, k] += np.bincount(E[:, a], w_ * s[E[:, b_], k], n)
            s = z / g_[:, None]
    else: s = np.ones((n, 3))
    J['netze'].append(dict(g=q['g'], mat=q['mat'], nv=n, nf=len(q['F']), p=schreib(q['P'].astype(np.float32)), n=schreib(np.clip(q['N'] * 127, -127, 127).astype(np.int8)), u=schreib(q['U'].astype(np.float32)), l=schreib(enc(s)), t=schreib(np.clip(q['C'] * 128, 0, 255).astype(np.uint8)), f=schreib(q['F'].astype(np.uint32))))
for w in W: J['waende'].append(dict(mat=w['mat'], g=w['g'], nv=len(w['P']), nf=len(w['F']), p=schreib(w['P'].astype(np.float32)), n=schreib(np.broadcast_to(np.asarray(w['n'], np.float32), w['P'].shape).copy()), u=schreib(w['T'].astype(np.float32)), l=schreib(w['L'].astype(np.float32)), f=schreib(w['F'].astype(np.uint32))))
json.dump(J, open(f'models/halle_{WAS}.json', 'w')); sag('fertig', aus.tell() >> 20, 'MB')
