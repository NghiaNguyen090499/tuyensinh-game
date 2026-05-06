/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Brand palette - tech gameshow
        navy: {
          50: "#E8EAF1",
          100: "#C7CCD9",
          200: "#9CA5BB",
          300: "#6E7A99",
          400: "#475578",
          500: "#283156",
          600: "#1A2143",
          700: "#0F1530",
          800: "#0A0E22",
          900: "#06091A",
        },
        gold: {
          400: "#F8D365",
          500: "#F5B544",
          600: "#D89425",
          700: "#A66D14",
        },
        cyan: {
          300: "#5BF0E8",
          400: "#22E0D9",
          500: "#00C9C2",
          600: "#009E98",
        },
        // Semantic
        bg: {
          DEFAULT: "rgb(var(--color-bg) / <alpha-value>)",
          elevated: "rgb(var(--color-bg-elevated) / <alpha-value>)",
        },
        surface: "rgb(var(--color-surface) / <alpha-value>)",
        ink: {
          DEFAULT: "rgb(var(--color-ink) / <alpha-value>)",
          muted: "rgb(var(--color-ink-muted) / <alpha-value>)",
          subtle: "rgb(var(--color-ink-subtle) / <alpha-value>)",
        },
        line: "rgb(var(--color-line) / <alpha-value>)",
        accent: "rgb(var(--color-accent) / <alpha-value>)",
        glow: "rgb(var(--color-glow) / <alpha-value>)",
        success: "rgb(var(--color-success) / <alpha-value>)",
        danger: "rgb(var(--color-danger) / <alpha-value>)",
        warning: "rgb(var(--color-warning) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["Plus Jakarta Sans", "system-ui", "sans-serif"],
        display: ["Sora", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
      boxShadow: {
        glow: "0 0 24px -4px rgb(var(--color-glow) / 0.45)",
        "glow-lg": "0 0 60px -8px rgb(var(--color-glow) / 0.5)",
      },
      animation: {
        "spin-slow": "spin 4s linear infinite",
        "pulse-slow": "pulse 3s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
