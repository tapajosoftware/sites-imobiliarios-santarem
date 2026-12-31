import type { z } from "zod";

/**
 * Junta os problemas de validação numa mensagem por linha, no formato
 * `<arquivo> → <campo>: <problema>`, para o mantenedor achar o erro sem abrir o código.
 */
export function formatarErros(arquivo: string, erro: z.ZodError): string {
  return erro.issues
    .map((problema) => `${arquivo} → ${formatarCaminho(problema.path)}: ${problema.message}`)
    .join("\n");
}

function formatarCaminho(caminho: readonly PropertyKey[]): string {
  if (caminho.length === 0) return "(raiz)";
  return caminho.reduce<string>((texto, parte) => {
    if (typeof parte === "number") return `${texto}[${parte}]`;
    return texto ? `${texto}.${String(parte)}` : String(parte);
  }, "");
}
