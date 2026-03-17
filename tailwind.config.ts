// tailwind.config.ts
import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/slices/**/*.{js,ts,jsx,tsx,mdx}", // 别忘了 Prismic 的 slices
  ],
  theme: {
    extend: {
      colors: {
        background: "#0a0a0a", // 纯黑偏一点点深灰
        foreground: "#ededed",
        tech: {
          blue: "#0070f3",     // 电光蓝
          green: "#39ff14",    // 荧光绿（备选）
          border: "#222222",   // 边框色
        }
      },
    },
  },
  plugins: [],
};
export default config;