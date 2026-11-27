"""Run with blender -b design/r2/blockouts/registration.blend -P design/r3/project-registration.py."""
import math
from pathlib import Path

import bpy

scene = bpy.context.scene
camera = scene.camera
assert camera.data.type == 'ORTHO'
tilt = 90 - math.degrees(camera.rotation_euler.x)
assert abs(tilt - 40) < .01, tilt


def block(name, x, y, width, depth, height, lift, color, pitch=0):
    bpy.ops.mesh.primitive_cube_add()
    obj = bpy.context.object
    obj.name = name
    obj.location = ((x - 560) / 100, (545 - y) / (100 * math.sin(math.radians(tilt))), lift + height / 2)
    obj.dimensions = (width, depth, height)
    obj.rotation_euler.x = math.radians(pitch)
    obj.color = (*color, 1)
    return obj


stone = (.51, .46, .36)
wood = (.48, .30, .17)
iron = (.31, .25, .17)
for obj in list(scene.objects):
    if obj.name.startswith(('Double gate', 'registration-booth', 'tutorial-lever', 'gate-west-pier', 'gate-east-pier')):
        bpy.data.objects.remove(obj, do_unlink=True)

for x in (403, 717):
    block('Stone pier', x, 320, .87, .54, 1.95, 0, stone)
    block('Pier footing', x, 326, .96, .64, .19, 0, stone)
block('Gate lintel envelope', 560, 320, 3.22, .59, .42, 1.89, stone)
for x in (482, 638):
    block('Door leaf thickness', x, 320, 1.56, .20, 1.8, 0, wood)
for x in (350, 770):
    block('Lever stone base', x, 420, .42, .62, .31, 0, stone)
    block('Lever shaft', x, 420, .08, .10, .76, .24, iron, -26)
for x in (316, 464):
    block('Booth root post', x, 680, .15, .24, 1.6, 0, wood)
block('Booth roof', 390, 680, 1.96, 1.25, .13, 1.59, wood, 15)
for x, y, size in [(105, 841, 2.2), (1010, 605, 2.4), (223, 326, 1.8)]:
    block('Edge trunk volume', x, y, .52, .64, size, 0, wood)
    block('Root spread', x, y + 14, 1.28, .56, .18, 0, (.33, .38, .22))

root = Path('design/r3').resolve()
scene.render.filepath = str(root / 'projection.png')
bpy.ops.wm.save_as_mainfile(filepath=str(root / 'registration-projection.blend'), compress=True)
bpy.ops.render.render(write_still=True)
