"""Run with blender -b -P design/western-woods/blockout.py from the repository root."""
import bpy, math
from mathutils import Vector
from pathlib import Path
out=Path.cwd()/'design/western-woods'
bpy.ops.wm.read_factory_settings(use_empty=True)
def box(name,x,y,z,w,d,h,color):
 bpy.ops.mesh.primitive_cube_add(size=1,location=(x/80,-y/80,z+h/2));o=bpy.context.object;o.name=name;o.dimensions=(w/80,d/80,h);o.color=(*color,1);return o
grass=(.38,.46,.24); wood=(.47,.31,.18); water=(.15,.45,.49)
for name,x,y,z,w,d in [('Hub',2800,3040,0,1120,750),('Shop terrace',1760,3390,.35,620,500),('Hazel terrace',1920,2300,.85,640,560),('Camp approach',960,4090,-.1,600,410)]:
 box(name,x,y,z-.4,w,d,.4,grass)
for i,(x,y,z) in enumerate([(1420,3620,.15),(1530,3660,.15),(1640,3700,-.35),(1740,3720,-.35),(1850,3740,-.35),(1950,3790,-.85),(2070,3830,-.85)]):
 box('Channel',x,y,z-1,145,110,.15,water)
 for dy in [-80,80]:box('Bank ledge',x,y+dy,z-.82,140,55,.82,grass)
 if i in (2,5):box('Falls',x-50,y,z-.85,24,90,.55,water)
for y in [3620,3830]:
 for x in [1670,1786]:box('Bridge piles',x,y,-1,13,15,1.5,wood)
box('Bridge deck',1728,3720,.36,135,250,.14,wood)
for y,angle in [(3560,7),(3880,-7)]:box('Approach slope',1728,y,.2,145,100,.12,grass).rotation_euler.x=math.radians(angle)
box('Shop foundation',1760,3280,.35,260,145,1.6,wood);box('Threshold',1760,3380,.35,100,55,.12,wood)
box('Supporting trunk',1920,2160,.85,95,75,4,wood);box('Platform',1920,2190,3,245,144,.18,wood);box('Treehouse',1920,2130,3.2,175,120,1.6,wood)
for i in range(10):box('Ladder rungs',1920,2300-i*9,.85+i*.22,65,9,.09,wood)
box('Camp entry',960,4000,0,180,120,1.25,wood)
for i in range(2):box('Bird scale',1688+i*80,3700,.50,32,30,1,(.75,.44,.26))
for points in [[(2800,3450),(2800,3040),(2320,3200),(1840,3440),(1728,3720),(1680,3840),(1280,3920),(1040,4080)],[(1840,3440),(1520,3120),(1440,2720),(1920,2320),(2400,2560),(2800,3040)]]:
 for (x,y),(u,v) in zip(points,points[1:]):
  road=box('Walkable corridor',(x+u)/2,(y+v)/2,-.12,math.hypot(u-x,v-y),155,.07,(.67,.54,.34));road.rotation_euler.z=math.atan2(y-v,u-x)
target=Vector((24,-40,0));bpy.ops.object.camera_add(location=target+Vector((0,-25,35)));c=bpy.context.object;c.rotation_euler=(target-c.location).to_track_quat('-Z','Y').to_euler();c.data.type='ORTHO';c.data.ortho_scale=45
s=bpy.context.scene;s.camera=c;s.render.engine='BLENDER_WORKBENCH';s.display.shading.color_type='OBJECT';s.display.shading.show_shadows=True;s.render.resolution_x=900;s.render.resolution_y=630;s.render.resolution_percentage=100;s.render.filepath=str(out/'projection.png')
bpy.ops.wm.save_as_mainfile(filepath=str(out/'western.blend'));bpy.ops.render.render(write_still=True)
