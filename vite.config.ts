import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

const notionProxy = {
  "/api/notion": {
    target: "https://api.notion.com/v1",
    changeOrigin: true,
    rewrite: (path: string) => path.replace(/^\/api\/notion/, ""),
  },
};

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: { proxy: notionProxy },
  preview: { proxy: notionProxy },
});
