"use client";

// Client "Today" view — daily plan, meal toggling, food swaps, water/steps, supplements.
// State persists per-day in localStorage. In Phase 1 this writes through to Supabase.

import { useEffect, useMemo, useState } from "react";
import MacroRings from "@/components/MacroRings";
import QuickStrip from "@/components/QuickStrip";
import MealCard from "@/components/MealCard";
import SwapModal from "@/components/SwapModal";
import SuppsCard from "@/components/SuppsCard";
import Toast, { showToast } from "@/components/Toast";
import ThemeToggle from "@/components/ThemeToggle";
import { itemMacros } from "@/lib/food-db";
import { PLAN, SUPPS, TARGETS } from "@/lib/seed-amandeep";
import type { DayState, MacroTotals, MealItem } from "@/lib/types";

const todayKey = () => "amandeep_day_" + new Date().toISOString().slice(0, 10);

const emptyState = (): DayState => ({
  mealsDone: {},
  chosenOption: {},
  swaps: {},
  water: 0,
  steps: 0,
  supps: {}
});

function loadState(): DayState {
  if (typeof window === "undefined") return emptyState();
  try {
    const saved = localStorage.getItem(todayKey());
    if (saved) return JSON.parse(saved) as DayState;
  } catch {
    // ignore
  }
  return emptyState();
}

