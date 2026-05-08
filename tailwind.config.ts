import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        navy:    { DEFAULT: "#0b1526", 2: "#0f1d38", 3: "#1a2d4a" },
        ivory:   { DEFAULT: "#c8b48a", light: "#e8dfc8", dark: "#a8946a" },
        charcoal:{ DEFAULT: "#3a4459", light: "#4e5a72", dark: "#252f40" },
      },
      fontFamily: {
        syne:  ["Syne", "sans-serif"],
        inter: ["Inter", "sans-serif"],
      },
      animation: {
        aurora:   "aurora 12s ease-in-out infinite alternate",
        shimmer:  "shimmer 3s linear infinite",
        float:    "float 6s ease-in-out infinite",
        "spin-slow": "spin 20s linear infinite",
      },
      keyframes: {
        aurora: {
          "0%":   { backgroundPosition: "0% 50%",   transform: "scale(1)" },
          "50%":  { backgroundPosition: "100% 50%", transform: "scale(1.1)" },
          "100%": { backgroundPosition: "0% 50%",   transform: "scale(1)" },
        },
        shimmer: {
          "0%":   { backgroundPosition: "0% center" },
          "100%": { backgroundPosition: "200% center" },
        },
        float: {
          "0%,100%": { transform: "translateY(0px)" },
          "50%":     { transform: "translateY(-16px)" },
        },
      },
      backgroundSize: { "200%": "200%" },
    },
  },
  plugins: [],
};
export default config;
