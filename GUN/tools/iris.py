"""Bake original IRIS view accessories. Run blender -b -t 2 -P tools/iris.py.
Coordinates use the shared hand socket and camera axes. No external geometry.
"""
from pathlib import Path
from math import sin, cos, tau
import bpy
import bmesh
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
out = Path(__file__).resolve().parents[1] / 'assets/viewmodel'
palette = dict(porcelain='e8e8da', silver='98abb7', graphite='252837', rubber='101522',
               saffron='ffa82b', ember='fe5922', ice='58faff', jade='0c7580', gold='CA8744')
materials = []
for name, rgb in palette.items():
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*[v/255 for v in bytes.fromhex(rgb)], 1)
    mat.metallic = .12 if name in ('porcelain','rubber','ice') else .68
    mat.roughness = .32
    materials.append(mat)
mesh = bmesh.new()

def solid(color, loops, bevel=1.2, hollow=False):
    rows = [[mesh.verts.new((x/1000,-z/1000,y/1000)) for x,y,z in loop] for loop in loops]
    faces = []
    if hollow:
        rows.append(rows[0])
    else:
        faces.extend([mesh.faces.new(rows[0]),mesh.faces.new(rows[-1])])
    for a,b in zip(rows,rows[1:]):
        for i in range(len(a)):
            faces.append(mesh.faces.new([a[i-1],a[i],b[i],b[i-1]]))
    for f in faces:
        f.material_index = list(palette).index(color)
    bmesh.ops.recalc_face_normals(mesh, faces=faces)
    if bevel:
        edges = {e for f in faces for e in f.edges if e.calc_face_angle()>.42}
        bmesh.ops.bevel(mesh,geom=list(edges),offset=bevel/1000,segments=2,clamp_overlap=True,
                        material=list(palette).index(color))

def plate(color, outline, start, end, bevel=1.2, side=False):
    solid(color, [[(z,y,x) if side else (x,y,z) for x,y in outline] for z in (start,end)], bevel)

def rect(x,y,w,h,d):
    return [(x+i*w/2+dx,y+j*h/2+dy) for i,j,dx,dy in
            [(-1,-1,d,0),(1,-1,-d,0),(1,-1,0,d),(1,1,0,-d),
             (1,1,-d,0),(-1,1,d,0),(-1,1,0,-d),(-1,-1,0,d)]]

def boss(color,x,y,z,r,length,count=16,side=False):
    plate(color,[(x+r*cos(i*tau/count),y+r*sin(i*tau/count)) for i in range(count)],
          z,z+length,min(abs(length)*.22,r*.14),side)

def frame(color,x,y,w,h,d,wall,z,depth):
    solid(color,[[(a,b,c) for a,b in rect(x,y,w-2*t,h-2*t,d-t*.45)]
                 for c,t in [(z,0),(z+depth,0),(z+depth,wall),(z,wall)]],min(wall*.29,1.6),True)

def cord(color,points,radius):
    path = [Vector(p) for p in points]
    rings = []
    axis = Vector((1,0,0))
    for i,p in enumerate(path):
        tangent = (path[min(i+1,len(path)-1)]-path[max(i-1,0)]).normalized()
        v = tangent.cross(axis).normalized()
        axis = v.cross(tangent)
        rings.append([p+radius*(axis*cos(tau*j/10)+v*sin(tau*j/10)) for j in range(10)])
    solid(color,rings,0)

from mathutils.bvhtree import BVHTree
from math import sqrt

