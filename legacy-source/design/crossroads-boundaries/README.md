# Crossroads west / south continuity

Baseline: 3a9e85a; rollback: checkpoint/before-crossroads-boundary-3a9e85a.

ImageGen authored the western extension and repaired southern handoff from the current ground plus the existing Mushroom Pass image. `painted-extension.png` is the initial edit; `west-route-refinement.png` corrects the western route toward the existing northwest trail. `outpaint-guide.png` is offline-only. `export.py` produces one final RGBA ground asset; it restores the accepted center from Git and blends only the authored boundary bands. No runtime replacement overlays.

The protected center (world x2320–3630, y2050–3450) is pixel-identical to the decoded prior WebP. The source/export now spans x1520–3760, y2050–4040 with transparent unused corners; the former west edge at2080 is inside the painted approach. West follows the existing Nib approach toward x1520/y3120.

The southern ownership seam is y4040. Crossroads owns the upper280 pixels of the old Pass image extent, replacing its transparent top strip. Tiled `cropTop=280` removes exactly that strip from the Pass renderer; its source asset and all subsequent pixels remain unchanged. The ground export matches the original Pass pixels for its last20 rows, avoiding a color seam. No coincident ground surfaces at the handoff.

14 newly superseded legacy Path tiles removed within the expanded opaque ground. All other non-ground map layers, object positions, navigation, collision, region metadata and camera code are unchanged. Existing illustrated-map loader and renderer remain authoritative.

The western region beyond the local approach is still the stripped-down R.2 environment; no regional forest reconstruction is included.

Verification: normal-camera Chromium captures at1366×768 (center, west, south), one ground instance and no failed level requests/page errors; both birds walked west and south and returned through normal physics; bench/signpost/Trialer interaction dispatch passed. Three targeted render checks and Vite build passed. Pixel equality and unchanged non-ground Tiled data checked against baseline.
