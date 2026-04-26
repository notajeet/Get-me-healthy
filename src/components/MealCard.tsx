"use client";

import { useState } from "react";
import type { Meal, MealItem, MacroTotals } from "@/lib/types";
import { foodById, itemMacros } from "@/lib/food-db";

interface Props {
  meal: Meal;
  done: boolean;
  chosenIdx: number;
  swapsForOption: Record<number, MealItem>;
  index: number;
  onToggleDone: () => void;
  onChooseOption: (idx: number) => void;
  onSwap: (itemIdx: number) => void;
}

export default function MealCard({
  meal,
  done,
  chosenIdx,
  swapsForOption,
  index,
  onToggleDone,
  onChooseOption,
  onSwap
}: Props) {
  const [expanded, setExpanded] = useState(false);
  const opt = meal.options[chosenIdx];

  const totals: MacroTotals = opt.items.reduce<MacroTotals>(
    (acc, item, idx) => {
      const finalItem = swapsForOption[idx] || item;
      const m = itemMacros(finalItem);
      acc.p += m.p;
      acc.c += m.c;
      acc.f += m.f;
      acc.kcal += m.kcal;
      return acc;
    },
    { p: 0, c: 0, f: 0, kcal: 0 }
  );

  return (
    <div
      className={`rounded-[20px] mb-3 overflow-hidden border transition-all anim-in ${
        done
          ? "border-protein/40 bg-protein/[0.06]"
          : "card"
      }`}
      style={{ animationDelay: `${280 + index * 60}ms` }}
    >
      <div
        className="px-4 py-4 flex items-center gap-3 cursor-pointer select-none"
        onClick={e => {
          if ((e.target as HTMLElement).closest("[data-toggle]")) return;
          setExpanded(v => !v);
        }}
      >
        <div
          className={`w-11 h-11 flex-shrink-0 rounded-2xl flex items-center justify-center text-[22px] border ${
            done
              ? "border-transparent text-bg"
              : "bg-gradient-to-br from-white/[0.08] to-white/[0.02] border-white/[0.08]"
          }`}
          style={done ? { background: "linear-gradient(135deg, #22d3a5, #059669)" } : undefined}
        >
          {done ? "✓" : meal.icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-[15px] flex items-center gap-1.5">
            {meal.name}
            <span className="text-textDim font-medium text-xs">· {meal.time}</span>
          </div>
          <div className="text-xs text-textDim mt-0.5 truncate">
            {opt.name} <span className="text-textFaint mx-1.5">·</span> {totals.kcal} kcal
          </div>
        </div>
        <button
          data-toggle
          onClick={e => {
            e.stopPropagation();
            onToggleDone();
          }}
          className={`w-7 h-7 rounded-full border-[1.5px] flex items-center justify-center flex-shrink-0 transition-all ${
            done ? "bg-protein border-protein" : "border-white/15"
          }`}
          aria-label={done ? "Mark not done" : "Mark done"}
        >
          {done && <span className="text-bg text-[15px] font-bold leading-none">✓</span>}
        </button>
      </div>

      <div
        className="overflow-hidden transition-[max-height] duration-[400ms] ease-[ease]"
        style={{ maxHeight: expanded ? 1200 : 0 }}
      >
        <div className="px-4 pb-4 border-t border-white/[0.05]">
          <div className="flex gap-1.5 my-3 overflow-x-auto no-scrollbar">
            {meal.options.map((o, i) => (
              <button
                key={i}
                onClick={e => {
                  e.stopPropagation();
                  onChooseOption(i);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-all ${
                  i === chosenIdx
                    ? "bg-text text-bg border-text"
                    : "bg-white/[0.04] text-textDim border-white/[0.08]"
                }`}
              >
                {o.name.replace(/^Option \d+ · /, "")}
              </button>
            ))}
          </div>

          {opt.items.map((item, itemIdx) => {
            const finalItem = swapsForOption[itemIdx] || item;
            const f = foodById(finalItem.foodId);
            const m = itemMacros(finalItem);
            return (
              <div key={itemIdx} className="flex items-center gap-2.5 py-2.5 border-b border-white/[0.04] last:border-b-0">
                <div className="flex-1 text-sm">
                  {f?.name}
                  <span className="text-textDim text-xs ml-1">
                    · {finalItem.qty}
                    {f?.unit}
                  </span>
                </div>
                <div className="text-[11px] text-textDim mr-2 font-display font-medium">
                  {Math.round(m.kcal)} kcal
                </div>
                <button
                  onClick={e => {
                    e.stopPropagation();
                    onSwap(itemIdx);
                  }}
                  className="bg-protein/10 border border-protein/20 text-protein text-[11px] font-semibold px-2.5 py-1.5 rounded-lg active:scale-[0.96]"
                >
                  Swap
                </button>
              </div>
            );
          })}

          <div className="flex gap-2.5 mt-3 pt-3 border-t border-white/[0.05]">
            {[
              { label: "Protein", val: Math.round(totals.p) },
              { label: "Carbs", val: Math.round(totals.c) },
              { label: "Fat", val: Math.round(totals.f) },
              { label: "Kcal", val: Math.round(totals.kcal) }
            ].map(t => (
              <div key={t.label} className="flex-1 text-center py-1.5 px-1 bg-white/[0.03] rounded-[10px] font-display font-bold text-[13px]">
                {t.val}
                <div className="text-[9px] text-textDim font-semibold uppercase tracking-[0.3px] mt-px font-sans">
                  {t.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
