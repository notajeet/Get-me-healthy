"use client";

// Coach review queue — every plan-change the AI flagged sits here as a pending
// card. Coach approves (writes back to plan in Phase 1.5) or rejects.

import Link from "next/link";
import { useEffect, useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import Toast, { showToast } from "@/components/Toast";
import { decideSuggestion, loadSuggestions } from "@/lib/ai-store";
import { MOCK_CLIENTS } from "@/lib/mock-clients";
import type { AISuggestion, SuggestionKind } from "@/lib/types";

const KIND_META: Record<SuggestionKind, { label: string; emoji: string; color: string }> = {
  macro_change:    { label: "Macros",    emoji: "🎯", color: "#22d3a5" },
  meal_swap:       { label: "Meal",      emoji: "🍽️", color: "#f59e0b" },
  workout_change:  { label: "Workout",   emoji: "🏋️", color: "#a78bfa" },
  schedule_change: { label: "Schedule",  emoji: "📅", color: "#60a5fa" },
  other:           { label: "Other",     emoji: "✨", color: "#ec4899" }
};

export default function SuggestionsPage() {
  const [list, setList] = useState<AISuggestion[]>([]);
  const [filter, setFilter] = useState<"pending" | "all">("pending");

  useEffect(() => {
    setList(loadSuggestions());
  }, []);

  const filtered = filter === "pending" ? list.filter(s => s.status === "pending") : list;
  const pendingCount = list.filter(s => s.status === "pending").length;

  function decide(id: string, status: "approved" | "rejected") {
    const next = decideSuggestion(id, status);
    setList(next);
    showToast(status === "approved" ? "Approved ✓" : "Rejected");
  }

  return (
    <main className="max-w-md mx-auto px-5 pt-6 pb-20">
      <div className="flex items-center justify-between mb-5 anim-in">
        <Link href="/coach" className="text-textDim text-sm">← Clients</Link>
        <ThemeToggle />
      </div>

      <div className="anim-in" style={{ animationDelay: "40ms" }}>
        <div className="text-xs uppercase tracking-[0.4px] font-semibold text-textDim">
          AI Coach review queue
        </div>
        <h1 className="font-display text-3xl font-bold mt-1 leading-tight">
          {pendingCount > 0 ? `${pendingCount} pending` : "All clear"}
        </h1>
        <p className="text-textDim text-sm mt-1">
          Plan changes the AI flagged from client questions. You decide what becomes real.
        </p>
      </div>

      {/* Filter chips */}
      <div className="mt-4 flex gap-1.5">
        {(["pending", "all"] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize border ${
              filter === f
                ? "bg-text text-bg border-text"
                : "bg-surface1 text-textDim border-line2"
            }`}
          >
            {f === "pending" ? `Pending (${pendingCount})` : `All (${list.length})`}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="mt-4 space-y-3">
        {filtered.length === 0 ? (
          <div className="card rounded-2xl p-6 text-center">
            <div className="text-3xl mb-1">✨</div>
            <div className="font-display font-bold">Nothing to review</div>
            <div className="text-textDim text-sm mt-1">
              When clients ask the AI Coach for plan changes, they show up here.
            </div>
          </div>
        ) : (
          filtered.map((s, i) => {
            const meta = KIND_META[s.kind];
            const client = MOCK_CLIENTS.find(c => c.id === s.clientId);
            return (
              <div
                key={s.id}
                className="card rounded-2xl p-4 anim-in"
                style={{ animationDelay: `${Math.min(i, 8) * 30}ms` }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span
                    className="text-[10px] font-bold uppercase tracking-[0.4px] px-2 py-0.5 rounded"
                    style={{ background: `${meta.color}1f`, color: meta.color }}
                  >
                    {meta.emoji} {meta.label}
                  </span>
                  <span className="text-[11px] text-textDim">
                    {client?.name ?? s.clientId}
                  </span>
                  <span className="text-[10px] text-textFaint ml-auto">
                    {new Date(s.createdAt).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
                <div className="font-semibold text-[15px] leading-snug">{s.title}</div>
                <div className="text-textDim text-sm mt-1.5 leading-relaxed">{s.rationale}</div>
                {s.fromQuestion && (
                  <div className="mt-2 bg-surface1 border-l-2 border-line2 px-3 py-2 text-[12px] text-textDim italic rounded-r">
                    &ldquo;{s.fromQuestion}&rdquo;
                  </div>
                )}

                {s.status === "pending" ? (
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => decide(s.id, "rejected")}
                      className="flex-1 py-2.5 rounded-xl bg-surface1 border border-line2 text-sm font-semibold"
                    >
                      ✕ Reject
                    </button>
                    <button
                      onClick={() => decide(s.id, "approved")}
                      className="flex-1 py-2.5 rounded-xl bg-protein text-bg text-sm font-semibold active:scale-[0.98]"
                    >
                      ✓ Approve
                    </button>
                  </div>
                ) : (
                  <div className="mt-3 flex items-center gap-2 text-[12px]">
                    <span
                      className="text-[10px] font-bold uppercase tracking-[0.4px] px-2 py-0.5 rounded"
                      style={
                        s.status === "approved"
                          ? { background: "rgba(34,211,165,0.15)", color: "#22d3a5" }
                          : { background: "rgba(239,68,68,0.15)", color: "#ef4444" }
                      }
                    >
                      {s.status}
                    </span>
                    {s.decidedAt && (
                      <span className="text-textFaint">
                        {new Date(s.decidedAt).toLocaleString([], { month: "short", day: "numeric" })}
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <Toast />
    </main>
  );
}
