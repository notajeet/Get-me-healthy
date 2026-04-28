"use client";

// Coach: assign a weekly workout schedule (Mon-Sun) to a client.
// Each day either has a workout template or is a rest day. Templates store sets,
// target reps, rest. The client's WorkoutPage materialises the day's template
// into a live workout when they hit /workout.

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import Toast, { showToast } from "@/components/Toast";
import { allExercises, MUSCLE_LABELS, exerciseById } from "@/lib/exercise-db";
import { loadPlan, newId, savePlan } from "@/lib/coach-store";
import { makeWorkoutExercise } from "@/lib/workout-store";
import { MOCK_CLIENTS } from "@/lib/mock-clients";
import type { ClientPlanData, Workout } from "@/lib/types";

const DAYS = [
  { dow: 0, label: "Sun" },
  { dow: 1, label: "Mon" },
  { dow: 2, label: "Tue" },
  { dow: 3, label: "Wed" },
  { dow: 4, label: "Thu" },
  { dow: 5, label: "Fri" },
  { dow: 6, label: "Sat" }
];

const dowKey = (dow: number) => `dow_${dow}`;

export default function CoachWorkoutsPage({ params }: { params: { id: string } }) {
  const clientId = params.id;
  const client = MOCK_CLIENTS.find(c => c.id === clientId);
  const clientName = client?.name || clientId;

  const [plan, setPlan] = useState<ClientPlanData | null>(null);
  const [activeDow, setActiveDow] = useState<number>(1);
  const [picker, setPicker] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    const p = loadPlan(clientId);
    if (!p.workouts) p.workouts = [];
    setPlan(p);
  }, [clientId]);

  const todayWorkout = useMemo<Workout | null>(() => {
    if (!plan) return null;
    return plan.workouts?.find(w => w.date === dowKey(activeDow)) ?? null;
  }, [plan, activeDow]);

  function patch(updater: (p: ClientPlanData) => ClientPlanData) {
    setPlan(p => (p ? updater(p) : p));
    setDirty(true);
  }

  function ensureDayWorkout(): Workout {
    const existing = todayWorkout;
    if (existing) return existing;
    const fresh: Workout = {
      id: newId("w"),
      clientId,
      date: dowKey(activeDow),
      name: `${DAYS[activeDow].label} session`,
      exercises: []
    };
    patch(p => ({ ...p, workouts: [...(p.workouts ?? []), fresh] }));
    return fresh;
  }

  function setWorkoutName(name: string) {
    patch(p => ({
      ...p,
      workouts: (p.workouts ?? []).map(w => (w.date === dowKey(activeDow) ? { ...w, name } : w))
    }));
  }

  function addExercise(exerciseId: string) {
    ensureDayWorkout();
    patch(p => ({
      ...p,
      workouts: (p.workouts ?? []).map(w =>
        w.date !== dowKey(activeDow)
          ? w
          : { ...w, exercises: [...w.exercises, makeWorkoutExercise(exerciseId)] }
      )
    }));
    setPicker(false);
  }

  function updateWE(weId: string, updater: (we: NonNullable<Workout["exercises"]>[number]) => NonNullable<Workout["exercises"]>[number]) {
    patch(p => ({
      ...p,
      workouts: (p.workouts ?? []).map(w =>
        w.date !== dowKey(activeDow)
          ? w
          : { ...w, exercises: w.exercises.map(e => (e.id === weId ? updater(e) : e)) }
      )
    }));
  }

  function removeWE(weId: string) {
    patch(p => ({
      ...p,
      workouts: (p.workouts ?? []).map(w =>
        w.date !== dowKey(activeDow) ? w : { ...w, exercises: w.exercises.filter(e => e.id !== weId) }
      )
    }));
  }

  function deleteDay() {
    patch(p => ({ ...p, workouts: (p.workouts ?? []).filter(w => w.date !== dowKey(activeDow)) }));
  }

  function save() {
    if (!plan) return;
    savePlan(plan);
    setDirty(false);
    showToast("Schedule saved ✓");
  }

  if (!plan) return <main className="max-w-md mx-auto px-5 pt-10 text-textDim">Loading…</main>;

  return (
    <main className="max-w-md mx-auto px-5 pt-6 pb-28">
      <div className="flex items-center justify-between mb-5 anim-in">
        <Link href="/coach" className="text-textDim text-sm">← All clients</Link>
        <ThemeToggle />
      </div>

      <div className="anim-in" style={{ animationDelay: "40ms" }}>
        <div className="text-xs uppercase tracking-[0.4px] font-semibold text-textDim">
          Workout schedule
        </div>
        <h1 className="font-display text-3xl font-bold mt-1 leading-tight">{clientName}</h1>
        <p className="text-textDim text-sm mt-1">
          Weekly template — repeats every week. Days with no workout are rest days.
        </p>
      </div>

      {/* Day tabs */}
      <div className="mt-5 flex gap-1 anim-in" style={{ animationDelay: "80ms" }}>
        {DAYS.map(d => {
          const has = (plan.workouts ?? []).some(w => w.date === dowKey(d.dow));
          const isActive = d.dow === activeDow;
          return (
            <button
              key={d.dow}
              onClick={() => setActiveDow(d.dow)}
              className={`flex-1 py-2 rounded-lg text-[11px] font-bold uppercase tracking-[0.4px] border ${
                isActive
                  ? "bg-text text-bg border-text"
                  : has
                  ? "bg-protein/[0.10] text-protein border-protein/30"
                  : "bg-surface1 text-textDim border-line2"
              }`}
            >
              {d.label}
              {has && !isActive && <div className="text-[8px] mt-0.5 normal-case">●</div>}
            </button>
          );
        })}
      </div>

      {/* Day editor */}
      <div className="mt-4">
        {!todayWorkout ? (
          <div className="card rounded-2xl p-5 text-center anim-in" style={{ animationDelay: "120ms" }}>
            <div className="text-3xl mb-2">🛌</div>
            <div className="font-display font-bold text-base">Rest day</div>
            <div className="text-textDim text-sm mt-1">
              No workout for {DAYS[activeDow].label}. Add one if it's a training day.
            </div>
            <button
              onClick={() => {
                ensureDayWorkout();
              }}
              className="mt-4 px-4 py-2.5 rounded-xl bg-protein text-bg font-semibold text-sm"
            >
              + Add workout to {DAYS[activeDow].label}
            </button>
          </div>
        ) : (
          <div className="card rounded-2xl p-4 anim-in" style={{ animationDelay: "120ms" }}>
            <div className="text-[11px] uppercase tracking-[0.4px] font-semibold text-textDim mb-1">
              Workout name
            </div>
            <input
              value={todayWorkout.name}
              onChange={e => setWorkoutName(e.target.value)}
              className="w-full px-3 py-2 bg-surface1 border border-line2 rounded-lg text-sm font-semibold outline-none focus:border-protein"
              placeholder="Push Day, Lower A, Pull, etc."
            />

            <div className="mt-4 space-y-2">
              {todayWorkout.exercises.length === 0 ? (
                <div className="text-textDim text-sm py-4 text-center">No exercises yet.</div>
              ) : (
                todayWorkout.exercises.map(we => {
                  const ex = exerciseById(we.exerciseId);
                  return (
                    <div key={we.id} className="bg-surface1 rounded-xl p-3 border border-line1">
                      <div className="flex items-start justify-between mb-2">
                        <div className="min-w-0">
                          <div className="font-semibold text-sm truncate">{ex?.name ?? we.exerciseId}</div>
                          <div className="text-[10px] text-textDim mt-0.5 uppercase tracking-[0.3px]">
                            {ex?.primary.map(m => MUSCLE_LABELS[m]).join(" · ")}
                          </div>
                        </div>
                        <button
                          onClick={() => removeWE(we.id)}
                          className="text-fat text-xs font-bold w-7 h-7 rounded-md border border-line2"
                        >
                          ✕
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <NumberField
                          label="Sets"
                          value={we.targetSets}
                          onChange={n => updateWE(we.id, x => ({ ...x, targetSets: Math.max(1, n) }))}
                        />
                        <TextField
                          label="Reps"
                          value={we.targetReps}
                          onChange={v => updateWE(we.id, x => ({ ...x, targetReps: v }))}
                        />
                        <NumberField
                          label="Rest (s)"
                          value={we.restSec}
                          onChange={n => updateWE(we.id, x => ({ ...x, restSec: Math.max(15, n) }))}
                        />
                      </div>
                    </div>
                  );
                })
              )}
              <button
                onClick={() => setPicker(true)}
                className="w-full py-2.5 rounded-lg border border-dashed border-line3 text-xs font-semibold text-protein active:scale-[0.98]"
              >
                + Add exercise
              </button>
            </div>

            <button
              onClick={deleteDay}
              className="mt-4 w-full text-fat text-sm font-semibold border border-line2 rounded-lg py-2 active:scale-[0.98]"
            >
              Make {DAYS[activeDow].label} a rest day
            </button>
          </div>
        )}
      </div>

      {/* Sticky save bar */}
      <div className="fixed bottom-0 inset-x-0 bg-bg/80 backdrop-blur-md border-t border-line1 px-5 py-3 z-40">
        <div className="max-w-md mx-auto flex gap-2">
          <Link
            href={`/coach/clients/${clientId}/plan`}
            className="flex-1 text-center py-3 rounded-xl bg-surface2 border border-line2 text-sm font-semibold"
          >
            ← Plan
          </Link>
          <button
            onClick={save}
            disabled={!dirty}
            className={`flex-1 py-3 rounded-xl font-semibold text-sm ${
              dirty ? "bg-protein text-bg active:scale-[0.98]" : "bg-surface2 text-textFaint cursor-not-allowed"
            }`}
          >
            {dirty ? "Save schedule" : "Saved"}
          </button>
        </div>
      </div>

      {picker && <ExercisePicker onClose={() => setPicker(false)} onPick={addExercise} />}
      <Toast />
    </main>
  );
}