def bake_rigid(name):
    # Static short-range occlusion at seams. Only adjacent geometry in
    # this rigid component contributes, so shadows cannot stick to a hinge.
    tree=BVHTree.FromBMesh(mesh)
    mesh.normal_update()
    layer=mesh.verts.layers.float_color.new('Contact')
    for e in mesh.edges:
        e.smooth=e.calc_face_angle(0)<.85
    for f in mesh.faces:
        f.smooth=True
    for v in mesh.verts:
        n=v.normal
        u=n.orthogonal().normalized()
        w=n.cross(u)
        ao=0
        for j in range(10):
            a=2.39996*j
            r=sqrt((j+.5)/10)
            ray=(u*cos(a)+w*sin(a))*r+n*sqrt(1-r*r)
            d=tree.ray_cast(v.co+n*.00009,ray,.016)[3]
            if d is not None:
                ao+=1-d/.016
        shade=1-.052*ao
        v[layer]=(shade,shade,shade,1)
    data=bpy.data.meshes.new(name)
    mesh.to_mesh(data)
    mesh.clear()
    data.color_attributes.active_color=data.color_attributes['Contact']
    for mat in materials:
        data.materials.append(mat)
    ob=bpy.data.objects.new(name,data)
    bpy.context.collection.objects.link(ob)
    ob.select_set(True)
    bpy.context.view_layer.objects.active=ob
    normal=ob.modifiers.new('Panel normals','WEIGHTED_NORMAL')
    normal.keep_sharp=True
    bpy.ops.object.modifier_apply(modifier=normal.name)
    bpy.ops.export_scene.gltf(filepath=str(out/('iris-'+name+'.glb')),export_format='GLB',
        use_selection=True,export_yup=True,export_vertex_color='ACTIVE',export_cameras=False)
    ob.select_set(False)

def save(name):
    data = bpy.data.meshes.new(name)
    mesh.to_mesh(data)
    mesh.clear()
    for mat in materials:
        data.materials.append(mat)
    ob = bpy.data.objects.new(name,data)
    bpy.context.collection.objects.link(ob)
    ob.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(out / ('iris-'+name+'.glb')),export_format='GLB',
                              use_selection=True,export_yup=True,export_cameras=False)
    ob.select_set(False)

# Layered chassis, swept side panels and ceramic shoulders.
plate('graphite',rect(0,92,110,108,19),-211,275,4)
plate('silver',rect(0,92,114,101,18),-198,-180,2)
plate('rubber',rect(0,95,118,110,18),-176,60,3)
plate('porcelain',rect(0,102,126,102,21),-169,-65,4)
plate('saffron',rect(0,98,119,101,21),-60,-38,2)
plate('porcelain',rect(0,101,120,106,23),-35,205,4)
for s in (-1,1):
    plate('porcelain',[(s*x,y) for x,y in [(18,148),(42,148),(68,122),(68,59),(45,37),(34,37),(51,66),(51,119)]],-225,-177,3)
    plate('graphite',[(s*x,y) for x,y in [(57,121),(67,112),(67,68),(57,57)]],-229,-223,1)
    plate('ice',rect(s*62,93,4,27,1),-230,-228,.35)
    for y in (70,115):
        boss('gold',s*44,y,-217,5,-4,8)
        boss('rubber',s*44,y,-221,2.5,-1,6)
    plate('graphite',[(-197,67),(-150,140),(156,140),(194,98),(147,49),(-135,36)],s*53,s*70,3,True)
    plate('porcelain',[(-185,68),(-137,131),(-55,131),(-77,93),(38,93),(-3,47),(-151,42)],s*68,s*77,2,True)
    plate('saffron',[(-65,101),(-43,132),(91,132),(67,102)],s*69,s*75,2,True)
    plate('porcelain',[(24,49),(61,90),(90,90),(125,135),(192,135),(256,78),(217,48)],s*54,s*74,3,True)
    for j in range(5):
        a = 112+j*19
        plate('rubber',[(a,65),(a+9,65),(a+30,101),(a+21,101)],s*74,s*76,.5,True)
    for j in range(3):
        a = -162+j*14
        plate('ember',[(a,59),(a+7,59),(a+24,81),(a+17,81)],s*77,s*78,.4,True)
    for z,y in [(-124,109),(-24,72),(78,71)]:
        for col,r,d in [('graphite',12,78),('gold',8,80),('rubber',4,82)]:
            boss(col,z,y,s*(d-6),r,s*7,8,True)
    cord('ember',[(s*x,y,z) for x,y,z in [(40,112,-178),(63,135,-141),(76,148,-62),
         (78,153,21),(72,151,98),(48,132,184)]],5)
    for z in range(5,192,23):
        plate('silver',rect(34*s,153,17,8,2),z,z+12,1)
for j,(col,r,z) in enumerate([('rubber',42,-219),('silver',38,-224),('gold',34,-227),
                                ('graphite',30,-230),('jade',25,-232),('rubber',20,-235)]):
    boss(col,0,91,z,r,10,24)
