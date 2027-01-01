/**
 * Valores fechados do imóvel, sem depender do Zod: o script do filtro roda no navegador
 * e importa daqui sem levar o validador junto.
 */
export const tiposDeImovel = [
  "casa",
  "apartamento",
  "terreno",
  "sala-comercial",
  "ponto-comercial",
  "chacara",
] as const;
export const finalidades = ["venda", "aluguel"] as const;
export const statusDoImovel = ["disponivel", "reservado", "vendido", "alugado"] as const;

export type TipoDeImovel = (typeof tiposDeImovel)[number];
export type Finalidade = (typeof finalidades)[number];
export type StatusDoImovel = (typeof statusDoImovel)[number];
