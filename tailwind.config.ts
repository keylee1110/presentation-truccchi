import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    screens: { md: "810px", xl: "1200px" },
    extend: {
      colors: {
        bg: "var(--bg)",
        ink: "var(--ink)",
        accent: "var(--accent)",
        muted: "var(--muted)",
        hairline: "var(--hairline)",
        alt: "var(--section-alt)",
        lime: "var(--lime)",
        pink: "var(--pink)",
        blue: "var(--blue)",
        green: "var(--green)",
        yellow: "var(--yellow)",
      },
      fontFamily: {
        display: ["var(--font-bricolage)", "sans-serif"],
        text: ["var(--font-geist)", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
