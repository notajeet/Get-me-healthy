"use client";

import type { ClientSummary } from "@/lib/types";

interface Props {
  client: ClientSummary;
  expanded: boolean;
  onToggle: () => void;
  index: number;
}

const STATUS_DOT: Record<ClientSummary["status"], string> = {
  green: "bg-protein",
  yellow: "bg-carbs",
  red: "bg-fat"
};

export default function ClientRow({ client, expanded, onToggle, index }: Props) {
  return (
    <button
      onClick={onToggle}
      className="w-full text-left card rounded-2xl px-4 py-3 mb-2 anim-in flex items-center gap-3 hover:bg-white/[0.06] transition-colors"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div
        className="w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center font-display font-bold text-bg text-sm"
        style={{ background: client.avatarColor }}
      >
        {client.name
          .split(" ")
          .map(n => n[0])
          .slice(0, 2)
          .join("")}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${STATUS_DOT[client.status]}`} />
          <div className="font-semibold text-[15px] truncate">{client.name}</div>
        </div>
        <div className="flex items-center gap-3 mt-1.5">
          <div className="flex-1 h-2 bg-white/[0.06] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-[width] duration-700"
              style={{
                width: `${client.adherence}%`,
                background:
                  client.status === "green"
                    ? "linear-gradient(90deg, #22d3a5, #059669)"
                    : client.status === "yellow"
                    ? "linear-gradient(90deg, #f59e0b, #d97706)"
                    : "linear-gradient(90deg, #ef4444, #b91c1c)"
              }}
            />
          </div>
          <div className="font-display font-bold text-[13px] w-9 text-right">
            {client.adherence}%
          </div>
        </div>
        <div className="flex items-center gap-3 mt-1.5 text-[11px] text-textDim">
          {client.streak > 0 ? (
            <span>🔥 {client.streak}d</span>
          ) : (
            <span className="text-textFaint">no streak</span>
          )}
          <span>·</span>
          <span>{client.lastActive}</span>
        </div>
      </div>
      <div
        className="text-textDim text-lg transition-transform"
        style={{ transform: expanded ? "rotate(90deg)" : "rotate(0)" }}
      >
        ›
      </div>
    </button>
  );
}
