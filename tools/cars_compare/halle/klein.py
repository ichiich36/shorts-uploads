"""Verkleinert die Automodelle fuer den Hintergrund der Hallen: models/<id>.bin -> models/klein_<id>.npz (je Material Punkte, Normalen, Dreiecke).
/opt/b/bin/python halle/klein.py golf74 g79:90 ...   (Zahl = Zieldreiecke in Tausend, sonst 70)"""
import sys, json, numpy as np, bpy
HART = {'paint', 'roof', 'glass', 'glas_klar', 'chrome', 'lens'}
for a in sys.argv[1:]:
    n, _, z = a.partition(':'); ziel = int(z or 70) * 1000; J = json.load(open(f'models/{n}.json')); B = open(f'models/{n}.bin', 'rb').read(); G = {}
    for m in J:
        if m['name'][0] == '_': continue
        o = m['off']; P = np.frombuffer(B, np.float32, m['nv'] * 3, o).reshape(-1, 3); o += m['nv'] * 12 + m['nv'] * 6; o = (o + 3) & ~3; o += m['nv']; o = (o + 3) & ~3; F = np.frombuffer(B, np.uint32, m['nf'] * 3, o).reshape(-1, 3); G.setdefault(m['mat'], []).append((P, F))
    ges = sum(len(f) for L in G.values() for _, f in L); aus = {}
    fl = {}
    for k, L in G.items(): fl[k] = sum(np.linalg.norm(np.cross(p[f[:, 1]] - p[f[:, 0]], p[f[:, 2]] - p[f[:, 0]]), axis=1).sum() / 2 for p, f in L) * (2.5 if k in HART else 1)
    sf = sum(fl.values())
    for k, L in G.items():
        o = 0; P, F = [], []
        for p, f in L: P.append(p); F.append(f.astype(np.int64) + o); o += len(p)
        P = np.concatenate(P); F = np.concatenate(F); bpy.ops.wm.read_factory_settings(use_empty=True); me = bpy.data.meshes.new('m'); me.vertices.add(len(P)); me.vertices.foreach_set('co', P.ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.astype(np.int32).ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(len(F), dtype=np.int32) * 3); me.update(); me.validate()
        ob = bpy.data.objects.new('o', me); bpy.context.scene.collection.objects.link(ob); w = ob.modifiers.new('w', 'WELD'); w.merge_threshold = .0025; d = ob.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, max(dict(rubber=6000, silver=3000, chrome=2500, black=2500, alu=3000, gloss=2000).get(k, 400), ziel * fl[k] / sf) / len(F)); d.use_collapse_triangulate = True
        q = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); nv, nf = len(q.vertices), len(q.polygons); p = np.empty(nv * 3, np.float32); q.vertices.foreach_get('co', p); nn = np.empty(nv * 3, np.float32); q.vertices.foreach_get('normal', nn); f = np.empty(len(q.loops), np.int32); q.loops.foreach_get('vertex_index', f); p = p.reshape(-1, 3); nn = nn.reshape(-1, 3)
        aus[k + '|P'] = p[:, [0, 2, 1]] * [1, 1, -1]; aus[k + '|N'] = nn[:, [0, 2, 1]] * [1, 1, -1]; aus[k + '|F'] = f.reshape(-1, 3)
    np.savez_compressed(f'models/klein_{n}.npz', **{k: v.astype(np.float32 if v.dtype != np.int32 else np.int32) for k, v in aus.items()}); print(n, ges // 1000, 'k ->', sum(len(v) for k, v in aus.items() if k.endswith('F')) // 1000, 'k', {k[:-2]: len(v) for k, v in aus.items() if k.endswith('F')}, flush=True)