for i in range(12):
    a=tau*i/12
    boss('graphite',25*cos(a),91+25*sin(a),-234,4,3,8)
plate('ice',[(-12,84),(0,102),(12,84),(0,92)],-238,-234,.6)
for col,r,z,l in [('silver',48,271,26),('graphite',43,297,68),('saffron',45,315,10),
                  ('graphite',54,350,32),('silver',45,381,6)]:
    boss(col,0,96,z,r,l,16)
# Open optical aperture, luminous index marks, no opaque lens over target.
plate('graphite',rect(0,151,92,28,7),-162,-33,3)
frame('graphite',0,207,134,112,26,13,-153,49)
frame('porcelain',0,207,138,116,27,8,-131,24)
frame('saffron',0,207,111,90,20,3,-155,10)
for s in (-1,1):
    plate('ice',rect(s*48,207,10,3,1),-156,-151,.45)
    boss('silver',s*52,169,-156,5,5,8)
plate('ice',rect(0,160,18,4,1),-155,-151,.45)
# Channelled grip and base ferrule.
plate('rubber',rect(0,-25,49,146,10),-172,-105,3)
for j in range(10):
    plate('graphite',rect(0,25-12*j,47,7,2),-175,-166,.8)
plate('silver',rect(0,-92,62,12,3),-180,-78,2)
plate('graphite',rect(0,-99,68,11,3),-184,-74,2)
plate('saffron',rect(0,-99,32,4,1),-186,-183,.5)
for s in (-1,1):
    # Micro-etched unit codes and registration lines.
    for j in range(12):
        a=-102+2.6*j
        plate('graphite',rect(a,113,1+j%2,12-(j%3),.25),s*77,s*78,0,True)
    for j in range(3):
        plate('graphite',rect(27-j*2,114+j*4,43-j*6,1.5,.35),s*75,s*76,0,True)
# Floating objective bezel, concentric diopter, indexing teeth and cable retainers.
frame('silver',0,207,132,110,25,2,-156,4)
frame('jade',0,207,108,87,19,2,-151,6)
for side in (-1,1):
    for y in (177,237):
        boss('rubber',side*58,y,-156,4,-2,12)
        boss('silver',side*58,y,-158,2.3,-1,6)
    for z in (-85,56):
        plate('graphite',rect(z,150,11,15,3),side*68,side*84,1,True)
        boss('silver',z,150,side*83,3,2*side,6,True)
    # Raised side ribs, recessed grip pads and base caps.
    plate('graphite',[(-174,-86),(-150,28),(-90,28),(-77,-80),(-91,-93)],side*21,side*31,2,True)
    plate('rubber',rect(-125,-36,61,92,10),side*30,side*33,1,True)
    for j in range(7):
        y=-75+j*11
        plate('graphite',[(-150,y),(-104,y+8),(-104,y+12),(-150,y+4)],side*32,side*34,.5,True)
    for z in (-150,-94):
        boss('gold',z,-85,side*31,4,2*side,8,True)
    for j in range(5):
        plate('graphite',rect(side*49,91+j*5,7,2,.5),-217,-210,.3)
    plate('silver',rect(side*35,134,16,3,1),-226,-220,.3)
    for y in (66,119):
        boss('silver',side*61,y,-228,3,-2,6)
# Dial protrudes from the left side of the optical housing.
for col,r,x,w in [('silver',15,-66,-6),('rubber',14,-72,-10),('gold',11,-82,-2),
                  ('graphite',9,-84,-2),('silver',5,-86,-1)]:
    boss(col,-129,205,x,r,w,24,True)
for i in range(16):
    a=i*tau/16
    boss('silver',-129+14*cos(a),205+14*sin(a),-73,1,-8,6,True)
plate('ice',rect(-129,205,2,7,.5),-87,-88,.2,True)
# Lower frame, recessed power bridge and guard around the space ahead of the grip.
plate('graphite',[(-97,44),(40,44),(27,-12),(-98,-30),(-98,-15),(16,0),(23,34),(-97,34)],-17,17,2,True)
plate('silver',[(-94,-26),(25,-10),(35,30),(29,30),(19,-4),(-94,-19)],-19,19,1,True)
plate('saffron',[(-67,38),(-52,38),(-54,17),(-39,4),(-48,5),(-65,16)],-8,8,1,True)
bake_rigid('halo')
if '--halo-only' in __import__('sys').argv:
    raise SystemExit(0)

