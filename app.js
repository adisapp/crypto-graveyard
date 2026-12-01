/* Crypto Graveyard — Kiroween 2026, Costume Contest.
 * Static single-page app. Data: DexScreener public API (free, no key).
 * Verdicts use ONLY liquidity, 24h volume, 24h txns, 24h price change, pair age.
 * This is NOT a security audit — the UI says so everywhere a verdict appears.
 */
"use strict";

const API_BASE = "https://api.dexscreener.com";
const LS_KEY = "graveyard-v1";
const CACHE_TTL_MS = 60 * 1000;
const FETCH_TIMEOUT_MS = 8000;

const isBrowser = typeof document !== "undefined" && typeof window !== "undefined";
const $ = (id) => document.getElementById(id);
let form, input, chainSelect, digBtn, statusEl, pickList, resultEl, certEl;
if (isBrowser) {
  form = $("dig-form");
  input = $("token-input");
  chainSelect = $("chain-select");
  digBtn = $("dig-btn");
  statusEl = $("status");
  pickList = $("pick-list");
  resultEl = $("result");
  certEl = $("certificate");
}

const cache = new Map(); // address(lowercase) -> { at, pairs }

/* ---------------- API ---------------- */

async function dexFetch(path) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(API_BASE + path, { signal: ctrl.signal });
    if (!res.ok) throw new Error("HTTP " + res.status);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchPairsByToken(address) {
  const key = address.toLowerCase();
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.pairs;
  const data = await dexFetch("/latest/dex/tokens/" + encodeURIComponent(address));
  const pairs = Array.isArray(data.pairs) ? data.pairs : [];
  cache.set(key, { at: Date.now(), pairs });
  return pairs;
}

async function searchTokens(query) {
  const data = await dexFetch("/latest/dex/search?q=" + encodeURIComponent(query));
  return Array.isArray(data.pairs) ? data.pairs : [];
}

/* ---------------- Verdict (pure — testable) ---------------- */

function num(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function bestPair(pairs, chainId) {
  const list = pairs.filter((p) => p && p.chainId);
  if (!list.length) return null;
  const onChain = list.filter((p) => p.chainId === chainId);
  const pool = onChain.length ? onChain : list;
  return pool.reduce((best, p) =>
    num(p?.liquidity?.usd) > num(best?.liquidity?.usd) ? p : best
  );
}

function autopsy(pair) {
  const liq = num(pair?.liquidity?.usd);
  const vol24 = num(pair?.volume?.h24);
  const tx = pair?.txns?.h24 || {};
  const buys = num(tx.buys);
  const sells = num(tx.sells);
  const change24 = num(pair?.priceChange?.h24);
  const createdAt = num(pair?.pairCreatedAt);
  const fresh = createdAt > 0 && Date.now() - createdAt < 24 * 3600 * 1000;

  let verdict, cause;
  if (vol24 === 0 && buys + sells === 0 && liq < 100) {
    verdict = "DEAD";
    cause = "No trades in 24h and liquidity under $100 — rigor mortis confirmed.";
  } else if (liq < 500 && vol24 > 1000) {
    verdict = "RUG SUSPECT";
    cause = "Volume without liquidity — someone may have pulled the floor.";
  } else if (liq < 1000 || vol24 < 100 || change24 <= -90) {
    verdict = "UNDEAD";
    cause = "Barely breathing — liquidity or volume nearly gone.";
  } else {
    verdict = "ALIVE";
    cause = "Still breathing — active trades and healthy liquidity.";
  }
  if (fresh) cause += " Fresh grave — pair is under 24h old, verdict may change fast.";
  return { verdict, cause, liq, vol24, buys, sells, change24, createdAt, fresh };
}

/* ---------------- Formatting ---------------- */

function fmtUsd(v) {
  if (v == null || !Number.isFinite(Number(v))) return "—";
  const n = Number(v);
  if (n === 0) return "$0";
  if (n < 0.01) return "$" + n.toPrecision(3);
  if (n >= 1000) return "$" + n.toLocaleString("en-US", { maximumFractionDigits: 0 });
  return "$" + n.toLocaleString("en-US", { maximumFractionDigits: 2 });
}

function fmtPrice(v) {
  if (v == null || !Number.isFinite(Number(v))) return "—";
  const n = Number(v);
  if (n === 0) return "$0";
  if (n < 0.01) return "$" + n.toPrecision(3);
  return "$" + n.toLocaleString("en-US", { maximumFractionDigits: 4 });
}

function fmtInt(v) {
  return Number(v || 0).toLocaleString("en-US");
}

function pairAge(createdAt) {
  if (!createdAt) return "—";
  const days = (Date.now() - createdAt) / 86400000;
  if (days < 1) return Math.max(1, Math.round(days * 24)) + "h";
  if (days < 30) return Math.round(days) + "d";
  if (days < 365) return Math.round(days / 30) + "mo";
  return (days / 365).toFixed(1) + "y";
}

function isEvmAddress(s) {
  return /^0x[a-fA-F0-9]{40}$/.test(s);
}
function isSolanaAddress(s) {
  return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s);
}

