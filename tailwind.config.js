/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        "accent-blue": "hsl(var(--accent-blue))",
        "accent-purple": "hsl(var(--accent-purple))",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      fontFamily: {
        display: ["Instrument Serif", "Georgia", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "0.4" },
          "50%": { opacity: "1" },
        },
        breathe: {
          "0%, 100%": { transform: "scale(1)", opacity: "0.7" },
          "50%": { transform: "scale(1.08)", opacity: "1" },
        },
        "ambient-orb": {
          "0%, 100%": { transform: "translateY(0) scale(1)" },
          "50%": { transform: "translateY(8px) scale(1.015)" },
        },
        "ambient-orb-alt": {
          "0%, 100%": { transform: "translateY(3px) scale(1)" },
          "50%": { transform: "translateY(-7px) scale(1.012)" },
        },
        "ambient-sheen": {
          "0%, 100%": { backgroundPosition: "8% 48%" },
          "50%": { backgroundPosition: "92% 52%" },
        },
        "ambient-haze": {
          "0%, 100%": { opacity: "0.94", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.006)" },
        },
        "ambient-bloom": {
          "0%, 100%": { opacity: "0.88" },
          "50%": { opacity: "0.97" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.7s ease-out both",
        "fade-in": "fade-in 0.5s ease-out both",
        "pulse-soft": "pulse-soft 2.2s ease-in-out infinite",
        breathe: "breathe 5s ease-in-out infinite",
        "ambient-orb": "ambient-orb 38s ease-in-out infinite",
        "ambient-orb-alt": "ambient-orb-alt 48s ease-in-out infinite reverse",
        "ambient-sheen": "ambient-sheen 110s linear infinite",
        "ambient-haze": "ambient-haze 88s ease-in-out infinite",
        "ambient-bloom": "ambient-bloom 96s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
