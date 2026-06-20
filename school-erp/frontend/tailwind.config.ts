import type { Config } from "tailwindcss";

// Design tokens — "academic ledger" identity: deep scholar-indigo + warm
// seal-gold, paired with a serif display face and a monospace face for
// IDs/registration numbers (echoes a printed admit card / attendance
// register rather than a generic SaaS dashboard).
const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { 900: "#11121F", 700: "#2A2C45", 400: "#6B6E8F" },
        paper: { 50: "#F7F8FA", 100: "#EFF1F6" },
        scholar: { 50: "#EEF0FB", 200: "#C4CAF0", 500: "#3B45A8", 600: "#2F3B8C", 900: "#181D52" },
        seal: { 400: "#D4A24C", 500: "#C99A3E", 600: "#A87C2C" },
        success: { 500: "#1F9D6B", 50: "#E6F7EF" },
        danger: { 500: "#D9536B", 50: "#FBEAED" },
        warning: { 500: "#D98F3B", 50: "#FBF1E4" },
        nightbg: "#0B0E1A",
        nightsurface: "#12162A",
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "serif"],
        sans: ["var(--font-jakarta)", "sans-serif"],
        mono: ["var(--font-plex-mono)", "monospace"],
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      boxShadow: {
        glass: "0 8px 32px rgba(17, 18, 31, 0.08)",
        "glass-dark": "0 8px 32px rgba(0, 0, 0, 0.45)",
      },
    },
  },
  plugins: [],
};

export default config;
