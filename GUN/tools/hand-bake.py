"""Run blender -b -t 2 -P tools/hand-bake.py in GUN.
Use only the two authorized meshes in assets/viewmodel/hands-skin.glb.
"""
from pathlib import Path
from math import pi, sqrt, cos, sin
import bpy
import bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree

root = Path(__file__).resolve().parents[1] / "assets/viewmodel"
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(root / "hands-skin.glb"))
for ob in bpy.context.scene.objects:
    if ob.type != 'MESH':
        continue
    bpy.context.view_layer.objects.active = ob
    mesh = ob.data
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.remove_doubles(bm, verts=list(bm.verts), dist=.00001)
    bmesh.ops.join_triangles(bm, faces=list(bm.faces), angle_face_threshold=.75,
                             angle_shape_threshold=1.1)
    bm.to_mesh(mesh)
    bm.free()
    mod = ob.modifiers.new("Knuckle curvature", 'SUBSURF')
    mod.levels = 2
    bpy.ops.object.modifier_apply(modifier=mod.name)
    mesh = ob.data
    for face in mesh.polygons:
        face.use_smooth = True
    mesh.update()
    bm = bmesh.new()
    bm.from_mesh(mesh)
    tree = BVHTree.FromBMesh(bm)
    ao = mesh.color_attributes.new(name='Occlusion', type='FLOAT_COLOR', domain='POINT')
    mesh.color_attributes.active_color = ao
    for vertex in mesh.vertices:
        n = vertex.normal.normalized()
        u = n.orthogonal().normalized()
        v = u.cross(n)
        start = vertex.co + .00018*n
        total = 0
        for i in range(24):
            r = sqrt((i+.5)/24)
            phi = i*2.399963
            ray = u*(r*cos(phi)) + v*(r*sin(phi)) + n*sqrt(1-r*r)
            distance = tree.ray_cast(start, ray, .028)[3]
            if distance is not None:
                total += 1 - distance/.028
        shade = max(.31, 1-total/24)
        ao.data[vertex.index].color = (shade, shade**1.18, shade**1.3, 1)
    bm.free()
    print(ob.name,len(mesh.vertices),len(mesh.polygons))
bpy.ops.export_scene.gltf(filepath=str(root / "hands-fitted.glb"),export_format='GLB',
                          export_vertex_color='ACTIVE',export_yup=True,export_cameras=False)
