const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 0,
});

/**
 * Formata um valor em centavos como preço de anúncio, sem centavos: 38500000 → "R$ 385.000".
 * Os preços ficam em centavos inteiros nos dados para não depender de ponto flutuante (ADR 0003).
 */
export function formatarPreco(centavos: number): string {
  if (!Number.isInteger(centavos) || centavos < 0) {
    throw new RangeError(`Preço inválido: ${centavos}. Use centavos inteiros e não negativos.`);
  }
  return brl.format(centavos / 100).replace(/\u00a0/g, " ");
}
