# Bad Luck Club — shared development baseline

This branch integrates the E3.3.2C recovery and the exact latest successful GitHub Pages runtime (e88aed71fc614bacb70e0d60d53ce82e7a331d13). It is a new working branch, not a change to the deployed Pages branch.

## Where to work

- `src/`: current editable ES modules, styles, game systems, scenes, quests and interfaces.
- `assets/`, `levels/`, `fonts/`: current game assets and maps.
- `index.html`, `phaser-wrapper.js`, `phaser.esm.min.js`: current browser entry and pinned runtime; retain the Pages base path.
- `tests/`: recovered E3.3.2C checks, adjusted to the current root layout and Pages asset prefix. Run `npm test` with Node 22+; no install is needed.
- `DEVELOPMENT_STATUS.md`: recovered development notes.
- `legacy-source/`: complete historical Vite project, design files and original tests from 0293a98cf765ce9ea021b7945a06d4edeb59a363. It is archival; do not build it expecting the current game. The latest recovered game is native browser modules, not a minified source bundle.

## Local development

Clone this branch into a folder named `bad-luck-club`. From its parent directory, serve static files with `python -m http.server 8000` and open `http://localhost:8000/bad-luck-club/`. The latest source is directly served; no bundling is required. The project keeps the current deployment's `/bad-luck-club/` path. Use the existing online URL for shared playtesting after explicitly publishing a reviewed change.

## Collaboration

Both contributors should branch from this shared baseline, edit current root source and assets (not the archival tree), review via pull requests, and merge agreed changes. Do not force-push or overwrite the existing recovery/Pages branches. The online deployment is deliberately unchanged. The original Vite pipeline is retained for reference rather than claimed to have been rebuilt against the recovered runtime. Re-run the recovered test suite and a browser playthrough before promoting changes.
