import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0a0a0f",
        bg2: "#12121a",
        card: "rgba(255,255,255,0.04)",
        cardBorder: "rgba(255,255,255,0.08)",
        text: "#f5f5f7",
        textDim: "#8a8a95",
        textFaint: "#555560",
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
