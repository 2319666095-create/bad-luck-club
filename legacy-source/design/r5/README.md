# R.5 Chapter One spatial foundation

Baseline / rollback: checkpoint/before-r5-6c3df7c.

The existing illustrated-map pipeline owns all Woodland ground through nine non-overlapping image tiles. Accepted Mushroom Pass pixels are incorporated by export.py; Registration remains unchanged. No replacement rendering system.

Western river follows river-course.json along the far western boundary. All western routes and independent Nib, Hazel, Moss and camp clearings lie east of it, so both former western bridges are removed. Camp entrance, collision, NPC and return anchors move south by 400 world units. Existing eastern/northern wooden crossings remain.

source/woodland.png and source/camp.png are authored ImageGen artwork; guide.py and geometry JSON record spatial constraints. source/woodland-rejected-interior-river.png and source/bridge.png are rejected archival inputs, never loaded at runtime. export.py exports the final ground tiles.

Verification: 26 actual two-player routes using default walking speed, collision and real interaction/portal transitions; no position assignments during measured routes. Browser fixture skips already-accepted mushroom combat for regional verification. Runtime evidence: public/review/r5/traversal.json. 16 targeted tests passed (western-woods, render-cleanup, exit-layout, npc-interiors); Vite build passed. No full suite.

Known limits: ground detail is softer than retained landmark art; river is static with basic elevation cues. Detailed vegetation, water effects and art consistency are deferred. Quest and northern gate rules retained.
