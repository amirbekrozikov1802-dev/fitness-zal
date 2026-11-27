import React from 'react';
import type { ExerciseLogEntry } from '@/types/models';
import { formatShortDateUz } from '@/utils/format';

interface ProgressChartProps {
  entries: ExerciseLogEntry[];
}

export const ProgressChart: React.FC<ProgressChartProps> = ({ entries }) => {
  if (entries.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 p-6 text-center text-xs text-zinc-500">
        Grafik ko‘rinishi uchun kamida 1 ta mashq natijasini qo‘shing.
      </div>
    );
  }

  const sorted = [...entries].sort(
    (a, b) => new Date(a.dateISO).getTime() - new Date(b.dateISO).getTime(),
  );

  const width = 320;
  const height = 130;
  const padX = 24;
  const padY = 22;

  const weights = sorted.map((e) => e.weightKg);
  const minW = Math.min(...weights);
  const maxW = Math.max(...weights);
  const span = Math.max(5, maxW - minW);

  const points = sorted.map((entry, idx) => {
    const x =
      sorted.length === 1
        ? width / 2
        : padX + (idx / (sorted.length - 1)) * (width - padX * 2);
    const y =
      height -
      padY -
      ((entry.weightKg - minW) / span) * (height - padY * 2);
    return { x, y, entry };
  });

  const polyline = points.map((p) => `${p.x},${p.y}`).join(' ');
  const first = sorted[0].weightKg;
  const last = sorted[sorted.length - 1].weightKg;
  const delta = last - first;

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-3.5 shadow-sm">
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="font-bold text-zinc-900">O‘sish dinamikasi (kg)</span>
        <span
          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
            delta >= 0
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-rose-50 text-rose-700'
          }`}
        >
          {delta >= 0 ? `+${delta} kg` : `${delta} kg`}
        </span>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full overflow-visible">
        <line
          x1={padX}
          y1={height - padY}
          x2={width - padX}
          y2={height - padY}
          stroke="#e4e4e7"
          strokeWidth="1"
        />
        {points.length > 1 && (
          <polyline
            fill="none"
            stroke="#16a34a"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polyline}
          />
        )}
        {points.map((p) => (
          <g key={p.entry.id}>
            <circle
              cx={p.x}
              cy={p.y}
              r="5"
              fill="#ffffff"
              stroke="#16a34a"
              strokeWidth="3"
            />
            <text
              x={p.x}
              y={p.y - 10}
              textAnchor="middle"
              className="fill-zinc-800 text-[10px] font-bold"
            >
              {p.entry.weightKg}kg
            </text>
            <text
              x={p.x}
              y={height - 5}
              textAnchor="middle"
              className="fill-zinc-400 text-[9px]"
            >
              {formatShortDateUz(p.entry.dateISO)}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};
