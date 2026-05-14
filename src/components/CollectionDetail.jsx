import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { formatNumber, formatSol, formatSolDecimal, lamportsToSol } from '../api/format.js';

export default function CollectionDetail({ collection, series }) {
  if (!collection) {
    return (
      <div className="surface rounded-2xl p-6 h-full grid place-items-center text-slate-500 font-mono text-sm">
        select a collection to see details
      </div>
    );
  }

  const data = (series ?? []).map((p) => ({
    time: new Date(p.t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    floor: lamportsToSol(p.floor),
  }));

  return (
    <div className="surface rounded-2xl p-5 h-full flex flex-col">
      <div className="flex items-start gap-3">
        <img
          src={collection.image}
          alt=""
          onError={(e) => {
            e.currentTarget.style.visibility = 'hidden';
          }}
          className="h-14 w-14 rounded-xl object-cover bg-ink-700 flex-shrink-0"
        />
        <div className="min-w-0">
          <h2 className="font-bold text-lg truncate">{collection.name}</h2>
          <p className="text-xs text-slate-500 font-mono truncate">{collection.symbol}</p>
          <a
            href={`https://magiceden.io/marketplace/${collection.symbol}`}
            target="_blank"
            rel="noreferrer noopener"
            className="text-xs text-accent-cyan hover:underline font-mono"
          >
            view on Magic Eden ↗
          </a>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mt-5">
        <Stat label="Floor" value={formatSol(collection.floorPrice)} accent="text-accent-green" />
        <Stat label="Avg 24h" value={formatSol(collection.avgPrice24hr)} />
        <Stat label="Listed" value={formatNumber(collection.listedCount)} />
        <Stat label="Volume (all)" value={formatSolDecimal(collection.volumeAll)} />
      </div>

      <div className="mt-5 flex-1 min-h-[200px]">
        <div className="text-xs uppercase tracking-wider text-slate-400 font-mono mb-2">
          Floor trend (session)
        </div>
        {data.length < 2 ? (
          <div className="h-full min-h-[180px] grid place-items-center text-slate-600 text-xs font-mono">
            collecting datapoints…
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="time" tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
              <YAxis
                tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                axisLine={false}
                tickLine={false}
                width={48}
                tickFormatter={(v) => `${v}◎`}
                domain={['dataMin', 'dataMax']}
              />
              <Tooltip
                contentStyle={{
                  background: '#10101f',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 8,
                  fontSize: 12,
                  fontFamily: 'JetBrains Mono',
                }}
                labelStyle={{ color: '#94a3b8' }}
                formatter={(v) => [`${v} ◎`, 'floor']}
              />
              <Line type="monotone" dataKey="floor" stroke="#14F195" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, accent }) {
  return (
    <div className="rounded-xl bg-white/[0.02] border border-white/5 p-3">
      <div className="text-[10px] uppercase tracking-wider text-slate-500 font-mono">{label}</div>
      <div className={`mt-1 font-mono font-semibold ${accent ?? 'text-slate-100'}`}>{value}</div>
    </div>
  );
}
