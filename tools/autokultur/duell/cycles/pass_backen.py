"""Backt das Umgebungslicht des Bergpasses (blauer Abendhimmel direkt + Rueckwurf der tiefen Sonne vom Schnee) je Punkt des Hoehenfelds. Fichten stehen als dunkle Kegel im Weg.
pass_backen.py <proben>  ->  /tmp/cyc/licht/pass_gi.f16. Sonne und Himmel muessen zu pass.js passen (SONNE, Staerke 1)."""
import sys, time, math, json, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from basis import *; from mathutils import Vector
AUS = '/tmp/cyc/licht/'; s = leer(); s.cycles.samples = int(sys.argv[1]); s.cycles.use_denoising = False; s.cycles.diffuse_bounces = 3; s.cycles.max_bounces = 3; s.cycles.sample_clamp_indirect = 4
M = json.load(open(AUS+'pass.json')); buf = open(AUS+'pass.bin', 'rb').read(); P = M['P']; dreh = lambda a: np.stack([a[:, 0], -a[:, 2], a[:, 1]], 1); hf = np.fromfile(AUS+'pass_h.f32', np.float32).reshape(M['nx'], -1)
mats = {'schnee': stoff('schnee', (.80, .84, .90), 1, 0, **{'Specular_IOR_Level': 0}), 'dunkel': stoff('dunkel', (.10, .11, .11), 1, 0, **{'Specular_IOR_Level': 0}), 'baum': stoff('baum', (.20, .24, .24), 1, 0, **{'Specular_IOR_Level': 0})}
V, F, Q, k = [], [], [], 0
for t in M['teile']:
    o = t['off']; V.append(dreh(np.frombuffer(buf, np.float32, t['nv']*3, o).reshape(-1, 3))); o += t['nv']*12; Q.append(dreh(np.frombuffer(buf, np.float32, t['nv']*3, o).reshape(-1, 3))); o += t['nv']*12; F.append(np.frombuffer(buf, np.uint32, t['nf']*3, o).reshape(-1, 3).astype(np.int64)+k); k += t['nv']
v, f, q = map(np.concatenate, (V, F, Q)); me = bpy.data.meshes.new('boden'); me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.ravel().astype(np.int32)); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, f.size, 3, dtype=np.int32)); me.update(calc_edges=True); me.polygons.foreach_set('use_smooth', np.ones(len(f), bool)); me.normals_split_custom_set_from_vertices(q)
me.materials.append(mats['schnee']); me.materials.append(mats['dunkel']); m = v[f].mean(1); nz = np.linalg.norm(q[f].sum(1), axis=1); steil = q[f].mean(1)[:, 2] < .62; me.polygons.foreach_set('material_index', ((np.abs(m[:, 1]) < 3.9) | steil).astype(np.int32))
kv, kf = [], []
for x, z, g, r, _ in M['baeume']:
    b = len(kv); y = float(hf[int(x/M['H']) % M['nx'], int((z-M['zb'][0])/M['H'])]); kv.append((x, -z, y+g)); kv += [(x+math.cos(a)*g*.17, -z+math.sin(a)*g*.17, y+g*.10) for a in np.linspace(0, 6.283, 8)[:-1]]; kf += [(b, b+1+i, b+1+(i+1) % 7) for i in range(7)]
mk = bpy.data.meshes.new('kegel'); mk.from_pydata(kv, [], kf); mk.materials.append(mats['baum']); obs = []
for n, mm in (('boden', me), ('kegel', mk)):
    for d in (0, -P, P):
        o = bpy.data.objects.new(n+str(d), mm); o.location.x = d; bpy.context.collection.objects.link(o)
        if d == 0 and n == 'boden': obs.append(o)
w = s.world or bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (.40, .58, 1.0, 1); bg.inputs[1].default_value = .115
L = bpy.data.lights.new('sonne', 'SUN'); L.energy = 1; L.color = (1, .62, .33); L.angle = .01; so = bpy.data.objects.new('sonne', L); bpy.context.collection.objects.link(so); el, az = math.radians(13), math.radians(33)
so.rotation_euler = Vector((math.cos(el)*math.cos(az), -math.cos(el)*math.sin(az), math.sin(el))).to_track_quat('Z', 'Y').to_euler()
o = obs[0]; at = me.color_attributes.new('l', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = at; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; g = 0
for pf, sonne in (({'INDIRECT'}, True), ({'DIRECT'}, False)):
    so.hide_render = not sonne; t = time.time(); bpy.ops.object.bake(type='DIFFUSE', pass_filter=pf, target='VERTEX_COLORS'); c = np.empty(len(me.vertices)*4, np.float32); at.data.foreach_get('color', c); g = g+c.reshape(-1, 4)[:, :3]; print('GEBACKEN', pf, g.mean(0), '%.0f s' % (time.time()-t), flush=True)
e = np.empty(len(me.edges)*2, np.int32); me.edges.foreach_get('vertices', e); e = e.reshape(-1, 2); n = len(g)
for _ in range(5): ge = 1+np.bincount(e[:, 0], minlength=n)+np.bincount(e[:, 1], minlength=n); g = np.stack([(g[:, j]+np.bincount(e[:, 0], g[e[:, 1], j], n)+np.bincount(e[:, 1], g[e[:, 0], j], n))/ge for j in range(3)], 1)
g.astype(np.float16).tofile(AUS+'pass_gi.f16'); print('FERTIG', g.mean(0), g.max(0))
