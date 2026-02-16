import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ["'Instrument Serif'", "Georgia", "serif"],
        sans:  ["'DM Sans'", "sans-serif"],
      },
      colors: {
        ink:     "#1C1917",
        ink2:    "#57534E",
        ink3:    "#A8A29E",
        accent:  "#C4713A",
        surface: "#FDFBF8",
        border:  "#E0DBD4",
      },
    },
  },
  plugins: [],
};

export default config;
