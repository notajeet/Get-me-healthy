"use client";

// Single-exercise detail: muscle anatomy view, coaching cues, equipment, default
// reps, video placeholder. Coach can extend; client can preview before logging.

import Link from "next/link";
import { useEffect, useState } from "react";
import MuscleAnatomy from "@/components/MuscleAnatomy";
import ThemeToggle from "@/components/ThemeToggle";
import { MUSCLE_LABELS, exerciseById } from "@/lib/exercise-db";
import type { Exercise } from "@/lib/types";

export default function ExerciseDetailPage({ params }: { params: { id: string } }) {
  const [ex, setEx] = useState<Exercise | null>(null);
  const [view, setView] = useState<"both" | "front" | "back">("both");

  useEffect(() => {
    setEx(exerciseById(params.id) ?? null);
  }, [params.id]);

  if (!ex) {
    return (
      <main className="max-w-md mx-auto px-5 pt-10">
        <Link href="/exercises" className="text-textDim text-sm">← Back</Link>
        <div className="mt-6 text-textDim">Exercise not found.</div>
      </main>
    );
  }

  return (
    <main className="max-w-md mx-auto px-5 pt-6 pb-20">
      <div className="flex items-center justify-between mb-5 anim-in">
        <Link href="/exercises" className="text-textDim text-sm">← Library</Link>
        <ThemeToggle />
      </div>

      <div className="anim-in" style={{ animationDelay: "40ms" }}>
        <div className="text-[11px] uppercase tracking-[0.4px] font-semibold text-textDim">
          {ex.difficulty} · {ex.equipment.join(" · ")}
        </div>
        <h1 className="font-display text-3xl font-bold mt-1 leading-tight">{ex.name}</h1>
      </div>

      {/* Anatomy view */}
      <div className="card rounded-2xl p-4 mt-5 anim-in" style={{ animationDelay: "80ms" }}>
        <div className="flex items-center justify-between mb-2">
          <div className="text-xs uppercase tracking-[0.5px] font-semibold text-textDim">
            Muscles worked
          </div>
          <div className="flex gap-1 bg-surface1 border border-line2 rounded-full p-0.5">
            {(["both", "front", "back"] as const).map(v => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-[0.3px] ${
                  view === v ? "bg-text text-bg" : "text-textDim"
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
        <MuscleAnatomy targets={ex.primary} secondary={ex.secondary} view={view} />
        <div className="mt-3 flex flex-wrap gap-1.5">
          {ex.primary.map(m => (
            <span
              key={m}
              className="text-[11px] font-semibold px-2 py-1 rounded-full"
              style={{ background: "rgba(34,211,165,0.12)", color: "#22d3a5" }}
            >
              {MUSCLE_LABELS[m]}
            </span>
          ))}
          {ex.secondary?.map(m => (
            <span
              key={m}
              className="text-[11px] font-semibold px-2 py-1 rounded-full"
              style={{ background: "rgba(167,139,250,0.12)", color: "#a78bfa" }}
            >
              {MUSCLE_LABELS[m]}
            </span>
          ))}
        </div>
      </div>

      {/* Coaching cues */}
      <div className="card rounded-2xl p-4 mt-3 anim-in" style={{ animationDelay: "120ms" }}>
        <div className="text-xs uppercase tracking-[0.5px] font-semibold text-textDim mb-2">
          Coaching cues
        </div>
        <ul className="space-y-2">
          {ex.cues.map((c, i) => (
            <li key={i} className="text-sm leading-snug flex gap-2">
              <span className="text-protein font-bold mt-0.5">·</span>
              <span>{c}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Sample sets */}
      {ex.defaultReps && (
        <div className="mt-3 grid grid-cols-2 gap-2.5 anim-in" style={{ animationDelay: "160ms" }}>
          <div className="card rounded-xl p-3">
            <div className="text-[10px] uppercase tracking-[0.4px] font-semibold text-textDim">
              Default sets
            </div>
            <div className="font-display font-bold text-xl mt-0.5">3-4</div>
          </div>
          <div className="card rounded-xl p-3">
            <div className="text-[10px] uppercase tracking-[0.4px] font-semibold text-textDim">
              Default reps
            </div>
            <div className="font-display font-bold text-xl mt-0.5">{ex.defaultReps}</div>
          </div>
        </div>
      )}

      {/* Video placeholder */}
      <div className="card rounded-2xl p-4 mt-3 anim-in" style={{ animationDelay: "200ms" }}>
        <div className="text-xs uppercase tracking-[0.5px] font-semibold text-textDim mb-2">
          Demo video
        </div>
        {ex.videoUrl ? (
          <video src={ex.videoUrl} controls playsInline className="w-full rounded-lg" />
        ) : (
          <div className="bg-surface1 border border-dashed border-line3 rounded-lg p-6 text-center">
            <div className="text-3xl mb-1">🎥</div>
            <div className="text-sm font-semibold">Video coming soon</div>
            <div className="text-[12px] text-textDim mt-1">
              Coach can attach a Cloudflare Stream / YouTube clip here.
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
