import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#171717",
        warm: "#f7f4ef",
        moss: "#687563",
        clay: "#b76e57",
        line: "#e8e1d8",
      },
      boxShadow: {
        soft: "0 24px 80px rgba(42, 35, 28, 0.10)",
      },
    },
  },
  plugins: [],
};

export default config;
