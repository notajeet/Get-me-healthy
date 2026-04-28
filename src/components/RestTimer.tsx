"use client";

// Compact rest-timer that floats above the workout logger. Counts down from
// `seconds`, vibrates phone (if supported) when it hits zero. Tap to skip.

import { useEffect, useRef, useState } from "react";

interface Props {
  seconds: number;
  onDone: () => void;
  onCancel: () => void;
}

export default function RestTimer({ seconds, onDone, onCancel }: Props) {
  const [remaining, setRemaining] = useState(seconds);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setRemaining(seconds);
  }, [seconds]);

  useEffect(() => {
    tickRef.current = setInterval(() => {
      setRemaining(r => {
        if (r <= 1) {
          if (tickRef.current) clearInterval(tickRef.current);
          if (typeof navigator !== "undefined" && navigator.vibrate) {
            try { navigator.vibrate([200, 80, 200]); } catch { /* ignore */ }
          }
          onDone();
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
    };
  }, [onDone]);

  const m = Math.floor(remaining / 60);
  const s = remaining % 60;
  const pct = (remaining / seconds) * 100;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-md">
      <div
        className="card rounded-2xl px-4 py-3 flex items-center gap-3"
        style={{ borderColor: "rgba(34,211,165,0.4)" }}
      >
        <div className="text-protein text-2xl font-display font-bold tabular-nums">
          {m}:{s.toString().padStart(2, "0")}
        </div>
        <div className="flex-1">
          <div className="text-[11px] uppercase tracking-[0.4px] font-semibold text-textDim">
            Rest
          </div>
          <div className="h-1.5 bg-surface2 rounded-full overflow-hidden mt-1">
            <div
              className="h-full bg-protein transition-[width] duration-[1000ms] linear"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
        <button
          onClick={onCancel}
          className="text-xs font-semibold px-3 py-2 rounded-lg bg-surface1 border border-line2"
        >
          Skip
        </button>
      </div>
    </div>
  );
}
