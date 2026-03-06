"use client";

import { useState } from "react";

export type FatigueSeries = {
  slug: string;
  points: { month: string; avgVote: number; count: number }[];
};

const COLORS = [
  "#8b5cf6",
  "#06b6d4",
  "#f59e0b",
  "#10b981",
  "#ef4444",
  "#ec4899",
  "#6366f1",
  "#84cc16",
  "#f97316",
  "#14b8a6",
];

const W = 640;
const H = 280;
const M = { top: 20, right: 20, bottom: 48, left: 52 };
const PW = W - M.left - M.right;
const PH = H - M.top - M.bottom;

function fmtMonth(ym: string) {
  const [y, m] = ym.split("-");
  const name = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][parseInt(m) - 1];
  return `${name} '${y.slice(2)}`;
}

export default function FlavorFatigue({ data }: { data: FatigueSeries[] }) {
  const [hovered, setHovered] = useState<{ slug: string; month: string; avgVote: number; count: number } | null>(null);

  if (!data.length) {
    return (
      <p className="text-zinc-500 text-sm text-center py-12">
        No vote data yet.
      </p>
    );
  }

  // Collect all months across all series, sorted
  const allMonths = Array.from(
    new Set(data.flatMap((s) => s.points.map((p) => p.month)))
  ).sort();

  const allVotes = data.flatMap((s) => s.points.map((p) => p.avgVote));
  const minY = Math.min(0, ...allVotes);
  const maxY = Math.max(...allVotes) * 1.15 || 1;

  const xScale = (i: number) =>
    M.left + (i / Math.max(allMonths.length - 1, 1)) * PW;
  const yScale = (v: number) =>
    M.top + PH - ((v - minY) / (maxY - minY)) * PH;

  // Y-axis ticks
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => {
    const v = minY + t * (maxY - minY);
    return { y: yScale(v), label: v.toFixed(1) };
  });

  // X-axis ticks: show at most 8 labels to avoid crowding
  const step = Math.ceil(allMonths.length / 8);
  const xTicks = allMonths
    .map((m, i) => ({ i, m }))
    .filter(({ i }) => i % step === 0 || i === allMonths.length - 1);

  return (
    <div className="space-y-3">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ maxHeight: 280 }}>
        {/* Zero line */}
        {minY < 0 && (
          <line
            x1={M.left}
            y1={yScale(0)}
            x2={M.left + PW}
            y2={yScale(0)}
            stroke="#3f3f46"
            strokeDasharray="4 3"
          />
        )}

        {/* Axes */}
        <line x1={M.left} y1={M.top} x2={M.left} y2={M.top + PH} stroke="#52525b" />
        <line x1={M.left} y1={M.top + PH} x2={M.left + PW} y2={M.top + PH} stroke="#52525b" />

        {/* Y ticks */}
        {yTicks.map((t) => (
          <g key={t.label}>
            <line x1={M.left - 4} y1={t.y} x2={M.left} y2={t.y} stroke="#52525b" />
            <text x={M.left - 8} y={t.y + 4} textAnchor="end" fill="#71717a" fontSize="10">
              {t.label}
            </text>
          </g>
        ))}

        {/* X ticks */}
        {xTicks.map(({ i, m }) => (
          <g key={m}>
            <line x1={xScale(i)} y1={M.top + PH} x2={xScale(i)} y2={M.top + PH + 4} stroke="#52525b" />
            <text
              x={xScale(i)}
              y={M.top + PH + 15}
              textAnchor="middle"
              fill="#71717a"
              fontSize="10"
            >
              {fmtMonth(m)}
            </text>
          </g>
        ))}

        {/* Axis labels */}
        <text
          x={M.left + PW / 2}
          y={H - 4}
          textAnchor="middle"
          fill="#71717a"
          fontSize="11"
        >
          Month
        </text>
        <text
          x={12}
          y={M.top + PH / 2}
          textAnchor="middle"
          fill="#71717a"
          fontSize="11"
          transform={`rotate(-90, 12, ${M.top + PH / 2})`}
        >
          Avg Vote
        </text>

        {/* Lines + dots */}
        {data.map((series, si) => {
          const color = COLORS[si % COLORS.length];
          const pts = series.points.map((p) => ({
            x: xScale(allMonths.indexOf(p.month)),
            y: yScale(p.avgVote),
            ...p,
          }));

          const pathD = pts.length > 1
            ? pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ")
            : null;

          return (
            <g key={series.slug}>
              {pathD && (
                <path
                  d={pathD}
                  fill="none"
                  stroke={color}
                  strokeWidth={2}
                  strokeOpacity={hovered && hovered.slug !== series.slug ? 0.2 : 0.85}
                />
              )}
              {pts.map((p) => (
                <circle
                  key={p.month}
                  cx={p.x}
                  cy={p.y}
                  r={hovered?.slug === series.slug && hovered?.month === p.month ? 5 : 3}
                  fill={color}
                  fillOpacity={hovered && hovered.slug !== series.slug ? 0.2 : 1}
                  style={{ cursor: "pointer" }}
                  onMouseEnter={() =>
                    setHovered({ slug: series.slug, month: p.month, avgVote: p.avgVote, count: p.count })
                  }
                  onMouseLeave={() => setHovered(null)}
                />
              ))}
            </g>
          );
        })}
      </svg>

      {/* Hover detail */}
      <div
        className={`transition-all duration-150 rounded-xl border px-4 py-3 text-sm grid grid-cols-4 gap-4 ${
          hovered
            ? "border-zinc-700 bg-zinc-900/80 opacity-100"
            : "border-transparent opacity-0 pointer-events-none"
        }`}
      >
        <div>
          <p className="text-zinc-500 text-xs">Flavor</p>
          <p className="text-white font-medium">{hovered?.slug ?? "-"}</p>
        </div>
        <div>
          <p className="text-zinc-500 text-xs">Month</p>
          <p className="text-white font-medium">{hovered ? fmtMonth(hovered.month) : "-"}</p>
        </div>
        <div>
          <p className="text-zinc-500 text-xs">Avg Vote</p>
          <p className="text-white font-medium">{hovered?.avgVote.toFixed(2) ?? "-"}</p>
        </div>
        <div>
          <p className="text-zinc-500 text-xs">Votes that month</p>
          <p className="text-white font-medium">{hovered?.count ?? "-"}</p>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 pt-1">
        {data.map((s, i) => (
          <span
            key={s.slug}
            className="flex items-center gap-1.5 text-xs text-zinc-400"
            onMouseEnter={() => setHovered(null)}
          >
            <span
              className="inline-block w-5 h-0.5 rounded-full"
              style={{ background: COLORS[i % COLORS.length] }}
            />
            {s.slug}
          </span>
        ))}
      </div>
    </div>
  );
}
