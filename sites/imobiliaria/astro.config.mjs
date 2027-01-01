import { defineConfig, fontProviders } from "astro/config";

// O endereço definitivo entra quando o Worker for criado (ADR 0004).
export default defineConfig({
  site: "https://muiraquita-imoveis.workers.dev",
  server: { port: 4322 },
  // Fonte baixada no build e servida pelo próprio site (docs/marca.md, spec 0003).
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: "Figtree",
      cssVariable: "--fonte",
      weights: [400, 600, 800],
      styles: ["normal"],
      subsets: ["latin"],
      fallbacks: ["system-ui", "sans-serif"],
    },
  ],
});
