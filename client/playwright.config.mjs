import { randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";
import { defineConfig } from "@playwright/test";

const password = process.env.E2E_DB_PASSWORD;
if (!password) {
  throw new Error("Set E2E_DB_PASSWORD for a disposable local MySQL database. See README.md.");
}

const clientURL = "http://127.0.0.1:4173";
const serverURL = "http://127.0.0.1:5100";

export default defineConfig({
  testDir: "./e2e",
  forbidOnly: Boolean(process.env.CI),
  use: {
    baseURL: clientURL,
    browserName: "chromium",
    launchOptions: process.env.E2E_CHROMIUM_PATH
      ? { executablePath: process.env.E2E_CHROMIUM_PATH }
      : {},
  },
  webServer: [
    {
      command: "npm start",
      cwd: fileURLToPath(new URL("../server/", import.meta.url)),
      url: serverURL,
      env: {
        PORT: "5100",
        CLIENT_URL: clientURL,
        DB_HOST: "127.0.0.1",
        DB_PORT: process.env.E2E_DB_PORT || "3306",
        DB_USER: "task_e2e",
        DB_PASSWORD: password,
        DB_NAME: "student_task_manager",
        DB_TLS: "false",
        NODE_ENV: "test",
        VERCEL: "0",
        JWT_SECRET: randomBytes(32).toString("hex"),
      },
    },
    {
      command: "npm run dev -- --host 127.0.0.1 --port 4173 --strictPort",
      url: clientURL,
      env: { VITE_API_URL: serverURL + "/api" },
    },
  ],
});
