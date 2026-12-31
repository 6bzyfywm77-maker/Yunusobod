"""Generate original low-poly architectural assets for Yunusobod Drive.
Run with Blender in background: blender -b -P architecture-blender.py -- OUTPUT
"""
import bpy, math, sys, os
from mathutils import Vector
out = sys.argv[sys.argv.index("--")+1]
os.makedirs(out, exist_ok=True)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
palette = {
 'plaster':(.61,.49,.35,1), 'cream':(.74,.69,.59,1),
 'concrete':(.39,.41,.40,1), 'trim':(.54,.53,.48,1),
 'brick':(.33,.16,.095,1), 'roof':(.16,.105,.075,1),
 'glass':(.065,.13,.18,1), 'frame':(.12,.15,.16,1),
 'metal':(.28,.31,.32,1), 'light':(.82,.63,.32,1),
 'red':(.42,.075,.045,1), 'white':(.75,.76,.73,1)
}
materials={}
for key,col in palette.items():
 m=bpy.data.materials.new(key);m.diffuse_color=col;m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF')
 p.inputs['Base Color'].default_value=col
 p.inputs['Roughness'].default_value=.22 if key=='glass' else .38 if key=='metal' else .83
 p.inputs['Metallic'].default_value=.42 if key in ('glass','metal','frame') else 0
 if key=='light':
  p.inputs['Emission Color'].default_value=(1,.58,.24,1)
  p.inputs['Emission Strength'].default_value=.35
 materials[key]=m
class Builder:
 def __init__(self): self.parts={}
 def poly(self,mat,verts,faces):
  v,f=self.parts.setdefault(mat,([],[]));i=len(v);v.extend(verts)
  f.extend(tuple(i+j for j in face) for face in faces)
 def box(self,mat,c,d):
  x,y,z=c; a,b,h=(v/2 for v in d)
  vs=[(x+u*a,y+v*b,z+w*h) for w in (-1,1) for v in (-1,1) for u in (-1,1)]
  self.poly(mat,vs,[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)])
 def tube(self,mat,a,b,r1,r2=None,n=8):
  a,b=Vector(a),Vector(b);axis=(b-a).normalized()
  u=axis.cross(Vector((0,0,1)) if abs(axis.z)<.9 else Vector((0,1,0))).normalized()
  v=axis.cross(u);r2=r1 if r2 is None else r2
  vs=[tuple(p+(u*math.cos(2*math.pi*i/n)+v*math.sin(2*math.pi*i/n))*r)
      for p,r in ((a,r1),(b,r2)) for i in range(n)]
  fs=[tuple(reversed(range(n))),tuple(range(n,2*n))]
  fs.extend((i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n));self.poly(mat,vs,fs)
 def save(self,name):
  objs=[]
  for mat,(verts,faces) in self.parts.items():
   mesh=bpy.data.meshes.new(name+'_'+mat);mesh.from_pydata(verts,[],faces);mesh.update()
   ob=bpy.data.objects.new(name+'_'+mat,mesh);bpy.context.collection.objects.link(ob)
   ob.data.materials.append(materials[mat]);objs.append(ob)
  bpy.ops.object.select_all(action='DESELECT')
  for ob in objs:ob.select_set(True)
  bpy.context.view_layer.objects.active=objs[0]
  bpy.ops.export_scene.gltf(filepath=os.path.join(out,name+'.glb'),export_format='GLB',use_selection=True,export_apply=True)
  for ob in objs:bpy.data.objects.remove(ob,do_unlink=True)
