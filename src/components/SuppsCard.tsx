"use client";

import type { Supplement } from "@/lib/types";

interface Props {
  supps: Supplement[];
  state: Record<string, boolean>;
  onToggle: (id: string) => void;
}

export default function SuppsCard({ supps, state, onToggle }: Props) {
  return (
    <div className="card rounded-2xl p-4">
      {supps.map(s => {
        const checked = !!state[s.id];
        return (
          <div
            key={s.id}
            className="flex items-center gap-3 py-2.5 border-b border-white/[0.04] last:border-b-0"
          >
            <button
              onClick={() => onToggle(s.id)}
              className={`w-[22px] h-[22px] rounded-lg border-[1.5px] flex items-center justify-center flex-shrink-0 transition-all ${
                checked ? "bg-protein border-protein" : "border-white/15"
              }`}
              aria-label={`${checked ? "Uncheck" : "Check"} ${s.name}`}
            >
              {checked && <span className="text-bg text-[13px] font-bold leading-none">✓</span>}
            </button>
            <span className="text-lg">{s.emoji}</span>
            <div
              className={`text-sm flex-1 ${
                checked ? "text-textDim line-through" : ""
              }`}
            >
              {s.name}
            </div>
          </div>
        );
      })}
    </div>
  );
}
