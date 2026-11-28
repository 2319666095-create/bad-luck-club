# HD.1 Crooked Crossroads

Baseline and rollback: `checkpoint/before-environment-resolution` at `56d2a92`.
The painted pilot occupies [2240, 3520) × [2160, 3440) world units. The four
source PNGs in `public/review/hd1/source` are independent ImageGen illustration
passes, each 1254 × 1254 for a 640 × 640 world-unit crop. The fixed 1920 × 1920
lossless bake supplies 1.5 texels/world unit. The previous enlarged texture supplied
about 0.224 source pixels/world unit.

`bake.py` uses the previous ground as a registration guide for the authored
dirt/grass/canopy edges, broad color, and narrow handoff strips. It keeps the
four surrounding crops at their original pixel values. The Tiled change trades
one centre cell for a disjoint set of five baked surfaces. The other eight
cells and all non-ground Tiled data are unchanged. No landmark or actor is in
either source or exported artwork.

Reproduce with Pillow, NumPy and OpenCV using `python design/hd1/bake.py`.
`node design/hd1/update-map.mjs` applies the partition to the baseline configuration.
The native source density is 1.959 pixels per world unit before the bake.
The external handoff reaches about 32 world units into the pilot; the immediate
edge and the other regions retain the previous source density.

At the same scale, the full Woodland rectangle requires roughly 70.5 MP.
Around 67 MP of runtime artwork remains before subtracting the approved
Mushroom Pass. That is roughly 70 additional 640-unit production crops after
excluding the Pass. Prioritize walkable clearings and nearby woodland edges
before dense forest interiors.
