import { defineConfig } from "astro/config";

// O endereço definitivo entra quando o Worker for criado (ADR 0004).
export default defineConfig({
  site: "https://muiraquita-imoveis.workers.dev",
  server: { port: 4322 },
});
