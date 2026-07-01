# Legacy_of_Alvesta

## Cursor Cloud specific instructions

### Where the code lives
- The actual application is a browser-based, turn-based RPG ("RELIC HUNTERS" / 勇者の伝説) built with **Phaser 3 + Vite**, located in the `rpg-game/` directory.
- The `main` branch only contains `README.md`; the game code currently lives on the feature branch. Run all commands from inside `rpg-game/`.

### Services
There is a single service: the Vite dev server for the game (client-only, no backend/database). Standard scripts are in `rpg-game/package.json`:
- Dev server: `npm run dev` (Vite serves on `0.0.0.0:5173`, configured in `rpg-game/vite.config.js`).
- Production build: `npm run build` (outputs to `rpg-game/dist/`).
- Preview built output: `npm run preview`.

### Non-obvious notes
- There is **no lint script and no test suite** configured; `package.json` only defines `dev`, `build`, and `preview`. Do not expect `npm test`/`npm run lint` to work.
- `rpg-game/node_modules/` and `rpg-game/dist/` are committed to the repo. Running `npm install` or `npm run build` may produce diffs to `package-lock.json`/`dist/`; revert those unless you intend to update them.
- Game state (save data) uses browser localStorage; there is no server persistence.
- Verify the app manually in a browser at http://localhost:5173/ — controls: arrow keys/WASD to move, Z/Enter to confirm, X/Escape for menu/back. Random battles have a low encounter rate, so movement + menu is the quickest way to confirm the game is working.