function NumberField({
  label,
  value,
  onChange
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-[0.3px] font-semibold text-textDim mb-1">
        {label}
      </div>
      <input
        type="number"
        value={value}
        onChange={e => onChange(parseInt(e.target.value || "0", 10))}
        className="w-full px-2 py-1.5 bg-bg2 border border-line2 rounded-md text-center font-display font-bold text-sm outline-none focus:border-protein"
      />
    </div>
  );
}

function TextField({
  label,
  value,
  onChange
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-[0.3px] font-semibold text-textDim mb-1">
        {label}
      </div>
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full px-2 py-1.5 bg-bg2 border border-line2 rounded-md text-center font-display font-bold text-sm outline-none focus:border-protein"
      />
    </div>
  );
}

function ExercisePicker({
  onClose,
  onPick
}: {
  onClose: () => void;
  onPick: (id: string) => void;
}) {
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return allExercises().filter(e => !term || e.name.toLowerCase().includes(term)).slice(0, 200);
  }, [q]);

  return (
    <div
      className="fixed inset-0 flex items-end justify-center z-[100]"
      style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(8px)" }}
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-md rounded-t-[24px] p-[18px] pb-7 max-h-[80vh] overflow-y-auto"
        style={{
          background: "var(--c-bg2)",
          borderTop: "1px solid var(--c-line-2)",
          animation: "slideUp 350ms cubic-bezier(0.22,1,0.36,1)"
        }}
      >
        <div className="w-10 h-1 rounded-full bg-line3 mx-auto mb-3.5" />
        <div className="font-display font-bold text-lg mb-3">Pick exercise</div>
        <input
          autoFocus
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Search…"
          className="w-full px-3.5 py-3 bg-surface1 border border-line2 rounded-xl text-sm outline-none focus:border-protein"
        />
        <div className="mt-3">
          {list.map(ex => (
            <button
              key={ex.id}
              onClick={() => onPick(ex.id)}
              className="w-full text-left p-3 rounded-xl mb-1.5 bg-surface1 active:bg-surface3"
            >
              <div className="text-sm font-medium">{ex.name}</div>
              <div className="text-[11px] text-textDim mt-0.5">
                {ex.primary.map(m => MUSCLE_LABELS[m]).join(", ")} · {ex.difficulty}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
