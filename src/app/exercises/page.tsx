"use client";

// Exercise library — browse all curated + custom exercises. Filter by muscle
// group, search by name, navigate to detail page.

import Link from "next/link";
import { useMemo, useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import { MUSCLE_FILTER_GROUPS, MUSCLE_LABELS, allExercises } from "@/lib/exercise-db";
import type { MuscleGroup } from "@/lib/types";

export default function ExercisesPage() {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<string>("all");
  const all = allExercises();

  const filtered = useMemo(() => {
    let list = all;
    if (filter !== "all") {
      const target = MUSCLE_FILTER_GROUPS.find(g => g.label === filter);
      if (target) {
        list = list.filter(e => e.primary.some(m => target.muscles.includes(m as MuscleGroup)));
      }
    }
    const term = q.trim().toLowerCase();
    if (term) list = list.filter(e => e.name.toLowerCase().includes(term));
    return list;
  }, [all, q, filter]);

  return (
    <main className="max-w-md mx-auto px-5 pt-6 pb-24">
      <div className="flex items-center justify-between mb-5 anim-in">
        <Link href="/today" className="text-textDim text-sm">← Back</Link>
        <ThemeToggle />
      </div>

      <div className="anim-in" style={{ animationDelay: "40ms" }}>
        <div className="text-xs uppercase tracking-[0.4px] font-semibold text-textDim">
          Exercise library
        </div>
        <h1 className="font-display text-3xl font-bold mt-1 leading-tight">
          {all.length} exercises
        </h1>
        <p className="text-textDim text-sm mt-1">
          Tap any exercise to see the muscles it targets.
        </p>
      </div>

      {/* Search */}
      <input
        value={q}
        onChange={e => setQ(e.target.value)}
        placeholder="Search exercises…"
        className="mt-4 w-full px-3.5 py-3 bg-surface1 border border-line2 rounded-xl text-sm outline-none focus:border-protein"
      />

      {/* Filter chips */}
      <div className="mt-3 flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {[{ label: "all" as const }, ...MUSCLE_FILTER_GROUPS].map(g => {
          const label = "label" in g ? g.label : "all";
          const display = label === "all" ? "All" : label;
          return (
            <button
              key={label}
              onClick={() => setFilter(label)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-all ${
                filter === label
                  ? "bg-text text-bg border-text"
                  : "bg-surface1 text-textDim border-line2"
              }`}
            >
              {display}
            </button>
          );
        })}
      </div>

      {/* List */}
      <div className="mt-3">
        {filtered.length === 0 ? (
          <div className="text-textDim text-sm py-10 text-center">No matches.</div>
        ) : (
          filtered.map((ex, i) => (
            <Link
              key={ex.id}
              href={`/exercises/${ex.id}`}
              className="block py-3 border-b border-line1 last:border-b-0 hover:bg-surface1 -mx-2 px-2 rounded-lg anim-in"
              style={{ animationDelay: `${Math.min(i, 10) * 20}ms` }}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-surface2 border border-line2 flex items-center justify-center text-base">
                  {ex.equipment.includes("barbell") ? "🏋️"
                    : ex.equipment.includes("dumbbell") ? "💪"
                    : ex.equipment.includes("kettlebell") ? "🟠"
                    : ex.equipment.includes("cable") ? "🪢"
                    : ex.equipment.includes("machine") ? "⚙️"
                    : ex.equipment.includes("pullup_bar") ? "🆙"
                    : "🤸"}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold truncate">{ex.name}</div>
                  <div className="text-[11px] text-textDim mt-0.5 truncate">
                    {ex.primary.map(m => MUSCLE_LABELS[m]).join(", ")}
                    <span className="text-textFaint mx-1.5">·</span>
                    {ex.difficulty}
                  </div>
                </div>
                <div className="text-textDim">›</div>
              </div>
            </Link>
          ))
        )}
      </div>
    </main>
  );
}
