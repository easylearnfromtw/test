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
save('halo')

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

# M-06. Palm, proximal actuator and distal hook have independent pivot origins.
plate('graphite',rect(0,-90,128,268,27),-41,56,5)
plate('rubber',rect(0,-276,125,257,34),-30,85,6)
for y in range(-325,-144,25):
    plate('silver',rect(0,y,139,12,5),-41,62,2)
plate('porcelain',rect(0,-207,161,121,27),-53,57,6)
plate('jade',rect(0,-154,165,30,12),-55,48,3)
plate('graphite',rect(0,-196,101,81,14),-62,-46,3)
plate('rubber',rect(0,-195,88,64,11),-65,-57,2)
for i in range(5):
    plate('ice',rect(i*14-28,-202,8,12+i*4,2),-67,-64,.5)
for x in (-1,1):
    plate('porcelain',[(x*a,y) for a,y in
          [(0,-99),(69,-133),(94,-92),(85,17),(53,52),(0,27)]],-44,38,4)
    plate('jade',[(x*a,y) for a,y in
          [(53,-101),(83,-90),(77,10),(65,29),(55,0)]],-49,-38,2)
    for y in [-77,-63,-49]:
        plate('rubber',rect(x*69,y,17,6,2),-52,-48,.8)
    cord('graphite',[(x*a,y,z) for a,y,z in
         [(58,-251,0),(94,-210,-12),(111,-127,-18),(98,-68,-22),(79,-29,-16)]],8)
    cord('saffron',[(x*a,y,z) for a,y,z in
         [(52,-169,-35),(84,-128,-42),(91,-94,-40),(76,-63,-25)]],4)
    for y in (-227,-164,-9):
        boss('gold',x*59,y,-58,6,16,8)
        boss('rubber',x*59,y,-59,3,2,6)
for col,r,z in [('graphite',59,-52),('silver',51,-58),('jade',46,-62),
                ('rubber',39,-64),('gold',33,-66),('graphite',29,-68)]:
    boss(col,0,-29,z,r,11,24)
for i in range(12):
    a=i*tau/12
    boss('ice',42*cos(a),-29+42*sin(a),-65,2.8,5,8)
for w,h in [(33,10),(10,33)]:
    plate('ice',rect(0,-29,w,h,2),-70,-67,.6)
save('aegis')

plate('graphite',rect(0,56,43,132,12),-16,16,2)
plate('jade',rect(0,57,53,82,14),-21,20,3)
plate('porcelain',rect(0,72,48,54,10),-24,24,3)
plate('ice',rect(0,68,8,32,3),-26,-23,.7)
for y in (0,112):
    for col,r,z in [('rubber',26,-23),('silver',21,-27),('jade',16,-30),('gold',8,-32)]:
        boss(col,0,y,z,r,23-z,16)
for x in (-1,1):
    cord('silver',[(14*x,1,0),(31*x,28,0),(31*x,85,0),(14*x,110,0)],3)
save('servo')

plate('graphite',rect(0,45,32,101,10),-12,12,2)
plate('porcelain',rect(0,49,40,68,9),-16,16,2)
plate('jade',rect(0,85,32,28,7),-18,18,2)
plate('saffron',rect(0,71,37,7,2),-18,-15,1)
plate('silver',[(-11,92),(11,92),(5,125),(0,142),(-5,125)],-6,6,1)
plate('ice',rect(0,106,6,28,2),-8,-5,.5)
for y in (30,44,58):
    plate('graphite',rect(0,y,23,5,2),-18,-14,.6)
save('talon')
