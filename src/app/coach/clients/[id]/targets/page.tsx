"use client";

// Coach: edit a client's macro targets across phases (Cut, Maintenance, Bulk, etc).
// Each phase has its own macro target + date range; the active phase is whichever
// one covers today. Saves to localStorage (Phase 1.5 swaps to Supabase).

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import MacroEditor from "@/components/MacroEditor";
import ThemeToggle from "@/components/ThemeToggle";
import Toast, { showToast } from "@/components/Toast";
import {
  activePhase,
  loadPlan,
  newId,
  savePlan
} from "@/lib/coach-store";
import { MOCK_CLIENTS } from "@/lib/mock-clients";
import type { ClientPlanData, MacroPhase } from "@/lib/types";

export default function TargetsPage({ params }: { params: { id: string } }) {
  const clientId = params.id;
  const client = MOCK_CLIENTS.find(c => c.id === clientId);
  const clientName = client?.name || clientId;

  const [plan, setPlan] = useState<ClientPlanData | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    const p = loadPlan(clientId);
    setPlan(p);
    setActiveId(activePhase(p)?.id ?? p.phases[0]?.id ?? null);
  }, [clientId]);

  const phase = useMemo<MacroPhase | null>(() => {
    if (!plan || !activeId) return null;
    return plan.phases.find(p => p.id === activeId) ?? null;
  }, [plan, activeId]);

  function updatePhase(updater: (p: MacroPhase) => MacroPhase) {
    if (!plan || !phase) return;
    setPlan({
      ...plan,
      phases: plan.phases.map(p => (p.id === phase.id ? updater(p) : p))
    });
    setDirty(true);
  }

  function addPhase() {
    if (!plan) return;
    const today = new Date().toISOString().slice(0, 10);
    const next: MacroPhase = {
      id: newId("phase"),
      name: "New phase",
      startDate: today,
      endDate: null,
      targets: phase ? { ...phase.targets } : { p: 100, c: 200, f: 60, kcal: 1800 }
    };
    setPlan({ ...plan, phases: [...plan.phases, next] });
    setActiveId(next.id);
    setDirty(true);
  }

  function deletePhase(id: string) {
    if (!plan) return;
    if (plan.phases.length === 1) {
      showToast("Need at least one phase");
      return;
    }
    const next = plan.phases.filter(p => p.id !== id);
    setPlan({ ...plan, phases: next });
    if (activeId === id) setActiveId(next[0].id);
    setDirty(true);
  }

  function save() {
    if (!plan) return;
    const saved = savePlan(plan);
    setPlan(saved);
    setDirty(false);
    showToast("Targets saved ✓");
  }

  if (!plan) {
    return (
      <main className="max-w-md mx-auto px-5 pt-10 text-textDim">Loading…</main>
    );
  }

  const today = new Date().toISOString().slice(0, 10);

  return (
    <main className="max-w-md mx-auto px-5 pt-6 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between mb-5 anim-in">
        <Link href="/coach" className="text-textDim text-sm flex items-center gap-1">
          ← All clients
        </Link>
        <ThemeToggle />
      </div>

      <div className="anim-in" style={{ animationDelay: "40ms" }}>
        <div className="text-xs uppercase tracking-[0.4px] font-semibold text-textDim">
          Macro targets
        </div>
        <h1 className="font-display text-3xl font-bold mt-1 leading-tight">
          {clientName}
        </h1>
        <p className="text-textDim text-sm mt-1">
          Set targets per phase. The phase covering today is <b className="text-text">active</b>.
        </p>
      </div>

      {/* Phase tabs */}
      <div className="mt-5 flex gap-1.5 overflow-x-auto no-scrollbar anim-in" style={{ animationDelay: "80ms" }}>
        {plan.phases.map(p => {
          const isActiveId = p.id === activeId;
          const isCurrent = p.startDate <= today && (!p.endDate || p.endDate >= today);
          return (
            <button
              key={p.id}
              onClick={() => setActiveId(p.id)}
              className={`px-3 py-2 rounded-full text-xs font-semibold whitespace-nowrap border transition-all flex items-center gap-1.5 ${
                isActiveId
                  ? "bg-text text-bg border-text"
                  : "bg-surface1 text-textDim border-line2"
              }`}
            >
              {isCurrent && <span className="w-1.5 h-1.5 rounded-full bg-protein" />}
              {p.name || "Untitled"}
            </button>
          );
        })}
        <button
          onClick={addPhase}
          className="px-3 py-2 rounded-full text-xs font-semibold whitespace-nowrap border border-dashed border-line3 text-textDim active:scale-[0.97]"
        >
          + Phase
        </button>
      </div>

      {/* Phase editor */}
      {phase && (
        <div
          className="card rounded-2xl p-4 mt-4 anim-in"
          style={{ animationDelay: "120ms" }}
        >
          <div className="grid grid-cols-1 gap-3 mb-4">
            <Field label="Name">
              <input
                value={phase.name}
                onChange={e => updatePhase(p => ({ ...p, name: e.target.value }))}
                className="w-full px-3 py-2 bg-surface1 border border-line2 rounded-lg text-sm font-semibold outline-none focus:border-protein"
                placeholder="e.g. Cut, Maintenance, Bulk"
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Starts">
                <input
                  type="date"
                  value={phase.startDate}
                  onChange={e => updatePhase(p => ({ ...p, startDate: e.target.value }))}
                  className="w-full px-3 py-2 bg-surface1 border border-line2 rounded-lg text-sm outline-none focus:border-protein"
                />
              </Field>
              <Field label="Ends (blank = ongoing)">
                <input
                  type="date"
                  value={phase.endDate ?? ""}
                  onChange={e => updatePhase(p => ({ ...p, endDate: e.target.value || null }))}
                  className="w-full px-3 py-2 bg-surface1 border border-line2 rounded-lg text-sm outline-none focus:border-protein"
                />
              </Field>
            </div>
          </div>

          <MacroEditor
            key={phase.id}
            value={phase.targets}
            onChange={t => updatePhase(p => ({ ...p, targets: t }))}
          />

          <Field label="Note (visible to client)" className="mt-4">
            <textarea
              value={phase.note ?? ""}
              onChange={e => updatePhase(p => ({ ...p, note: e.target.value }))}
              placeholder="e.g. Push protein on training days. Less rice on rest days."
              rows={2}
              className="w-full px-3 py-2 bg-surface1 border border-line2 rounded-lg text-sm outline-none focus:border-protein resize-none"
            />
          </Field>

          {plan.phases.length > 1 && (
            <button
              onClick={() => deletePhase(phase.id)}
              className="mt-4 w-full text-fat text-sm font-semibold border border-line2 rounded-lg py-2 active:scale-[0.98]"
            >
              Delete phase
            </button>
          )}
        </div>
      )}

      {/* Sticky save bar */}
      <div className="fixed bottom-0 inset-x-0 bg-bg/80 backdrop-blur-md border-t border-line1 px-5 py-3 z-40">
        <div className="max-w-md mx-auto flex gap-2">
          <Link
            href={`/coach/clients/${clientId}/plan`}
            className="flex-1 text-center py-3 rounded-xl bg-surface2 border border-line2 text-sm font-semibold"
          >
            Edit plan →
          </Link>
          <button
            onClick={save}
            disabled={!dirty}
            className={`flex-1 py-3 rounded-xl font-semibold text-sm transition-all ${
              dirty
                ? "bg-protein text-bg active:scale-[0.98]"
                : "bg-surface2 text-textFaint cursor-not-allowed"
            }`}
          >
            {dirty ? "Save targets" : "Saved"}
          </button>
        </div>
      </div>

      <Toast />
    </main>
  );
}

function Field({
  label,
  children,
  className = ""
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="text-[11px] uppercase tracking-[0.4px] font-semibold text-textDim mb-1.5">
        {label}
      </div>
      {children}
    </div>
  );
}
