import { defineConfig, devices } from "@playwright/test";

const PORTA = 4339;

// E2E dos fluxos críticos, rodando sobre o build de produção (rode `npm run build` antes).
// Usa o Google Chrome da máquina (e do runner do GitHub), sem baixar navegador.
export default defineConfig({
  testDir: "e2e",
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: `http://localhost:${PORTA}`, channel: "chrome", trace: "retain-on-failure" },
  projects: [
    { name: "celular", use: { ...devices["Pixel 7"], channel: "chrome" } },
    { name: "computador", use: { ...devices["Desktop Chrome"], channel: "chrome" } },
  ],
  webServer: {
    command: `npx astro preview --root sites/corretor --port ${PORTA} --ignore-lock`,
    url: `http://localhost:${PORTA}`,
    reuseExistingServer: !process.env.CI,
  },
});
