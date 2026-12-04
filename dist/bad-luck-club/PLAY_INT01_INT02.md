# Bad Luck Club · INT.01 + INT.02 local playtest

Requires Node.js 22 or newer and a current desktop browser with H.264/AAC playback. This project uses the Phaser module included in the package.

1. Extract the whole ZIP. Open a terminal in the extracted `Bad_Luck_Club_INT01_INT02` folder.
2. Run `npm start`. Keep the terminal open while playing.
3. Open [http://127.0.0.1:8000/bad-luck-club/](http://127.0.0.1:8000/bad-luck-club/). New Game plays the opening. **Skip** or **Esc** continues to Registration Clearing. Continue loads an existing local save when available.
4. In the game, Pip uses **WASD / E** and Peb uses **arrow keys / Enter**. Use **Esc → Return to Main Menu** to leave a play session.
5. To use the existing development scene shortcuts, stop the server and run `npm run dev`. Open the URL printed in the terminal. This entry is local only.

If port 8000 is occupied, use `npm start -- --port=8001`. Keep the same address and port between sessions to continue the same browser save. The browser stores saves by origin. The package uses the existing version-1 save format, so a local browser origin and GitHub Pages have separate storage.

`npm test` runs the dependency-free project checks. `node tests/title-browser.mjs` runs the optional browser regression if Playwright and a compatible Chromium are available. Set `BLC_CHROMIUM` to use your local browser executable. The optional test uses an isolated port and temporary browser state.

The approved opening MP4 is bundled. The film has a combined narration and music track. The menu's current volume controls apply to the menu and opening. Full gameplay audio settings, separate subtitles, and the ending trigger are later milestones.

“Windswept” by Kevin MacLeod (incompetech.com), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), edited menu excerpt. The bundled typeface license is in `title/assets/FONT_LICENSE.txt`.
