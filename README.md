# Solana NFT Tracker

A single-page web app that tracks live floor prices, 24-hour activity, and
session-level price trends for top Solana NFT collections, sourced from the
public Magic Eden v2 API.

The app is a static SPA — no backend, no API keys, no database — and deploys
to GitHub Pages with a single command.

## Features

- **Top collections table.** Trending Solana collections ranked by Magic Eden's
  popularity model, hydrated with live floor price, 24h average sale price,
  listed count, and lifetime volume.
- **Aggregate stat cards.** Median floor across the tracked set, top floor, and
  top all-time volume collection at a glance.
- **Per-collection detail pane.** Click any row to see a larger floor-price
  trend chart, key stats, and a direct link to the collection on Magic Eden.
- **Live session sparklines.** Each row gets an inline SVG sparkline that
  builds up over the session as new snapshots come in.
- **Auto-refresh every 60 seconds.** Manual refresh button included; in-flight
  requests are aborted on the next refresh to avoid racing against Magic Eden's
  rate limit.
- **Responsive dark UI.** Tailwind-based design with a Solana-flavored
  gradient accent, mono-typeset numeric data, and graceful column hiding on
  narrow viewports.

## Stack

- **Vite** for the build and dev server
- **React 18** for the UI
- **TailwindCSS** for styling
- **Recharts** for the detail-pane trend chart
- **Magic Eden v2 public API** (`api-mainnet.magiceden.dev`) — no auth required

## Project layout

```
src/
  api/
    magicEden.js     # fetchers + sequential rate-limited hydration
    format.js        # lamport→SOL conversion, number formatting
  hooks/
    useCollections.js # top-level data hook (fetch, refresh, history capture)
  components/
    Header.jsx
    StatCard.jsx
    Sparkline.jsx
    CollectionsTable.jsx
    CollectionDetail.jsx
  App.jsx
  main.jsx
  index.css
scripts/
  deploy.sh          # one-shot gh-pages deploy
.github/workflows/
  deploy.yml         # CI deploy on push to main
```

## How it works

1. On mount and every 60 seconds, the app calls
   `GET /v2/marketplace/popular_collections?timeRange=1d` to get the trending
   set. Results are deduped by `symbol` (Magic Eden's response occasionally
   contains duplicates).
2. The table renders immediately with floor prices from the popular-collections
   payload so the UI is not blank during hydration.
3. For each collection (up to 24), the app then sequentially calls
   `GET /v2/collections/{symbol}/stats` with a small delay between requests to
   stay below Magic Eden's rate limit. Detail stats (`listedCount`,
   `avgPrice24hr`) stream into the table row by row.
4. Every floor-price snapshot is appended to an in-memory history map
   (capped at 30 points per collection) which feeds the row sparklines and
   the detail-pane chart.
5. Each refresh aborts any still-running hydration loop via an
   `AbortController` so refreshes never overlap.

All floor prices and average prices come from Magic Eden as **lamports**
(1 SOL = 10⁹ lamports) and are converted client-side. Lifetime volume comes
back already denominated in SOL.

## Local development

```bash
npm install
npm run dev
```

The dev server runs at <http://localhost:5173/> with the base path `/` (Vite
serves locally at the root regardless of the GitHub Pages base).

To preview a production build locally:

```bash
npm run build
npm run preview
```

## Deployment to GitHub Pages

Two options — pick one.

### Option A — automatic, via GitHub Actions (recommended)

1. Push this directory to a GitHub repo named `solana-nft-tracker`
   (or anything else — the workflow picks up the name automatically).
2. In repo **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Push to `main`. The `.github/workflows/deploy.yml` workflow builds the site
   with `VITE_BASE=/<repo>/` and publishes via `actions/deploy-pages`.

The live URL appears at the top of the workflow run summary.

### Option B — manual, via `npm run deploy`

```bash
npm install
npm run deploy
```

This builds with `VITE_BASE=/solana-nft-tracker/` and pushes `dist/` to a
`gh-pages` branch using the `gh-pages` package. Then in repo
**Settings → Pages**, set **Source** to **Deploy from a branch**, and pick
`gh-pages` / `/ (root)`.

If your repo name differs from `solana-nft-tracker`, run:

```bash
REPO_NAME=my-repo-name npm run deploy
```

The deploy script also copies `index.html` to `404.html` so deep links don't
404 on Pages, and creates a `.nojekyll` file to prevent Pages from running
Jekyll over the build output.

## Notes & caveats

- The Magic Eden public API is rate-limited (~120 req/min). The app fetches
  detail stats sequentially with a ~180ms delay to stay well within budget.
  If you raise `limit` above ~30 in `useCollections({ limit })` you may start
  seeing transient 429s — the app tolerates them by falling back to the
  popular-list floor value.
- Floor-price history is session-only — it lives in component state. Reloads
  start the trend over. Persisting to `localStorage` would be a 10-line change
  if you want trends to survive refreshes.
- The data source is Magic Eden only. Floors on Tensor or other Solana
  marketplaces may differ.

## License

MIT.
