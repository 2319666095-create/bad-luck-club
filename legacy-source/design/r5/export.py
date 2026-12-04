"""Export the authored chapter plate into Tiled-sized lossless textures.
No runtime terrain overlays: accepted Pass pixels are composited here.
Run from repository root. Sources and registration geometry are retained.
"""
from pathlib import Path
from PIL import Image
import numpy as np
import json
ROOT=Path(__file__).resolve().parents[2]
S=ROOT/'design/r5/source'; OUT=ROOT/'public/levels/r5'; OUT.mkdir(exist_ok=True)
world=Image.open(S/'woodland.png').convert('RGB').resize((5760,5440),Image.Resampling.LANCZOS)
# The accepted Pass plate keeps its original dimensions, location and pixels.
# Its earlier 280px top crop is retained, with a short transition above gameplay.
passart=Image.open(ROOT/'public/levels/pass/trail.webp').convert('RGBA')
a=np.array(passart)[:,:,3].astype(float)
y=np.arange(passart.height)[:,None]
a*=np.clip((y-280)/80,0,1)
world.paste(passart,(1840,3760),Image.fromarray(a.astype('uint8')))
world.resize((1440,1360),Image.Resampling.LANCZOS).save(ROOT/'design/r5/terrain-overview.jpg',quality=94)
# Edge-to-edge crops of ONE composition, not regional patches. Fixed 1920 pixels
# avoid GPU maximum-texture issues while keeping exact world registration.
for row in range(3):
 for col in range(3):
  x,y=col*1920,row*1920
  world.crop((x,y,min(x+1920,5760),min(y+1920,5440))).save(OUT/f'woodland-{col}-{row}.webp',lossless=True,method=6)
Image.open(S/'camp.png').convert('RGB').resize((1280,1680),Image.Resampling.LANCZOS).save(OUT/'camp.webp',lossless=True,method=6)
print('Exported nine edge-matched ground tiles and camp ground; no western bridges.')
