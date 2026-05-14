#!/usr/bin/env bash
# One-shot GitHub Pages deploy via the `gh-pages` branch.
# Requires: a git remote named `origin` pointing at the GitHub repo, and `npm install` already run.
set -euo pipefail

cd "$(dirname "$0")/.."

REPO_NAME="${REPO_NAME:-solana-nft-tracker}"
echo "→ building with base=/${REPO_NAME}/"
VITE_BASE="/${REPO_NAME}/" npm run build

# SPA fallback so deep links don't 404 on Pages.
cp dist/index.html dist/404.html
# Pages disables Jekyll only if .nojekyll exists at the root of the published branch.
touch dist/.nojekyll

echo "→ publishing dist/ to gh-pages branch"
npx --yes gh-pages -d dist -b gh-pages -m "deploy: $(date -u +%Y-%m-%dT%H:%M:%SZ)"

echo "✓ deployed. Enable Pages in repo settings → Pages → Branch: gh-pages / root."
