"use client";

// Today's workout — log sets/reps/weight with a rest timer between sets.
// Pulls workout data from localStorage (saved by coach via plan-builder, or
// auto-built from the weekly schedule). Saves set logs back to the same store.

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import RestTimer from "@/components/RestTimer";
import ThemeToggle from "@/components/ThemeToggle";
import Toast, { showToast } from "@/components/Toast";
import MuscleAnatomy from "@/components/MuscleAnatomy";
import { exerciseById, MUSCLE_LABELS } from "@/lib/exercise-db";
import {
  emptySet,
  lastSetForExercise,
  loadWorkout,
  saveWorkout
} from "@/lib/workout-store";
import { activePhase, loadPlan } from "@/lib/coach-store";
import type { MuscleGroup, SetLog, Workout } from "@/lib/types";

const CLIENT_ID = "amandeep"; // Phase 1.5 wires this from auth.

const todayIso = () => new Date().toISOString().slice(0, 10);
const dayOfWeek = () => new Date().getDay(); // 0=Sun..6=Sat

export default function WorkoutPage() {
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [restFor, setRestFor] = useState<{ exerciseId: string; seconds: number } | null>(null);

  // Hydrate today's workout. If client hasn't started one but the coach has assigned
  // a weekly schedule with today's slot filled, materialise it.
  useEffect(() => {
    const iso = todayIso();
    let w = loadWorkout(CLIENT_ID, iso);
    if (!w) {
      const plan = loadPlan(CLIENT_ID);
      const dow = dayOfWeek();
      const template = plan.workouts?.find(t => parseInt(t.date.split("_")[1] ?? "-1", 10) === dow);
      if (template) {
        w = {
          ...template,
          id: `live_${iso}_${Math.random().toString(36).slice(2, 6)}`,
          date: iso,
          // Reset all set logs for the live session.
          exercises: template.exercises.map(ex => ({
            ...ex,
            sets: Array.from({ length: ex.targetSets }, () => emptySet())
          }))
        };
        saveWorkout(w);
      }
    }
    setWorkout(w);
  }, []);

  // Aggregate which muscles today's session targets, for the hero anatomy.
  const targetedMuscles = useMemo<{ primary: MuscleGroup[]; secondary: MuscleGroup[] }>(() => {
    if (!workout) return { primary: [], secondary: [] };
    const p = new Set<MuscleGroup>();
    const s = new Set<MuscleGroup>();
    workout.exercises.forEach(we => {
      const ex = exerciseById(we.exerciseId);
      ex?.primary.forEach(m => p.add(m));
      ex?.secondary?.forEach(m => s.add(m));
    });
    return { primary: [...p], secondary: [...s] };
  }, [workout]);

  function patchWorkout(updater: (w: Workout) => Workout) {
    setWorkout(w => {
      if (!w) return w;
      const next = updater(w);
      saveWorkout(next);
      return next;
    });
  }

  function setSet(exId: string, setIdx: number, patch: Partial<SetLog>) {
    patchWorkout(w => ({
      ...w,
      exercises: w.exercises.map(ex =>
        ex.id !== exId
          ? ex
          : { ...ex, sets: ex.sets.map((s, i) => (i === setIdx ? { ...s, ...patch } : s)) }
      )
    }));
  }

  function markSetDone(exId: string, setIdx: number, restSec: number) {
    patchWorkout(w => {
      const start = w.startedAt ?? new Date().toISOString();
      return {
        ...w,
        startedAt: start,
        exercises: w.exercises.map(ex =>
          ex.id !== exId
            ? ex
            : {
                ...ex,
                sets: ex.sets.map((s, i) =>
                  i === setIdx ? { ...s, done: true, doneAt: new Date().toISOString() } : s
                )
              }
        )
      };
    });
    setRestFor({ exerciseId: exId, seconds: restSec });
    showToast("Set logged ✓");
  }

  function addSet(exId: string) {
    patchWorkout(w => ({
      ...w,
      exercises: w.exercises.map(ex => (ex.id !== exId ? ex : { ...ex, sets: [...ex.sets, emptySet()] }))
    }));
  }

  function finish() {
    patchWorkout(w => ({ ...w, finishedAt: new Date().toISOString() }));
    showToast("Workout finished 💪");
  }

  if (!workout) {
    return (
      <main className="max-w-md mx-auto px-5 pt-6 pb-20">
        <div className="flex items-center justify-between mb-5">
          <Link href="/today" className="text-textDim text-sm">← Back</Link>
          <ThemeToggle />
        </div>
        <div className="anim-in">
          <div className="text-xs uppercase tracking-[0.4px] font-semibold text-textDim">
            Today
          </div>
          <h1 className="font-display text-3xl font-bold mt-1 leading-tight">
            No workout assigned
          </h1>
          <p className="text-textDim text-sm mt-1">
            Your coach hasn&apos;t scheduled one for today, or it&apos;s a rest day.
          </p>
          <Link
            href="/exercises"
            className="inline-block mt-5 px-4 py-3 rounded-xl bg-protein text-bg font-semibold text-sm"
          >
            Browse exercise library →
          </Link>
        </div>
      </main>
    );
  }

  const totalSets = workout.exercises.reduce((s, e) => s + e.sets.length, 0);
  const doneSets = workout.exercises.reduce((s, e) => s + e.sets.filter(x => x.done).length, 0);
  const progress = totalSets ? Math.round((doneSets / totalSets) * 100) : 0;
  const isDone = totalSets > 0 && doneSets === totalSets;

  return (
    <main className="max-w-md mx-auto px-5 pt-6 pb-32">
      <div className="flex items-center justify-between mb-5 anim-in">
        <Link href="/today" className="text-textDim text-sm">← Today</Link>
        <ThemeToggle />
      </div>

      {/* Hero header */}
      <div className="anim-in" style={{ animationDelay: "40ms" }}>
        <div className="text-xs uppercase tracking-[0.4px] font-semibold text-textDim">
          Today&apos;s session
        </div>
        <h1 className="font-display text-3xl font-bold mt-1 leading-tight">
          {workout.name}
        </h1>
      </div>

      {/* Anatomy hero */}
      <div className="card rounded-2xl p-4 mt-4 anim-in" style={{ animationDelay: "80ms" }}>
        <div className="text-xs uppercase tracking-[0.5px] font-semibold text-textDim mb-1">
          Today&apos;s muscles
        </div>
        <MuscleAnatomy targets={targetedMuscles.primary} secondary={targetedMuscles.secondary} />
        <div className="mt-2 flex flex-wrap gap-1.5">
          {targetedMuscles.primary.map(m => (
            <span
              key={m}
              className="text-[11px] font-semibold px-2 py-1 rounded-full"
              style={{ background: "rgba(34,211,165,0.12)", color: "#22d3a5" }}
            >
              {MUSCLE_LABELS[m]}
            </span>
          ))}
        </div>
      </div>

      {/* Progress */}
      <div className="mt-4 card rounded-xl p-3 flex items-center gap-3 anim-in" style={{ animationDelay: "120ms" }}>
        <div>
          <div className="text-[10px] uppercase tracking-[0.4px] font-semibold text-textDim">
            Progress
          </div>
          <div className="font-display font-bold text-xl mt-0.5">{progress}%</div>
        </div>
        <div className="flex-1 h-2 bg-surface2 rounded-full overflow-hidden">
          <div
            className="h-full bg-protein transition-[width] duration-700 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="text-[12px] text-textDim font-display tabular-nums">
          {doneSets}/{totalSets}
        </div>
      </div>

      {/* Exercises */}
      <div className="mt-4 space-y-3">
        {workout.exercises.map((we, i) => {
          const ex = exerciseById(we.exerciseId);
          const last = lastSetForExercise(workout.clientId, we.exerciseId, workout.date);
          return (
            <div
              key={we.id}
              className="card rounded-2xl p-4 anim-in"
              style={{ animationDelay: `${160 + i * 40}ms` }}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="min-w-0">
                  <Link
                    href={`/exercises/${we.exerciseId}`}
                    className="font-semibold text-[15px] truncate block"
                  >
                    {ex?.name ?? we.exerciseId}
                  </Link>
                  <div className="text-[11px] text-textDim mt-0.5">
                    Target: {we.targetSets} × {we.targetReps} · Rest {we.restSec}s
                  </div>
                </div>
                {last && (
                  <div className="text-[11px] text-right text-textDim">
                    Last:
                    <div className="font-display font-semibold text-text">
                      {last.reps} × {last.weight}kg
                    </div>
                  </div>
                )}
              </div>

              {/* Sets */}
              <div className="space-y-1.5">
                {we.sets.map((s, idx) => (
                  <SetRow
                    key={s.id}
                    setNum={idx + 1}
                    set={s}
                    onChange={patch => setSet(we.id, idx, patch)}
                    onDone={() => markSetDone(we.id, idx, we.restSec)}
                  />
                ))}
              </div>
              <button
                onClick={() => addSet(we.id)}
                className="mt-2 w-full py-2 rounded-lg border border-dashed border-line3 text-xs font-semibold text-textDim active:scale-[0.98]"
              >
                + Add set
              </button>
            </div>
          );
        })}
      </div>

      {/* Finish button */}
      {!workout.finishedAt && (
        <button
          onClick={finish}
          disabled={!isDone}
          className={`mt-6 w-full py-3 rounded-xl font-semibold text-sm transition-all ${
            isDone ? "bg-protein text-bg active:scale-[0.98]" : "bg-surface2 text-textFaint cursor-not-allowed"
          }`}
        >
          {isDone ? "Finish workout 💪" : `Complete all sets to finish (${doneSets}/${totalSets})`}
        </button>
      )}
      {workout.finishedAt && (
        <div className="mt-6 card rounded-2xl p-4 text-center">
          <div className="text-3xl mb-1">✅</div>
          <div className="font-display font-bold">Workout done</div>
          <div className="text-textDim text-sm mt-1">
            Finished at {new Date(workout.finishedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </div>
        </div>
      )}

      {restFor && (
        <RestTimer
          seconds={restFor.seconds}
          onDone={() => setRestFor(null)}
          onCancel={() => setRestFor(null)}
        />
      )}
      <Toast />
    </main>
  );
}

function SetRow({
  setNum,
  set,
  onChange,
  onDone
}: {
  setNum: number;
  set: SetLog;
  onChange: (patch: Partial<SetLog>) => void;
  onDone: () => void;
}) {
  return (
    <div
      className={`flex items-center gap-2 rounded-lg p-2 ${
        set.done ? "bg-protein/10 border border-protein/30" : "bg-surface1 border border-line1"
      }`}
    >
      <div className="w-7 h-7 rounded-full bg-surface2 border border-line2 flex items-center justify-center text-[12px] font-bold tabular-nums">
        {setNum}
      </div>
      <input
        type="number"
        inputMode="numeric"
        value={set.weight || ""}
        onChange={e => onChange({ weight: parseFloat(e.target.value) || 0 })}
        placeholder="kg"
        className="flex-1 px-2 py-1.5 bg-bg2 border border-line2 rounded-md text-center font-display font-bold text-sm outline-none focus:border-protein"
      />
      <span className="text-textFaint text-xs">×</span>
      <input
        type="number"
        inputMode="numeric"
        value={set.reps || ""}
        onChange={e => onChange({ reps: parseInt(e.target.value, 10) || 0 })}
        placeholder="reps"
        className="flex-1 px-2 py-1.5 bg-bg2 border border-line2 rounded-md text-center font-display font-bold text-sm outline-none focus:border-protein"
      />
      <button
        onClick={onDone}
        disabled={set.done || (!set.reps && !set.weight)}
        className={`w-9 h-9 rounded-md flex items-center justify-center text-[15px] font-bold transition-all ${
          set.done
            ? "bg-protein text-bg"
            : set.reps || set.weight
            ? "bg-surface2 border border-line2 active:scale-[0.94]"
            : "bg-surface1 border border-line1 text-textFaint"
        }`}
        aria-label="Mark set done"
      >
        {set.done ? "✓" : "·"}
      </button>
    </div>
  );
}
