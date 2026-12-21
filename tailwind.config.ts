import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        obsidian: "var(--ss-obsidian)",
        charcoal: "var(--ss-charcoal)",
        elevated: "var(--ss-elevated)",
        ink: "var(--ss-ink)",
        emerald: {
          DEFAULT: "var(--ss-emerald)",
          deep: "var(--ss-emerald-deep)",
          hover: "var(--ss-emerald-hover)",
        },
        bone: "var(--ss-bone)",
        muted: {
          DEFAULT: "var(--ss-muted)",
          2: "var(--ss-muted-2)",
        },
        line: {
          DEFAULT: "var(--ss-line)",
          strong: "var(--ss-line-strong)",
        },
      },
      fontFamily: {
        display: ["var(--font-bebas-neue)", "Impact", "Arial Narrow", "sans-serif"],
        body: [
          "var(--font-plus-jakarta)",
          "Inter",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "sans-serif",
        ],
      },
      borderRadius: {
        ss: "var(--ss-radius)",
      },
    },
  },
  plugins: [],
};
export default config;
