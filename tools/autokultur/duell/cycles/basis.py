"""Blender-Cycles-Grundlage der Duelle: eigene Automodelle (tools/cars_compare/models) laden, Lacke und Glas, Kamera, Rendereinstellungen.
Achsen: x vorne, y links, z oben (wie in den Modelldateien)."""
import bpy, json, math, os, numpy as np
from mathutils import Vector
HIER = os.path.dirname(os.path.abspath(__file__)); MODELLE = os.path.join(HIER, '../../../cars_compare/models/')
def lin(h): c = [((h >> s) & 255)/255 for s in (16, 8, 0)]; return tuple(v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4 for v in c)+(1,)
def leer():
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; return s
def stoff(name, farbe, rau=.5, metall=0, **k):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = lin(farbe) if isinstance(farbe, int) else (*farbe, 1)
    b.inputs['Roughness'].default_value = rau; b.inputs['Metallic'].default_value = metall
    for n, v in k.items(): b.inputs[n.replace('_', ' ')].default_value = v
    return m
def lacke(lack, dach, flocken=.0):
    """Autolack: Grundfarbe, darueber Klarlack. Glas duenn und getoent, ohne Brechung, damit man hineinsehen kann."""
    L = lambda n, c, r=.32, me=0: stoff(n, c, r, me, Coat_Weight=1, Coat_Roughness=.03)
    M = {'paint': L('paint', lack, .35, flocken), 'roof': L('roof', dach), 'gloss': L('gloss', 0x050607, .2), 'white': stoff('white', 0xd8d6d0, .45), 'black': stoff('black', 0x0b0c0e, .42), 'clad': stoff('clad', 0x141517, .6), 'rubber': stoff('rubber', 0x0d0e0f, .75),
         'seam': stoff('seam', 0x030304, .9), 'dark': stoff('dark', 0x0c0d0e, .7), 'interior': stoff('interior', 0x2a2521, .7), 'steel': stoff('steel', 0xb9bcbd, .3, 1), 'gun': stoff('gun', 0x3b3e42, .28, .9), 'chrome': stoff('chrome', 0xe8eaec, .06, 1), 'silver': stoff('silver', 0xa0a4a9, .3, .9),
         'cast': stoff('cast', 0x5d6165, .5, .8), 'spring': stoff('spring', 0x222529, .5, .5), 'amber': L('amber', 0xe07808), 'red': L('red', 0x9c0c08), 'blau': L('blau', 0x1c69c4), 'lens': stoff('lens', 0xdfe6ea, .1, .6, Coat_Weight=1)}
    M['led'] = stoff('led', 0xffffff, .3, 0, Emission_Color=(1, 1, 1, 1), Emission_Strength=2.5)
    for n, f, a in (('glass', (.06, .075, .07), .62), ('glas_klar', (.92, .95, .96), .9)):   # Durchsicht + Spiegelung nach Fresnel
        m = bpy.data.materials.new(n); m.use_nodes = True; t = m.node_tree; N = t.nodes; N.clear(); o = N.new('ShaderNodeOutputMaterial'); mix = N.new('ShaderNodeMixShader'); fr = N.new('ShaderNodeFresnel'); fr.inputs['IOR'].default_value = 1.5
        tr = N.new('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value = ((a*1.1,)*3 if n == 'glass' else (a,)*3)+(1,); gl = N.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = .01
        t.links.new(fr.outputs[0], mix.inputs[0]); t.links.new(tr.outputs[0], mix.inputs[1]); t.links.new(gl.outputs[0], mix.inputs[2]); t.links.new(mix.outputs[0], o.inputs[0]); M[n] = m
    return M
def auto(name, mats, cx, ersatz={}):
    """Gibt (Wurzel, Raeder) zurueck. Teile mit _ am Anfang (Motor) bleiben weg. Raeder: leeres Objekt je Rad, drehbar um y."""
    meta = json.load(open(MODELLE+name+'.json')); buf = open(MODELLE+name+'.bin', 'rb').read(); W = bpy.data.objects.new(name, None); bpy.context.collection.objects.link(W); K = bpy.data.objects.new(name+'_kar', None); bpy.context.collection.objects.link(K); K.parent = W; R = {}
    for m in meta:
        if m['name'][0] == '_' or m['mat'] not in mats: continue
        o = m['off']; v = np.frombuffer(buf, np.float32, m['nv']*3, o).reshape(-1, 3).copy(); o += m['nv']*12; q = np.frombuffer(buf, np.int16, m['nv']*3, o).reshape(-1, 3)/32767; o += m['nv']*6; o = (o+3) & ~3; o += m['nv']; o = (o+3) & ~3; f = np.frombuffer(buf, np.uint32, m['nf']*3, o).astype(np.int32)
        rad = m['name'][:8] if m['name'].startswith('wheel_') else None; ctr = np.zeros(3)
        if rad:
            if rad not in R: lo, hi = v.min(0), v.max(0); e = bpy.data.objects.new(name+rad, None); bpy.context.collection.objects.link(e); e.parent = W; e['c'] = (lo+hi)/2; e.location = [(lo[0]+hi[0])/2+cx, (lo[1]+hi[1])/2, (lo[2]+hi[2])/2]; R[rad] = e
            ctr = np.array(R[rad]['c'])
        v -= ctr; me = bpy.data.meshes.new(name+m['name']); me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel()); me.loops.add(len(f)); me.loops.foreach_set('vertex_index', f); me.polygons.add(m['nf']); me.polygons.foreach_set('loop_start', np.arange(0, len(f), 3, dtype=np.int32)); me.update(calc_edges=True)
        me.polygons.foreach_set('use_smooth', np.ones(m['nf'], bool)); me.normals_split_custom_set_from_vertices(q); me.materials.append(mats[ersatz.get(m['name'], m['mat'])]); ob = bpy.data.objects.new(name+m['name'], me); bpy.context.collection.objects.link(ob); ob.parent = R[rad] if rad else K
        if not rad: ob.location.x = cx
    return W, K, R
