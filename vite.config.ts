import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { seoPages } from "./build/seo-pages"

// https://vite.dev/config/
export default defineConfig({
  // absolute asset paths so deep links like /services/chatbots load correctly
  base: '/',
  plugins: [react(), seoPages()],
  build: {
    rollupOptions: {
      output: {
        // React + router change rarely: a separate file stays cached across site updates
        manualChunks: (id) => (/node_modules\/(react|react-dom|react-router|scheduler|cookie|set-cookie-parser)\//.test(id) ? 'vendor' : undefined),
      },
    },
  },
  server: {
    port: 3000,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
