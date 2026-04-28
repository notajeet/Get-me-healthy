// Workouts storage (v0.4) — localStorage-backed, mirrors what the Supabase
// `workouts` + `workout_logs` tables will hold in Phase 1.5.
//
// Two layers:
//  1) coach-authored "weekly schedule" — what workouts a client should do on
//     each weekday (Mon-Sun). Stored on the coach's plan via ClientPlanData.
//  2) client-authored "live workout" — instances per calendar date with set logs.

import type { SetLog, Workout, WorkoutExercise } from "./types";
import { newId } from "./coach-store";

const KEY_PREFIX = "gmh_workout_";

function key(clientId: string, isoDate: string) {
  return `${KEY_PREFIX}${clientId}_${isoDate}`;
}

export function loadWorkout(clientId: string, isoDate: string): Workout | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(key(clientId, isoDate));
    if (raw) return JSON.parse(raw) as Workout;
  } catch {
    /* ignore */
  }
  return null;
}

export function saveWorkout(w: Workout): Workout {
  if (typeof window === "undefined") return w;
  try {
    localStorage.setItem(key(w.clientId, w.date), JSON.stringify(w));
  } catch {
    /* ignore */
  }
  return w;
}

/** Find the most recent set log for a given exerciseId — used for the "last time" hint. */
export function lastSetForExercise(
  clientId: string,
  exerciseId: string,
  beforeIso: string
): SetLog | null {
  if (typeof window === "undefined") return null;
  // Walk back up to 90 days for a previous logged set of this exercise.
  const start = new Date(beforeIso);
  for (let i = 1; i <= 90; i++) {
    const d = new Date(start);
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const w = loadWorkout(clientId, iso);
    if (!w) continue;
    const ex = w.exercises.find(e => e.exerciseId === exerciseId);
    if (!ex) continue;
    const lastDone = [...ex.sets].reverse().find(s => s.done);
    if (lastDone) return lastDone;
  }
  return null;
}

// ---------- Set helpers ----------

export function emptySet(): SetLog {
  return { id: newId("set"), reps: 0, weight: 0, done: false };
}

export function makeWorkoutExercise(exerciseId: string, sets = 3, reps = "8-12", restSec = 90): WorkoutExercise {
  return {
    id: newId("we"),
    exerciseId,
    targetSets: sets,
    targetReps: reps,
    restSec,
    sets: Array.from({ length: sets }, () => emptySet())
  };
}

export function makeWorkout(clientId: string, isoDate: string, name: string, exerciseIds: string[]): Workout {
  return {
    id: newId("w"),
    clientId,
    date: isoDate,
    name,
    exercises: exerciseIds.map(id => makeWorkoutExercise(id))
  };
}
