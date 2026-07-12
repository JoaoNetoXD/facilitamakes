/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          // Vinho oficial da logo (PDF): RGB(125, 9, 37)
          red: "#7D0925",
          "red-deep": "#54051A",
          "red-dark": "#620920",
          gold: "#C6A55C",
          "gold-strong": "#D9A62E",
          "gold-light": "#F5D77A",
          ink: "#1C1216",
          // fundos controlados por variável CSS — tema branco/bege (ThemeToggle)
          ivory: "rgb(var(--c-ivory) / <alpha-value>)",
          champagne: "rgb(var(--c-champagne) / <alpha-value>)",
          blush: "#F4E4E0",
          nude: "#EAD9CD",
          rose: "#DCA9AE",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        script: ["var(--font-script)", "cursive"],
        sans: ["var(--font-sans)", "sans-serif"],
      },
      letterSpacing: {
        micro: "0.22em",
      },
      boxShadow: {
        soft: "0 2px 20px rgba(26, 20, 20, 0.06)",
        lift: "0 18px 50px rgba(26, 20, 20, 0.12)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(18px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "slide-in": {
          "0%": { transform: "translateX(110%)" },
          "100%": { transform: "translateX(0)" },
        },
        ticker: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.7s cubic-bezier(0.22, 1, 0.36, 1) both",
        "slide-in": "slide-in 0.45s cubic-bezier(0.22, 1, 0.36, 1) both",
        ticker: "ticker 28s linear infinite",
        "spin-slow": "spin 18s linear infinite",
      },
    },
  },
  plugins: [],
};
