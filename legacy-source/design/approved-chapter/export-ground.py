"""Export the reference-matched raster plate and the single west bridge."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
import numpy as np

root = Path(__file__).resolve().parents[2]
source = Path(__file__).resolve().parent / 'source'
output = root / 'public/levels/approved-chapter'
output.mkdir(exist_ok=True)
plate = Image.open(source / 'woodland.png').convert('RGB')
world = plate.resize((5760, 5440), Image.Resampling.LANCZOS)

# Join the two illustrated tread ends in front of Nib. Sample existing path
# color and paper grain. Keep the dirt on the apron, clear of the building.
scale_x, scale_y = 5760 / 1292, 5440 / 1218
points = [(335, 664), (340, 676), (343, 690), (347, 704), (356, 716),
          (368, 726), (380, 732), (394, 738), (407, 747)]
left, top, right, bottom = (int(318 * scale_x), int(646 * scale_y),
                            int(423 * scale_x), int(766 * scale_y))
size = (right - left, bottom - top)
mask = Image.new('L', size)
draw = ImageDraw.Draw(mask)
pixels = [(int(x * scale_x) - left, int(y * scale_y) - top) for x, y in points]
draw.line(pixels, fill=255, width=68, joint='curve')
for x, y in pixels:
    draw.ellipse((x-34, y-34, x+34, y+34), fill=255)
sample = np.array(world.crop((int(450*scale_x), int(756*scale_y),
                             int(470*scale_x), int(763*scale_y))))
# Mirror the interior tread sample at each edge so its texture has no tile seams.
symmetric = np.concatenate((sample, sample[:, ::-1]), axis=1)
symmetric = np.concatenate((symmetric, symmetric[::-1]), axis=0)
grain = np.tile(symmetric, (size[1]//symmetric.shape[0]+1, size[0]//symmetric.shape[1]+1, 1))
earth = Image.fromarray(grain[:size[1], :size[0]])
world.paste(earth, (left, top), mask.filter(ImageFilter.GaussianBlur(8)))

# Keep the accepted Mushroom Pass corridor and its ground-contact registration.
passart = Image.open(root / 'public/levels/pass/trail.webp').convert('RGBA')
alpha = np.array(passart.getchannel('A'), dtype=float)
alpha *= np.clip((np.arange(passart.height)[:, None] - 250) / 140, 0, 1)
world.paste(passart, (1840, 3760), Image.fromarray(alpha.astype('uint8')))

for row in range(3):
    for col in range(3):
        x, y = col * 1920, row * 1920
        crop = world.crop((x, y, min(x+1920, 5760), min(y+1920, 5440)))
        crop.save(output / f'woodland-{col}-{row}.webp', lossless=True, method=6)

# Trim the existing authored wood sprite and align its deck to the painted banks.
bridge = Image.open(root / 'design/r5/source/bridge.png').convert('RGBA')
bridge = bridge.crop(bridge.getbbox()).resize((390, 130), Image.Resampling.LANCZOS)
bridge = bridge.rotate(-11, resample=Image.Resampling.BICUBIC, expand=True)
bridge = bridge.crop(bridge.getbbox())
# Crop to the actual alpha bounds before the map uses the finished footprint.
bridge.save(output / 'west-footbridge.webp', lossless=True, method=6)
stall = Image.open(source / 'eastern-stall.png').convert('RGBA')
stall = stall.crop(stall.getbbox())
stall.thumbnail((768, 768), Image.Resampling.LANCZOS)
stall.save(output / 'eastern-stall.webp', lossless=True, method=6)
print('Exported dirt, forest and water plate, west footbridge and eastern stall.')
