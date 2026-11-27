# UI fonts and asset provenance

Self-hosted original font files, downloaded 2026-11-10 from Google Fonts' official repository. No third-party font service is called by the game.

- Patrick Hand Regular — dialogue, body and controls. https://github.com/google/fonts/tree/main/ofl/patrickhand . File PatrickHand-Regular.ttf; SIL Open Font License 1.1, accompanying public/fonts/PatrickHand-OFL.txt.
- Kalam Bold — short headings and speaker names. https://github.com/google/fonts/tree/main/ofl/kalam . File Kalam-Bold.ttf; SIL Open Font License 1.1, accompanying public/fonts/Kalam-OFL.txt.

Fonts are unmodified; license notices are included in the public build and source archive. UI borders, feather shapes and segmented meters are original procedural CSS. Approved user reference artwork guides the design lock but is not cropped, generated or integrated as a new sprite/portrait in this pass. Existing card artwork and world/player sprites are retained unchanged.

## Art Benchmark 01 update
Two transparent atlases were generated with image_gen on 2026-11-10. The character atlas used the user-authorized original character references directly. The environment atlas was generated from the project art-direction brief. Original generated PNGs are retained unchanged. An original SVG ground patch was authored in the project. No external stock assets were imported. These derivative character assets are provisional; see public/assets/manifest.json for implementation status and references/README.md for the missing original-reference-file archival.
