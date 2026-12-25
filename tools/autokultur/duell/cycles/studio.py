"""Softbox-Studio (Alis Bild 1): grosser matter Raum mit runder Hohlkehle, sichtbare Lichtdecke mit schwarzem Rahmen, sonst kein Licht."""
import bpy, math, bmesh
from basis import *
def studio(w=9.4, d=5.4, hoch=4.7, kraft=5.2, raum=(30, 40, 11)):
    X, Y, H = raum; m = stoff('wand', (.40, .395, .375), .62); t = m.node_tree; n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.1; n.inputs['Detail'].default_value = 6; r = t.nodes.new('ShaderNodeMapRange'); r.inputs[3].default_value = .52; r.inputs[4].default_value = .72; g = t.nodes.new('ShaderNodeNewGeometry')
    t.links.new(g.outputs['Position'], n.inputs['Vector']); t.links.new(n.outputs[0], r.inputs[0]); t.links.new(r.outputs[0], t.nodes['Principled BSDF'].inputs['Roughness'])
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); [setattr(v, 'co', (v.co.x*X, v.co.y*Y, (v.co.z+.5)*H)) for v in bm.verts]; bmesh.ops.bevel(bm, geom=[e for e in bm.edges if not (e.verts[0].co.z > H*.9 and e.verts[1].co.z > H*.9)], offset=1.5, segments=14, profile=.5, affect='EDGES'); bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new('raum'); bm.to_mesh(me); me.materials.append(m); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(40)); o = bpy.data.objects.new('raum', me); bpy.context.collection.objects.link(o)
    # Lichtdecke: sichtbare, gleichmaessig leuchtende Flaeche (strahlt nur nach unten), schwarzer Kasten darum
    q = bpy.data.lights.new('softbox', 'AREA'); q.shape = 'RECTANGLE'; q.size, q.size_y = w, d; q.energy = kraft*w*d*3.1416; q.color = (1, .985, .955); l = bpy.data.objects.new('softbox', q); l.location = (0, 0, hoch); bpy.context.collection.objects.link(l); l.visible_camera = True
    s = stoff('kasten', 0x050505, .8); p = .06; h = .55
    for x, y, a, b in ((0, d/2+p/2, w+2*p, p), (0, -d/2-p/2, w+2*p, p), (w/2+p/2, 0, p, d), (-w/2-p/2, 0, p, d)):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, hoch+h/2-.03)); c = bpy.context.object; c.scale = (a, b, h); c.data.materials.append(s)
    f = flaeche('deckel', w, d, s); f.location.z = hoch+.05
    wl = bpy.data.worlds.new('w'); bpy.context.scene.world = wl; wl.color = (0, 0, 0); return l
