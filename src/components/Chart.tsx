import type { ChartSpec } from "@/game/types.ts";

export function BarChart({ chart }: { chart: ChartSpec }) {
  const max = Math.max(...chart.series.flatMap((series) => series.values), 1);
  const width = 320;
  const height = 180;
  const left = 28;
  const group = (width - left - 12) / chart.categories.length;
  return (
    <figure className="chart">
      <figcaption>
        <strong>{chart.title}</strong>
        <span>{chart.unit}</span>
      </figcaption>
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={chart.title}>
        {[0, 0.5, 1].map((tick) => {
          const y = 20 + (1 - tick) * 120;
          return <line key={tick} x1={left} x2={width - 8} y1={y} y2={y} className="grid" />;
        })}
        {chart.categories.map((category, index) => {
          const x = left + index * group;
          return (
            <g key={category}>
              {chart.series.map((series, seriesIndex) => {
                const value = series.values[index] ?? 0;
                const barWidth = 16;
                const barHeight = (value / max) * 120;
                const bx = x + 8 + seriesIndex * (barWidth + 4);
                const by = 140 - barHeight;
                return <rect key={series.name} x={bx} y={by} width={barWidth} height={barHeight} rx="3" className={seriesIndex === 0 ? "bar a" : "bar b"} />;
              })}
              <text x={x + group / 2} y="166" textAnchor="middle" className="axis">{category}</text>
            </g>
          );
        })}
      </svg>
      <div className="legend">
        {chart.series.map((series, index) => (
          <span key={series.name}><i className={index === 0 ? "swatch a" : "swatch b"} />{series.name}</span>
        ))}
      </div>
      <p className="chart-note">{chart.note}</p>
    </figure>
  );
}
