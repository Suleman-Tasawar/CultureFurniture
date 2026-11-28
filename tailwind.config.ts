import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        obsidian: "#0c0d0f",
        "emerald-deep": "#1d3532",
        "emerald-rich": "#142624",
        brass: "#e1ab64",
        "brass-dark": "#b8843f",
        sand: "#d9c0a0",
        ivory: "#faf8f5",
        "ivory-warm": "#f2ede4",
        walnut: "#5c4632",
        sage: "#6c9996",
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', "Georgia", "serif"],
        sans: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        editorial: "0 20px 50px -15px rgba(12, 13, 15, 0.14)",
      },
    },
  },
  plugins: [],
} satisfies Config;
