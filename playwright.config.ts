import { defineConfig, devices } from "@playwright/test";

const PORTA_DA_PAGINA = 4339;
const PORTA_DA_VITRINE = 4340;

const servidor = (site: string, porta: number) => ({
  command: `npx astro preview --root sites/${site} --port ${porta} --ignore-lock`,
  url: `http://localhost:${porta}`,
  reuseExistingServer: !process.env.CI,
});

const aparelhos = [
  { nome: "celular", aparelho: devices["Pixel 7"] },
  { nome: "computador", aparelho: devices["Desktop Chrome"] },
];

const projetosDe = (site: string, porta: number, testMatch: string | RegExp) =>
  aparelhos.map(({ nome, aparelho }) => ({
    name: `${site}-${nome}`,
    testMatch,
    use: { ...aparelho, channel: "chrome", baseURL: `http://localhost:${porta}` },
  }));

// E2E dos fluxos críticos, rodando sobre o build de produção (rode `npm run build` antes).
// Usa o Google Chrome da máquina (e do runner do GitHub), sem baixar navegador.
export default defineConfig({
  testDir: "e2e",
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: { channel: "chrome", trace: "retain-on-failure" },
  projects: [
    ...projetosDe("corretor", PORTA_DA_PAGINA, "pagina-do-corretor.spec.ts"),
    ...projetosDe("imobiliaria", PORTA_DA_VITRINE, /vitrine.*\.spec\.ts$/),
  ],
  webServer: [servidor("corretor", PORTA_DA_PAGINA), servidor("imobiliaria", PORTA_DA_VITRINE)],
});
