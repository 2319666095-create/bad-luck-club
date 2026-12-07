# Bad Luck Club — Master Art Direction

## Identity
Hand-Drawn 2.5D × Illustrated Paper-Cut Indie Adventure. Mature, quirky, dryly humorous, cozy but mysterious. Three pillars: expressive canonical silhouettes; oversized crooked forest forms; quiet, readable paper interfaces. This is an art benchmark, not approval of final production art.

## Canonical reference priority
User-supplied Pip/Peb design sheet and Moss design sheet are authoritative. The third supplied scene image guides scale, depth and atmosphere; its sample UI counts do not override the actual five-feather HP / fifteen-segment Misfortune design. All three images were visually inspected in the conversation. Original sheet binaries were not mounted in /workspace/attachments; see public/assets/references/README.md. Never replace these references with the generated atlas as the character design authority.

Pip retains rust/brown plumage, orange-yellow crest, goggles, red scarf, cream face, satchel/compass and energetic expression. Peb retains pointed navy plumage, goggles, olive scarf, cream face and cautious expression. Moss retains aged green turtle anatomy, mossy loaded shell, crooked patched hat, white brows/beard, monocle/chain, rust scarf, bags and repair gear. Reference-conditioned generated production assets are provisional derivatives and require character-fidelity approval.

## Shape, ink and color
Large asymmetrical leaf masses, crooked forked trunks, uneven roofs, broad roots, simple tools and restrained internal marks. No stacked-circle crowns, tiled checkerboard grass, glossy shading, watercolor wash, dense vein/woodgrain patterns or decorative medieval frames. Primary palette: deep forest #294c3b, dark teal #304e48, moss #687b50, olive #87915a, earth #775638, ochre path #a39769. Character accents stay rust/red for Pip, navy/olive for Peb; poison/Misfortune purple; UI cream #f2ead7 and ink #302d29. Background ink is softer than character silhouettes. No scene-wide yellow filter.

## Production assets and spatial rules
Two original transparent RGBA atlases, each 1536×1024, are loaded once through src/art/ArtAssets.js. Character cells are 512×512; environment frames have individually verified source rectangles because the generated burrow extends slightly beyond a nominal cell. Keep originals; frame rectangles crop at runtime, without rewriting the art.

Birds display at 108×108 world units, feet at normalized y=.96, with unchanged 30×27 collision bodies. Front and rear-three-quarter frames use existing facing, flip, bob and rotation. No new movement or acceleration. Moss displays at 154×154 and shares the same atlas with his portrait; existing fall/recovery timing is retained with a rotated body. Dedicated walk/attack/dodge/KO/fall frame sequences are still needed. Generated Moss holds a wrench; the legacy loose-wrench effect remains a separate prop and needs animation cleanup in final frame production.

Trees display roughly 225–419 world units tall according to variation/scale, exceeding the birds. Grounds, props and NPCs remain separate display objects. Tree roots and body feet define depth; tall foreground vegetation fades to .48 when birds pass behind it. Burrow exterior uses the existing position and entrance trigger. No collider, scene registry, quest or save changes. Sparse SVG moss patches and connected uneven path ribbons use the existing path centerlines. All artwork is decoration over authored navigation, never a replacement scene background.

## Scope of this benchmark
Integrated everywhere birds are instantiated: Pip/Peb illustrated front/rear sprites. Outdoor Moss and his dialogue portrait share one visual identity. Forest boundary trees, authored tree props and shrub foliage share four tree variations plus one shrub asset across forest/tutorial/battle scenes. The first replaced building is Moss's Burrow. Other NPC buildings, furniture, Mushroom and some props retain their previous procedural illustrations; they are not represented as overhauled. Expand only after benchmark review.

## UI
Retain Visual Pass 01A typography and live HUD data. Self-hosted Patrick Hand for dialogue; Kalam for headings (SIL OFL 1.1). Populate Pip/Peb/Moss HUD/dialogue crops from the transparent atlas, retaining important bottom panels versus casual anchored bubbles, real card ownership and owned choice navigation. Do not turn UI reference pictures into static fake HUD values.

## Performance and asset review
Atlas RGBA storage is about 12 MiB total before GPU overhead; image instances share textures. Static ground assets do not update per frame; existing occlusion updates remain. This is an estimate, not an FPS measurement. Verify mobile/desktop performance, scene load time, alpha fringes, source-frame seams, feet alignment and actual camera readability in browser before approval. Current environment has no supported browser driver; actual before/after game screenshots and visual acceptance are outstanding.

## Approval checklist
Compare the playable Moss exterior with the previous release using the same save/positions/viewport. Check character likeness, relative scale, hand/loose-wrench alignment, path readability and entrance alignment. Verify no canopy hides interactables, two-bird movement, both input devices, Moss choices/repair, Inventory/card fan, Mushroom battle and persistence. Never treat an asset-sheet preview as a screenshot of the playable game.

## Phase 2D.4 cohesion update
The ground-floor workshop and yard now share a reference-conditioned six-prop atlas, with olive/ochre room materials and local amber pools. Forest dressing extends into nonwalkable interior land, excluding route/interaction clearances. Pip/Peb have two-phase front/rear walk poses supplemented by overlapping cutout legs, plus anchored idle breathing. See PHASE_2D_4_REVIEW.md for scope, measured tests and outstanding browser/screenshot acceptance. This supersedes the benchmark's missing-walk-frame status but does not claim final animation approval.
