// Coach-side persistence for plan + macro authoring.
//
// v0.2: localStorage on the coach's browser. Good enough to demo and let the coach
// build real plans for Amandeep without DB writes wired up yet.
//
// v0.3 (Phase 1.5): swap each loadPlan/savePlan for a Supabase fetch/upsert. The shape
// of `ClientPlanData` already matches the schema, so the swap is mechanical.

import type { ClientPlanData, MacroPhase, Meal, Supplement, Targets } from "./types";
import { PLAN as AMANDEEP_PLAN, SUPPS as AMANDEEP_SUPPS, TARGETS as AMANDEEP_TARGETS } from "./seed-amandeep";

const KEY_PREFIX = "gmh_plan_";

function key(clientId: string) {
  return KEY_PREFIX + clientId;
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Returns sensible starter content for a brand-new client. */
function seedFor(clientId: string): ClientPlanData {
  // Amandeep gets the curated plan. Everyone else starts with his structure
  // so the coach has something to edit instead of an empty list.
  const startingPhase: MacroPhase = {
    id: "phase_initial",
    name: "Maintenance",
    startDate: todayIso(),
    endDate: null,
    targets: { ...AMANDEEP_TARGETS }
  };
  return {
    clientId,
    updatedAt: new Date().toISOString(),
    phases: [startingPhase],
    meals: AMANDEEP_PLAN.meals.map(m => ({ ...m, options: m.options.map(o => ({ ...o, items: [...o.items] })) })),
    supps: [...AMANDEEP_SUPPS]
  };
}

export function loadPlan(clientId: string): ClientPlanData {
  if (typeof window === "undefined") return seedFor(clientId);
  try {
    const raw = localStorage.getItem(key(clientId));
    if (raw) {
      const parsed = JSON.parse(raw) as ClientPlanData;
      // Defensive: ensure required fields exist (handles older shape if present).
      if (!parsed.phases) parsed.phases = seedFor(clientId).phases;
      if (!parsed.meals) parsed.meals = seedFor(clientId).meals;
      if (!parsed.supps) parsed.supps = [];
      return parsed;
    }
  } catch {
    /* ignore — fall through to seed */
  }
  return seedFor(clientId);
}

export function savePlan(plan: ClientPlanData): ClientPlanData {
  const next = { ...plan, updatedAt: new Date().toISOString() };
  if (typeof window === "undefined") return next;
  try {
    localStorage.setItem(key(plan.clientId), JSON.stringify(next));
  } catch {
    /* ignore quota / private mode */
  }
  return next;
}

/** Pick the active phase given today's date. Falls back to the latest phase. */
export function activePhase(plan: ClientPlanData, isoDate = todayIso()): MacroPhase | null {
  if (plan.phases.length === 0) return null;
  const sorted = [...plan.phases].sort((a, b) => a.startDate.localeCompare(b.startDate));
  for (let i = sorted.length - 1; i >= 0; i--) {
    const p = sorted[i];
    if (p.startDate <= isoDate && (!p.endDate || p.endDate >= isoDate)) return p;
  }
  return sorted[sorted.length - 1];
}

/** Currently-effective targets for a client (active phase's targets). */
export function activeTargets(plan: ClientPlanData): Targets {
  const p = activePhase(plan);
  return p ? p.targets : { p: 0, c: 0, f: 0, kcal: 0 };
}

// ---------- ID helpers ----------

export function newId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

// ---------- Macro math helpers ----------

/** kcal derived from grams: P*4 + C*4 + F*9. Used to keep the "calories" number honest. */
export function kcalFromMacros(p: number, c: number, f: number): number {
  return Math.round(p * 4 + c * 4 + f * 9);
}

// ---------- Re-exports for convenience ----------

export type { ClientPlanData, MacroPhase, Meal, Supplement, Targets };
