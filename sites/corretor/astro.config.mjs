import { defineConfig, fontProviders } from "astro/config";

// O endereço definitivo entra quando o Worker for criado (ADR 0004).
export default defineConfig({
  site: "https://maria-sousa.workers.dev",
  server: { port: 4321 },
  // Fontes baixadas no build e servidas pelo próprio site (docs/marca.md, spec 0002).
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: "Fraunces",
      cssVariable: "--fonte-titulo",
      weights: [600],
      styles: ["normal"],
      subsets: ["latin"],
      fallbacks: ["Georgia", "serif"],
    },
    {
      provider: fontProviders.fontsource(),
      name: "Source Sans 3",
      cssVariable: "--fonte-texto",
      weights: [400, 600, 700],
      styles: ["normal"],
      subsets: ["latin"],
      fallbacks: ["system-ui", "sans-serif"],
    },
  ],
});
