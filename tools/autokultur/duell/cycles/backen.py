"""Backt das Licht des Softbox-Studios mit Cycles (Pathtracing) in die Punkte: Raum, Boden und beide Autos in ihrer festen Studio-Stellung.
backen.py <raum|name> <name:cx:grau:x:yaw> <name:...> <proben>  ->  /tmp/cyc/licht/<teil>.f16 (Helligkeit je Punkt, gleiche Reihenfolge wie im Modell); raum zusaetzlich raum.json/raum.bin.
Das Bild selbst entsteht danach in three.js (studio2.js) mit exakt gerechneter Spiegelung der Lichtdecke, etwa 1 Sekunde je Bild statt 100."""
import sys, time, math, json, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from basis import *; import studio as ST, bmesh
ziel, *A, n = sys.argv[1:]; AUS = '/tmp/cyc/licht/'; os.makedirs(AUS, exist_ok=True); s = leer(); ST.studio(); s.cycles.samples = int(n); s.cycles.diffuse_bounces = 4; s.cycles.max_bounces = 5; s.cycles.use_denoising = False; s.cycles.sample_clamp_indirect = 4
def netz(name, v, f, q, m):
    me = bpy.data.meshes.new(name); me.vertices.add(len(v)); me.vertices.foreach_set('co', v.astype(np.float32).ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.ravel().astype(np.int32)); k = f.shape[1]; me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, f.size, k, dtype=np.int32)); me.update(calc_edges=True)
    if q is not None: me.polygons.foreach_set('use_smooth', np.ones(len(f), bool)); me.normals_split_custom_set_from_vertices(q)
    me.materials.append(m); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); return o
obj = {}
for a in A:
    name, cx, grau, x, yaw = a.split(':'); meta = json.load(open(MODELLE+name+'.json')); buf = open(MODELLE+name+'.bin', 'rb').read(); V, F, Q, k = [], [], [], 0
    for m in meta:
        if m['name'][0] == '_' or m['mat'] in ('glass', 'glas_klar'): continue
        o = m['off']; v = np.frombuffer(buf, np.float32, m['nv']*3, o).reshape(-1, 3); o += m['nv']*12; q = np.frombuffer(buf, np.int16, m['nv']*3, o).reshape(-1, 3)/32767; o += m['nv']*6; o = (o+3) & ~3; o += m['nv']; o = (o+3) & ~3; V.append(v); Q.append(q); F.append(np.frombuffer(buf, np.uint32, m['nf']*3, o).reshape(-1, 3).astype(np.int64)+k); k += m['nv']
    ob = netz(name, np.concatenate(V)+[float(cx), 0, 0], np.concatenate(F), np.concatenate(Q), stoff('m_'+name, (float(grau),)*3, .8, 0, **{'Specular_IOR_Level': 0})); ob.location.x = float(x); ob.rotation_euler.z = math.radians(float(yaw)); obj[name] = ob
if ziel == 'raum':
    r = bpy.data.objects['raum']; X, Y = 30, 40; mat = r.data.materials[0]; bm = bmesh.new(); bm.from_mesh(r.data); bmesh.ops.triangulate(bm, faces=bm.faces[:])
    weg = [f for f in bm.faces if all(v.co.z < .001 for v in f.verts)]; bmesh.ops.delete(bm, geom=weg, context='FACES')
    for _ in range(5): bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if e.calc_length() > .9], cuts=1, use_grid_fill=False); bmesh.ops.triangulate(bm, faces=bm.faces[:])
    vw = np.array([v.co[:] for v in bm.verts]); bm.verts.index_update(); fw = np.array([[v.index for v in f.verts] for f in bm.faces]); bm.normal_update(); nw = np.array([v.normal[:] for v in bm.verts]); bpy.data.objects.remove(r)
    def gitter(halb, fein, inn):
        a = list(np.arange(0, inn+1e-6, fein)); d = fein
        while a[-1] < halb: d *= 1.12; a.append(a[-1]+d)
        a = np.array(a); a[-1] = halb; a = a[(a < halb-1e-3) | (a == halb)]; return np.concatenate([-a[:0:-1], a])
    gx, gy = gitter(X/2-1.5, .03, 5.6), gitter(Y/2-1.5, .03, 3.6); xx, yy = np.meshgrid(gx, gy); vb = np.stack([xx.ravel(), yy.ravel(), 0*xx.ravel()], 1); i = np.arange(xx.size).reshape(xx.shape); a, b, c, d = i[:-1, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, 1:].ravel(), i[1:, :-1].ravel(); fb = np.concatenate([np.stack([a, b, c], 1), np.stack([a, c, d], 1)]); nb = np.tile([0, 0, 1.], (len(vb), 1))
    T = [('waende', vw, fw, nw), ('boden', vb, fb, nb)]; obs = [netz(t[0], *t[1:], mat) for t in T]; off = 0; meta = []; out = open(AUS+'raum.bin', 'wb')
    for t in T: d = t[1].astype(np.float32).tobytes()+t[3].astype(np.float32).tobytes()+t[2].astype(np.uint32).tobytes(); meta.append(dict(name=t[0], nv=len(t[1]), nf=len(t[2]), off=off)); out.write(d); off += len(d)
    json.dump(meta, open(AUS+'raum.json', 'w')); out.close()
else: obs = [obj[ziel]]
for o in obs:
    t = time.time(); at = o.data.color_attributes.new('licht', 'FLOAT_COLOR', 'POINT'); o.data.color_attributes.active_color = at; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, target='VERTEX_COLORS', margin=0); c = np.empty(len(o.data.vertices)*4, np.float32); at.data.foreach_get('color', c); g = c.reshape(-1, 4)[:, :3].mean(1)
    # Rauschen glaetten: Mittel ueber Nachbarpunkte mit aehnlicher Normale
    e = np.empty(len(o.data.edges)*2, np.int32); o.data.edges.foreach_get('vertices', e); e = e.reshape(-1, 2); nn = np.empty(len(o.data.vertices)*3, np.float32); o.data.vertices.foreach_get('normal', nn); nn = nn.reshape(-1, 3); w = np.clip((nn[e[:, 0]]*nn[e[:, 1]]).sum(1), 0, 1)**16
    for _ in range(6 if ziel != 'raum' else 3): su = g+np.bincount(e[:, 0], w*g[e[:, 1]], len(g))+np.bincount(e[:, 1], w*g[e[:, 0]], len(g)); ge = 1+np.bincount(e[:, 0], w, len(g))+np.bincount(e[:, 1], w, len(g)); g = su/ge
    g.astype(np.float16).tofile(AUS+o.name.split('.')[0]+'.f16'); print('GEBACKEN', o.name, len(g), 'Mittel %.3f max %.3f' % (g.mean(), g.max()), '%.0f s' % (time.time()-t))
