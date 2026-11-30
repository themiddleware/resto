import type { Config } from "tailwindcss";

const withAlpha = (variable: string) => `rgb(var(${variable}) / <alpha-value>)`;

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Fond dominant
        canvas: withAlpha("--canvas"),

        // Surfaces
        surface: {
          DEFAULT: withAlpha("--surface"),
          raised: withAlpha("--surface-raised"),
          border: withAlpha("--border"),
        },
        soft: withAlpha("--soft"),
        softstrong: withAlpha("--soft-strong"),
        line: withAlpha("--border"),
        "line-strong": withAlpha("--border-strong"),

        // Texte
        ink: {
          DEFAULT: withAlpha("--text"),
          muted: withAlpha("--text-secondary"),
          subtle: withAlpha("--text-tertiary"),
        },

        // Accent & contraste
        accent: {
          DEFAULT: withAlpha("--accent"),
          light: withAlpha("--accent-hover"),
          dark: withAlpha("--accent"),
          soft: withAlpha("--accent-soft"),
        },
        onaccent: withAlpha("--on-accent"),
        overlay: withAlpha("--overlay"),

        // États fonctionnels
        success: "#12A37A",
        danger: "#D4453F",
        info: "#3E7BD6",
      },
      fontFamily: {
        sans: ["var(--font-body)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-body)", "sans-serif"],
      },
      boxShadow: {
        card: "0 4px 24px -10px rgb(var(--shadow) / 0.28)",
        glow: "0 0 0 1px rgb(var(--accent) / 0.35), 0 10px 34px -12px rgb(var(--accent) / 0.3)",
      },
      borderRadius: {
        xl: "0.9rem",
        "2xl": "1.25rem",
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0", transform: "translateY(6px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.3s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
