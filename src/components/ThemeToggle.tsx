"use client";

import { useTheme } from "./ThemeProvider";

interface Props {
  className?: string;
}

/**
 * Sun/moon toggle. Single-tap cycles dark <-> light.
 * Long-press (or right-click) cycles in "system" — kept off by default to avoid clutter.
 */
export default function ThemeToggle({ className = "" }: Props) {
  const { resolved, toggle } = useTheme();
  const isLight = resolved === "light";

  return (
    <button
      onClick={toggle}
      aria-label={`Switch to ${isLight ? "dark" : "light"} mode`}
      title={`Switch to ${isLight ? "dark" : "light"} mode`}
      className={`w-10 h-10 rounded-full border border-line2 bg-surface1 flex items-center justify-center text-base active:scale-[0.94] transition-all hover:bg-surface2 ${className}`}
    >
      <span
        className="transition-transform duration-300"
        style={{ display: "inline-block", transform: isLight ? "rotate(0deg)" : "rotate(-30deg)" }}
      >
        {isLight ? "☀️" : "🌙"}
      </span>
    </button>
  );
}
