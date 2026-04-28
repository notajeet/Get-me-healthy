// Nutrition reference data: micronutrient RDAs (Recommended Daily Allowance),
// scaling helpers for portion sizes, and aggregation utilities.
//
// Sources: ICMR-NIN 2020 (Indian RDAs) for adults 19-50; falls back to FDA Daily
// Values where ICMR doesn't publish a number. We use a single "adult" set for
// simplicity in v0.3 — Phase 1.5 will personalise by age/sex/activity.

import type { Food, MealItem, Micros } from "./types";

export interface MicroTargets extends Required<Pick<Micros,
  "fiber" | "sodium" | "potassium" | "calcium" | "iron" | "magnesium" |
  "zinc" | "vitA" | "vitC" | "vitD" | "vitE" | "vitB12" | "folate"
>> {}

/** ICMR-NIN 2020 (Indian) adult RDAs, leaning to the higher of the male/female ranges. */
export const MICRO_RDA: MicroTargets = {
  fiber: 30,        // g
  sodium: 2000,     // mg (upper limit, not RDA)
  potassium: 3500,  // mg
  calcium: 1000,    // mg
  iron: 19,         // mg (avg of M/F; F=29, M=19; pick M default — coach can tune)
  magnesium: 440,   // mg
  zinc: 17,         // mg
  vitA: 1000,       // µg RAE
  vitC: 80,         // mg
  vitD: 15,         // µg (600 IU)
  vitE: 15,         // mg
  vitB12: 2.4,      // µg
  folate: 300       // µg
};

/** Display config for each micro: label, unit, color, target. */
export interface MicroSpec {
  key: keyof Micros;
  label: string;
  unit: string;
  target: number;
  // "more is better" for most. Some are upper-limits (e.g. sodium): hitting target = bad.
  cap?: boolean;
  color: string;
}

export const MICRO_SPECS: MicroSpec[] = [
  { key: "fiber",     label: "Fiber",       unit: "g",   target: MICRO_RDA.fiber,     color: "#22d3a5" },
  { key: "iron",      label: "Iron",        unit: "mg",  target: MICRO_RDA.iron,      color: "#ef4444" },
  { key: "calcium",   label: "Calcium",     unit: "mg",  target: MICRO_RDA.calcium,   color: "#a78bfa" },
  { key: "potassium", label: "Potassium",   unit: "mg",  target: MICRO_RDA.potassium, color: "#f59e0b" },
  { key: "magnesium", label: "Magnesium",   unit: "mg",  target: MICRO_RDA.magnesium, color: "#60a5fa" },
  { key: "zinc",      label: "Zinc",        unit: "mg",  target: MICRO_RDA.zinc,      color: "#06b6d4" },
  { key: "vitA",      label: "Vit A",       unit: "µg",  target: MICRO_RDA.vitA,      color: "#fb923c" },
  { key: "vitC",      label: "Vit C",       unit: "mg",  target: MICRO_RDA.vitC,      color: "#facc15" },
  { key: "vitD",      label: "Vit D",       unit: "µg",  target: MICRO_RDA.vitD,      color: "#fbbf24" },
  { key: "vitE",      label: "Vit E",       unit: "mg",  target: MICRO_RDA.vitE,      color: "#84cc16" },
  { key: "vitB12",    label: "Vit B12",     unit: "µg",  target: MICRO_RDA.vitB12,    color: "#ec4899" },
  { key: "folate",    label: "Folate",      unit: "µg",  target: MICRO_RDA.folate,    color: "#10b981" },
  { key: "sodium",    label: "Sodium",      unit: "mg",  target: MICRO_RDA.sodium,    cap: true, color: "#94a3b8" }
];

/** Scale a Micros object by a per-serving fraction (qty / food.per). */
export function scaleMicros(m: Micros | undefined, factor: number): Micros {
  if (!m) return {};
  const out: Micros = {};
  (Object.keys(m) as (keyof Micros)[]).forEach(k => {
    const v = m[k];
    if (typeof v === "number") out[k] = +(v * factor).toFixed(2);
  });
  return out;
}

/** Sum two Micros objects key-by-key. Handles undefined safely. */
export function addMicros(a: Micros = {}, b: Micros = {}): Micros {
  const keys = new Set<keyof Micros>([
    ...(Object.keys(a) as (keyof Micros)[]),
    ...(Object.keys(b) as (keyof Micros)[])
  ]);
  const out: Micros = {};
  keys.forEach(k => {
    const va = a[k] ?? 0;
    const vb = b[k] ?? 0;
    if (va || vb) out[k] = +((va + vb)).toFixed(2);
  });
  return out;
}

/** Item-level micros (uses the item's qty against the food's `per`). */
export function itemMicros(item: MealItem, food: Food | undefined): Micros {
  if (!food) return {};
  const factor = item.qty / food.per;
  return scaleMicros(food.micros, factor);
}
