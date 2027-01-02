import { defineConfig, envField, fontProviders } from "astro/config";

// Endereço do Worker no Cloudflare (ADR 0004): base do canonical, do og:image e do JSON-LD.
export default defineConfig({
  site: "https://muiraquita-imoveis.tapajo.workers.dev",
  server: { port: 4322 },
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
