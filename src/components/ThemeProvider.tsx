"use client";

// Theme system: dark (default), light, system. Persists per browser via localStorage.
// Avoids the FOUC flash by reading the stored value before paint via an inline script
// rendered from <head> (see below). The provider then keeps the class in sync with state.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import { THEME_STORAGE_KEY } from "@/lib/theme-boot";

export type ThemeMode = "dark" | "light" | "system";

interface ThemeCtx {
  mode: ThemeMode;
  resolved: "dark" | "light";
  setMode: (m: ThemeMode) => void;
  toggle: () => void;
}

const Ctx = createContext<ThemeCtx | null>(null);
const STORAGE_KEY = THEME_STORAGE_KEY;

function systemPrefersDark() {
  if (typeof window === "undefined") return true;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function applyClass(resolved: "dark" | "light") {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (resolved === "light") root.classList.add("light");
  else root.classList.remove("light");
}

function readStoredMode(): ThemeMode {
  if (typeof window === "undefined") return "dark";
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    if (v === "dark" || v === "light" || v === "system") return v;
  } catch {
    /* ignore */
  }
  return "dark";
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>("dark");
  const [resolved, setResolved] = useState<"dark" | "light">("dark");

  // Hydrate after mount (so SSR matches initial dark default).
  useEffect(() => {
    const stored = readStoredMode();
    setModeState(stored);
    const r = stored === "system" ? (systemPrefersDark() ? "dark" : "light") : stored;
    setResolved(r);
    applyClass(r);
  }, []);

  // Listen to system changes if user picked "system".
  useEffect(() => {
    if (mode !== "system") return;
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      const r = mql.matches ? "dark" : "light";
      setResolved(r);
      applyClass(r);
    };
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [mode]);

  const setMode = useCallback((m: ThemeMode) => {
    setModeState(m);
    try {
      localStorage.setItem(STORAGE_KEY, m);
    } catch {
      /* ignore */
    }
    const r = m === "system" ? (systemPrefersDark() ? "dark" : "light") : m;
    setResolved(r);
    applyClass(r);
  }, []);

  const toggle = useCallback(() => {
    // Simple cycle: dark → light → dark (skip "system" in toggle for clarity).
    setMode(resolved === "dark" ? "light" : "dark");
  }, [resolved, setMode]);

  const value = useMemo<ThemeCtx>(() => ({ mode, resolved, setMode, toggle }), [
    mode,
    resolved,
    setMode,
    toggle
  ]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTheme(): ThemeCtx {
  const v = useContext(Ctx);
  if (!v) {
    // Allow components to mount before provider hydrates without crashing.
    return {
      mode: "dark",
      resolved: "dark",
      setMode: () => {},
      toggle: () => {}
    };
  }
  return v;
}

// (themeBootScript lives in `src/lib/theme-boot.ts` so it can be imported
// directly from the server-rendered RootLayout without crossing the
// "use client" boundary.)
