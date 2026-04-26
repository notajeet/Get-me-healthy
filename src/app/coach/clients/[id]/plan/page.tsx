"use client";

// Coach: build a client's day. Edit meals → options → food items + supplements.
// localStorage backed for v0.2; swaps to Supabase in Phase 1.5 with no UI changes.

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import FoodPicker from "@/components/FoodPicker";
import ThemeToggle from "@/components/ThemeToggle";
import Toast, { showToast } from "@/components/Toast";
import { foodById, itemMacros } from "@/lib/food-db";
import { activeTargets, loadPlan, newId, savePlan } from "@/lib/coach-store";
import type { ClientPlanData, Meal, MealItem, MealOption, Supplement } from "@/lib/types";
import { MOCK_CLIENTS } from "@/lib/mock-clients";

const EMOJIS = ["🌅", "🍳", "🥑", "🍛", "🥗", "🥤", "🍎", "🌙", "🍽️", "🥦", "🍗", "🍚", "🥛", "🍌", "💪"];

interface PickerState {
  mealId: string;
  optIdx: number;
  itemIdx: number | null; // null = adding new
}

export default function PlanBuilderPage({ params }: { params: { id: string } }) {
  const clientId = params.id;
  const client = MOCK_CLIENTS.find(c => c.id === clientId);
  const clientName = client?.name || clientId;

  const [plan, setPlan] = useState<ClientPlanData | null>(null);
  const [dirty, setDirty] = useState(false);
  const [picker, setPicker] = useState<PickerState | null>(null);
  const [openMealId, setOpenMealId] = useState<string | null>(null);

  useEffect(() => {
    const p = loadPlan(clientId);
    setPlan(p);
    setOpenMealId(p.meals[0]?.id ?? null);
  }, [clientId]);

  const targets = useMemo(() => (plan ? activeTargets(plan) : { p: 0, c: 0, f: 0, kcal: 0 }), [plan]);

  function patch(updater: (p: ClientPlanData) => ClientPlanData) {
    setPlan(p => (p ? updater(p) : p));
    setDirty(true);
  }

  // ---------- Meal-level ops ----------
  function addMeal() {
    patch(p => ({
      ...p,
      meals: [
        ...p.meals,
        {
          id: newId("meal"),
          name: "New meal",
          time: "—",
          icon: "🍽️",
          options: [
            { name: "Option 1", items: [] }
          ]
        }
      ]
    }));
  }
  function updateMeal(mealId: string, updater: (m: Meal) => Meal) {
    patch(p => ({ ...p, meals: p.meals.map(m => (m.id === mealId ? updater(m) : m)) }));
  }
  function deleteMeal(mealId: string) {
    if (!confirm("Delete this meal?")) return;
    patch(p => ({ ...p, meals: p.meals.filter(m => m.id !== mealId) }));
  }
  function moveMeal(mealId: string, dir: -1 | 1) {
    patch(p => {
      const idx = p.meals.findIndex(m => m.id === mealId);
      if (idx < 0) return p;
      const nIdx = idx + dir;
      if (nIdx < 0 || nIdx >= p.meals.length) return p;
      const next = [...p.meals];
      [next[idx], next[nIdx]] = [next[nIdx], next[idx]];
      return { ...p, meals: next };
    });
  }

  // ---------- Option-level ops ----------
  function addOption(mealId: string) {
    updateMeal(mealId, m => ({
      ...m,
      options: [...m.options, { name: `Option ${m.options.length + 1}`, items: [] }]
    }));
  }
  function updateOption(mealId: string, optIdx: number, updater: (o: MealOption) => MealOption) {
    updateMeal(mealId, m => ({
      ...m,
      options: m.options.map((o, i) => (i === optIdx ? updater(o) : o))
    }));
  }
  function deleteOption(mealId: string, optIdx: number) {
    updateMeal(mealId, m => {
      if (m.options.length <= 1) {
        showToast("A meal needs at least one option");
        return m;
      }
      return { ...m, options: m.options.filter((_, i) => i !== optIdx) };
    });
  }

  // ---------- Item-level ops ----------
  function applyItem(item: MealItem) {
    if (!picker) return;
    const { mealId, optIdx, itemIdx } = picker;
    updateOption(mealId, optIdx, o => {
      if (itemIdx === null) {
        return { ...o, items: [...o.items, item] };
      }
      return { ...o, items: o.items.map((it, i) => (i === itemIdx ? item : it)) };
    });
    setPicker(null);
  }
  function removeItem(mealId: string, optIdx: number, itemIdx: number) {
    updateOption(mealId, optIdx, o => ({ ...o, items: o.items.filter((_, i) => i !== itemIdx) }));
  }

  // ---------- Supplements ----------
  function addSupp() {
    patch(p => ({
      ...p,
      supps: [...p.supps, { id: newId("supp"), name: "New supplement", emoji: "💊" }]
    }));
  }
  function updateSupp(id: string, updater: (s: Supplement) => Supplement) {
    patch(p => ({ ...p, supps: p.supps.map(s => (s.id === id ? updater(s) : s)) }));
  }
  function deleteSupp(id: string) {
    patch(p => ({ ...p, supps: p.supps.filter(s => s.id !== id) }));
  }

  function save() {
    if (!plan) return;
    savePlan(plan);
    setDirty(false);
    showToast("Plan saved ✓");
  }

  if (!plan) {
    return <main className="max-w-md mx-auto px-5 pt-10 text-textDim">Loading…</main>;
  }

  const initialItem =
    picker && picker.itemIdx !== null
      ? plan.meals.find(m => m.id === picker.mealId)?.options[picker.optIdx]?.items[picker.itemIdx] ?? null
      : null;

  return (
    <main className="max-w-md mx-auto px-5 pt-6 pb-28">
      {/* Header */}
      <div className="flex items-center justify-between mb-5 anim-in">
        <Link href="/coach" className="text-textDim text-sm">← All clients</Link>
        <ThemeToggle />
      </div>

      <div className="anim-in" style={{ animationDelay: "40ms" }}>
        <div className="text-xs uppercase tracking-[0.4px] font-semibold text-textDim">
          Plan builder
        </div>
        <h1 className="font-display text-3xl font-bold mt-1 leading-tight">
          {clientName}
        </h1>
        <div className="mt-2 text-sm text-textDim">
          Active targets: <b className="text-text">{targets.p}P · {targets.c}C · {targets.f}F · {targets.kcal} kcal</b>
        </div>
      </div>

      {/* Meals */}
      <div className="mt-5 space-y-3">
        {plan.meals.map((meal, mi) => {
          const isOpen = openMealId === meal.id;
          return (
            <div
              key={meal.id}
              className="card rounded-2xl overflow-hidden anim-in"
              style={{ animationDelay: `${80 + mi * 40}ms` }}
            >
              {/* Meal header */}
              <button
                onClick={() => setOpenMealId(isOpen ? null : meal.id)}
                className="w-full flex items-center gap-3 px-4 py-3 text-left"
              >
                <div className="w-10 h-10 rounded-xl bg-surface2 border border-line2 flex items-center justify-center text-xl">
                  {meal.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-[15px] truncate">{meal.name}</div>
                  <div className="text-[11px] text-textDim">
                    {meal.time} · {meal.options.length} option{meal.options.length !== 1 ? "s" : ""}
                  </div>
                </div>
                <div
                  className="text-textDim text-lg transition-transform"
                  style={{ transform: isOpen ? "rotate(90deg)" : "rotate(0)" }}
                >
                  ›
                </div>
              </button>

              {isOpen && (
                <div className="px-4 pb-4 border-t border-line1">
                  {/* Meal meta */}
                  <div className="grid grid-cols-1 gap-2.5 mt-3">
                    <Field label="Meal name">
                      <input
                        value={meal.name}
                        onChange={e => updateMeal(meal.id, m => ({ ...m, name: e.target.value }))}
                        className="w-full px-3 py-2 bg-surface1 border border-line2 rounded-lg text-sm font-semibold outline-none focus:border-protein"
                      />
                    </Field>
                    <div className="grid grid-cols-2 gap-2.5">
                      <Field label="Time slot">
                        <input
                          value={meal.time}
                          onChange={e => updateMeal(meal.id, m => ({ ...m, time: e.target.value }))}
                          className="w-full px-3 py-2 bg-surface1 border border-line2 rounded-lg text-sm outline-none focus:border-protein"
                          placeholder="e.g. 8–9 AM"
                        />
                      </Field>
                      <Field label="Icon">
                        <select
                          value={meal.icon}
                          onChange={e => updateMeal(meal.id, m => ({ ...m, icon: e.target.value }))}
                          className="w-full px-3 py-2 bg-surface1 border border-line2 rounded-lg text-base outline-none focus:border-protein"
                        >
                          {EMOJIS.map(em => (
                            <option key={em} value={em}>{em}</option>
                          ))}
                        </select>
                      </Field>
                    </div>
                  </div>

                  {/* Options */}
                  <div className="mt-4 space-y-3">
                    {meal.options.map((opt, oi) => {
                      const optTotal = opt.items.reduce(
                        (acc, it) => {
                          const m = itemMacros(it);
                          return {
                            p: acc.p + m.p,
                            c: acc.c + m.c,
                            f: acc.f + m.f,
                            kcal: acc.kcal + m.kcal
                          };
                        },
                        { p: 0, c: 0, f: 0, kcal: 0 }
                      );
                      return (
                        <div key={oi} className="bg-surface1 rounded-xl p-3 border border-line1">
                          <div className="flex gap-2 items-center mb-2">
                            <input
                              value={opt.name}
                              onChange={e =>
                                updateOption(meal.id, oi, o => ({ ...o, name: e.target.value }))
                              }
                              className="flex-1 px-2.5 py-1.5 bg-bg2 border border-line2 rounded-lg text-sm font-semibold outline-none focus:border-protein"
                            />
                            <button
                              onClick={() => deleteOption(meal.id, oi)}
                              className="text-fat text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-line2"
                            >
                              ✕
                            </button>
                          </div>
                          {opt.items.length === 0 ? (
                            <div className="text-textDim text-xs py-3 text-center">No food yet.</div>
                          ) : (
                            <div className="space-y-1">
                              {opt.items.map((item, ii) => {
                                const f = foodById(item.foodId);
                                const m = itemMacros(item);
                                return (
                                  <div
                                    key={ii}
                                    className="flex items-center gap-2 py-1.5 border-b border-line1 last:border-b-0"
                                  >
                                    <button
                                      onClick={() =>
                                        setPicker({ mealId: meal.id, optIdx: oi, itemIdx: ii })
                                      }
                                      className="flex-1 text-left text-sm"
                                    >
                                      {f?.name ?? "Unknown"}
                                      <span className="text-textDim text-xs ml-1.5">
                                        · {item.qty}{f?.unit}
                                      </span>
                                    </button>
                                    <span className="text-[11px] text-textDim font-display mr-2">
                                      {Math.round(m.kcal)} kcal
                                    </span>
                                    <button
                                      onClick={() => removeItem(meal.id, oi, ii)}
                                      className="text-fat text-xs font-bold w-6 h-6 rounded-md border border-line2 active:scale-[0.95]"
                                      aria-label="Remove food"
                                    >
                                      −
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                          <button
                            onClick={() =>
                              setPicker({ mealId: meal.id, optIdx: oi, itemIdx: null })
                            }
                            className="mt-2 w-full py-2 rounded-lg border border-dashed border-line3 text-xs font-semibold text-protein active:scale-[0.98]"
                          >
                            + Add food
                          </button>
                          <div className="mt-2 text-[11px] text-textDim font-display text-right">
                            Total: <b className="text-text">{Math.round(optTotal.kcal)} kcal</b>{" "}
                            · {Math.round(optTotal.p)}P {Math.round(optTotal.c)}C {Math.round(optTotal.f)}F
                          </div>
                        </div>
                      );
                    })}
                    <button
                      onClick={() => addOption(meal.id)}
                      className="w-full py-2 rounded-lg border border-dashed border-line3 text-xs font-semibold text-textDim active:scale-[0.98]"
                    >
                      + Add option
                    </button>
                  </div>

                  {/* Meal controls */}
                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={() => moveMeal(meal.id, -1)}
                      className="flex-1 py-2 rounded-lg bg-surface1 border border-line2 text-xs font-semibold"
                    >
                      ↑ Move up
                    </button>
                    <button
                      onClick={() => moveMeal(meal.id, 1)}
                      className="flex-1 py-2 rounded-lg bg-surface1 border border-line2 text-xs font-semibold"
                    >
                      ↓ Move down
                    </button>
                    <button
                      onClick={() => deleteMeal(meal.id)}
                      className="flex-1 py-2 rounded-lg text-fat border border-line2 text-xs font-semibold"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        <button
          onClick={addMeal}
          className="w-full py-3 rounded-2xl border border-dashed border-line3 text-sm font-semibold text-textDim active:scale-[0.98]"
        >
          + Add meal
        </button>
      </div>

      {/* Supplements */}
      <div className="mt-7">
        <div className="font-display text-lg font-bold mb-2">Supplements</div>
        <div className="card rounded-2xl p-3 space-y-2">
          {plan.supps.map(s => (
            <div key={s.id} className="flex items-center gap-2 py-1">
              <select
                value={s.emoji}
                onChange={e => updateSupp(s.id, x => ({ ...x, emoji: e.target.value }))}
                className="px-2 py-1.5 bg-surface1 border border-line2 rounded-lg text-base outline-none"
              >
                {["💊", "🐟", "🧪", "☀️", "🌿", "🥛", "🍃"].map(em => (
                  <option key={em} value={em}>{em}</option>
                ))}
              </select>
              <input
                value={s.name}
                onChange={e => updateSupp(s.id, x => ({ ...x, name: e.target.value }))}
                className="flex-1 px-2.5 py-1.5 bg-surface1 border border-line2 rounded-lg text-sm outline-none focus:border-protein"
              />
              <button
                onClick={() => deleteSupp(s.id)}
                className="text-fat text-xs font-bold w-7 h-7 rounded-md border border-line2 active:scale-[0.95]"
              >
                ✕
              </button>
            </div>
          ))}
          <button
            onClick={addSupp}
            className="w-full py-2 rounded-lg border border-dashed border-line3 text-xs font-semibold text-textDim active:scale-[0.98]"
          >
            + Add supplement
          </button>
        </div>
      </div>

      {/* Sticky save bar */}
      <div className="fixed bottom-0 inset-x-0 bg-bg/80 backdrop-blur-md border-t border-line1 px-5 py-3 z-40">
        <div className="max-w-md mx-auto flex gap-2">
          <Link
            href={`/coach/clients/${clientId}/targets`}
            className="flex-1 text-center py-3 rounded-xl bg-surface2 border border-line2 text-sm font-semibold"
          >
            ← Targets
          </Link>
          <button
            onClick={save}
            disabled={!dirty}
            className={`flex-1 py-3 rounded-xl font-semibold text-sm transition-all ${
              dirty ? "bg-protein text-bg active:scale-[0.98]" : "bg-surface2 text-textFaint cursor-not-allowed"
            }`}
          >
            {dirty ? "Save plan" : "Saved"}
          </button>
        </div>
      </div>

      <FoodPicker
        open={picker !== null}
        initial={initialItem}
        onClose={() => setPicker(null)}
        onPick={applyItem}
      />
      <Toast />
    </main>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-[0.4px] font-semibold text-textDim mb-1">
        {label}
      </div>
      {children}
    </div>
  );
}