def flaeche(name, w, d, m): 
    me = bpy.data.meshes.new(name); me.from_pydata([(-w/2, -d/2, 0), (w/2, -d/2, 0), (w/2, d/2, 0), (-w/2, d/2, 0)], [], [(0, 1, 2, 3)]); me.materials.append(m); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); return o
def kamera(s, ort, ziel, fov, blende=0, scharf=None):
    """fov = senkrechter Bildwinkel in Grad"""
    c = s.camera
    if not c: d = bpy.data.cameras.new('kam'); c = bpy.data.objects.new('kam', d); bpy.context.collection.objects.link(c); s.camera = c; d.sensor_fit = 'VERTICAL'; d.clip_end = 3000; d.clip_start = .05
    c.data.angle = math.radians(fov); c.location = ort; c.rotation_euler = (Vector(ziel)-Vector(ort)).to_track_quat('-Z', 'Y').to_euler()
    c.data.dof.use_dof = blende > 0
    if blende: c.data.dof.aperture_fstop = blende; c.data.dof.focus_distance = (Vector(scharf or ziel)-Vector(ort)).length
    return c
def einstellung(s, w=1080, h=1920, spp=64, belichtung=0, look='AgX - Medium High Contrast', prozent=100):
    r, c = s.render, s.cycles; r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, prozent; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_prefilter = 'FAST'; c.max_bounces = 6; c.diffuse_bounces = 3; c.glossy_bounces = 3; c.transparent_max_bounces = 12; c.transmission_bounces = 3; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 6
    r.use_persistent_data = True; s.view_settings.view_transform = 'AgX'; s.view_settings.look = look; s.view_settings.exposure = belichtung; r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 95; r.threads_mode = 'AUTO'
def bild(s, pfad): s.render.filepath = pfad; bpy.ops.render.render(write_still=True)
