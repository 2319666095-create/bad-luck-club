"""Run from repository root: blender -b -P design/r2/blockouts/build.py"""
import bpy, json, math
from pathlib import Path
from mathutils import Vector
root = Path('design/r2/blockouts').resolve()
scenes = {s['id']: s for s in json.loads(Path('design/maps/crooked_forest_current_layout.json').read_text())['scenes']}
for label,scene_id,cx,cy,span,angle in [
    ('registration','registration',560,545,1130,40),
    ('pass','woodland',2800,4330,1280,40),
    ('arena','mushroom-battle',560,470,1150,60)]:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    tilt = math.radians(angle)
    def coord(x,y,z=0):
        return Vector(((x-cx)/100,(cy-y)/100/math.sin(tilt),z/100))
    def volume(name,x,y,w,d,h,color,rounded=False):
        if rounded: bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=6)
        else: bpy.ops.mesh.primitive_cube_add()
        o=bpy.context.object
        o.name=name
        o.location=coord(x,y,h/2)
        o.dimensions=(w/100,d/100/math.sin(tilt),h/100)
        o.color=(*color,1)
    data=scenes[scene_id]; grass=(.39,.49,.24); soil=(.65,.49,.28)
    volume('Ground',cx,cy,span*1.5,span*1.4,3,(.10,.20,.15))
    walk={tuple(c) for c in data['walkableCells']}
    for x,y in sorted(walk):
        px,py=(x+.5)*80,(y+.5)*80
        if abs(px-cx)>span*.55 or abs(py-cy)>span*.49: continue
        volume('Walkable',px,py,80,80,5,soil)
        for dx in [-1,1]:
            if (x+dx,y) not in walk:
                volume('Woodland root',px+dx*82,py,32,26,107,(.30,.20,.13))
                volume('Tree volume',px+dx*98,py,185,105,200,grass,True)
    for p in data['props']+data['objects']:
        if abs(p['x']-cx)<span/2 and abs(p['y']-cy)<span/2:
            volume(p['id'],p['x'],p['y'],max(12,p['w']),max(12,p['h']),50,(.49,.35,.21))
    if label=='registration': volume('Double gate',560,320,350,35,155,(.56,.52,.38))
    if label=='arena': volume('Grumpy Mushroom',560,390,86,46,83,(.62,.23,.13),True)
    for i,p in enumerate(data['entries']['tutorial' if label=='pass' else 'start']):
        volume(['Pip','Peb'][i],p['x'],p['y'],38,27,67,[(.77,.32,.14),(.25,.32,.51)][i],True)
    bpy.ops.object.camera_add();cam=bpy.context.object
    cam.location=(0,-25*math.cos(tilt),25*math.sin(tilt));cam.rotation_euler=(-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.type='ORTHO';cam.data.ortho_scale=span/100*1.16;scene.camera=cam
    scene.render.engine='BLENDER_WORKBENCH';scene.display.shading.color_type='OBJECT'
    scene.render.resolution_x=900;scene.render.resolution_y=760;scene.render.resolution_percentage=100
    scene.render.filepath=str(root/(label+'.png'))
    bpy.ops.wm.save_as_mainfile(filepath=str(root/(label+'.blend')),compress=True)
    bpy.ops.render.render(write_still=True)
