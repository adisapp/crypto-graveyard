# Crypto Graveyard — Design

> Kiroween 2026 · Category: **Costume Contest**
> One-page static web app. Vanilla HTML + CSS + JavaScript, no build step, no backend, no secrets. Hosted on GitHub Pages.

## Overview

The visitor arrives at a night graveyard. They type a token contract address (or a name/symbol) and press "Dig Up". The app asks the DexScreener public API what that token is doing right now, performs an "autopsy" from the live numbers, and renders the result as a tombstone (dead), a fading ghost (undead), or a glowing ghost (alive) — plus a printable death certificate. Every checked token stays buried in the graveyard (localStorage) until exhumed.

The spooky UI is the product: fog, moonlight, cracked tombstones, and candle glow are the interface, not decoration on top of it. The verdict is always shown as a grave marker, the numbers as an epitaph.

## Architecture

```
index.html          — page skeleton, graveyard scene, search form, result panel
styles.css          — all visuals: night sky, fog, moon, tombstones, ghosts, responsive
app.js              — all logic, plain ES modules in one file (~400 lines)
  ├─ api.js (inside app.js)   — DexScreener calls + response shaping
  ├─ verdict.js               — autopsy rules (pure functions, unit-testable)
  ├─ graveyard.js             — localStorage tombstones, render scene
  └─ certificate.js           — death certificate text + share links
```

No framework, no bundler, no server. The browser calls `https://api.dexscreener.com` directly (the API allows cross-origin browser calls and needs no key). If a request fails, the UI shows a friendly error and never crashes.

## Components

### 1. Search bar ("Dig Up")
- Text input with placeholder "Paste a contract address, or a name like PEPE…".
- Chain selector: BSC (default), Ethereum, Base, Solana. Used only to prefer pairs on that chain.
- "Dig Up 🪦" button. Enter key submits. While loading: the button shows a digging animation ("Digging…") and is disabled.

### 2. Autopsy panel
- Big verdict word: ALIVE (green glow), UNDEAD (amber), DEAD (grey/red), RUG SUSPECT (purple).
- Cause-of-death sentence in plain language.
- Epitaph numbers grid: Price (USD) · Liquidity · 24h Volume · 24h Buys / Sells · 24h Change · Pair age.
- Footnote: "Verdict based on live DEX data from DexScreener — not a security audit."
- Fresh-grave note when the pair is under 24h old.

