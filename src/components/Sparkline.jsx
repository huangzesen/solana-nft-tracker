import { lamportsToSol } from '../api/format.js';

// Tiny inline SVG sparkline — recharts would be overkill for an 8x24 chart in a table row.
export default function Sparkline({ series, width = 84, height = 28 }) {
  if (!series || series.length < 2) {
    return <div className="text-slate-600 text-xs font-mono">—</div>;
  }
  const values = series.map((p) => lamportsToSol(p.floor) ?? 0);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const stepX = width / (values.length - 1);
  const points = values
    .map((v, i) => `${(i * stepX).toFixed(2)},${(height - ((v - min) / range) * height).toFixed(2)}`)
    .join(' ');

  const trendUp = values[values.length - 1] >= values[0];
  const stroke = trendUp ? '#14F195' : '#FF5577';

  return (
    <svg width={width} height={height} className="overflow-visible">
      <polyline fill="none" stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" points={points} />
      <circle
        cx={(values.length - 1) * stepX}
        cy={height - ((values[values.length - 1] - min) / range) * height}
        r="2"
        fill={stroke}
      />
    </svg>
  );
}
