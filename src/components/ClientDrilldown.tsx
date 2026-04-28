"use client";

import Link from "next/link";
import { LineChart, Line, ResponsiveContainer, YAxis, Tooltip, XAxis } from "recharts";
import type { ClientDetail } from "@/lib/types";

interface Props {
  detail: ClientDetail;
}

export default function ClientDrilldown({ detail }: Props) {
  const weightDelta = detail.weightSeries[detail.weightSeries.length - 1].kg - detail.weightSeries[0].kg;
  const proteinPct = Math.round((detail.proteinAvg / detail.proteinTarget) * 100);
  const kcalDeviation = Math.abs(detail.kcalAvg - detail.kcalTarget);
  const kcalPct = Math.round(((detail.kcalAvg - detail.kcalTarget) / detail.kcalTarget) * 100);

  return (
    <div
      className="card rounded-2xl p-4 mb-3 -mt-1"
      style={{ animation: "slideUp 350ms cubic-bezier(0.22,1,0.36,1)" }}
    >
      <div className="flex justify-between items-center mb-4">
        <div>
          <div className="font-display font-bold text-lg">{detail.name}</div>
          <div className="text-xs text-textDim">{detail.lastActive}</div>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/coach/clients/${detail.id}/workouts`}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-surface2 border border-line2"
          >
            Workouts
          </Link>
          <Link
            href={`/coach/clients/${detail.id}/targets`}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-surface2 border border-line2"
          >
            Targets
          </Link>
          <Link
            href={`/coach/clients/${detail.id}/plan`}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-protein text-bg"
          >
            Plan →
          </Link>
        </div>
      </div>

      {/* Weight chart */}
      <div className="bg-surface1 rounded-xl p-3 mb-3">
        <div className="flex justify-between items-baseline mb-2">
          <div className="text-[11px] uppercase tracking-[0.4px] font-semibold text-textDim">Weight (7d)</div>
          <div className="font-display font-bold">
            {detail.weightSeries[0].kg} → {detail.weightSeries[detail.weightSeries.length - 1].kg} kg
            <span
              className={`ml-2 text-xs ${
                weightDelta < 0 ? "text-protein" : weightDelta > 0 ? "text-fat" : "text-textDim"
              }`}
            >
              {weightDelta > 0 ? "+" : ""}
              {weightDelta.toFixed(1)}
            </span>
          </div>
        </div>
        <div className="h-20 -mx-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={detail.weightSeries}>
              <XAxis dataKey="date" hide />
              <YAxis hide domain={["dataMin - 0.3", "dataMax + 0.3"]} />
              <Tooltip
                contentStyle={{
                  background: "var(--c-bg2)",
                  border: "1px solid var(--c-line-2)",
                  borderRadius: 8,
                  fontSize: 12,
                  color: "var(--c-text)"
                }}
                labelStyle={{ color: "var(--c-text-dim)" }}
              />
              <Line
                type="monotone"
                dataKey="kg"
                stroke="#22d3a5"
                strokeWidth={2.5}
                dot={{ fill: "#22d3a5", r: 3 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Stat grid */}
      <div className="grid grid-cols-2 gap-2.5">
        <Stat
          label="Protein avg"
          value={`${detail.proteinAvg}g`}
          sub={`of ${detail.proteinTarget}g · ${detail.proteinHits}/7 days`}
          accent={proteinPct >= 90 ? "good" : proteinPct >= 70 ? "warn" : "bad"}
        />
        <Stat
          label="Kcal avg"
          value={`${detail.kcalAvg}`}
          sub={`${kcalPct > 0 ? "+" : ""}${kcalPct}% vs target`}
          accent={kcalDeviation < 100 ? "good" : kcalDeviation < 250 ? "warn" : "bad"}
        />
        <Stat
          label="Workouts"
          value={`${detail.workoutsCompleted}/${detail.workoutsPlanned}`}
          sub="this week"
          accent={
            detail.workoutsCompleted >= detail.workoutsPlanned
              ? "good"
              : detail.workoutsCompleted >= detail.workoutsPlanned / 2
              ? "warn"
              : "bad"
          }
        />
        <Stat
          label="Steps avg"
          value={detail.stepsAvg.toLocaleString()}
          sub="per day"
          accent={detail.stepsAvg >= 8000 ? "good" : detail.stepsAvg >= 5000 ? "warn" : "bad"}
        />
      </div>

      {/* Photos + Note */}
      <div className="mt-3 flex items-center gap-3 text-sm">
        <div className="flex-1">
          <div className="text-[11px] uppercase tracking-[0.4px] font-semibold text-textDim">
            New photos
          </div>
          <div className="font-display font-bold mt-0.5">
            {detail.newPhotos} since last check-in
          </div>
        </div>
        {detail.newPhotos > 0 && (
          <button className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-surface2">
            View
          </button>
        )}
      </div>

      {detail.lastNote.text !== "—" && (
        <div className="mt-3 p-3 rounded-xl bg-surface1">
          <div className="text-[11px] uppercase tracking-[0.4px] font-semibold text-textDim">
            Last note · {detail.lastNote.at}
          </div>
          <div className="text-sm mt-1 italic">&ldquo;{detail.lastNote.text}&rdquo;</div>
        </div>
      )}
    </div>
  );
}

function Stat({
  label,
  value,
  sub,
  accent
}: {
  label: string;
  value: string;
  sub: string;
  accent: "good" | "warn" | "bad";
}) {
  const color = accent === "good" ? "#22d3a5" : accent === "warn" ? "#f59e0b" : "#ef4444";
  return (
    <div className="bg-surface1 rounded-xl p-3 border-l-2" style={{ borderLeftColor: color }}>
      <div className="text-[11px] uppercase tracking-[0.4px] font-semibold text-textDim">{label}</div>
      <div className="font-display font-bold text-base mt-0.5">{value}</div>
      <div className="text-[11px] text-textDim mt-0.5">{sub}</div>
    </div>
  );
}
