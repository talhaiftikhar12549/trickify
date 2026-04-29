import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#FCD82F", // Trickle Up Yellow
          hover: "#E6C227",
        },
        dark: "#0A0A0A",
        surface: "#1C1C1C",
        background: "#141414",
        border: "#333333",
        text: {
          primary: "#FFFFFF",
          secondary: "#999999",
          muted: "#8E8E8E",
        },
        status: {
          todo: "#3B82F6",
          inProgress: "#F59E0B",
          completed: "#10B981",
          overdue: "#EF4444",
        },
        priority: {
          low: "#94A3B8",
          medium: "#F59E0B",
          high: "#EF4444",
        }
      },
      fontFamily: {
        inter: ["var(--font-inter)"],
      },
    },
  },
  plugins: [],
};
export default config;
