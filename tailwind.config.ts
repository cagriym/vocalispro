import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "tertiary": "#ffb3ad",
        "inverse-primary": "#545f73",
        "surface-container-lowest": "#040e1f",
        "primary": "#bcc7de",
        "surface-tint": "#bcc7de",
        "error": "#ffb4ab",
        "primary-container": "#1e293b",
        "error-container": "#93000a",
        "secondary-container": "#00b954",
        "background": "#081425",
        "outline": "#8f9097",
        "outline-variant": "#45474c",
        "surface-container-high": "#1f2a3c",
        "surface": "#081425",
        "surface-container-highest": "#2a3548",
        "on-surface": "#d8e3fb",
        "surface-variant": "#2a3548",
        "surface-container-low": "#111c2d",
        "surface-container": "#152031",
        "secondary": "#4ae176",
        "surface-bright": "#2f3a4c"
      },
      fontFamily: {
        inter: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;
