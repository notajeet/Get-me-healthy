// Food database — combines the curated SEED_FOODS with custom foods the user has
// added (via barcode scan or recipe import). foodById() and search transparently
// query both. Layer 3 (Phase 1.5) will swap the seed import for a Supabase fetch.

import type { Food, MealItem, MacroTotals, Micros } from "./types";
import { SEED_FOODS } from "@/data/foods-seed";
import { itemMicros } from "./nutrition";

// ---------- Custom-foods store (browser localStorage) ----------

const CUSTOM_KEY = "gmh_custom_foods";

function readCustom(): Food[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CUSTOM_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Food[]) : [];
  } catch {
    return [];
  }
}

function writeCustom(list: Food[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CUSTOM_KEY, JSON.stringify(list));
  } catch {
    /* ignore quota */
  }
}

/** Append (or replace by id) a single custom food. Returns the merged list. */
export function addCustomFood(food: Food): Food[] {
  const existing = readCustom();
  const next = existing.filter(f => f.id !== food.id);
  next.push(food);
  writeCustom(next);
  return next;
}

export function removeCustomFood(id: string): Food[] {
  const next = readCustom().filter(f => f.id !== id);
  writeCustom(next);
  return next;
}

export function listCustomFoods(): Food[] {
  return readCustom();
}

// ---------- Combined access ----------

/** Static seed list. Components iterating this still work; for reactive lists use allFoods(). */
export const FOOD_DB: Food[] = SEED_FOODS;

/** Returns seed + custom (deduped by id, custom wins). Safe on server (no custom). */
export function allFoods(): Food[] {
  const custom = readCustom();
  if (custom.length === 0) return SEED_FOODS;
  const customIds = new Set(custom.map(f => f.id));
  return [...SEED_FOODS.filter(f => !customIds.has(f.id)), ...custom];
}

export function foodById(id: string): Food | undefined {
  // Custom first, so user-edited overrides win.
  const custom = readCustom().find(f => f.id === id);
  if (custom) return custom;
  return SEED_FOODS.find(f => f.id === id);
}

export function findByBarcode(barcode: string): Food | undefined {
  return allFoods().find(f => f.barcode === barcode);
}

export function searchFoods(q: string, limit = 50): Food[] {
  const term = q.trim().toLowerCase();
  if (!term) return allFoods().slice(0, limit);
  return allFoods()
    .filter(f =>
      f.name.toLowerCase().includes(term) ||
      f.brand?.toLowerCase().includes(term) ||
      f.id.toLowerCase().includes(term)
    )
    .slice(0, limit);
}

// ---------- Per-item macro / micro math ----------

export function itemMacros(item: MealItem): MacroTotals {
  const f = foodById(item.foodId);
  if (!f) return { p: 0, c: 0, f: 0, kcal: 0 };
  const m = item.qty / f.per;
  return {
    p: +(f.p * m).toFixed(1),
    c: +(f.c * m).toFixed(1),
    f: +(f.f * m).toFixed(1),
    kcal: Math.round(f.kcal * m)
  };
}

export function itemMicrosFor(item: MealItem): Micros {
  return itemMicros(item, foodById(item.foodId));
}
