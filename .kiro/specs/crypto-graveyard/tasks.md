# Crypto Graveyard — Implementation Tasks

> Work through these in order with Kiro. Check each box as it is done and verified in the browser. Deadline: submit before Saturday, 5 Dec 2026, 05:00 WIB.
> Each task references the requirement it satisfies. Do not skip the verification step at the end of a task.

## Setup

- [ ] 1. Create the public GitHub repo `crypto-graveyard` (public, with a README and an MIT `LICENSE` file so the license is detectable).
  - _Requirements: 6.1, 6.2_

- [ ] 2. Copy the `.kiro/` folder from this pack into the repo root. Confirm `.gitignore` does NOT list `.kiro` and commit the folder.
  - _Requirements: 6.1, 6.2_

- [ ] 3. Request free Kiro credits from the Kiroween Devpost Resources tab (registered participants only), then open the repo folder in Kiro.
  - _Requirements: 6.3_

- [ ] 4. Create the empty files `index.html`, `styles.css`, `app.js` at the repo root.
  - _Requirements: 7.1_

## Core: API + verdict

- [ ] 5. Implement the DexScreener client in `app.js`: `fetchPairsByToken(address)` → `GET /latest/dex/tokens/{address}` and `searchTokens(query)` → `GET /latest/dex/search?q={query}`. 8-second timeout, friendly error on failure, 60-second cache per address.
  - _Requirements: 1.1, 1.2, 1.5_

- [ ] 6. Implement the pure function `autopsy(pair)` with the five rules from `design.md` (DEAD / RUG SUSPECT / UNDEAD / ALIVE / fresh-grave note). Verify each rule in the browser console with synthetic pairs.
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.7_

- [ ] 7. Implement "best pair" selection: prefer the selected chain, then highest `liquidity.usd`. Show the raw numbers (price, liquidity, 24h volume, buys/sells, 24h change, pair age) next to the verdict, plus the "not a security audit" footnote.
  - _Requirements: 1.3, 2.6_

## UI: search + autopsy panel

- [ ] 8. Build the search bar in `index.html`: address/name input, chain selector (BSC default, Ethereum, Base, Solana), "Dig Up 🪦" button with digging/loading state. Enter key submits. Invalid input shows an inline hint.
  - _Requirements: 1.1, 1.2, 1.3_

- [ ] 9. Build the autopsy result panel: big verdict word, cause-of-death sentence, epitaph numbers grid, fresh-grave note when applicable, "No grave found" state when the API returns no pairs.
  - _Requirements: 2.1–2.7, 1.4_

## UI: graveyard scene (the Costume Contest differentiator)

- [ ] 10. Build the night-graveyard scene in `styles.css`: gradient night sky, glowing moon, drifting fog layers, dead-tree silhouettes, uneven ground. Fonts: Creepster (titles/verdicts), Inter (body), Special Elite (certificate).
  - _Requirements: 4.1_

- [ ] 11. Build tombstones (DEAD/UNDEAD: grey cracked stone, "R.I.P.", symbol, date) and ghosts (ALIVE: floating green ghost). Hover/focus gives a candle-glow highlight. Respect `prefers-reduced-motion` (disable all animation). Responsive down to 360px with no horizontal scroll.
  - _Requirements: 4.2, 4.3, 4.4, 4.5_

- [ ] 12. Implement tombstone persistence in `localStorage` (`graveyard` key): save on every check, render on load, click to re-check live, "exhume" button to delete. Empty state shows the open grave plot with "No souls buried yet".
  - _Requirements: 3.1–3.5_

## Death certificate + share

- [ ] 13. Build the death certificate card (name, symbol, chain, verdict stamp, cause, key numbers, check date) with "Copy certificate text" (clipboard + confirmation) and "Share on X" (share intent with verdict + page URL).
  - _Requirements: 5.1, 5.2, 5.3_

## Polish, deploy, submit

- [ ] 14. Run the full manual test checklist from `design.md` (healthy token → ALIVE, unknown address → "No grave found", name search → pick-list, reload persistence, exhume, 360px layout, reduced motion, offline error). Fix what fails.
  - _Requirements: 1–5_

- [ ] 15. Deploy to GitHub Pages from the repo (Settings → Pages → main branch) and confirm the live URL loads and a check works end-to-end.
  - _Requirements: 7.1_

- [ ] 16. Record the demo video (under 3 minutes, public YouTube): 15s hook (bury a dead token live), 90s walkthrough (search → autopsy → graveyard → certificate), 30s Kiro usage (show the spec and the /.kiro folder). No copyrighted music.
  - _Requirements: 7.2_

- [ ] 17. Write the Devpost submission: category Costume Contest, GitHub URL, live app URL, description, video link, and the Kiro write-up (spec-driven development, steering, hooks/Crew used). Tick Social Blitz (post with #KiroweenHackathon26 at the start) and Bonus Blog (public blog post about Kiro + the project).
  - _Requirements: 7.2, 7.3_

- [ ] 18. Final check before 5 Dec 2026, 05:00 WIB: submission status shows complete on Devpost, repo is public, `/.kiro` is committed and visible, live URL works from a fresh browser.
  - _Requirements: 7.1, 7.2_
