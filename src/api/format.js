import { LAMPORTS_PER_SOL } from './magicEden.js';

export function lamportsToSol(lamports) {
  if (lamports == null || Number.isNaN(Number(lamports))) return null;
  return Number(lamports) / LAMPORTS_PER_SOL;
}

export function formatSol(lamports, { digits } = {}) {
  const sol = lamportsToSol(lamports);
  if (sol == null) return '—';
  if (sol === 0) return '0 ◎';
  const d = digits ?? (sol >= 100 ? 0 : sol >= 1 ? 2 : 4);
  return `${sol.toLocaleString(undefined, { maximumFractionDigits: d, minimumFractionDigits: Math.min(d, 2) })} ◎`;
}

// `volumeAll` from popular_collections is already in SOL (decimal), not lamports.
export function formatSolDecimal(value, { digits = 1 } = {}) {
  if (value == null || Number.isNaN(Number(value))) return '—';
  const v = Number(value);
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(2)}M ◎`;
  if (v >= 1_000) return `${(v / 1_000).toFixed(2)}K ◎`;
  return `${v.toLocaleString(undefined, { maximumFractionDigits: digits })} ◎`;
}

export function formatNumber(n) {
  if (n == null || Number.isNaN(Number(n))) return '—';
  return Number(n).toLocaleString();
}

export function formatRelative(ts) {
  if (!ts) return '—';
  const diff = Math.max(0, Date.now() - ts);
  const s = Math.floor(diff / 1000);
  if (s < 5) return 'just now';
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  return `${h}h ago`;
}
