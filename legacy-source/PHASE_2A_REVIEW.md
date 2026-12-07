# Phase 2A — Main Forest Construction

Scope: spatial review only. Phase 2B, combat, elemental puzzles, complete tutorial narrative, shops and interiors remain deferred.

## Entry points
- `?dev=forest`: developer-only URL entry at Crooked Crossroads, with the unfinished Mushroom barrier omitted from a copy of the map. No quest, victory, gate or inventory state is fabricated.
- Root URL: separate Registration Clearing, followed by Forest Entrance. The Mushroom passage remains blocked because tutorial combat does not exist yet.
- `?legacy=1`: retained Milestone 2A route for regression review.
- `?study=perspective`: retained perspective study.

## Layout
Main forest bounds: 5760 × 5440 world units. Clearings are ellipse-carved; trail corridors follow sampled irregular polylines. This opt-in geometry preserves legacy rectangular-map generation unchanged. Existing collision, camera and movement modules remain in use.

Registration → Forest Entrance → Crooked Crossroads.
Western loop: Crossroads → Nib → camp approach → western shelters → Hazel → Crossroads.
Eastern loop: Crossroads → Bramble → eastern bank → Puddle → Crossroads.
Northern connector: Hazel → waystone → Northern Trail, with an eastern return through Bramble.
Northern approach: Trail → Broken Bridge → reserved Unlucky Tree arena → locked Northern Gate. The bridge is traversable in spatial review; repair is unimplemented. No onward Chapter 2 portal exists.

Branch A entrance: northwest Moss burrow exterior. Branch B: northeast Hollow trail marker. Branch C: southwest camp trail marker. All are inspectable reservations, without misleading travel triggers or internal maps.

## Residents and structures
Core: Nib, Moss and Drizzle. Moss and Drizzle temporarily stand at their branch mouths for placement review.
Supporting: Hazel, Bramble, Puddle and Tuck. Tuck has marked west/east stops and one static placeholder; no wandering AI is claimed.
Background: trialer, camper, warden, collector, hermit, survivor (six).
Ambient: twelve birds/snails/butterflies, with small idle motions and no dialogue.
Core/support/background tiers have distinct labels and colors. Inspect feedback identifies deferred functions.

Nib's burrow and Hazel's treehouse are exterior-only. Bramble has an open-air canopy, workbench and broken cart. Puddle has a pond and shelter. Additional root shelter, canopy home, fern burrow, trail shelter and ruined waystone are environmental/inspectable. Bridges are ground-plane decorations with clear walking surfaces. The Northern Gate stays closed.

## Validation
New collision-based route tests cover every labeled area, all arrivals and reciprocal exits, every resident approach, both alternative road loops, the normal Mushroom barrier, unique IDs and developer-mode isolation. All 89 tests pass, including the 79 retained checks. Production build passes with the existing Phaser chunk-size warning.
No browser rendering or physical controller validation was possible in this environment. Passing navigation/build checks does not establish visual approval. User playtest remains required.

## Preservation
Baseline: Phase 1.5 commit 164e08b. Recovery tag recovery/phase1-5-before-phase2a and before-phase2a.bundle retain complete history. Publish to a distinct Phase 2A Site, preserving the Phase 1.5 and original Milestone 2A deployments. Stop after spatial review deployment; no Phase 2B work.
