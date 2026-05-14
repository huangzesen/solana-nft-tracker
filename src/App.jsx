import { useMemo, useState } from 'react';
import Header from './components/Header.jsx';
import StatCard from './components/StatCard.jsx';
import CollectionsTable from './components/CollectionsTable.jsx';
import CollectionDetail from './components/CollectionDetail.jsx';
import { useCollections } from './hooks/useCollections.js';
import { formatSol, formatSolDecimal, lamportsToSol } from './api/format.js';

export default function App() {
  const { collections, history, status, error, lastUpdated, refresh } = useCollections({
    timeRange: '1d',
    limit: 24,
  });
  const [selected, setSelected] = useState(null);

  const selectedCollection = useMemo(
    () => collections.find((c) => c.symbol === selected) ?? collections[0],
    [collections, selected]
  );

  const aggregates = useMemo(() => {
    const withFloor = collections.filter((c) => c.floorPrice != null);
    const floors = withFloor.map((c) => lamportsToSol(c.floorPrice)).filter((v) => v != null);
    const median = (() => {
      if (floors.length === 0) return null;
      const sorted = [...floors].sort((a, b) => a - b);
      const m = Math.floor(sorted.length / 2);
      return sorted.length % 2 ? sorted[m] : (sorted[m - 1] + sorted[m]) / 2;
    })();
    const topVolume = [...collections]
      .filter((c) => c.volumeAll != null)
      .sort((a, b) => Number(b.volumeAll) - Number(a.volumeAll))[0];
    const topFloor = [...collections]
      .filter((c) => c.floorPrice != null)
      .sort((a, b) => Number(b.floorPrice) - Number(a.floorPrice))[0];
    return { count: collections.length, median, topVolume, topFloor };
  }, [collections]);

  return (
    <div className="min-h-full">
      <Header status={status} lastUpdated={lastUpdated} onRefresh={refresh} />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-10 space-y-6 sm:space-y-8">
        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 text-red-200 px-4 py-3 text-sm font-mono">
            failed to load: {error}
          </div>
        )}

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatCard
            label="Collections tracked"
            value={aggregates.count || '—'}
            sub="trending on Magic Eden"
          />
          <StatCard
            label="Median floor"
            value={aggregates.median != null ? `${aggregates.median.toLocaleString(undefined, { maximumFractionDigits: 2 })} ◎` : '—'}
            accent="text-accent-green"
            sub="across tracked set"
          />
          <StatCard
            label="Top floor"
            value={formatSol(aggregates.topFloor?.floorPrice)}
            sub={aggregates.topFloor?.name}
          />
          <StatCard
            label="Top volume (all)"
            value={formatSolDecimal(aggregates.topVolume?.volumeAll)}
            sub={aggregates.topVolume?.name}
          />
        </section>

        <section className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
          <div className="xl:col-span-2">
            <SectionTitle title="Top collections" hint="click a row for details" />
            <CollectionsTable
              collections={collections}
              history={history}
              selected={selectedCollection?.symbol}
              onSelect={setSelected}
            />
          </div>
          <div className="xl:col-span-1">
            <SectionTitle title="Collection detail" />
            <CollectionDetail
              collection={selectedCollection}
              series={selectedCollection ? history[selectedCollection.symbol] : null}
            />
          </div>
        </section>

        <footer className="pt-6 pb-12 text-xs text-slate-500 font-mono text-center">
          data: Magic Eden public API · refresh every 60s · floor prices in SOL (◎) ·{' '}
          <a
            href="https://github.com/"
            className="hover:text-slate-300 underline"
            target="_blank"
            rel="noreferrer noopener"
          >
            source
          </a>
        </footer>
      </main>
    </div>
  );
}

function SectionTitle({ title, hint }) {
  return (
    <div className="flex items-baseline justify-between mb-3">
      <h2 className="text-sm uppercase tracking-wider text-slate-400 font-mono">{title}</h2>
      {hint && <span className="text-xs text-slate-600 font-mono">{hint}</span>}
    </div>
  );
}