/* ---------------- Graveyard storage ---------------- */

function loadGraves() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function saveGraves(graves) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(graves));
  } catch {
    /* storage full or unavailable — the page still works, just forgets */
  }
}

function upsertGrave(tomb) {
  const graves = loadGraves();
  const i = graves.findIndex(
    (g) => g.address.toLowerCase() === tomb.address.toLowerCase()
  );
  if (i >= 0) graves[i] = tomb;
  else graves.unshift(tomb);
  saveGraves(graves.slice(0, 60));
  renderGraves();
}

/* ---------------- Rendering ---------------- */

function verdictClass(v) {
  return { ALIVE: "alive", UNDEAD: "undead", DEAD: "dead", "RUG SUSPECT": "rug" }[v] || "dead";
}

function setStatus(msg, isError) {
  statusEl.textContent = msg || "";
  statusEl.classList.toggle("error", !!isError);
}

function showPickList(pairs) {
  const seen = new Map();
  for (const p of pairs) {
    const addr = p?.baseToken?.address;
    if (!addr || seen.has(addr.toLowerCase())) continue;
    seen.set(addr.toLowerCase(), p);
    if (seen.size >= 5) break;
  }
  if (!seen.size) {
    pickList.hidden = true;
    pickList.innerHTML = "";
    return;
  }
  pickList.innerHTML = "";
  for (const p of seen.values()) {
    const t = p.baseToken || {};
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = `${t.name || "?"} (${t.symbol || "?"}) — ${p.chainId} · liq ${fmtUsd(p?.liquidity?.usd)}`;
    btn.addEventListener("click", () => {
      pickList.hidden = true;
      pickList.innerHTML = "";
      input.value = t.address || "";
      checkToken(t.address);
    });
    pickList.appendChild(btn);
  }
  pickList.hidden = false;
  setStatus("Several souls answer to that name — pick one to dig up.");
}

