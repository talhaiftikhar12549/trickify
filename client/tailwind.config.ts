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
          DEFAULT: "#6366F1", // Indigo
          hover: "#4F46E5",
        },
        dark: "#0F172A",
        surface: "#FFFFFF",
        background: "#F8FAFC",
        border: "#E2E8F0",
        text: {
          primary: "#0F172A",
          secondary: "#64748B",
          muted: "#94A3B8",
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
