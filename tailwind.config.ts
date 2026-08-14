import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "sans-serif"],
        display: ["var(--font-space-grotesk)", "Space Grotesk", "sans-serif"],
      },
      colors: {
        neo: {
          bg: "#FAF7F0",
          darkbg: "#121212",
          yellow: "#FFE600",
          pink: "#FF66C4",
          lime: "#B0FF00",
          cyan: "#70EEFF",
          orange: "#FF6B35",
          purple: "#D8B4FE",
          cream: "#FFFDF5",
          cardDark: "#1E1E1E",
        },
      },
      boxShadow: {
        "neo-sm": "2px 2px 0px 0px #000000",
        neo: "4px 4px 0px 0px #000000",
        "neo-lg": "6px 6px 0px 0px #000000",
        "neo-dark": "4px 4px 0px 0px #FFE600",
      },
    },
  },
  plugins: [],
};

export default config;
