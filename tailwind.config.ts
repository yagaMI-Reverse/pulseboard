import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0A0E1A",
        panel: "#111726",
        panel2: "#161D2F",
        line: "#1F283D",
        primary: { DEFAULT: "#6366F1", fg: "#FFFFFF" },
        accent: "#22D3EE",
        positive: "#34D399",
        warn: "#FBBF24",
        danger: "#F87171",
        ink: { DEFAULT: "#E5E9F2", dim: "#94A3B8", faint: "#64748B" },
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        display: ["Space Grotesk", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      keyframes: {
        "fade-up": { from: { opacity: "0", transform: "translateY(14px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        "spin-slow": { to: { transform: "rotate(360deg)" } },
      },
      animation: {
        "fade-up": "fade-up 0.45s ease-out forwards",
        "spin-slow": "spin-slow 1s linear infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
