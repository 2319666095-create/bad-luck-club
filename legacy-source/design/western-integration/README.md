# Western region spatial source

Open `western-integration.blend` to inspect the joined terrain, incised channel, ramps, bridge piles and deck, landmark volumes, bird scale and woodland stands. The R.4 study objects are retained hidden inside the file. Tiled placements and collisions are in `public/levels/chapter/woodland.tmj`.

The orthographic camera retains the R.4 inclination. One Blender unit across the map represents 80 game pixels. For a map anchor at (x, y) and elevation z, the inverse projection in `project.py` locates the ground contact in 3D. Elevation is baked into the regional terrain materials and bank exposure. The existing character controllers use V1 map coordinates.

To rebuild from the project root:

```sh
blender -b design/western-woods/western.blend -P design/western-integration/project.py
python design/western-integration/bake.py
python design/western-integration/river-flow.py
```

The terrain bake reads the sampled Blender surface and the game's exported trail and clearing definitions. The continuous canopy owns the deep forest, Tiled groves own the grounded woodland edge, and the understory is independently switchable in the developer layer inspector. The dense canopy fades out near the channel and terraces. Five pre-existing collision trees and the interactive spore stump have explicit visual owners in Tiled.

The regional overview camera is centered at (1920, 3160) with zoom 0.30. The bridge comparison is centered at (1728, 3615) with zoom 0.88, at 1366 × 768. Its middle frame disables only the Regional secondary understory layer. Gameplay captures use the normal two-bird camera unless explicitly framed for comparison.
