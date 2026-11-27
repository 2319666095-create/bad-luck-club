# Current status — Art Benchmark 01

Reference-conditioned transparent sprites and portrait crops are now integrated provisionally. Approved user sheets remain canonical; likeness/animation approval is outstanding. See ART_DIRECTION.md and public/assets/manifest.json. The notes below describe the historical Visual Pass 01A state, before this asset-production task.

# Character design lock — Visual Pass 01A

The two approved reference sheets supplied by the user on 2026-11-10 are canonical. They are full illustrated reference boards with background, text and multiple poses, not ready-to-use transparent portraits. No characters were generated, cropped out, redesigned or substituted in this pass. Existing gameplay sprites are unchanged. Reference attachments remain in the conversation; no filesystem image payload was provided for bundling.

Pip: warm rust/brown feathers, yellow-orange crest, goggles, red scarf, pale face/chest, satchel and compass; preserve approved proportions and expressions.
Peb: deep indigo feathers, goggles, olive scarf/cape, pale face/chest, courier/travel gear, restrained expression; preserve approved proportions.
Moss: aged green turtle, moss-covered load-bearing shell, crooked hat, spectacles/monocle and chain, white brows/beard, red scarf, walking stick and repair/travel equipment. The approved drawing is authoritative over these notes.

Needed assets: approved transparent upper-body portrait PNG/WebP for Pip, Peb and Moss, ~512–768px tall with head/accessory safe margins, neutral plus speaking/irritated expressions as approved. Separate square HUD crops (~128–256px) should be exported by the artist. No gameplay sprite replacement is requested. Drizzle needs approved artwork before populating that slot.

`src/ui/Presentation.js` exposes PORTRAITS for approved URLs. Slots currently show neutral letter marks, NOT replacement character portraits. The lower dialogue slot integrates approved transparent art when supplied; final portrait art is explicitly incomplete. HUD may need separate crop URLs when art arrives.
