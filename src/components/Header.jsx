import { formatRelative } from '../api/format.js';
import { useEffect, useState } from 'react';

export default function Header({ status, lastUpdated, onRefresh }) {
  // Re-render the "Xs ago" label every second without forcing parent updates.
  const [, tick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const busy = status === 'loading' || status === 'refreshing';

  return (
    <header className="border-b border-white/5 bg-ink-950/70 backdrop-blur sticky top-0 z-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-accent-purple to-accent-green grid place-items-center text-ink-950 font-extrabold shadow-glow">
            S
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight">
              Solana <span className="text-gradient">NFT Tracker</span>
            </h1>
            <p className="text-xs text-slate-400 font-mono">
              live floor prices · Magic Eden
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-400">
          <div className="hidden sm:flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                status === 'error'
                  ? 'bg-red-500'
                  : busy
                  ? 'bg-amber-400 animate-pulse'
                  : 'bg-accent-green'
              }`}
            />
            <span className="font-mono">
              {status === 'error' ? 'error' : busy ? 'updating' : `updated ${formatRelative(lastUpdated)}`}
            </span>
          </div>
          <button
            onClick={onRefresh}
            disabled={busy}
            className="px-3 py-1.5 rounded-lg border border-white/10 hover:border-white/30 hover:bg-white/5 transition disabled:opacity-50 disabled:cursor-not-allowed font-mono"
          >
            {busy ? '…' : 'refresh'}
          </button>
        </div>
      </div>
    </header>
  );
}
