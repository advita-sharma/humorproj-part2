"use client";

import { useState } from "react";

export type FlavorStat = {
  slug: string;
  captionCount: number;
  totalVotes: number;
  upvotes: number;
  downvotes: number;
  shareCount: number;
  avgLikes: number;
  avgVote: number;
  consistency: number;    // 0-1, higher = less variance
  formulaRate: number;    // 0-1, % starting with me/when/pov
  evergreenScore: number; // avgVote * consistency
  weightedScore: number;  // volume-normalized evergreen score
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

const W = 560;
const H = 320;
const M = { top: 30, right: 30, bottom: 52, left: 62 };
const PW = W - M.left - M.right;
const PH = H - M.top - M.bottom;

export default function EvergreenScatter({ data }: { data: FlavorStat[] }) {
  const [hovered, setHovered] = useState<FlavorStat | null>(null);

  if (!data.length) {
    return (
      <p className="text-zinc-500 text-sm text-center py-12">
        No vote data yet.
      </p>
    );
  }

  const maxX = Math.max(...data.map((d) => d.avgVote)) * 1.15 || 1;
  const maxCount = Math.max(...data.map((d) => d.captionCount)) || 1;

  const cx = (v: number) => M.left + (v / maxX) * PW;
  const cy = (v: number) => M.top + PH - v * PH; // consistency 0–1
  const r = (v: number) => 8 + (v / maxCount) * 14;

  // Quadrant midpoints
  const midX = M.left + PW * 0.5;
  const midY = M.top + PH * 0.5;

  // Axis ticks
  const xTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
    x: M.left + t * PW,
    label: ((t * maxX) as number).toFixed(1),
  }));
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
    y: M.top + PH - t * PH,
    label: (t * 100).toFixed(0) + "%",
  }));

  return (
    <div className="space-y-3">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        style={{ maxHeight: 320 }}
      >
        {/* Quadrant backgrounds */}
        <rect
          x={midX}
          y={M.top}
          width={PW - (midX - M.left)}
          height={midY - M.top}
          fill="#10b981"
          fillOpacity={0.06}
        />
        <rect
          x={M.left}
          y={M.top}
          width={midX - M.left}
          height={midY - M.top}
          fill="#6366f1"
          fillOpacity={0.04}
        />
        <rect
          x={midX}
          y={midY}
          width={PW - (midX - M.left)}
          height={M.top + PH - midY}
          fill="#f59e0b"
          fillOpacity={0.05}
        />
        <rect
          x={M.left}
          y={midY}
          width={midX - M.left}
          height={M.top + PH - midY}
          fill="#ef4444"
          fillOpacity={0.04}
        />

        {/* Quadrant dividers */}
        <line
          x1={midX}
          y1={M.top}
          x2={midX}
          y2={M.top + PH}
          stroke="#3f3f46"
          strokeDasharray="4 3"
        />
        <line
          x1={M.left}
          y1={midY}
          x2={M.left + PW}
          y2={midY}
          stroke="#3f3f46"
          strokeDasharray="4 3"
        />

        {/* Quadrant labels */}
        <text
          x={M.left + PW - 4}
          y={M.top + 14}
          textAnchor="end"
          fill="#10b981"
          fontSize="10"
          fontWeight="600"
        >
          EVERGREEN
        </text>
        <text
          x={M.left + 4}
          y={M.top + 14}
          textAnchor="start"
          fill="#6366f1"
          fontSize="10"
        >
          reliably low
        </text>
        <text
          x={M.left + PW - 4}
          y={M.top + PH - 6}
          textAnchor="end"
          fill="#f59e0b"
          fontSize="10"
        >
          volatile hit
        </text>
        <text
          x={M.left + 4}
          y={M.top + PH - 6}
          textAnchor="start"
          fill="#ef4444"
          fontSize="10"
        >
          miss &amp; miss
        </text>

        {/* Axes */}
        <line
          x1={M.left}
          y1={M.top + PH}
          x2={M.left + PW}
          y2={M.top + PH}
          stroke="#52525b"
        />
        <line
          x1={M.left}
          y1={M.top}
          x2={M.left}
          y2={M.top + PH}
          stroke="#52525b"
        />

        {/* X ticks */}
        {xTicks.map((t) => (
          <g key={t.label}>
            <line
              x1={t.x}
              y1={M.top + PH}
              x2={t.x}
              y2={M.top + PH + 4}
              stroke="#52525b"
            />
            <text
              x={t.x}
              y={M.top + PH + 14}
              textAnchor="middle"
              fill="#71717a"
              fontSize="10"
            >
              {t.label}
            </text>
          </g>
        ))}

        {/* Y ticks */}
        {yTicks.map((t) => (
          <g key={t.label}>
            <line
              x1={M.left - 4}
              y1={t.y}
              x2={M.left}
              y2={t.y}
              stroke="#52525b"
            />
            <text
              x={M.left - 8}
              y={t.y + 4}
              textAnchor="end"
              fill="#71717a"
              fontSize="10"
            >
              {t.label}
            </text>
          </g>
        ))}

        {/* Axis labels */}
        <text
          x={M.left + PW / 2}
          y={H - 6}
          textAnchor="middle"
          fill="#71717a"
          fontSize="11"
        >
          Avg Vote Score
        </text>
        <text
          x={12}
          y={M.top + PH / 2}
          textAnchor="middle"
          fill="#71717a"
          fontSize="11"
          transform={`rotate(-90, 12, ${M.top + PH / 2})`}
        >
          Consistency
        </text>

        {/* Data points */}
        {data.map((d, i) => {
          const dotR = r(d.captionCount);
          const isHovered = hovered?.slug === d.slug;
          return (
            <g
              key={d.slug}
              onMouseEnter={() => setHovered(d)}
              onMouseLeave={() => setHovered(null)}
              style={{ cursor: "pointer" }}
            >
              <circle
                cx={cx(d.avgVote)}
                cy={cy(d.consistency)}
                r={dotR}
                fill={COLORS[i % COLORS.length]}
                fillOpacity={isHovered ? 1 : 0.75}
                stroke={isHovered ? "white" : "transparent"}
                strokeWidth={2}
              />
              <text
                x={cx(d.avgVote)}
                y={cy(d.consistency) - dotR - 4}
                textAnchor="middle"
                fill="#a1a1aa"
                fontSize="9"
              >
                {d.slug.slice(0, 6)}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Hover detail */}
      <div
        className={`transition-all duration-150 rounded-xl border px-4 py-3 text-sm grid grid-cols-4 gap-x-4 gap-y-3 ${
          hovered
            ? "border-zinc-700 bg-zinc-900/80 opacity-100"
            : "border-transparent opacity-0 pointer-events-none"
        }`}
      >
        <div>
          <p className="text-zinc-500 text-xs">Flavor</p>
          <p className="text-white font-medium truncate">{hovered?.slug ?? "-"}</p>
        </div>
        <div>
          <p className="text-zinc-500 text-xs">Avg Vote</p>
          <p className="text-white font-medium">{hovered?.avgVote.toFixed(2) ?? "-"}</p>
        </div>
        <div>
          <p className="text-zinc-500 text-xs">Consistency</p>
          <p className="text-white font-medium">
            {hovered ? (hovered.consistency * 100).toFixed(0) + "%" : "-"}
          </p>
        </div>
        <div>
          <p className="text-zinc-500 text-xs">Weighted Score</p>
          <p className="text-white font-medium">{hovered?.weightedScore.toFixed(3) ?? "-"}</p>
        </div>
        <div>
          <p className="text-zinc-500 text-xs">Captions</p>
          <p className="text-white font-medium">{hovered?.captionCount ?? "-"}</p>
        </div>
        <div>
          <p className="text-zinc-500 text-xs">Upvotes</p>
          <p className="text-emerald-400 font-medium">{hovered?.upvotes ?? "-"}</p>
        </div>
        <div>
          <p className="text-zinc-500 text-xs">Downvotes</p>
          <p className="text-red-400 font-medium">{hovered?.downvotes ?? "-"}</p>
        </div>
        <div>
          <p className="text-zinc-500 text-xs">Avg Likes</p>
          <p className="text-white font-medium">{hovered?.avgLikes.toFixed(1) ?? "-"}</p>
        </div>
        <div>
          <p className="text-zinc-500 text-xs">Total Votes</p>
          <p className="text-white font-medium">{hovered?.totalVotes ?? "-"}</p>
        </div>
        <div>
          <p className="text-zinc-500 text-xs">Shares</p>
          <p className="text-white font-medium">{hovered?.shareCount ?? "-"}</p>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-2 pt-1">
        {data.map((d, i) => (
          <span
            key={d.slug}
            className="flex items-center gap-1.5 text-xs text-zinc-400"
          >
            <span
              className="inline-block w-2.5 h-2.5 rounded-full"
              style={{ background: COLORS[i % COLORS.length] }}
            />
            {d.slug}
          </span>
        ))}
      </div>
    </div>
  );
}