function renderResult(pair, a) {
  const t = pair.baseToken || {};
  $("result-name").textContent = `${t.name || "Unknown token"} (${t.symbol || "?"})`;
  $("result-meta").textContent =
    `${pair.chainId} · ${t.address || ""} · pair ${pair.pairAddress || ""}`;
  const vEl = $("result-verdict");
  vEl.textContent = a.verdict === "RUG SUSPECT" ? "RUG SUSPECT ☠️" : a.verdict;
  vEl.className = "verdict " + verdictClass(a.verdict);
  $("result-cause").textContent = a.cause;
  $("result-numbers").innerHTML = [
    ["Price", fmtPrice(pair.priceUsd)],
    ["Liquidity", fmtUsd(a.liq)],
    ["24h volume", fmtUsd(a.vol24)],
    ["24h buys / sells", `${fmtInt(a.buys)} / ${fmtInt(a.sells)}`],
    ["24h change", `${a.change24 > 0 ? "+" : ""}${a.change24.toFixed(1)}%`],
    ["Pair age", pairAge(a.createdAt)],
  ]
    .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`)
    .join("");
  $("result-note").hidden = !a.fresh;
  $("result-note").textContent = a.fresh
    ? "Fresh grave — this pair is under 24h old."
    : "";
  resultEl.hidden = false;

  const certText =
    `DEATH CERTIFICATE — CRYPTO GRAVEYARD\n` +
    `Token: ${t.name || "?"} (${t.symbol || "?"}) on ${pair.chainId}\n` +
    `Address: ${t.address || "?"}\n` +
    `Verdict: ${a.verdict}\n` +
    `Cause of death: ${a.cause}\n` +
    `Price: ${fmtPrice(pair.priceUsd)} · Liquidity: ${fmtUsd(a.liq)} · 24h volume: ${fmtUsd(a.vol24)}\n` +
    `Examined: ${new Date().toLocaleString("en-GB")}\n` +
    `Verdict based on live DEX data from DexScreener — not a security audit.`;
  $("cert-body").textContent = certText;
  $("cert-date").textContent = "Examined: " + new Date().toLocaleDateString("en-GB", {
    day: "numeric", month: "long", year: "numeric",
  });
  $("share-x").href =
    "https://twitter.com/intent/tweet?text=" +
    encodeURIComponent(
      `I just buried $${t.symbol || "?"} in the Crypto Graveyard — verdict: ${a.verdict} ☠️`
    ) +
    "&url=" + encodeURIComponent(location.href);
  certEl.hidden = false;

  upsertGrave({
    address: t.address || "",
    chainId: pair.chainId,
    name: t.name || "?",
    symbol: t.symbol || "?",
    verdict: a.verdict,
    cause: a.cause,
    checkedAt: new Date().toISOString(),
  });
}

function renderGraves() {
  const graves = loadGraves();
  const box = $("graves");
  box.innerHTML = "";
  $("empty-grave").hidden = graves.length > 0;
  for (const g of graves) {
    const card = document.createElement("div");
    card.className = "grave";
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `Re-check ${g.name} (${g.symbol}), verdict ${g.verdict}`);
    const tag = verdictClass(g.verdict);
    if (g.verdict === "ALIVE") {
      card.innerHTML =
        `<div class="ghost"><div class="ghost-face">👻</div></div>` +
        `<div class="verdict-tag ${tag}">${g.verdict}</div>` +
        `<div class="sym">${escapeHtml(g.symbol)}</div>`;
    } else {
      card.innerHTML =
        `<div class="stone"><div class="rip">R.I.P.</div>` +
        `<div class="sym">${escapeHtml(g.symbol)}</div>` +
        `<div class="died">${escapeHtml(new Date(g.checkedAt).toLocaleDateString("en-GB"))}</div></div>` +
        `<div class="verdict-tag ${tag}">${g.verdict}</div>`;
    }
    const exhume = document.createElement("button");
    exhume.type = "button";
    exhume.className = "exhume";
    exhume.textContent = "exhume ✝";
    exhume.addEventListener("click", (e) => {
      e.stopPropagation();
      saveGraves(loadGraves().filter(
        (x) => x.address.toLowerCase() !== g.address.toLowerCase()
      ));
      renderGraves();
    });
    card.appendChild(exhume);
    const recheck = () => {
      input.value = g.address;
      chainSelect.value = g.chainId || "bsc";
      checkToken(g.address);
      resultEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    };
    card.addEventListener("click", (e) => {
      if (e.target === exhume) return;
      recheck();
    });
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); recheck(); }
    });
    box.appendChild(card);
  }
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );
}

/* ---------------- Main flow ---------------- */

async function checkToken(address) {
  setStatus("Digging… 🪦");
  digBtn.disabled = true;
  try {
    const pairs = await fetchPairsByToken(address);
    if (!pairs.length) {
      resultEl.hidden = true;
      certEl.hidden = true;
      setStatus("No grave found — this token has no trading pair on any tracked DEX. Try another address.", true);
      return;
    }
    const pair = bestPair(pairs, chainSelect.value);
    if (!pair) {
      setStatus("No grave found on that chain. Try another address.", true);
      return;
    }
    renderResult(pair, autopsy(pair));
    setStatus(`Verdict: ${autopsy(pair).verdict}. Buried in the graveyard below.`);
  } catch (err) {
    resultEl.hidden = true;
    certEl.hidden = true;
    setStatus("The graveyard gates are jammed — network error or rate limit. Try again in a few seconds.", true);
  } finally {
    digBtn.disabled = false;
  }
}

/* Browser wiring — skipped when loaded in Node for tests. */
if (isBrowser) {
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const q = input.value.trim();
  if (!q) {
    setStatus("Type a contract address, a name, or a symbol first.", true);
    return;
  }
  pickList.hidden = true;
  pickList.innerHTML = "";
  if (isEvmAddress(q) || isSolanaAddress(q)) {
    await checkToken(q);
    return;
  }
  setStatus("Searching the graveyard… 🔍");
  digBtn.disabled = true;
  try {
    const pairs = await searchTokens(q);
    if (!pairs.length) {
      setStatus(`No grave found for "${q}". Try a contract address instead.`, true);
      return;
    }
    showPickList(pairs);
  } catch {
    setStatus("The graveyard gates are jammed — network error or rate limit. Try again in a few seconds.", true);
  } finally {
    digBtn.disabled = false;
  }
});

$("copy-cert").addEventListener("click", async () => {
  const text = $("cert-body").textContent;
  try {
    await navigator.clipboard.writeText(text);
    $("copy-msg").textContent = "Certificate copied. 🪦";
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); $("copy-msg").textContent = "Certificate copied. 🪦"; }
    catch { $("copy-msg").textContent = "Copy failed — select the text manually."; }
    document.body.removeChild(ta);
  }
});

renderGraves();
} /* end isBrowser */

/* Node test export (harmless in the browser) */
if (typeof module !== "undefined" && module.exports) {
  module.exports = { autopsy, bestPair, fmtUsd, fmtPrice };
}
