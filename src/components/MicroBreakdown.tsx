"use client";

// Vitamins/minerals progress strip — shows each tracked micro as a horizontal bar
// against its RDA target. Sodium gets inverted (cap-style) so red = too much.

import type { Micros } from "@/lib/types";
import { MICRO_SPECS } from "@/lib/nutrition";

interface Props {
  totals: Micros;
}

export default function MicroBreakdown({ totals }: Props) {
  return (
    <div className="card rounded-xl3 p-5 mb-4 anim-in" style={{ animationDelay: "180ms" }}>
      <div className="flex items-baseline justify-between mb-3">
        <div className="text-xs uppercase tracking-[0.5px] font-semibold text-textDim">
          Micronutrients
        </div>
        <div className="text-[10px] text-textFaint uppercase tracking-[0.4px] font-semibold">
          % of RDA
        </div>
      </div>

      <div className="space-y-2.5">
        {MICRO_SPECS.map(spec => {
          const v = totals[spec.key] ?? 0;
          const raw = (v / spec.target) * 100;
          const pct = Math.min(120, Math.max(0, raw));
          const overCap = !!spec.cap && raw > 100;
          return (
            <div key={spec.key}>
              <div className="flex items-baseline justify-between text-[12px] mb-1">
                <span className="font-semibold text-textDim">
                  {spec.label}
                  {spec.cap && <span className="text-textFaint font-normal ml-1.5">(cap)</span>}
                </span>
                <span className="font-display font-medium">
                  <b className={overCap ? "text-fat" : "text-text"}>
                    {v < 1 ? v.toFixed(1) : Math.round(v)}
                  </b>
                  <span className="text-textFaint"> / {spec.target}</span>
                  <span className="text-textFaint ml-1">{spec.unit}</span>
                </span>
              </div>
              <div className="h-1.5 bg-surface2 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-[width] duration-700 ease-out"
                  style={{
                    width: `${pct}%`,
                    background: overCap
                      ? "linear-gradient(90deg, #ef4444, #b91c1c)"
                      : `linear-gradient(90deg, ${spec.color}, ${spec.color}cc)`
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-3 text-[10px] text-textFaint leading-snug">
        RDAs based on ICMR-NIN 2020 (Indian adults). Coverage depends on whether each food has
        micros logged — newer items from barcode scans usually do.
      </div>
    </div>
  );
}
