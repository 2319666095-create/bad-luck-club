# Bad Luck Club — Moss W1.2C art handoff (preview candidates)

Baseline design: W1.2B, 1280 × 1040 world units. Existing E8 source, scene IDs, portal logic and saves must remain intact. This package is art only; no game integration has been performed.

## Contents
- `sprites/`: 17 individual RGBA PNG crops, derived from the generated sheets. Transparent padding and low-alpha cleanup; no baked weight numbers. Source aspect ratios preserved, no stretching. Canvas dimensions are not the visible art dimensions: use alpha bounds to establish world size and anchors. Some edges may still need touch-up.
- `background_candidates/`: 3 WebP candidates at exactly 2560 × 2080, uniformly resampled from 1391 × 1131 source art (negligible aspect crop). Upsampling does not create new detail.
- `references/`: original art and source sheets; never import whole sheets as runtime sprites.
- `manifest.csv`: proposed world targets from W1.2B, source and output dimensions, anchor guidance.
- `sprite_preview.jpg`: inspection contact sheet.

## Critical layout limitation
The approved warm attic and basement illustrations use a much lower camera angle than the existing top-down playable rooms. They are NOT registered gameplay backgrounds. The attic scale target (700,300) lies on the painted back wall in the perspective candidate; the east lift target (940,340) is also not a usable floor location. The basement stairs are on the east edge but not aligned with the frozen portal. Do not stretch or silently move collision/portal geometry to match these images. Use them as style references, and use the existing room rendering for the first sprite preview. The top-down alternate is also only a candidate: it has a baked south door that is not an attic portal in W1.2B. A coordinate-registered top-down background pass remains necessary before replacing live backgrounds. Preserve the approved door aesthetic for the ground-floor entrance; the actual basement hatch is on ground floor at (340,280), with future entry (340,340).

## Integration preview (next phase only)
1. Use an isolated Developer preview, existing scene geometry and camera; no quest state mutation. Load the sprites and fit their visible bounds to the intended world dimensions. Preserve aspect ratio. Use existing lift, furniture and room art initially. Do not create an extra south attic exit.
2. Assemble the scale with the base/post fixed, beam pivot at (700,205), and two upright pans attached to beam end rings. Pan top positions (620,205)/(780,205) are W1.2B nominal values; tune local visual offsets to actual art while keeping the validated approach points. Show left-heavy, level, right-heavy as static states; no physics or animations required. The beam and pans are separate sprites. Linkage locked/released use identical 512px canvases but need visual registration in preview.
3. Weight display sizes are 30×32, 34×36, 38×42, 42×46 world units for 2,3,5,6. Keep visual art number-free; interaction text supplies the values. Ground targets (530,490), (610,490), (690,490), (770,490). Stabilizer target (500,420), left/right approach (600,400)/(800,400). Raincloud target (700,400), radius 60. Do not implement gameplay in this preview. Existing raincloud visuals may suffice; wet overlay is optional and resembles ice, so do not use it if misleading.
4. Basement targets: trial pass (600,455), records (440,250), survival rules (700,245). Keep readable text in existing inspection UI, not in sprite art. Old Forest Survey is a shared historical item, not a navigation map. No card or EXP reward integration in this scope.
5. Verify actual keyboard movement, both birds, collision, interaction approaches, depth, and portal placement. Report screenshot and any conflicts before production background changes.

## Still missing / deliberately deferred
Ground-floor wrench, rope, peg and open/closed hatch sprites are not in these verified source sheets; retain existing art for now. A final top-down registered attic/basement background, optional foreground occlusion, exact linkage state alignment and actual runtime tests are outstanding. No claim of production readiness or final gameplay completion.

## W1.2D integration update
See [W1.2D developer visual-review candidate](docs/W1.2D_MOSS_ART_PREVIEW.md) for the actual preview implementation, placements, test result and outstanding visual checks. All original handoff assets remain unchanged.
