export default function StatCard({ label, value, sub, accent }) {
  return (
    <div className="surface rounded-2xl p-5">
      <div className="text-xs uppercase tracking-wider text-slate-400 font-mono">{label}</div>
      <div className={`mt-2 text-2xl sm:text-3xl font-bold ${accent ?? 'text-slate-100'}`}>
        {value}
      </div>
      {sub && <div className="mt-1 text-xs text-slate-500 font-mono">{sub}</div>}
    </div>
  );
}
