"use client";

import { useEffect, useState } from "react";
import type { MacroTotals, Targets } from "@/lib/types";

const RINGS = [
  { key: "p" as const, name: "Protein", color: "#22d3a5", unit: "g" },
  { key: "c" as const, name: "Carbs", color: "#f59e0b", unit: "g" },
  { key: "f" as const, name: "Fat", color: "#ef4444", unit: "g" }
];

interface Props {
  totals: MacroTotals;
  targets: Targets;
}

export default function MacroRings({ totals, targets }: Props) {
  const [animated, setAnimated] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setAnimated(true), 100);
    return () => clearTimeout(t);
  }, []);

  const circ = 2 * Math.PI * 30;
  const kcalPct = Math.min(100, (totals.kcal / targets.kcal) * 100);

  return (
    <div className="card rounded-xl3 p-5 mb-4 relative overflow-hidden anim-in" style={{ animationDelay: "160ms" }}>
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: "radial-gradient(circle at 50% -20%, rgba(34,211,165,0.08), transparent 60%)" }}
      />
      <div className="text-xs uppercase tracking-[0.5px] font-semibold text-textDim mb-4">
        Today&apos;s macros
      </div>

      <div className="flex justify-around items-center">
        {RINGS.map(r => {
          const val = totals[r.key];
          const pct = Math.min(1, val / targets[r.key]);
          const offset = animated ? circ * (1 - pct) : circ;
          return (
            <div key={r.key} className="flex flex-col items-center gap-1.5">
              <div className="relative">
                <svg width={72} height={72} viewBox="0 0 72 72" style={{ transform: "rotate(-90deg)" }}>
                  <circle className="ring-bg" cx="36" cy="36" r="30" />
                  <circle
                    className="ring-fg"
                    cx="36"
                    cy="36"
                    r="30"
                    stroke={r.color}
                    strokeDasharray={circ}
                    strokeDashoffset={offset}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center font-display font-bold text-sm">
                  {Math.round(val)}
                  <small className="text-[9px] text-textDim font-medium uppercase tracking-[0.3px] mt-px">
                    {r.unit}
                  </small>
                </div>
              </div>
              <div className="text-[11px] text-textDim font-semibold uppercase tracking-[0.4px]">
                {r.name}
              </div>
              <div className="text-[10px] text-textFaint">
                of {targets[r.key]}
                {r.unit}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5">
        <div className="flex justify-between items-baseline mb-2">
          <div className="text-sm font-semibold">Calories</div>
          <div className="font-display font-bold text-base">
            {Math.round(totals.kcal)}{" "}
            <small className="text-textDim font-medium text-xs">
              / {targets.kcal} kcal
            </small>
          </div>
        </div>
        <div className="h-2.5 bg-white/[0.06] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-[width] duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              width: animated ? `${kcalPct}%` : "0%",
              background: "linear-gradient(90deg, #a78bfa, #22d3a5)"
            }}
          />
        </div>
      </div>
    </div>
  );
}