export default function TodayPage() {
  const [state, setState] = useState<DayState>(emptyState);
  const [hydrated, setHydrated] = useState(false);
  const [swapKey, setSwapKey] = useState<string | null>(null);

  useEffect(() => {
    setState(loadState());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(todayKey(), JSON.stringify(state));
  }, [state, hydrated]);

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  }, []);

  const totals: MacroTotals = useMemo(() => {
    const t: MacroTotals = { p: 0, c: 0, f: 0, kcal: 0 };
    PLAN.meals.forEach(meal => {
      if (!state.mealsDone[meal.id]) return;
      const optIdx = state.chosenOption[meal.id] ?? 0;
      const opt = meal.options[optIdx];
      opt.items.forEach((item, itemIdx) => {
        const swapKeyLocal = `${meal.id}_${optIdx}_${itemIdx}`;
        const finalItem = state.swaps[swapKeyLocal] || item;
        const m = itemMacros(finalItem);
        t.p += m.p; t.c += m.c; t.f += m.f; t.kcal += m.kcal;
      });
    });
    return t;
  }, [state]);

  const doneCount = Object.values(state.mealsDone).filter(Boolean).length;

  const swapOrigItem: MealItem | null = useMemo(() => {
    if (!swapKey) return null;
    const [mealId, optIdxStr, itemIdxStr] = swapKey.split("_");
    const meal = PLAN.meals.find(m => m.id === mealId);
    if (!meal) return null;
    const optIdx = parseInt(optIdxStr, 10);
    const itemIdx = parseInt(itemIdxStr, 10);
    return state.swaps[swapKey] || meal.options[optIdx].items[itemIdx];
  }, [swapKey, state.swaps]);

  function toggleMeal(mealId: string, mealName: string) {
    setState(s => ({ ...s, mealsDone: { ...s.mealsDone, [mealId]: !s.mealsDone[mealId] } }));
    showToast(state.mealsDone[mealId] ? `${mealName} unlogged` : `${mealName} logged ✓`);
  }
  function chooseOption(mealId: string, idx: number) {
    setState(s => ({ ...s, chosenOption: { ...s.chosenOption, [mealId]: idx } }));
  }
  function openSwap(mealId: string, itemIdx: number) {
    const optIdx = state.chosenOption[mealId] ?? 0;
    setSwapKey(`${mealId}_${optIdx}_${itemIdx}`);
  }
  function applySwap(item: MealItem) {
    if (!swapKey) return;
    setState(s => ({ ...s, swaps: { ...s.swaps, [swapKey]: item } }));
    setSwapKey(null);
    showToast("Swapped ✓");
  }
  function setWater(n: number) {
    setState(s => ({ ...s, water: n }));
  }
  function logSteps() {
    const n = prompt("Steps today?", state.steps ? String(state.steps) : "");
    if (n === null) return;
    const val = parseInt(n.replace(/\D/g, ""), 10) || 0;
    setState(s => ({ ...s, steps: val }));
    showToast("Steps updated");
  }
  function toggleSupp(id: string) {
    setState(s => ({ ...s, supps: { ...s.supps, [id]: !s.supps[id] } }));
  }

  return (
    <main className="max-w-md mx-auto px-[18px] pt-5 pb-20">
      {/* Header */}
      <div className="flex justify-between items-start mb-[22px] anim-in" style={{ animationDelay: "0ms" }}>
        <div>
          <div className="text-[13px] text-textDim tracking-[0.4px] uppercase font-medium">
            {greeting}
          </div>
          <div className="font-display text-[28px] font-bold mt-0.5 leading-tight">
            Amandeep 👋
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <div
            className="px-3 py-2 rounded-full text-[13px] font-semibold flex items-center gap-1 text-white"
            style={{
              background: "linear-gradient(135deg, #ff9966, #ff5e62)",
              boxShadow: "0 4px 20px rgba(255,94,98,0.25)"
            }}
          >
            <span className="text-[15px]">🔥</span>
            {Math.max(doneCount, 0)}-day streak
          </div>
        </div>
      </div>

      {/* Insight */}
      <div
        className="rounded-2xl p-4 mb-4 relative overflow-hidden border anim-in"
        style={{
          background: "linear-gradient(135deg, rgba(167,139,250,0.15), rgba(34,211,165,0.10))",
          borderColor: "rgba(167,139,250,0.2)",
          animationDelay: "80ms"
        }}
      >
        <div className="absolute -right-2 -top-2 text-[80px] opacity-[0.08]">✨</div>
        <div className="text-[11px] text-textDim uppercase tracking-[0.5px] font-semibold">
          This week
        </div>
        <div className="text-sm mt-1.5 leading-snug font-medium">
          You hit protein on <b className="text-protein font-bold">5 of 6 days</b>. One more and it&apos;s your best week yet. Let&apos;s go. 💪
        </div>
      </div>

      <MacroRings totals={totals} targets={TARGETS} />

      <SectionTitle title="Quick log" chip="tap to update" />
      <QuickStrip water={state.water} steps={state.steps} onWater={setWater} onSteps={logSteps} />

      <SectionTitle title="Today's meals" chip={`${doneCount}/${PLAN.meals.length} done`} />
      <div>
        {PLAN.meals.map((meal, i) => {
          const optIdx = state.chosenOption[meal.id] ?? 0;
          const swapsForOption: Record<number, MealItem> = {};
          Object.entries(state.swaps).forEach(([k, v]) => {
            const [mid, oIdx, iIdx] = k.split("_");
            if (mid === meal.id && parseInt(oIdx, 10) === optIdx) {
              swapsForOption[parseInt(iIdx, 10)] = v;
            }
          });
          return (
            <MealCard
              key={meal.id}
              meal={meal}
              done={!!state.mealsDone[meal.id]}
              chosenIdx={optIdx}
              swapsForOption={swapsForOption}
              index={i}
              onToggleDone={() => toggleMeal(meal.id, meal.name)}
              onChooseOption={idx => chooseOption(meal.id, idx)}
              onSwap={itemIdx => openSwap(meal.id, itemIdx)}
            />
          );
        })}
      </div>

      <SectionTitle title="Supplements" />
      <SuppsCard supps={SUPPS} state={state.supps} onToggle={toggleSupp} />

      <div className="text-center mt-8 text-textFaint text-[11px] tracking-[1px] uppercase font-semibold">
        <span className="text-textDim">get.mehealthy</span> · your plan, every day
      </div>

      <SwapModal
        open={swapKey !== null}
        origItem={swapOrigItem}
        onClose={() => setSwapKey(null)}
        onPick={applySwap}
      />
      <Toast />
    </main>
  );
}

function SectionTitle({ title, chip }: { title: string; chip?: string }) {
  return (
    <div className="font-display text-lg font-bold mt-6 mb-3 mx-1 flex items-center gap-2">
      {title}
      {chip && (
        <span className="text-[10px] font-sans font-semibold text-textDim bg-surface2 px-2 py-[3px] rounded-full tracking-[0.3px]">
          {chip}
        </span>
      )}
    </div>
  );
}
