# Crypto Graveyard — Requirements

> Kiroween 2026 · Category: **Costume Contest**
> One-line pitch: *A haunted graveyard where dead memecoins get a tombstone, an autopsy, and a death certificate.*
> Stack: static single-page web app — vanilla HTML + CSS + JavaScript, no build step, no backend, no API key. Deployed on GitHub Pages.
> Data: DexScreener public API (`https://api.dexscreener.com`, free, no auth, 300 req/min on `/latest/dex/*`).

## Glossary

- **Token check**: one lookup of a token contract address (or name/symbol search) against DexScreener.
- **Verdict**: ALIVE, UNDEAD (dying), DEAD, or RUG SUSPECT — computed only from live DEX data (liquidity, 24h volume, 24h transactions, price change). This is NOT a security audit: DexScreener has no honeypot/contract-security data, and the UI must say so.
- **Tombstone**: a saved checked token rendered as a grave in the graveyard scene.
- **Death certificate**: a shareable summary card for one token (verdict, cause of death, key numbers, date checked).

## Requirements

### Requirement 1 — Check any token by address or name

**User Story:** As a visitor, I want to paste a token contract address (or search a name/symbol) so I can find out whether that token is alive or dead.

#### Acceptance Criteria

1. WHEN the visitor enters a valid EVM contract address (0x + 40 hex chars) or a Solana address AND clicks "Dig Up" THEN the system SHALL call `GET /latest/dex/tokens/{address}` and show the result within 5 seconds on a normal connection.
2. WHEN the visitor enters a name or symbol (not an address) THEN the system SHALL call `GET /latest/dex/search?q={query}` and show up to 5 matching tokens to pick from.
3. WHEN the visitor selects a chain (BSC, Ethereum, Base, Solana) THEN the system SHALL prefer pairs on that chain when several pairs exist for the same token.
4. WHEN the API returns no pairs for the input THEN the system SHALL show "No grave found — this token has no trading pair on any tracked DEX" and offer to try another address.
5. WHEN the API request fails (network error, rate limit) THEN the system SHALL show a friendly error ("The graveyard gates are jammed — try again in a few seconds") and keep the previous screen intact.

### Requirement 2 — Verdict and autopsy (cause of death)

**User Story:** As a visitor, I want a clear verdict and the reason behind it, so I understand why a token counts as dead.

#### Acceptance Criteria

1. WHEN pair data is received THEN the system SHALL compute a verdict from the best pair (highest liquidity) using ONLY these fields: `liquidity.usd`, `volume.h24`, `txns.h24.buys`, `txns.h24.sells`, `priceChange.h24`, `pairCreatedAt`.
2. WHEN `volume.h24` is 0 AND (`txns.h24.buys` + `txns.h24.sells`) is 0 AND `liquidity.usd` < 100 THEN the verdict SHALL be DEAD with cause "No trades in 24h and liquidity under $100 — rigor mortis confirmed".
3. WHEN `liquidity.usd` < 1000 OR `volume.h24` < 100 OR `priceChange.h24` <= -90 THEN the verdict SHALL be UNDEAD with cause "Barely breathing — liquidity or volume nearly gone".
4. WHEN `liquidity.usd` < 500 AND `volume.h24` > 1000 THEN the verdict SHALL be RUG SUSPECT with cause "Volume without liquidity — someone may have pulled the floor".
5. WHEN none of the above applies THEN the verdict SHALL be ALIVE with cause "Still breathing — active trades and healthy liquidity".
6. WHEN a verdict is shown THEN the system SHALL display the raw numbers next to it (price USD, liquidity, 24h volume, 24h buys/sells, 24h change, pair age) and a footnote: "Verdict based on live DEX data from DexScreener — not a security audit."
7. WHEN the pair was created less than 24 hours ago THEN the system SHALL add the note "Fresh grave — pair is under 24h old, verdict may change fast."

### Requirement 3 — The graveyard (saved tombstones)