# Lily-shaped guard with a cutout and recessed pivot.
plate('graphite',[(-43,72),(-36,137),(-16,154),(12,128),(48,123),(31,79)],-31,28,3)
plate('porcelain',[(-36,81),(-33,134),(-20,154),(-16,113),(6,97),(45,91),(33,73)],-40,-26,2)
plate('porcelain',[(7,107),(46,120),(67,156),(66,125),(46,101),(14,96)],-38,-23,2)
for col,r,z in [('rubber',24,-42),('gold',19,-46),('graphite',14,-49),('jade',10,-51),('ice',6,-53)]:
    boss(col,-9,108,z,r,10,16)
for y in (-87,77):
    plate('gold',rect(0,y,65,9,3),-28,31,1)
frame('porcelain',0,-117,79,61,23,10,-12,24)
frame('gold',0,-117,61,43,15,3,-13,20)
save('lily')

# Reinforced impact club, with a recessed luminous spine.
for h,r in [(154,36),(283,46),(532,63),(603,69)]:
    solid('gold', [[(r*cos(i*tau/24),y,r*sin(i*tau/24)) for i in range(24)]
                   for y in (h-7,h+7)],2)
for i in range(8):
    a = i*tau/8
    for col,profile,b in [('graphite',[(290,46),(565,70),(595,67)],.34),
                          ('porcelain',[(317,49),(531,72),(588,68)],.27),
                          ('ice',[(399,60),(512,73)],.053)]:
        solid(col,[[(r*sin(a+t),h,r*cos(a+t)) for t,r in
                    [(-b,d-12),(b,d-12),(b,d),(-b,d)]] for h,d in profile],1)
save('reed')

# M-06 Mk II. Contoured shells use a stack of rounded cross sections.

def shell(col, rows, depth=0):
    loops=[]
    for y,w,h in rows:
        ring=[]
        for j in range(32):
            a=j*tau/32
            u,v=cos(a),sin(a)
            ring.append((w*u/sqrt(abs(u)+1e-8),y,depth+h*v/sqrt(abs(v)+1e-8)))
        loops.append(ring)
    solid(col,loops,0)

def pin(x,y,z,r):
    for color,k,d in [('rubber',1,0),('silver',.77,-1),('rubber',.38,-1.5)]:
        boss(color,x,y,z+d,k*r,3-d,6 if k<.5 else 12)

# Recessed pressure bellows, wide cuff and a narrower wrist spindle.
shell('rubber',[(-410,69,58),(-225,70,56),(-185,61,53),(-78,54,42)],7)
for y in range(-345,-226,19):
    shell('graphite',[(y,69,58),(y+3,75,63),(y+10,75,63),(y+13,69,58)],7)
shell('porcelain',[(-261,71,60),(-257,80,67),(-248,86,70),
      (-204,86,70),(-183,80,65),(-164,65,58),(-161,60,55)])
shell('jade',[(-247,87,71),(-241,87,71),(-240,85,69)])
shell('silver',[(-165,66,58),(-159,68,59),(-153,65,56)])
for i in range(5):
    y=-153+10*i
    shell('graphite' if i!=2 else 'jade',[(y,55,45),(y+3,61,50),(y+7,61,50),(y+9,55,45)])
plate('graphite',rect(0,-207,120,62,11),-74,-48,3)
plate('silver',rect(0,-207,109,54,8),-76,-72,1)
plate('rubber',rect(0,-207,104,48,6),-79,-75,1)
for x in (-54,54):
    pin(x,-207,-76,4)
# Palm shell with a tapered heel, independent fairings and split seams.
shell('rubber',[(-115,52,43),(-89,76,51),(-15,92,48),(27,82,34)])
shell('silver',[(-119,53,44),(-113,65,48),(-104,69,52)])
shell('porcelain',[(-111,63,49),(-104,71,54),(-75,87,58),(-41,94,61),
                    (-12,94,59),(8,91,52),(19,84,45),(22,77,37)])
