"""Backt das Umgebungslicht des Canyons (Himmel direkt + alles, was Sonne und Himmel von Fels und Sand zurueckwerfen) je Punkt. Die Sonne selbst kommt in three.js mit echtem Schatten dazu.
canyon_backen.py <proben>  ->  /tmp/cyc/licht/canyon_gi.f16 (rgb je Punkt, Reihenfolge wie canyon.json). Sonne und Himmel muessen zu canyon2.js passen (SONNE, Staerke 1)."""
import sys, time, math, json, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from basis import *
AUS = '/tmp/cyc/licht/'; s = leer(); s.cycles.samples = int(sys.argv[1]); s.cycles.use_denoising = False; s.cycles.diffuse_bounces = 3; s.cycles.max_bounces = 3; s.cycles.sample_clamp_indirect = 6
M = json.load(open(AUS+'canyon.json')); buf = open(AUS+'canyon.bin', 'rb').read(); P = M['P']; dreh = lambda a: np.stack([a[:, 0], -a[:, 2], a[:, 1]], 1)   # y oben -> z oben
fels, sand = stoff('fels', (.42, .17, .085), 1, 0, **{'Specular_IOR_Level': 0}), stoff('sand', (.55, .36, .20), 1, 0, **{'Specular_IOR_Level': 0}); V, F, Q, k = {'fels': [], 'boden': []}, {'fels': [], 'boden': []}, {'fels': [], 'boden': []}, {'fels': 0, 'boden': 0}
for t in M['teile']:
    a = t['name'].split('_')[0]; o = t['off']; v = np.frombuffer(buf, np.float32, t['nv']*3, o).reshape(-1, 3); o += t['nv']*12; q = np.frombuffer(buf, np.float32, t['nv']*3, o).reshape(-1, 3); o += t['nv']*12
    F[a].append(np.frombuffer(buf, np.uint32, t['nf']*3, o).reshape(-1, 3).astype(np.int64)+k[a]); V[a].append(dreh(v)); Q[a].append(dreh(q)); k[a] += t['nv']
erg = {}; obs = []
for a, m in (('fels', fels), ('boden', sand)):
    v, f, q = map(np.concatenate, (V[a], F[a], Q[a])); me = bpy.data.meshes.new(a); me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.ravel().astype(np.int32)); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, f.size, 3, dtype=np.int32)); me.update(calc_edges=True); me.polygons.foreach_set('use_smooth', np.ones(len(f), bool)); me.normals_split_custom_set_from_vertices(q); me.materials.append(m)
    for d in (0, -P, P):
        o = bpy.data.objects.new(a+str(d), me); o.location.x = d; bpy.context.collection.objects.link(o)
        if d == 0: obs.append(o)
w = s.world or bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (.36, .52, .80, 1); bg.inputs[1].default_value = .22
L = bpy.data.lights.new('sonne', 'SUN'); L.energy = 1; L.color = (1, .86, .66); L.angle = .01; so = bpy.data.objects.new('sonne', L); bpy.context.collection.objects.link(so); el, az = math.radians(41), math.radians(27)
from mathutils import Vector; so.rotation_euler = Vector((math.cos(el)*math.cos(az), -math.cos(el)*math.sin(az), math.sin(el))).to_track_quat('Z', 'Y').to_euler()
for o in obs:
    me = o.data; at = me.color_attributes.new('l', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = at; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; g = 0
    for pf, sonne in (({'INDIRECT'}, True), ({'DIRECT'}, False)):
        so.hide_render = not sonne; t = time.time(); bpy.ops.object.bake(type='DIFFUSE', pass_filter=pf, target='VERTEX_COLORS'); c = np.empty(len(me.vertices)*4, np.float32); at.data.foreach_get('color', c); g = g+c.reshape(-1, 4)[:, :3]; print('GEBACKEN', o.name, pf, g.mean(0), '%.0f s' % (time.time()-t), flush=True)
    e = np.empty(len(me.edges)*2, np.int32); me.edges.foreach_get('vertices', e); e = e.reshape(-1, 2); n = len(g)
    for _ in range(4): ge = 1+np.bincount(e[:, 0], minlength=n)+np.bincount(e[:, 1], minlength=n); g = np.stack([(g[:, j]+np.bincount(e[:, 0], g[e[:, 1], j], n)+np.bincount(e[:, 1], g[e[:, 0], j], n))/ge for j in range(3)], 1)
    erg[o.data.name] = g
i = {'fels': 0, 'boden': 0}; out = open(AUS+'canyon_gi.f16', 'wb')
for t in M['teile']: a = t['name'].split('_')[0]; out.write(erg[a][i[a]:i[a]+t['nv']].astype(np.float16).tobytes()); i[a] += t['nv']
print('FERTIG')
