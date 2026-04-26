import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Theme-aware (driven by CSS variables in globals.css)
        bg: "var(--c-bg)",
        bg2: "var(--c-bg2)",
        card: "var(--c-card)",
        cardBorder: "var(--c-card-border)",
        text: "var(--c-text)",
        textDim: "var(--c-text-dim)",
        textFaint: "var(--c-text-faint)",
        surface1: "var(--c-surface-1)",
        surface2: "var(--c-surface-2)",
        surface3: "var(--c-surface-3)",
        line1: "var(--c-line-1)",
        line2: "var(--c-line-2)",
        line3: "var(--c-line-3)",
        // Brand colors (same in both themes)
        protein: "#22d3a5",
        carbs: "#f59e0b",
        fat: "#ef4444",
        kcal: "#a78bfa",
        accent: "#22d3a5"
      },
      fontFamily: {
        display: ["Space Grotesk", "system-ui", "sans-serif"],
        sans: ["Inter", "system-ui", "sans-serif"]
      },
      borderRadius: {
        xl2: "20px",
        xl3: "22px"
      },
      animation: {
        "slide-up": "slideUp 500ms cubic-bezier(0.22,1,0.36,1) backwards"
      },
      keyframes: {
        slideUp: {
          from: { opacity: "0", transform: "translateY(16px)" },
          to: { opacity: "1", transform: "translateY(0)" }
        }
      }
    }
  },
  plugins: []
};
export default config;