**User Story:** As a visitor, I want every token I check to become a tombstone in a graveyard scene, so the page itself becomes the haunting exhibit.

#### Acceptance Criteria

1. WHEN a check completes THEN the system SHALL add (or update) a tombstone for that token in the graveyard, persisted in `localStorage`.
2. WHEN the page loads THEN the system SHALL render all saved tombstones from `localStorage` in the graveyard scene.
3. WHEN a tombstone is clicked THEN the system SHALL re-check that token live and update its verdict.
4. WHEN a tombstone is removed (small "exhume" button on the tombstone) THEN the system SHALL delete it from `localStorage` and from the scene.
5. WHEN the graveyard is empty THEN the system SHALL show an empty-grave plot with the text "No souls buried yet — dig up your first token."

### Requirement 4 — Haunting UI (Costume Contest is judged on this)

**User Story:** As a visitor, I want the whole page to feel like a haunted graveyard at night, where the spooky elements make the data easier — not harder — to read.

#### Acceptance Criteria

1. WHEN the page renders THEN the scene SHALL show a night graveyard: near-black purple sky, a glowing moon, drifting fog, dead trees silhouettes, and tombstones on uneven ground.
2. WHEN a verdict is DEAD THEN its tombstone SHALL look grey and cracked with "R.I.P." and a small ghost floating away; WHEN ALIVE THEN the token SHALL appear as a glowing ghost (not a tombstone) with a healthy green glow.
3. WHEN the user hovers or focuses any interactive element THEN the element SHALL have a visible candle-glow highlight, and all text SHALL keep at least 4.5:1 contrast against its background.
4. WHEN the user prefers reduced motion (`prefers-reduced-motion`) THEN all fog, floating, and flicker animations SHALL be disabled.
5. WHEN the page is viewed on a phone (360px wide) THEN the layout SHALL stack vertically with no horizontal scrolling and the search input SHALL remain usable.

### Requirement 5 — Death certificate (shareable)

**User Story:** As a visitor, I want a death certificate I can screenshot or share, so the joke travels and brings people back to the graveyard.

#### Acceptance Criteria

1. WHEN a verdict is shown THEN the system SHALL render a "death certificate" card with token name, symbol, chain, verdict, cause of death, key numbers, and the check date.
2. WHEN the visitor clicks "Copy certificate text" THEN the system SHALL copy a plain-text version of the certificate to the clipboard and confirm "Certificate copied."
3. WHEN the visitor clicks "Share on X" THEN the system SHALL open a share intent with the text "I just buried $SYMBOL in the Crypto Graveyard — verdict: DEAD ☠️" plus the page URL.

### Requirement 6 — Kiro usage proof (submission requirement)

**User Story:** As the submitter, I need the repo to prove the project was built with Kiro, so the submission is not disqualified.

#### Acceptance Criteria

1. WHEN the repo is created THEN it SHALL contain a `.kiro` directory at the project root holding `specs/crypto-graveyard/` (requirements, design, tasks) and `steering/` docs.
2. WHEN the project is built THEN the `.kiro` directory SHALL NOT be listed in `.gitignore` and SHALL be committed to the public GitHub repo.
3. WHEN the submission is written THEN it SHALL include a write-up of how Kiro was used (spec-driven development, steering docs, hooks or agents used, what Kiro Crew did if used).

### Requirement 7 — Deploy and submit

**User Story:** As the submitter, I want a live public URL and a complete Devpost submission before the deadline (Saturday, 5 Dec 2026, 05:00 WIB).

#### Acceptance Criteria

1. WHEN the app is finished THEN it SHALL be deployed to a public URL (GitHub Pages from the same repo).
2. WHEN the submission is made THEN it SHALL include: category Costume Contest, public GitHub repo URL, live app URL, text description, demo video under 3 minutes on public YouTube, and the Kiro write-up.
3. WHEN the submission is made THEN the submitter SHOULD also tick the Social Blitz bonus (public post with #KiroweenHackathon26 at the start) and the Bonus Blog prize (public blog post about Kiro + the project).
