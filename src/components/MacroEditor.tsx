"use client";

// One macro target editor: protein/carbs/fat sliders + inputs, with kcal auto-derived
// (and a manual override toggle). Used inside the targets page for each phase.

import { useEffect, useState } from "react";
import type { Targets } from "@/lib/types";
import { kcalFromMacros } from "@/lib/coach-store";

interface Props {
  value: Targets;
  onChange: (next: Targets) => void;
  compact?: boolean;
}

const MACROS = [
  { key: "p" as const, label: "Protein", color: "#22d3a5", max: 300, step: 5 },
  { key: "c" as const, label: "Carbs", color: "#f59e0b", max: 500, step: 5 },
  { key: "f" as const, label: "Fat", color: "#ef4444", max: 200, step: 5 }
];

export default function MacroEditor({ value, onChange, compact = false }: Props) {
  // Track whether kcal is "auto" (derived from p/c/f) or "manual" (coach typed a value).
  const derived = kcalFromMacros(value.p, value.c, value.f);
  const [manualKcal, setManualKcal] = useState(value.kcal !== derived);

  useEffect(() => {
    if (!manualKcal) {
      const auto = kcalFromMacros(value.p, value.c, value.f);
      if (auto !== value.kcal) onChange({ ...value, kcal: auto });
    }
  }, [value.p, value.c, value.f, manualKcal, value, onChange]);

  function set(key: "p" | "c" | "f", v: number) {
    onChange({ ...value, [key]: v });
  }

  return (
    <div className={compact ? "space-y-3" : "space-y-4"}>
      {MACROS.map(m => (
        <div key={m.key}>
          <div className="flex items-baseline justify-between mb-1.5">
            <label className="text-[12px] uppercase tracking-[0.4px] font-semibold" style={{ color: m.color }}>
              {m.label}
            </label>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                value={value[m.key]}
                onChange={e => set(m.key, Math.max(0, parseInt(e.target.value || "0", 10)))}
                className="w-16 px-2 py-1 bg-surface1 border border-line2 rounded-md text-right font-display font-bold text-sm outline-none focus:border-protein"
              />
              <span className="text-textDim text-xs">g</span>
            </div>
          </div>
          <input
            type="range"
            min={0}
            max={m.max}
            step={m.step}
            value={value[m.key]}
            onChange={e => set(m.key, parseInt(e.target.value, 10))}
            className="w-full accent-protein"
            style={{ accentColor: m.color }}
          />
        </div>
      ))}

      <div className="pt-3 border-t border-line1">
        <div className="flex items-baseline justify-between mb-1">
          <label className="text-[12px] uppercase tracking-[0.4px] font-semibold text-kcal">
            Calories
          </label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={value.kcal}
              onChange={e => {
                setManualKcal(true);
                onChange({ ...value, kcal: Math.max(0, parseInt(e.target.value || "0", 10)) });
              }}
              className="w-20 px-2 py-1 bg-surface1 border border-line2 rounded-md text-right font-display font-bold text-sm outline-none focus:border-protein"
            />
            <span className="text-textDim text-xs">kcal</span>
          </div>
        </div>
        <div className="flex items-center justify-between text-[11px] text-textDim mt-1">
          <span>
            From macros: <b className="text-text font-display">{derived}</b> kcal
          </span>
          {manualKcal ? (
            <button
              onClick={() => {
                setManualKcal(false);
                onChange({ ...value, kcal: derived });
              }}
              className="text-protein font-semibold uppercase tracking-[0.3px]"
            >
              Reset to auto
            </button>
          ) : (
            <span className="text-textFaint uppercase tracking-[0.3px] font-semibold">Auto</span>
          )}
        </div>
      </div>
    </div>
  );
}