def apartment(name,w,d,floors,modern=False):
 b=Builder();h=3.05;H=floors*h
 b.box('concrete',(0,0,.19),(w+.32,d+.32,.38))
 b.box('cream' if modern else 'plaster',(0,0,H/2+.2),(w,d,H))
 for f in range(floors):
  z=.2+f*h
  b.box('trim',(0,0,z+.05),(w+.16,d+.16,.12))
  for axis,span,depth in ((0,w,d),(1,d,w)):
   count=max(2,round(span/(2.8 if modern else 3.1)))
   for side in (-1,1):
    for k in range(count):
     u=(k+.5)*span/count-span/2
     def panel(mat,uu,zz,ww,hh,th,offset):
      pos=(uu,side*(depth/2+offset),zz) if axis==0 else (side*(depth/2+offset),uu,zz)
      dim=(ww,th,hh) if axis==0 else (th,ww,hh)
      b.box(mat,pos,dim)
     ww=span/count*(.76 if modern else .50)
     panel('frame',u,z+1.62,ww+.18,1.88,.12,.055)
     panel('glass',u,z+1.62,ww,1.69,.045,.13)
     panel('metal',u,z+1.62,.055,1.69,.055,.16)
     panel('trim',u,z+.67,ww+.28,.12,.28,.12)
     if f>0 and axis==0 and k%2==0:
      panel('concrete',u,z+.46,ww+.48,.16,.86,.35)
      panel('metal',u,z+1.30,ww+.43,.055,.055,.76)
      for v in (-.45,0,.45):
       panel('frame',u+ww*v,z+.91,.035,.76,.035,.76)
     elif f>0 and k%3==1:
      panel('white',u+ww*.23,z+.35,.48,.34,.25,.19)
 b.box('concrete',(0,0,H+.26),(w+.44,d+.44,.24))
 for y in (-d/2,d/2):b.box('trim',(0,y,H+.53),(w,.18,.48))
 for x in (-w/2,w/2):b.box('trim',(x,0,H+.53),(.18,d,.48))
 b.box('roof',(w*.22,d*.15,H+.68),(2.4,1.9,.8))
 b.box('frame',(0,-d/2-.08,1.22),(1.5,.16,2.2))
 b.box('glass',(0,-d/2-.18,1.22),(1.27,.05,1.94))
 b.box('metal',(0,-d/2-.55,2.47),(2.1,1.15,.13))
 b.save(name)
apartment('courtyard',12,10,3)
apartment('residential',18,12,5,True)
apartment('urban',24,14,7,True)
b=Builder()
b.tube('concrete',(0,0,0),(0,0,2.5),48,48,40)
b.tube('trim',(0,0,2.5),(0,0,4),38,35,32)
def point(r,a,z):return (r*math.cos(a),r*math.sin(a),z)
for i in range(3):
 a=i*2*math.pi/3
 b.tube('concrete',point(32,a,4),point(5,a,92),2.1,1.25,10)
 b.tube('metal',point(31,a,5),point(4,a,92),.38,.25,8)
b.tube('white',(0,0,4),(0,0,100),3.5,2.9,16)
for j in range(8):
 z=92+j*1.65;r=[6,9,11,12,12,11,9,6][j]
 b.tube('metal' if j in (0,7) else 'glass',(0,0,z),(0,0,z+1.65),r,r,32)
b.tube('white',(0,0,105),(0,0,220),3.1,2.2,16)
for j in range(14):
 z=108+j*8; r=4.5-(z-108)*.012
 for i in range(3):
  a=i*2*math.pi/3;c=(i+1)*2*math.pi/3
  b.tube('metal',point(r,a,z),point(r-.1,a,z+8),.27,.25,6)
  b.tube('metal',point(r,a,z),point(r-.1,c,z+8),.13,.13,5)
for z,r in ((215,5.8),(222,5),(230,3.8)):
 b.tube('white',(0,0,z),(0,0,z+1.1),r,r,24)
for j in range(14):
 z=233+j*10
 b.tube('red' if j%2==0 else 'white',(0,0,z),(0,0,z+10),max(.38,1.8-j*.095),max(.30,1.7-j*.095),10)
b.tube('red',(0,0,373),(0,0,375),.35,.2,8)
b.save('tashkent-tower')
