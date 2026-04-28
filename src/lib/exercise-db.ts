// Exercise library accessor — combines the curated seed with custom exercises
// the coach has added (via a future "+ Add exercise" UI). Mirrors food-db.ts
// patterns: read-through helpers + a writeable custom store in localStorage.

import type { Exercise, MuscleGroup } from "./types";
import { EXERCISES_SEED } from "@/data/exercises-seed";

const CUSTOM_KEY = "gmh_custom_exercises";

function readCustom(): Exercise[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CUSTOM_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Exercise[]) : [];
  } catch {
    return [];
  }
}

function writeCustom(list: Exercise[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CUSTOM_KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
}

export function addCustomExercise(ex: Exercise): Exercise[] {
  const next = readCustom().filter(e => e.id !== ex.id);
  next.push(ex);
  writeCustom(next);
  return next;
}

export const EXERCISES: Exercise[] = EXERCISES_SEED;

export function allExercises(): Exercise[] {
  const custom = readCustom();
  if (!custom.length) return EXERCISES_SEED;
  const ids = new Set(custom.map(e => e.id));
  return [...EXERCISES_SEED.filter(e => !ids.has(e.id)), ...custom];
}

export function exerciseById(id: string): Exercise | undefined {
  const custom = readCustom().find(e => e.id === id);
  if (custom) return custom;
  return EXERCISES_SEED.find(e => e.id === id);
}

export function searchExercises(q: string): Exercise[] {
  const term = q.trim().toLowerCase();
  if (!term) return allExercises();
  return allExercises().filter(
    e => e.name.toLowerCase().includes(term) || e.id.toLowerCase().includes(term)
  );
}

/** Friendly muscle-group label (we keep IDs short; UI gets nice names here). */
export const MUSCLE_LABELS: Record<MuscleGroup, string> = {
  chest: "Chest",
  front_delts: "Front Delts",
  side_delts: "Side Delts",
  rear_delts: "Rear Delts",
  biceps: "Biceps",
  triceps: "Triceps",
  forearms: "Forearms",
  abs: "Abs",
  obliques: "Obliques",
  traps: "Traps",
  lats: "Lats",
  lower_back: "Lower Back",
  glutes: "Glutes",
  quads: "Quads",
  hamstrings: "Hamstrings",
  calves: "Calves",
  adductors: "Adductors"
};

export const MUSCLE_FILTER_GROUPS: { label: string; muscles: MuscleGroup[] }[] = [
  { label: "Chest",     muscles: ["chest"] },
  { label: "Back",      muscles: ["lats", "traps", "rear_delts", "lower_back"] },
  { label: "Shoulders", muscles: ["front_delts", "side_delts", "rear_delts"] },
  { label: "Arms",      muscles: ["biceps", "triceps", "forearms"] },
  { label: "Legs",      muscles: ["quads", "hamstrings", "glutes", "calves", "adductors"] },
  { label: "Core",      muscles: ["abs", "obliques"] }
];
