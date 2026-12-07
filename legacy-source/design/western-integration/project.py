"""Reconstruct the existing R.4 Blender study and export registered surface samples."""
import bpy,json,math
import numpy as np
from pathlib import Path
from mathutils import Vector
base=Path.cwd();out=base/'design/western-integration';s=bpy.context.scene
d=next(r for r in json.load(open('design/maps/crooked_forest_current_layout.json'))['scenes'] if r['id']=='woodland')['definition']
# Same camera inclination as the R.4 study. At z=0 each world pixel projects to one map pixel.
c=s.camera;angle=math.atan2(35,25);sin,cos=math.sin(angle),math.cos(angle)
x0,y0=240,1520;w,h=3320,3200
def xyz(x,y,z):return (x/80,-(y/80+z*cos)/sin,z)
def channel(x):return 3720+.22*(x-1728)+9*np.sin((x-1728)/106)
def smooth(t):t=np.clip(t,0,1);return t*t*(3-2*t)
def field(x,y):
 bank=np.abs(y-channel(x));span=smooth((x-1200)/100)*smooth((2260-x)/110)
 pool=span*(1-smooth((bank-30)/69))
 shelf=.42+.32*np.tanh((3150-y)/370)+.14*np.sin(x/420)+.12*np.cos(y/290)
 # Two successive bed drops in the creek. Tops of banks slope down over a stepped exposed ledge.
 bed=-.42-.42*smooth((x-1480)/55)-.48*smooth((x-1920)/55)
 rim=.33*span*np.exp(-((bank-95)/29)**2)
 z=shelf*(1-pool)+bed*pool+rim
 approach=smooth((95-np.abs(x-1728))/38)*smooth((250-bank)/110)*smooth((bank-55)/26)
 return z*(1-approach)+.50*approach
def mesh(name,verts,faces,color):
 me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update();o=bpy.data.objects.new(name,me);s.collection.objects.link(o);o.color=(*color,1);return o
# Retain original volumes and landmarks in the blend. The disconnected study platforms are superseded.
for o in list(s.objects):
 if o==c:continue
 o.hide_render=True;o.hide_set(True)
xx,yy=np.meshgrid(np.arange(x0,x0+w+1,10),np.arange(y0,y0+h+1,10));zz=field(xx,yy)
rows,cols=xx.shape
verts=[xyz(x,y,z) for x,y,z in zip(xx.ravel(),yy.ravel(),zz.ravel())]
faces=[(i,i+cols,i+cols+1,i+1) for i in range((rows-1)*cols) if i%cols<cols-1]
mesh('Joined terraces and incised bed',verts,faces,(.32,.40,.24))
def strip(name,points,color):
 verts=[];faces=[]
 for a,b in points:verts.extend([xyz(*a),xyz(*b)])
 for i in range(0,len(verts)-2,2):faces.append((i,i+1,i+3,i+2))
 return mesh(name,verts,faces,color)
for tr in d['trails']:
 points=[]
 for a,b in zip(tr['points'],tr['points'][1:]):
  ax,ay=np.array(a)*80;bx,by=np.array(b)*80;length=math.hypot(bx-ax,by-ay);nx,ny=(ay-by)/length*53,(bx-ax)/length*53
  for t in np.linspace(0,1,1+int(length/30)):
   x,y=ax+t*(bx-ax),ay+t*(by-ay)
   points.append([(x+v*nx,y+v*ny,float(field(x+v*nx,y+v*ny))+.025) for v in [-1,1]])
 strip('Route on terrain',points,(.59,.46,.28))
water=[]
for x in range(1200,2261,8):
 y=channel(x);width=36*smooth((x-1200)/95)*smooth((2260-x)/100)
 water.append([(x,y+k*width,float(field(x,y))+.18) for k in [-1,1]])
strip('Continuous watercourse',water,(.17,.41,.42))
def solid(name,x,y,z,width,depth,height,color):
 verts=[xyz(x+dx*width/2,y+dy*depth/2,z) for dx,dy in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 verts+= [(a,b,c+height) for a,b,c in verts];return mesh(name,verts,[(0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],color)
for x in [1660,1795]:
 for y in [3615,3820]:solid('Bridge pile',x,y,-.88,13,16,1.4,(.33,.23,.15))
solid('Deck on abutments',1728,3715,.50,158,245,.13,(.56,.39,.23))
for x,y,width,depth,height,name in [(1760,3280,290,140,4.3,'Shop volume'),(1920,2160,100,110,6,'Hazel trunk'),(1920,2190,250,125,2,'Hazel platform and hut'),(960,3990,192,105,2.6,'Camp shelter'),(2800,2800,130,85,6.8,'Hub tree')]:
 z=float(field(x,y));solid(name,x,y,z+(3 if 'platform' in name else 0),width,depth,height,(.42,.30,.19))
for i in range(10):solid('Ladder',1920,2280-i*8,float(field(1920,2280))+.3*i,66,12,.12,(.53,.38,.20))
for x in [1695,1761]:solid('Bird height',x,3720,.63,30,23,1.65,(.78,.52,.28))
# Regional stand volumes are placed after the routes and primary structures.
for belt,stands in json.load(open(out/'stands.json')):
 for x,y,width,family in stands:
  z=float(field(x,y))
  solid(belt+' root volume',x,y,z,width*.19,width*.12,1.55,(.31,.25,.16))
  bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=1,location=xyz(x,y-width*.32,z+2))
  canopy=bpy.context.object;canopy.name=belt+' / '+family;canopy.scale=(width/160,width/280,width/245);canopy.color=(.14,.25,.18,1)
# Export camera-plane tags for the runtime terrain bake.
np.savez_compressed(str(out/'surface.npz'),height=zz.astype('float32'),x0=x0,y0=y0,step=10,sin=sin,cos=cos)
cx,cy,zoom=1728,3615,.88;target=Vector(xyz(cx,cy,0));c.location=target+Vector((0,-25,35));c.rotation_euler=(target-c.location).to_track_quat('-Z','Y').to_euler();c.data.ortho_scale=1366/(80*zoom)
s.render.resolution_x=1366;s.render.resolution_y=768;s.render.resolution_percentage=100;s.render.engine='BLENDER_WORKBENCH';s.display.shading.color_type='OBJECT';s.display.shading.show_shadows=True;s.display.shading.show_cavity=True;s.render.film_transparent=False
bpy.context.preferences.filepaths.save_version=0;s.render.filepath=str(out/'bridge-blockout.png')
bpy.ops.wm.save_as_mainfile(filepath=str(out/'western-integration.blend'));bpy.ops.render.render(write_still=True)
