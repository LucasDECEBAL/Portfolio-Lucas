import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// Le site est servi par GitHub Pages sous /Portfolio-Lucas/
export default defineConfig({
  base: "/Portfolio-Lucas/",
  plugins: [react()],
})
