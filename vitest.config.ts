import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    // The same on every machine, and an address that can't exist: a test that
    // forgets to fake the backend fails instead of reaching the real one.
    env: {
      VITE_SUPABASE_URL: "https://tests.invalid",
      VITE_SUPABASE_PUBLISHABLE_KEY: "tests",
    },
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
});
