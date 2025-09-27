"use client";

import { useMemo } from "react";
import type { StressPoint } from "../data/sample";

type Props = {
  title?: string;
  points: StressPoint[];
};

export default function StressGraph({ title = "Stress Graph", points }: Props) {
  const { pathD, minScore, maxScore } = useMemo(() => {
    if (points.length === 0) {
      return { pathD: "", minScore: 0, maxScore: 100 };
    }
    const scores = points.map((p) => p.score);
    const min = Math.min(...scores);
    const max = Math.max(...scores);

    const width = points.length - 1;
    const coords = points.map((p, index) => {
      const x = (index / (width || 1)) * 100;
      const y = 100 - ((p.score - min) / ((max - min) || 1)) * 100;
      return [x, y] as const;
    });

    const d = coords
      .map(([x, y], idx) => (idx === 0 ? `M ${x},${y}` : `L ${x},${y}`))
      .join(" ");

    return { pathD: d, minScore: min, maxScore: max };
  }, [points]);

  return (
    <div className="w-full h-full rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0a0a0a] p-4">
      <div className="flex items-baseline justify-between mb-2">
        <h3 className="text-lg font-semibold">{title}</h3>
        <div className="text-xs text-black/60 dark:text-white/60">
          Range: {minScore}–{maxScore}
        </div>
      </div>
      <div className="h-[220px] w-full">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full">
          <defs>
            <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#f97316" stopOpacity="0.7" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="100" height="100" fill="url(#grad)" opacity="0.08" />
          <path d={pathD} fill="none" stroke="#ef4444" strokeWidth="1.5" />
        </svg>
      </div>
    </div>
  );
}
