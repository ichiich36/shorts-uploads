"""Backt das Licht des Tunnels (cycles/tunnel_bau.py) mit Cycles: Beleuchtung je Punkt, ohne eigene Farbe.
tunnel_backen.py tunnel <proben>                      ->  /tmp/cyc/licht/tunnel_gi.f16 (rgb, Reihenfolge wie tunnel.json)
tunnel_backen.py <auto>:<cx>:<grau>:<z> <proben>      ->  /tmp/cyc/licht/t_<auto>.f16 (Helligkeit je Punkt, Reihenfolge wie im Modell ohne Glas), Auto steht auf seiner Spur, Front nach +x"""
import sys, time, math, json, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from basis import *
AUS = '/tmp/cyc/licht/'; ziel, n = sys.argv[1:]; s = leer(); s.cycles.samples = int(n); s.cycles.use_denoising = False; s.cycles.diffuse_bounces = 4; s.cycles.max_bounces = 4; s.cycles.sample_clamp_indirect = 4; s.cycles.use_light_tree = True
M = json.load(open(AUS+'tunnel.json')); buf = open(AUS+'tunnel.bin', 'rb').read(); P = M['P']; dreh = lambda a: np.stack([a[:, 0], -a[:, 2], a[:, 1]], 1)
FARBE = dict(asphalt=(.075,)*3, bord=(.30,)*3, wand=(.42, .42, .40), bogen=(.30, .30, .29), beton=(.36, .35, .33), stahl=(.35,)*3, dunkel=(.03,)*3, rot=(.45, .03, .02)); LEUCHT = dict(led=((1, .97, .90), 22), blau=((.20, .60, 1), 9), orange=((1, .42, .05), 5), gruen=((.05, 1, .35), 2))
def netz(name, v, f, q, m):
    me = bpy.data.meshes.new(name); me.vertices.add(len(v)); me.vertices.foreach_set('co', v.astype(np.float32).ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.ravel().astype(np.int32)); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, f.size, 3, dtype=np.int32)); me.update(calc_edges=True); me.polygons.foreach_set('use_smooth', np.ones(len(f), bool)); me.normals_split_custom_set_from_vertices(q); me.materials.append(m); return me
obs = {}
for t in M['teile']:
    o = t['off']; v = np.frombuffer(buf, np.float32, t['nv']*3, o).reshape(-1, 3); o += t['nv']*12; q = np.frombuffer(buf, np.float32, t['nv']*3, o).reshape(-1, 3); o += t['nv']*12; f = np.frombuffer(buf, np.uint32, t['nf']*3, o).reshape(-1, 3); a = t['name']
    m = stoff(a, FARBE[a], 1, 0, **{'Specular_IOR_Level': 0}) if a in FARBE else stoff(a, (0, 0, 0), 1, 0, Emission_Color=(*LEUCHT[a][0], 1), Emission_Strength=LEUCHT[a][1]); me = netz(a, dreh(v), f, dreh(q), m)
    for d in (0, -P, P):
        ob = bpy.data.objects.new(a+str(d), me); ob.location.x = d; bpy.context.collection.objects.link(ob)
        if d == 0: obs[a] = ob
w = bpy.data.worlds.new('w'); s.world = w; w.color = (0, 0, 0)
def backen(o, runden):
    me = o.data; at = me.color_attributes.new('l', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = at; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; t = time.time()
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, target='VERTEX_COLORS', margin=0); c = np.empty(len(me.vertices)*4, np.float32); at.data.foreach_get('color', c); g = c.reshape(-1, 4)[:, :3].copy(); e = np.empty(len(me.edges)*2, np.int32); me.edges.foreach_get('vertices', e); e = e.reshape(-1, 2); n = len(g)
    nn = np.empty(n*3, np.float32); me.vertices.foreach_get('normal', nn); nn = nn.reshape(-1, 3); k = np.clip((nn[e[:, 0]]*nn[e[:, 1]]).sum(1), 0, 1)**16; ge = 1+np.bincount(e[:, 0], k, n)+np.bincount(e[:, 1], k, n)
    for _ in range(runden): g = np.stack([(g[:, j]+np.bincount(e[:, 0], k*g[e[:, 1], j], n)+np.bincount(e[:, 1], k*g[e[:, 0], j], n))/ge for j in range(3)], 1)
    print('GEBACKEN', o.name, n, g.mean(0).round(3), '%.0f s' % (time.time()-t), flush=True); return g
if ziel == 'tunnel':
    out = open(AUS+'tunnel_gi.f16', 'wb')
    for t in M['teile']: a = t['name']; out.write((backen(obs[a], 1) if a in FARBE else np.ones((t['nv'], 3))).astype(np.float16).tobytes())
else:
    name, cx, grau, z = ziel.split(':'); meta = json.load(open(MODELLE+name+'.json')); buf = open(MODELLE+name+'.bin', 'rb').read(); V, F, Q, k = [], [], [], 0
    for m in meta:
        if m['name'][0] == '_' or m['mat'] in ('glass', 'glas_klar'): continue
        o = m['off']; v = np.frombuffer(buf, np.float32, m['nv']*3, o).reshape(-1, 3); o += m['nv']*12; q = np.frombuffer(buf, np.int16, m['nv']*3, o).reshape(-1, 3)/32767; o += m['nv']*6; o = (o+3) & ~3; o += m['nv']; o = (o+3) & ~3; V.append(v); Q.append(q); F.append(np.frombuffer(buf, np.uint32, m['nf']*3, o).reshape(-1, 3).astype(np.int64)+k); k += m['nv']
    ob = bpy.data.objects.new(name, netz(name, np.concatenate(V)+[float(cx), 0, 0], np.concatenate(F), np.concatenate(Q), stoff('a', (float(grau),)*3, .8, 0, **{'Specular_IOR_Level': 0}))); ob.location = (P/2, -float(z), 0); bpy.context.collection.objects.link(ob)
    backen(ob, 6).mean(1).astype(np.float16).tofile(AUS+'t_'+name+'.f16')
print('FERTIG')
