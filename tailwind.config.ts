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
        apple: {
          canvas: "#F5F5F7",
          card: "#FFFFFF",
          subtle: "#86868B",
          dark: "#1D1D1F",
          blue: "#0071E3",
          hoverBlue: "#0077ED",
          green: "#34C759",
          orange: "#FF9500",
          purple: "#AF52DE",
        },
      },
      boxShadow: {
        "apple-card": "0 1px 2px rgba(0, 0, 0, 0.04), 0 8px 24px -4px rgba(0, 0, 0, 0.06)",
        "apple-float": "0 2px 4px rgba(0, 0, 0, 0.02), 0 16px 36px -4px rgba(0, 0, 0, 0.08)",
        "apple-pop": "0 0 0 1px rgba(0, 0, 0, 0.04), 0 20px 48px -8px rgba(0, 0, 0, 0.12)",
        "apple-btn": "inset 0 1px 0 rgba(255, 255, 255, 0.3), 0 4px 14px rgba(0, 113, 227, 0.28)",
        "apple-dark-btn": "inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 4px 14px rgba(0, 0, 0, 0.24)",
        "apple-emerald-btn": "inset 0 1px 0 rgba(255, 255, 255, 0.3), 0 4px 14px rgba(52, 199, 89, 0.3)",
        "apple-inner": "inset 0 2px 4px rgba(0, 0, 0, 0.05)",
      },
      borderRadius: {
        "2xl": "1.125rem", // Apple standard 18px
        "3xl": "1.5rem",   // Apple modal 24px
        "4xl": "2rem",     // Big card 32px
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          '"SF Pro Display"',
          '"SF Pro Text"',
          '"Segoe UI"',
          "Roboto",
          "Helvetica",
          "Arial",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};
export default config;
