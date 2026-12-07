"""Export painted terrain in the same world coordinates as the tutorial fixtures."""
from pathlib import Path

from PIL import Image

root = Path(__file__).resolve().parents[2]
painting = Image.open(root / 'design/r3/clearing-paint.png').convert('RGB')
painting = painting.resize((1120, 1120), Image.Resampling.LANCZOS)

# Remap only the painted ground. Keep the threshold, lever pads, booth and
# spawn in register with the existing map anchors. Never transform sprites.
anchors = [(0, 0), (320, 320), (440, 391), (725, 683), (850, 850), (1120, 1120)]
bands = []
for (top, source_top), (bottom, source_bottom) in zip(anchors, anchors[1:]):
    bands.append((
        (0, top, 1120, bottom),
        (0, source_top, 0, source_bottom, 1120, source_bottom, 1120, source_top),
    ))
painting = painting.transform(painting.size, Image.Transform.MESH, bands, Image.Resampling.BICUBIC)
painting.save(root / 'public/levels/r2/clearing.webp', lossless=True, method=6)
