"use client";

import { useEffect, useState } from "react";

let externalShow: ((msg: string) => void) | null = null;

export function showToast(msg: string) {
  externalShow?.(msg);
}

export default function Toast() {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    externalShow = (m: string) => {
      setMsg(m);
      const t = setTimeout(() => setMsg(null), 1800);
      return () => clearTimeout(t);
    };
    return () => {
      externalShow = null;
    };
  }, []);

  return (
    <div
      className="fixed left-1/2 z-[200] px-4 py-3 rounded-full font-semibold text-[13px] pointer-events-none transition-transform duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
      style={{
        bottom: 24,
        transform: msg ? "translateX(-50%) translateY(0)" : "translateX(-50%) translateY(80px)",
        background: "#22d3a5",
        color: "#0a0a0f", // brand-locked: green pill always reads on dark text
        boxShadow: "0 10px 30px rgba(34,211,165,0.3)"
      }}
    >
      {msg ?? "Saved"}
    </div>
  );
}
