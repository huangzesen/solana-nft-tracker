import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchPopularCollections, hydrateStats } from '../api/magicEden.js';

const REFRESH_MS = 60_000;
const HISTORY_CAP = 30; // up to 30 snapshots = ~30 minutes of trend data at 60s refresh

export function useCollections({ timeRange = '1d', limit = 24 } = {}) {
  const [collections, setCollections] = useState([]);
  const [history, setHistory] = useState({}); // symbol -> [{t, floor}]
  const [status, setStatus] = useState('idle'); // idle | loading | refreshing | ready | error
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const abortRef = useRef(null);

  const recordHistory = useCallback((symbol, floorLamports) => {
    if (floorLamports == null) return;
    setHistory((prev) => {
      const series = prev[symbol] ? [...prev[symbol]] : [];
      series.push({ t: Date.now(), floor: Number(floorLamports) });
      if (series.length > HISTORY_CAP) series.shift();
      return { ...prev, [symbol]: series };
    });
  }, []);

  const load = useCallback(
    async ({ initial = false } = {}) => {
      abortRef.current?.abort();
      const ac = new AbortController();
      abortRef.current = ac;
      setStatus(initial ? 'loading' : 'refreshing');
      setError(null);
      try {
        const popular = await fetchPopularCollections({ timeRange, signal: ac.signal });
        const top = popular.slice(0, limit);
        // Seed the table immediately with popular-list data so the UI isn't blank
        // while detail stats hydrate sequentially.
        setCollections(top);
        for (const c of top) recordHistory(c.symbol, c.floorPrice);

        await hydrateStats(top, {
          signal: ac.signal,
          onProgress: (symbol, merged) => {
            setCollections((prev) => prev.map((c) => (c.symbol === symbol ? { ...c, ...merged } : c)));
            recordHistory(symbol, merged.floorPrice);
          },
        });
        if (!ac.signal.aborted) {
          setStatus('ready');
          setLastUpdated(Date.now());
        }
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message || String(err));
        setStatus('error');
      }
    },
    [timeRange, limit, recordHistory]
  );

  useEffect(() => {
    load({ initial: true });
    const id = setInterval(() => load({ initial: false }), REFRESH_MS);
    return () => {
      clearInterval(id);
      abortRef.current?.abort();
    };
  }, [load]);

  return { collections, history, status, error, lastUpdated, refresh: () => load({ initial: false }) };
}
