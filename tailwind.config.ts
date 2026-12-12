import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: { marinho: "#10243A", azul: "#2563EB", dourado: "#C9A45C", cinza: "#F3F5F8", verde: "#16A36A" },
    keyframes: {
      float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-14px)" } },
      fadeUp: { from: { opacity: "0", transform: "translateY(24px)" }, to: { opacity: "1", transform: "none" } },
      drift: { "0%,100%": { transform: "translate(0,0) scale(1)" }, "50%": { transform: "translate(30px,-20px) scale(1.15)" } },
      shine: { from: { backgroundPosition: "0% 50%" }, to: { backgroundPosition: "200% 50%" } },
    },
    animation: { float: "float 6s ease-in-out infinite", "float-slow": "float 9s ease-in-out infinite", fadeUp: "fadeUp .8s both", drift: "drift 12s ease-in-out infinite", shine: "shine 6s linear infinite" },
  } },
  plugins: [],
};
export default config;