### 3. Graveyard scene
- Fixed background layers: gradient night sky (#0b0714 → #1a0b2e), a large glowing moon, two dead-tree silhouettes (pure CSS/SVG), drifting fog (two translucent layers, slow CSS animation).
- Ground: dark uneven hill at the bottom of the viewport holding the tombstones.
- Tombstone (DEAD / UNDEAD): rounded-top stone, cracked texture via CSS, "R.I.P." + symbol + date of death. Hover: candle-glow outline + slight rise.
- Ghost (ALIVE): floating sheet-ghost shape (CSS border-radius + wave bottom), soft green glow, gentle float animation.
- Empty state: an open empty grave plot with the text "No souls buried yet — dig up your first token."

### 4. Death certificate
- A card styled like an old certificate (parchment-dark, serif font, wax-seal dot): token name, symbol, chain, verdict stamp (rotated, red for DEAD), cause of death, key numbers, date checked.
- Buttons: "Copy certificate text" (clipboard + confirmation) and "Share on X" (web intent URL with page link).

## Data model

```js
// Shaped pair from DexScreener (only the fields we use)
Pair = {
  chainId: "bsc",
  pairAddress: "0x…",
  baseToken: { address, name, symbol },
  priceUsd: "0.0000123",
  liquidity: { usd: 45210 },
  volume: { h24: 1234 },
  txns: { h24: { buys: 12, sells: 40 } },
  priceChange: { h24: -12.4 },
  pairCreatedAt: 1735689600000,
  url: "https://dexscreener.com/bsc/0x…"
}

// Stored tombstone (localStorage key: "graveyard")
Tombstone = {
  address, chainId, name, symbol,
  verdict: "DEAD" | "UNDEAD" | "ALIVE" | "RUG SUSPECT",
  cause: "…",
  priceUsd, liquidityUsd, volumeH24, buys24, sells24, change24,
  checkedAt: "2026-12-02T10:00:00Z"
}
```

## Verdict rules (pure function `autopsy(pair)`)

Best pair = the pair with the highest `liquidity.usd`. Rules, in order:

1. `volume.h24 === 0 && (buys + sells) === 0 && liquidity.usd < 100` → **DEAD** — "No trades in 24h and liquidity under $100 — rigor mortis confirmed."
2. `liquidity.usd < 500 && volume.h24 > 1000` → **RUG SUSPECT** — "Volume without liquidity — someone may have pulled the floor."
3. `liquidity.usd < 1000 || volume.h24 < 100 || priceChange.h24 <= -90` → **UNDEAD** — "Barely breathing — liquidity or volume nearly gone."
4. Otherwise → **ALIVE** — "Still breathing — active trades and healthy liquidity."
5. If `pairCreatedAt` is under 24h old, append: "Fresh grave — pair is under 24h old, verdict may change fast."

Never claim honeypot detection, contract safety, or holder data — DexScreener does not provide them.

## API usage

| Call | Purpose | Rate limit |
|---|---|---|
| `GET /latest/dex/tokens/{address}` | All pairs for a token address | 300/min |
| `GET /latest/dex/search?q={query}` | Search by name / symbol / address | 300/min |

- Pick the best pair: filter by selected chain first, then highest liquidity.
- Cache the last result per address for 60 seconds (avoid double calls on re-click).
- All calls are `fetch()` with a 8-second timeout (AbortController). On failure show the "graveyard gates are jammed" error.

## Visual design

- Fonts (Google Fonts): **Creepster** for the title and verdict words; **Inter** for body and numbers; **Special Elite** (typewriter) for the death certificate.
- Palette: background `#0b0714` → `#1a0b2e`; moon `#f5f3ce` with glow; tombstone `#8a8a9e` on `#2a2a35` shadow; ghost green `#7dffb2`; undead amber `#ffb454`; dead red `#ff5d5d`; candle orange `#ff9d45`; text `#e8e6f0` on dark (contrast ≥ 4.5:1).
- Motion: fog drift 60s loop, ghost float 4s ease-in-out, candle flicker 2s, tombstone rise on hover 0.2s. All disabled under `prefers-reduced-motion`.
- Responsive: single column under 640px; graveyard becomes a vertical list of tombstones; search bar stays at top.

## Kiro usage (for the submission write-up)

- **Spec-driven development**: this spec (requirements → design → tasks) was written first; Kiro implements task by task from `tasks.md`.
- **Steering**: `.kiro/steering/structure.md` holds project conventions (no build step, vanilla JS, honest-verdict rule) so every Kiro session follows them.
- **Hooks**: a Kiro hook that runs a quick syntax check (`node --check app.js`) after every file save.
- **Kiro Crew** (optional): one agent builds the graveyard scene CSS while another builds the verdict logic, then a review pass merges them.
- **Free credits**: registered Kiroween participants can request Kiro credits on the Devpost Resources tab — request them before the big build sessions.

## Testing strategy

- Manual checklist (no test framework — 3-day budget):
  1. Check a healthy token (e.g. WBNB on BSC) → expect ALIVE with real numbers.
  2. Check a token with no pairs (random fresh address) → expect "No grave found".
  3. Search a name (e.g. "PEPE") → expect a pick-list of up to 5.
  4. Reload the page → tombstones persist; click one → it re-checks live.
  5. Exhume (delete) a tombstone → it disappears and stays gone after reload.
  6. Resize to 360px wide → no horizontal scroll, everything reachable.
  7. Enable reduced motion in the OS → fog/ghosts stop moving.
  8. Turn off network and check → friendly error, page intact.
- Verdict unit checks (run in the browser console): feed `autopsy()` synthetic pairs for each rule boundary (volume 0 + liquidity 50 → DEAD; liquidity 400 + volume 5000 → RUG SUSPECT; liquidity 500 + volume 50 → UNDEAD; healthy pair → ALIVE).
