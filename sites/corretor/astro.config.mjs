import { defineConfig, envField, fontProviders } from "astro/config";

// Endereço do Worker no Cloudflare (ADR 0004): base do canonical, do og:image e do JSON-LD.
export default defineConfig({
  site: "https://maria-sousa.tapajo.workers.dev",
  server: { port: 4321 },
  env: {
    schema: {
      // Token público do Cloudflare Web Analytics (ADR 0005). Sem ele, o site sai sem métricas.
      PUBLIC_CF_WEB_ANALYTICS_TOKEN: envField.string({
        context: "client",
        access: "public",
        optional: true,
      }),
    },
  },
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
