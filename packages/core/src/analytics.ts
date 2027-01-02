/** Script do Cloudflare Web Analytics: sem cookies e sem dado pessoal (ADR 0005). */
export const SCRIPT_DO_BEACON = "https://static.cloudflareinsights.com/beacon.min.js";

// O token que o painel do Web Analytics mostra tem 32 caracteres hexadecimais.
const FORMATO_DO_TOKEN = /^[0-9a-f]{32}$/i;

/**
 * Valor do atributo `data-cf-beacon`, ou `undefined` quando o site roda sem métricas
 * (desenvolvimento, CI e forks). O token é público: vai no HTML de toda página.
 */
export function configDoBeacon(token: string | undefined): string | undefined {
  const limpo = token?.trim();
  if (!limpo) return undefined;
  if (!FORMATO_DO_TOKEN.test(limpo)) {
    throw new Error(
      "PUBLIC_CF_WEB_ANALYTICS_TOKEN inválido: copie o token de 32 caracteres do painel do Web Analytics.",
    );
  }
  return JSON.stringify({ token: limpo.toLowerCase() });
}