for k in [-1,1]:
    side=[(k*x,y) for x,y in [(53,-101),(73,-98),(98,-62),(103,-17),
                               (95,10),(72,8),(65,-46)]]
    plate('graphite',side,-45,25,3)
    plate('porcelain',[(x*.99,y*.93) for x,y in side],-50,26,4)
    for j in range(4):
        y=-61+9*j
        plate('rubber',rect(k*(81+j),y,15,4,1),-52,-49,.5)
    for y in [-15,-77]:
        pin(k*(86 if y==-15 else 75),y,-52,4)
    # Hydraulic couplings and hoses routed around the wrist.
    for col,r,offset in [('rubber',6,0),('jade',3.6,-12)]:
        cord(col,[(k*x,y,z+offset) for x,y,z in
            [(67,-230,-25),(86,-216,-29),(101,-190,-32),(111,-149,-29),
             (111,-122,-26),(105,-100,-23),(88,-79,-20),(76,-67,-20)]],r)
    plate('graphite',rect(k*76,-203,22,37,5),-49,8,2)
    for y in [-213,-206,-199]:
        plate('silver',rect(k*78,y,21,3,1),-50,-43,.5)
    pin(k*76,-191,-51,4)
    for y in (-90,-8):
        pin(k*49,y,-58,4)
    plate('saffron',rect(k*70,-23,4,25,1),-53,-47,.6)
# Raised, concentric metal bezel around a live display.
for col,r,z in [('graphite',54,-62),('silver',51,-66),('jade',48,-68),
                ('rubber',46,-69),('porcelain',44,-71),('graphite',40,-73),('rubber',37,-75)]:
    boss(col,0,-43,z,r,-z-49,48)
for i in range(8):
    a=(i+.5)*tau/8
    pin(48*cos(a),-43+48*sin(a),-70,2.6)
for i in (-1,0,1):
    plate('jade',rect(11*i,-99,7,6,1),-55,-51,.6)
bake_rigid('aegis')

# Twin exposed guide rods, actuator boots, hydraulic lines and pivot bearings.
shell('graphite',[(-12,14,13),(13,19,15),(93,18,14),(123,13,13)])
for k in [-1,1]:
    cord('silver',[(k*17,7,-13),(k*17,101,-13)],3.5)
    cord('rubber',[(k*x,y,z) for x,y,z in
        [(12,4,1),(24,16,0),(30,32,-4),(31,66,-6),(28,90,-6),(18,108,-3)]],3.4)
shell('porcelain',[(17,19,16),(21,25,21),(29,26,22),(62,22,20),(78,19,17),(81,15,14)])
shell('jade',[(24,26,22),(30,27,23),(34,26,22)])
plate('silver',rect(0,53,25,35,6),-23,-14,1)
plate('graphite',rect(0,53,20,30,5),-24,-20,1)
plate('ice',rect(0,53,4,21,1),-25,-23,.4)
for y in (0,112):
    for col,r,z in [('rubber',25,-20),('porcelain',23,-25),('silver',18,-28),
                    ('graphite',15,-30),('jade',13,-31),('silver',10,-33)]:
        boss(col,0,y,z,r,21-z,24)
    pin(0,y,-35,5)
    for k in (-1,1):
        pin(20*k,y,-27,2.4)
bake_rigid('servo')

# Distal segments: a ceramic shield encloses a translucent-looking needle carrier.
shell('graphite',[(-8,11,11),(9,16,13),(78,11,10),(94,9,9)])
shell('porcelain',[(18,17,15),(25,21,18),(40,20,17),(69,15,14),(75,13,13)])
shell('jade',[(69,17,15),(73,18,16),(82,16,14),(84,14,12)])
for k in (-1,1):
    plate('graphite',rect(k*11,47,3,22,1),-17,-12,.4)
plate('jade',rect(0,46,12,37,4),-19,-15,1)
plate('ice',rect(0,48,6,25,2),-20,-18,.5)
for y in (87,94,101):
    shell('silver',[(y,10,10),(y+3,12,12),(y+5,10,10)])
shell('graphite',[(101,8,8),(111,7,7),(118,4,4)])
shell('silver',[(116,3.4,3.4),(145,2.6,2.6),(153,.4,.4)])
shell('saffron',[(109,8,8),(113,8,8)])
bake_rigid('talon')
