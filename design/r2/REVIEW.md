# V1-R.2 · Registration Clearing review

## Approved references and staging

The six inline images were identified by content: the Chapter One art-direction sheet, perspective/scale guide, terrain asset sheet, registration gate illustration, forest encounter illustration and independent arena illustration. The attachment directory contained the brief; the six sheets were visible in the conversation. No extracted reference screenshot is used as level art.

| Art decision | Review standard |
|---|---|
| Silhouette and palette | Broad cut-paper shapes, uneven brown ink, olive crowns and cool deep-green woods. Warm dirt and amber lanterns lead toward the gate. Preserve rust scarf/goggles on Pip and navy silhouette/green scarf on Peb. |
| Projection and scale | Orthographic ground plane. The registration and pass blockouts use 40° from horizontal, arena 60°. The 2D runtime retains projected pixel coordinates and consistent sprite scale with foot-position depth. No screen-Y scaling. |
| Woodland and paths | Overlapping dark mass behind rooted oaks. Resolve the brighter grass into a narrow dirt approach, with forks to both lever pedestals. Use moss and small accents at boundary changes. |
| Lighting and UI | Directional warm light, softer undershadows, localized canopy fading. Keep runtime HUD values, upper-left bird panels and upper-right minimap. Existing casual dialogue and prompt ownership continue. |
| Registration | Threshold at north centre, stone arch and independently moving feather-emblem doors; roofed stamp notice and sign along arrival route. Two distinct lever stations. |
| Mushroom Pass · planning | Continue trail beyond the enemy. A logical progression barrier remains necessary; the intended visual has no gate. Preserve the rust cap, spots, pale gills and grumpy stem face. |
| Mushroom Arena · planning | Broad, level, open dodge floor framed by woodland, no horizon. For the later approved implementation: Peck and evasion, no independent active elements or pre-reward attack cards, five feathers and fifteen Misfortune segments per bird, enemy bar top centre. |

## Editable deliverables

- The three Blender files and orthographic projection PNGs live in blockouts/. The companion Blender Python script consumes V1 exported positions. Shapes are planning volumes; the Phaser runtime loads the raster illustrations.
- Original generated ground painting: ground-master.png. GIMP 3.0.4 imported and saved the nine isolated illustration layers in registration-art.xcf. Original artwork was generated for this pass. Krita and the Tiled GUI were unavailable.
- public/levels/r2/ holds the ground and ten standalone prop/vegetation WebPs. The closed door layer exports as two independently hinged leaves. Camera tilt is an art guide; Phaser renders in 2D.
- public/levels/chapter/registration.tmj owns the ground image and placed sprites. Hidden footprint/anchor layers document V1 geometry. Existing gameplay owns interactions, saves, movement, gate state and transition; the new stone piers have permanent matching footprints.
- src/world/IllustratedScenery.js binds the Tiled image collection, contact shadows, ground depth and door/lever visuals. ChapterTerrain selects the map and GreyboxRenderer skips legacy registration ground, perimeter and props. RegistrationScene consumes the original tutorial's gate progress. The registration camera anticipates the northern approach while keeping both birds in view.
- qa/ contains real 1280×800 Chromium captures. check-registration.py drives the developer server using physical keyboard events via Playwright, reading scene state to wait for checkpoints. Reproduce with npm run dev -- --port 5193, then python design/r2/check-registration.py.

## Verification and limitations

The keyboard route started with Fresh Start, dismissed arrival dialogue, moved both birds, inspected the booth, brought them to separate levers, held E and Enter, opened the gate and entered Woodland together. The browser reported zero uncaught page errors. All 246 existing tests passed and the production build succeeded. No physical-controller session was performed.

Compared with the references, the gate and forked approach now read as landmarks in a shared space. The tree silhouettes still repeat at the margins, ground texture is busier than the master sheet, and distant forest lighting has less atmospheric separation. The gate is revealed on approach; the spawn camera does not show the entire room at once. Lighting is painted into the assets. Canopies use localized whole-object fade; they are not articulated. The original HUD/minimap styling remains. Registration is ready for visual review, not signed off.

Pass and Arena received projection studies only. Their existing visuals and battle rules are still the V1 implementation. Review Registration before changing either scene. The rollback branch rollback/v1-r2-start points to 199dd64. Open the baseline separately with git worktree add --detach ../blc-before-r2 199dd64.
