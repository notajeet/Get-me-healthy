"use client";

// Bottom-sheet for choosing a food + qty. Used by the plan-builder when adding
// items to a meal option. Mirrors SwapModal's UX so coach + client feel the same.

import { useEffect, useMemo, useState } from "react";
import { allFoods, foodById } from "@/lib/food-db";
import type { MealItem } from "@/lib/types";

interface Props {
  open: boolean;
  initial?: MealItem | null;
  onClose: () => void;
  onPick: (item: MealItem) => void;
}

export default function FoodPicker({ open, initial, onClose, onPick }: Props) {
  const [q, setQ] = useState("");
  const [foodId, setFoodId] = useState<string | null>(null);
  const [qty, setQty] = useState<number>(0);

  useEffect(() => {
    if (open) {
      setQ("");
      if (initial) {
        setFoodId(initial.foodId);
        setQty(initial.qty);
      } else {
        setFoodId(null);
        setQty(0);
      }
    }
  }, [open, initial]);

  const matches = useMemo(() => {
    const term = q.toLowerCase();
    return allFoods()
      .filter(f => f.name.toLowerCase().includes(term))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [q]);

  const food = foodId ? foodById(foodId) : null;

  function confirm() {
    if (!foodId || qty <= 0) return;
    onPick({ foodId, qty });
  }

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
        className="w-full max-w-md rounded-t-[24px] p-[18px] pb-7 max-h-[85vh] overflow-y-auto"
        style={{
          background: "var(--c-bg2)",
          borderTop: "1px solid var(--c-line-2)",
          animation: "slideUp 350ms cubic-bezier(0.22,1,0.36,1)"
        }}
      >
        <div className="w-10 h-1 rounded-full bg-line3 mx-auto mb-3.5" />
        <div className="font-display font-bold text-lg">
          {initial ? "Edit food" : "Add food"}
        </div>

        {!food ? (
          <>
            <div className="text-[13px] text-textDim mb-3.5 mt-1">Search the food database.</div>
            <input
              autoFocus
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="Search food..."
              className="w-full px-3.5 py-3 bg-surface1 border border-line2 rounded-xl text-sm font-sans outline-none focus:border-protein"
            />
            <div className="mt-3">
              {matches.map(f => (
                <button
                  key={f.id}
                  onClick={() => {
                    setFoodId(f.id);
                    setQty(f.per);
                  }}
                  className="w-full text-left p-3 rounded-xl mb-1.5 bg-surface1 flex justify-between items-center cursor-pointer active:bg-surface3"
                >
                  <div>
                    <div className="text-sm font-medium">{f.name}</div>
                    <div className="text-[11px] text-textDim font-display">
                      per {f.per}{f.unit} · {f.kcal} kcal · {f.p}P {f.c}C {f.f}F
                    </div>
                  </div>
                  <div className="text-protein text-lg">+</div>
                </button>
              ))}
              {matches.length === 0 && (
                <div className="text-textDim text-sm py-6 text-center">
                  No match. Add this food to <code className="text-text">supabase/seed-foods.sql</code>.
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="text-[13px] text-textDim mb-3 mt-1">
              <b className="text-text">{food.name}</b>{" "}
              <span className="text-textFaint">· {food.cat}</span>
            </div>
            <div className="bg-surface1 rounded-xl p-3 mb-4">
              <div className="text-[11px] uppercase tracking-[0.4px] font-semibold text-textDim mb-1">
                Quantity
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={qty}
                  onChange={e => setQty(Math.max(0, parseInt(e.target.value || "0", 10)))}
                  className="flex-1 px-3 py-2.5 bg-bg2 border border-line2 rounded-lg text-base font-display font-bold outline-none focus:border-protein"
                />
                <span className="text-textDim text-sm font-medium">{food.unit}</span>
              </div>
              <div className="text-[12px] text-textDim mt-2 font-display">
                ≈ {Math.round((food.kcal * qty) / food.per)} kcal ·{" "}
                {Math.round((food.p * qty) / food.per)}P{" "}
                {Math.round((food.c * qty) / food.per)}C{" "}
                {Math.round((food.f * qty) / food.per)}F
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setFoodId(null)}
                className="flex-1 py-3 rounded-xl bg-surface1 border border-line2 text-sm font-semibold"
              >
                ← Back
              </button>
              <button
                onClick={confirm}
                disabled={qty <= 0}
                className="flex-[2] py-3 rounded-xl bg-protein text-bg text-sm font-semibold active:scale-[0.98] disabled:opacity-50"
              >
                {initial ? "Save" : "Add to meal"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
