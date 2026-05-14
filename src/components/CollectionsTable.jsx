import Sparkline from './Sparkline.jsx';
import { formatNumber, formatSol, formatSolDecimal } from '../api/format.js';

const COLS = [
  { key: 'rank', label: '#', className: 'w-10 text-right text-slate-500' },
  { key: 'name', label: 'Collection', className: 'min-w-[200px]' },
  { key: 'floor', label: 'Floor', className: 'text-right' },
  { key: 'volume', label: 'Volume (all)', className: 'text-right hidden sm:table-cell' },
  { key: 'avg', label: 'Avg 24h', className: 'text-right hidden md:table-cell' },
  { key: 'listed', label: 'Listed', className: 'text-right hidden lg:table-cell' },
  { key: 'trend', label: 'Trend', className: 'text-right hidden md:table-cell' },
];

export default function CollectionsTable({ collections, history, selected, onSelect }) {
  if (collections.length === 0) {
    return (
      <div className="surface rounded-2xl p-8 text-center text-slate-500 font-mono">
        loading collections…
      </div>
    );
  }

  return (
    <div className="surface rounded-2xl overflow-hidden">
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs uppercase tracking-wider text-slate-400 font-mono border-b border-white/5">
              {COLS.map((c) => (
                <th key={c.key} className={`px-4 py-3 font-medium text-left ${c.className ?? ''}`}>
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {collections.map((c, i) => {
              const isSel = selected === c.symbol;
              return (
                <tr
                  key={c.symbol}
                  onClick={() => onSelect?.(c.symbol)}
                  className={`border-b border-white/5 last:border-0 cursor-pointer transition ${
                    isSel ? 'bg-accent-purple/10' : 'hover:bg-white/[0.03]'
                  }`}
                >
                  <td className="px-4 py-3 text-right text-slate-500 font-mono">{i + 1}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={c.image}
                        alt=""
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.visibility = 'hidden';
                        }}
                        className="h-9 w-9 rounded-lg object-cover bg-ink-700"
                      />
                      <div className="min-w-0">
                        <div className="font-medium truncate max-w-[260px]">{c.name}</div>
                        <div className="text-xs text-slate-500 font-mono truncate max-w-[260px]">{c.symbol}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-semibold text-accent-green">
                    {formatSol(c.floorPrice)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-slate-300 hidden sm:table-cell">
                    {formatSolDecimal(c.volumeAll)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-slate-300 hidden md:table-cell">
                    {formatSol(c.avgPrice24hr)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-slate-300 hidden lg:table-cell">
                    {formatNumber(c.listedCount)}
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <div className="flex justify-end">
                      <Sparkline series={history[c.symbol]} />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
