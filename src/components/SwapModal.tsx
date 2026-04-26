"use client";

import { useEffect, useMemo, useState } from "react";
import { FOOD_DB, foodById } from "@/lib/food-db";
import type { MealItem } from "@/lib/types";

interface Props {
  open: boolean;
  origItem: MealItem | null;
  onClose: () => void;
  onPick: (newItem: MealItem) => void;
}

export default function SwapModal({ open, origItem, onClose, onPick }: Props) {
  const [q, setQ] = useState("");
  useEffect(() => {
    if (open) setQ("");
  }, [open]);

  const origFood = origItem ? foodById(origItem.foodId) : null;
  const origKcal =
    origItem && origFood ? origFood.kcal * (origItem.qty / origFood.per) : 0;

  const matches = useMemo(() => {
    if (!origFood) return [];
    return FOOD_DB
      .filter(f => f.id !== origFood.id && f.name.toLowerCase().includes(q.toLowerCase()))
      .sort((a, b) => {
        const sameCatA = a.cat === origFood.cat ? 0 : 1;
        const sameCatB = b.cat === origFood.cat ? 0 : 1;
        if (sameCatA !== sameCatB) return sameCatA - sameCatB;
        return a.name.localeCompare(b.name);
      });
  }, [q, origFood]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 flex items-end justify-center z-[100]"
      style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(8px)" }}
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-md rounded-t-[24px] p-[18px] pb-7 max-h-[80vh] overflow-y-auto"
        style={{
          background: "#14141c",
          borderTop: "1px solid rgba(255,255,255,0.08)",
          animation: "slideUp 350ms cubic-bezier(0.22,1,0.36,1)"
        }}
      >
        <div className="w-10 h-1 rounded-full bg-white/20 mx-auto mb-3.5" />
        <div className="font-display font-bold text-lg">Swap food</div>
        <div className="text-[13px] text-textDim mb-3.5 mt-1">
          {origFood && origItem ? (
            <>
              Swapping{" "}
              <b className="text-text">{origFood.name}</b> ({origItem.qty}
              {origFood.unit}) · {origFood.cat}
            </>
          ) : (
            "Pick an alternative."
          )}
        </div>
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Search food..."
          className="w-full px-3.5 py-3 bg-white/[0.05] border border-white/[0.08] rounded-xl text-sm font-sans outline-none focus:border-protein"
        />
        <div className="mt-3">
          {matches.map(f => {
            const suggestedQty = Math.round((origKcal / f.kcal) * f.per);
            const ratio = origKcal / f.kcal;
            return (
              <div
                key={f.id}
                onClick={() => onPick({ foodId: f.id, qty: suggestedQty })}
                className="p-3 rounded-xl mb-1.5 bg-white/[0.03] flex justify-between items-center cursor-pointer active:bg-white/[0.08]"
              >
                <div>
                  <div className="text-sm font-medium">{f.name}</div>
                  <div className="text-[11px] text-textDim font-display">
                    {suggestedQty}
                    {f.unit} · {Math.round(origKcal)} kcal · {Math.round(f.p * ratio)}P{" "}
                    {Math.round(f.c * ratio)}C {Math.round(f.f * ratio)}F
                  </div>
                </div>
                <div className="text-protein text-lg">→</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
