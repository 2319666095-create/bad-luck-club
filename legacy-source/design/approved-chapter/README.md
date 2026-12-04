# Approved Chapter One overview rebuild

The supplied 1292 × 1218 overview is registered to the existing 5760 × 5440 Woodland world. The routes and landmarks are traced in `src/world/ApprovedWoodlandLayout.js`. The return from Mushroom Pass connects to the same Registration scene. Interior destinations, encounter progression and save records retain their identifiers.

The illustrated terrain plate is an ImageGen edit of the approved overview with buildings, characters and the bridge removed. The existing Mushroom Pass artwork is joined at its northern approach. Every ground tile is cut from the same opaque 5760 × 5440 raster. The eastern stall is isolated ImageGen artwork. The western deck reuses the authored wooden sprite from the earlier asset archive.

The former east and north bridge props were removed from both the Tiled map and runtime prop list. The western river follows the overview's upstream pool, bend, Moss–Hazel crossing and downstream falls. Rails limit traversal to the one wooden deck. Nib, Moss, Hazel, the camp, Bramble and the eastern outpost are positioned beside their routes. The base terrain now draws the eastern pond. Duplicate planting, legacy decorative tree groups, old ground layers and misplaced shelter props were removed from the active outdoor scene.

To regenerate: `python design/approved-chapter/export-ground.py`, then `node design/approved-chapter/update-map.mjs`. To capture and verify against the local game, run Vite on port 5206, then the Python capture and traversal scripts. The browser traversal uses default speed and actual interaction input, with the previous mushroom victory and Moss introduction marked complete in its test fixture.

Rollback checkpoint: `checkpoint/before-r3-0477580`. This checkout was recovered from the equivalent deployed R.5 source snapshot when the original workspace became unavailable.
