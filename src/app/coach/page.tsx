"use client";

// Coach dashboard — list of clients with progress bars; click to expand drilldown.
// Currently fed by mock data; in Phase 1 this reads from Supabase via server components.

import Link from "next/link";
import { useEffect, useState } from "react";
import ClientRow from "@/components/ClientRow";
import ClientDrilldown from "@/components/ClientDrilldown";
import ThemeToggle from "@/components/ThemeToggle";
import { pendingSuggestions } from "@/lib/ai-store";
import { MOCK_CLIENTS, MOCK_DETAIL } from "@/lib/mock-clients";

export default function CoachDashboard() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    setPendingCount(pendingSuggestions().length);
  }, []);

  const total = MOCK_CLIENTS.length;
  const onTrack = MOCK_CLIENTS.filter(c => c.status === "green").length;
  const drifting = MOCK_CLIENTS.filter(c => c.status === "yellow").length;
  const atRisk = MOCK_CLIENTS.filter(c => c.status === "red").length;
  const avgAdherence = Math.round(MOCK_CLIENTS.reduce((s, c) => s + c.adherence, 0) / total);

  return (
    <main className="max-w-2xl mx-auto px-5 pt-6 pb-20">
      <div className="flex justify-between items-start mb-6 anim-in">
        <div>
          <div className="text-xs text-textDim tracking-[0.4px] uppercase font-semibold">
            Coach dashboard
          </div>
          <h1 className="font-display text-3xl font-bold mt-1 leading-tight">My clients</h1>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            href="/coach/suggestions"
            className="relative px-3 py-2.5 rounded-xl bg-surface1 border border-line2 text-sm font-semibold flex items-center gap-1"
            title="AI Coach suggestions"
          >
            ✨
            {pendingCount > 0 && (
              <span
                className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-fat text-white text-[10px] font-bold flex items-center justify-center"
              >
                {pendingCount}
              </span>
            )}
          </Link>
          <button className="px-4 py-2.5 rounded-xl bg-protein text-bg font-semibold text-sm active:scale-[0.97]">
            + Add client
          </button>
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-4 gap-2.5 mb-6 anim-in" style={{ animationDelay: "60ms" }}>
        <Kpi label="Clients" value={String(total)} />
        <Kpi label="On track" value={String(onTrack)} accent="#22d3a5" />
        <Kpi label="Drifting" value={String(drifting)} accent="#f59e0b" />
        <Kpi label="Avg" value={`${avgAdherence}%`} accent="#a78bfa" />
      </div>

      {atRisk > 0 && (
        <div
          className="mb-4 p-3 rounded-xl border anim-in flex items-center gap-2"
          style={{
            background: "rgba(239,68,68,0.08)",
            borderColor: "rgba(239,68,68,0.2)",
            animationDelay: "120ms"
          }}
        >
          <span>⚠️</span>
          <div className="text-sm">
            <b>{atRisk}</b> client{atRisk > 1 ? "s" : ""} at risk — under 30% adherence this week.
          </div>
        </div>
      )}

      <div>
        {MOCK_CLIENTS.map((c, i) => (
          <div key={c.id}>
            <ClientRow
              client={c}
              expanded={expanded === c.id}
              onToggle={() => setExpanded(expanded === c.id ? null : c.id)}
              index={i}
            />
            {expanded === c.id && <ClientDrilldown detail={MOCK_DETAIL[c.id]} />}
          </div>
        ))}
      </div>

      <div className="text-center mt-10 text-textFaint text-[11px] tracking-[1px] uppercase font-semibold">
        <span className="text-textDim">get.mehealthy</span> · coach
      </div>
    </main>
  );
}

function Kpi({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <div className="card rounded-xl p-3">
      <div className="text-[10px] uppercase tracking-[0.4px] font-semibold text-textDim">
        {label}
      </div>
      <div
        className="font-display font-bold text-xl mt-0.5"
        style={accent ? { color: accent } : undefined}
      >
        {value}
      </div>
    </div>
  );
}
