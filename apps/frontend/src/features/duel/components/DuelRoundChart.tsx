import type { DetailsChart } from "../chart/detailsChart.ts";
import { DuelCaption } from "./DuelCaption.tsx";
import { DuelWpmCurve } from "./DuelWpmCurve.tsx";

interface DuelRoundChartProps {
  /** What the chart spans: a Round, or the whole Duel. */
  caption: string;
  chart: DetailsChart;
}

export function DuelRoundChart({ caption, chart }: DuelRoundChartProps) {
  const { plot } = chart;

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <DuelCaption>WPM · {caption}</DuelCaption>
      {/* A fixed height, whatever the width of its column, so the band below never moves. */}
      <svg
        role="img"
        aria-label={chart.label}
        viewBox="0 0 520 120"
        className="h-30 w-full max-w-130 font-mono text-xs font-bold"
      >
        <g className="fill-ink-subtle">
          {chart.gridlines.map(({ wpm, y }) => (
            <g key={wpm}>
              <line
                x1={plot.left}
                y1={plot.top + y}
                x2={plot.left + plot.width}
                y2={plot.top + y}
                strokeWidth={2}
                className="stroke-key-face"
              />
              <text x={plot.left - 8} y={plot.top + y} dominantBaseline="middle" textAnchor="end">
                {wpm}
              </text>
            </g>
          ))}
          {chart.times.map(({ second, x }) => (
            <text key={second} x={plot.left + x} y={chart.timeLabelY} textAnchor="middle">
              {second}s
            </text>
          ))}
          {chart.rounds.map(({ label, x }) => (
            <text key={label} x={plot.left + x} y={chart.timeLabelY} textAnchor="middle">
              {label}
            </text>
          ))}
          {chart.dividers.map((x) => (
            <line
              key={x}
              x1={plot.left + x}
              y1={plot.top}
              x2={plot.left + x}
              y2={plot.top + plot.height}
              strokeWidth={2}
              className="stroke-key-face"
            />
          ))}
        </g>
        <g transform={`translate(${plot.left} ${plot.top})`}>
          {chart.curves.map((curve) => (
            <DuelWpmCurve key={curve.className} curve={curve} />
          ))}
        </g>
      </svg>
    </div>
  );
}
