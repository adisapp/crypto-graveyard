# Project Conventions (Steering)

These rules apply to every Kiro session working on Crypto Graveyard. They keep the build fast, honest, and submittable.

## Stack

- Static site only: `index.html`, `styles.css`, `app.js` at the repo root. No build step, no bundler, no framework, no backend, no secrets.
- Vanilla JavaScript (ES modules in one file). No npm dependencies at runtime.
- Deploy target: GitHub Pages from the same public repo.

## Data rules (honesty first)

- Token data comes ONLY from the DexScreener public API (`https://api.dexscreener.com`, no key, 300 req/min on `/latest/dex/*`).
- The verdict is computed ONLY from liquidity, 24h volume, 24h transactions, 24h price change, and pair age. Never claim honeypot detection, contract safety, or holder data — DexScreener does not provide them.
- Every verdict display carries the footnote: "Verdict based on live DEX data from DexScreener — not a security audit."
- Never invent token data. If the API returns nothing, say "No grave found". If a request fails, say the gates are jammed and let the user retry.

## UI rules

- The page is a night graveyard: dark purple sky, glowing moon, drifting fog, tombstones, ghosts. Spooky elements must carry meaning (tombstone = dead, ghost = alive), not just decorate.
- Text contrast at least 4.5:1 everywhere. Respect `prefers-reduced-motion` — all animation off.
- Mobile first at 360px: single column, no horizontal scroll, search usable with one thumb.

## Kiro rules

- Spec-driven: implement from `.kiro/specs/crypto-graveyard/tasks.md`, one task at a time, in order.
- Never add `.kiro` to `.gitignore`. The `.kiro` folder must be committed — it is the proof the project was built with Kiro.
- After every file save, run `node --check app.js` (Kiro hook) to catch syntax errors early.
- Keep functions small and pure where possible (`autopsy()` has no side effects so it can be tested in the console).
