// Magic Eden v2 (public, no auth). Rate-limited to ~120 req/min, so we throttle.
const BASE = 'https://api-mainnet.magiceden.dev/v2';

export const LAMPORTS_PER_SOL = 1_000_000_000;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchJson(path, { signal } = {}) {
  const res = await fetch(`${BASE}${path}`, { signal });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`ME ${res.status} on ${path}: ${body.slice(0, 200)}`);
  }
  return res.json();
}

// Dedupe by symbol, preserving first occurrence (ME's popular list has dupes).
function dedupe(list) {
  const seen = new Set();
  const out = [];
  for (const c of list) {
    if (!c?.symbol || seen.has(c.symbol)) continue;
    seen.add(c.symbol);
    out.push(c);
  }
  return out;
}

export async function fetchPopularCollections({ timeRange = '1d', signal } = {}) {
  const raw = await fetchJson(`/marketplace/popular_collections?timeRange=${timeRange}`, { signal });
  return dedupe(Array.isArray(raw) ? raw : []);
}

export async function fetchCollectionStats(symbol, { signal } = {}) {
  return fetchJson(`/collections/${encodeURIComponent(symbol)}/stats`, { signal });
}

export async function fetchCollectionInfo(symbol, { signal } = {}) {
  return fetchJson(`/collections/${encodeURIComponent(symbol)}`, { signal });
}

// Sequentially hydrate detail stats with a small delay to stay under ME's rate limit.
// Calls onProgress(symbol, merged) as each completes so the UI can stream results in.
export async function hydrateStats(collections, { signal, onProgress, delayMs = 180 } = {}) {
  const enriched = [];
  for (const c of collections) {
    if (signal?.aborted) break;
    try {
      const stats = await fetchCollectionStats(c.symbol, { signal });
      const merged = { ...c, ...stats };
      enriched.push(merged);
      onProgress?.(c.symbol, merged);
    } catch (err) {
      if (err.name === 'AbortError') break;
      // 429s and transient errors: keep the popular-list floor as fallback.
      enriched.push(c);
      onProgress?.(c.symbol, c);
    }
    await sleep(delayMs);
  }
  return enriched;
}
