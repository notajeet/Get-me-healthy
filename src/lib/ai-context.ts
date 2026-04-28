// Builds a compact "what the AI Coach knows about this client" brief from
// localStorage state. Goal: ~600 tokens of useful context, not a brain dump.
//
// The brief covers:
//   - Active phase + targets
//   - Today's macros so far + meals logged
//   - Last 7 days summary (kcal avg, protein avg, meal-completion rate, weight if any)
//   - Today's assigned workout (or rest day) + sets logged so far
//   - Plan structure (meal slot names, rep options count) — not full ingredient lists
//   - Supplements

import { activePhase, loadPlan } from "./coach-store";
import { foodById, itemMacros } from "./food-db";
import { exerciseById, MUSCLE_LABELS } from "./exercise-db";
import { loadWorkout } from "./workout-store";
import type { DayState, MacroTotals, MuscleGroup } from "./types";

const dayKey = (clientId: string, iso: string) => `${clientId}_day_${iso}`;

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function isoDaysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

function loadDay(clientId: string, iso: string): DayState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(dayKey(clientId, iso));
    if (raw) return JSON.parse(raw) as DayState;
  } catch {
    /* ignore */
  }
  return null;
}

function macrosFromDay(day: DayState | null, clientId: string): MacroTotals & { mealsDone: number; mealsTotal: number } {
  const totals: MacroTotals = { p: 0, c: 0, f: 0, kcal: 0 };
  if (!day) return { ...totals, mealsDone: 0, mealsTotal: 0 };
  const plan = loadPlan(clientId);
  let mealsDone = 0;
  plan.meals.forEach(meal => {
    if (!day.mealsDone[meal.id]) return;
    mealsDone++;
    const optIdx = day.chosenOption[meal.id] ?? 0;
    const opt = meal.options[optIdx];
    if (!opt) return;
    opt.items.forEach((item, itemIdx) => {
      const swapKey = `${meal.id}_${optIdx}_${itemIdx}`;
      const finalItem = day.swaps?.[swapKey] || item;
      const m = itemMacros(finalItem);
      totals.p += m.p;
      totals.c += m.c;
      totals.f += m.f;
      totals.kcal += m.kcal;
    });
  });
  return { ...totals, mealsDone, mealsTotal: plan.meals.length };
}

export interface ContextBrief {
  /** Plain-text brief intended to go straight into the system prompt. */
  text: string;
  /** Useful for the chat-suggestion follow-up prompts. */
  meta: {
    clientName: string;
    todayTargets: { p: number; c: number; f: number; kcal: number } | null;
    todayLogged: MacroTotals;
  };
}

/**
 * Build the context brief for `clientId`. Caller passes a friendly name
 * (until auth is wired and we can fetch from `profiles`).
 */
export function buildContextBrief(clientId: string, clientName: string): ContextBrief {
  const lines: string[] = [];
  lines.push(`=== ${clientName}'s snapshot ===`);

  const plan = loadPlan(clientId);
  const phase = activePhase(plan);

  if (phase) {
    lines.push(
      `Active phase: ${phase.name} (${phase.startDate}${phase.endDate ? ` → ${phase.endDate}` : " → ongoing"})`
    );
    lines.push(
      `Targets: ${phase.targets.p}P · ${phase.targets.c}C · ${phase.targets.f}F · ${phase.targets.kcal} kcal`
    );
    if (phase.note) lines.push(`Coach note: "${phase.note}"`);
  } else {
    lines.push("No active phase set.");
  }

  // Today
  const today = loadDay(clientId, todayIso());
  const todayMacros = macrosFromDay(today, clientId);
  lines.push(
    `Today logged so far: ${Math.round(todayMacros.p)}P · ${Math.round(todayMacros.c)}C · ${Math.round(todayMacros.f)}F · ${Math.round(todayMacros.kcal)} kcal (${todayMacros.mealsDone}/${todayMacros.mealsTotal} meals)`
  );
  if (today) {
    lines.push(`Water today: ${(today.water * 0.5).toFixed(1)} L · Steps: ${today.steps}`);
  }

  // Last 7 days
  const past: { date: string; kcal: number; p: number; meals: string }[] = [];
  for (let i = 1; i <= 7; i++) {
    const iso = isoDaysAgo(i);
    const d = loadDay(clientId, iso);
    if (!d) continue;
    const m = macrosFromDay(d, clientId);
    past.push({
      date: iso,
      kcal: Math.round(m.kcal),
      p: Math.round(m.p),
      meals: `${m.mealsDone}/${m.mealsTotal}`
    });
  }
  if (past.length) {
    const avgK = Math.round(past.reduce((s, x) => s + x.kcal, 0) / past.length);
    const avgP = Math.round(past.reduce((s, x) => s + x.p, 0) / past.length);
    lines.push(
      `Past ${past.length} days: avg ${avgK} kcal, ${avgP}g protein. Meal completion: ${past
        .map(x => x.meals)
        .join(", ")}`
    );
  } else {
    lines.push("Past 7 days: no logged data yet.");
  }

  // Workout
  const workout = loadWorkout(clientId, todayIso());
  if (workout) {
    const muscleSet = new Set<MuscleGroup>();
    workout.exercises.forEach(we => {
      const ex = exerciseById(we.exerciseId);
      ex?.primary.forEach(m => muscleSet.add(m));
    });
    const setsDone = workout.exercises.reduce((s, e) => s + e.sets.filter(x => x.done).length, 0);
    const setsTotal = workout.exercises.reduce((s, e) => s + e.sets.length, 0);
    lines.push(
      `Today's workout: "${workout.name}" — ${[...muscleSet].map(m => MUSCLE_LABELS[m]).join(", ")} (${setsDone}/${setsTotal} sets logged${workout.finishedAt ? ", finished" : ""})`
    );
  } else if (plan.workouts && plan.workouts.length) {
    const dow = new Date().getDay();
    const t = plan.workouts.find(w => parseInt(w.date.split("_")[1] ?? "-1", 10) === dow);
    if (t) lines.push(`Today's scheduled workout (not started): "${t.name}" — ${t.exercises.length} exercises.`);
    else lines.push("Today is a rest day.");
  } else {
    lines.push("No workouts scheduled this week.");
  }

  // Plan structure
  lines.push(
    `Plan: ${plan.meals.length} meals (${plan.meals.map(m => `${m.name} ${m.options.length}-option`).join(", ")}). Supplements: ${plan.supps.map(s => s.name).join(", ") || "none"}.`
  );

  // Sample of foods the client has been eating recently (helps with food-swap suggestions)
  if (today) {
    const ids = new Set<string>();
    plan.meals.forEach(meal => {
      const optIdx = today.chosenOption[meal.id] ?? 0;
      meal.options[optIdx]?.items.forEach((item, ii) => {
        const sw = today.swaps?.[`${meal.id}_${optIdx}_${ii}`];
        const final = sw || item;
        ids.add(final.foodId);
      });
    });
    const names = [...ids].slice(0, 8).map(id => foodById(id)?.name).filter(Boolean);
    if (names.length) lines.push(`Today's chosen foods: ${names.join(", ")}.`);
  }

  lines.push("=== End snapshot ===");

  return {
    text: lines.join("\n"),
    meta: {
      clientName,
      todayTargets: phase ? { ...phase.targets } : null,
      todayLogged: { p: todayMacros.p, c: todayMacros.c, f: todayMacros.f, kcal: todayMacros.kcal }
    }
  };
}
