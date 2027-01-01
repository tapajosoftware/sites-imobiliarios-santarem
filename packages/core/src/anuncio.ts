import { formatarPreco } from "./preco";
import type { Finalidade, StatusDoImovel as Status, TipoDeImovel } from "./valores";

/** Campos do imóvel que o anúncio (card e página) usa. */
export interface ImovelDoAnuncio {
  tipo: TipoDeImovel;
  finalidade: Finalidade;
  preco: number;
  quartos: number;
  banheiros: number;
  areaUtil: number;
  status: Status;
}

const rotulosDaFinalidade: Record<Finalidade, string> = { venda: "Venda", aluguel: "Aluguel" };

/** Preço como aparece no anúncio: "R$ 385.000" na venda e "R$ 1.800/mês" no aluguel. */
export function precoDoAnuncio(imovel: Pick<ImovelDoAnuncio, "preco" | "finalidade">): string {
  const preco = formatarPreco(imovel.preco);
  return imovel.finalidade === "aluguel" ? `${preco}/mês` : preco;
}

function contar(quantidade: number, singular: string, plural: string): string {
  return `${quantidade} ${quantidade === 1 ? singular : plural}`;
}

const area = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

/**
 * Ficha numa linha: "3 quartos · 2 banheiros · 140 m²". Terreno mostra só a área, e
 * contagens zeradas (sala comercial sem quarto) ficam de fora.
 */
export function fichaDoImovel(
  imovel: Pick<ImovelDoAnuncio, "tipo" | "quartos" | "banheiros" | "areaUtil">,
): string {
  const partes: string[] = [];
  if (imovel.tipo !== "terreno") {
    if (imovel.quartos > 0) partes.push(contar(imovel.quartos, "quarto", "quartos"));
    if (imovel.banheiros > 0) partes.push(contar(imovel.banheiros, "banheiro", "banheiros"));
  }
  partes.push(`${area.format(imovel.areaUtil)} m²`);
  return partes.join(" · ");
}

/** Etiqueta da finalidade ("Venda" ou "Aluguel"), como nos portais. */
export function rotuloDaFinalidade(finalidade: Finalidade): string {
  return rotulosDaFinalidade[finalidade];
}

const rotulosDoTipo: Record<TipoDeImovel, string> = {
  casa: "Casa",
  apartamento: "Apartamento",
  terreno: "Terreno",
  "sala-comercial": "Sala comercial",
  "ponto-comercial": "Ponto comercial",
  chacara: "Chácara",
};

/** Nome do tipo como o visitante lê ("Sala comercial", "Chácara"). */
export function rotuloDoTipo(tipo: TipoDeImovel): string {
  return rotulosDoTipo[tipo];
}

/** Só aparece no site o que ainda pode ser negociado. */
export function estaAnunciavel(status: Status): boolean {
  return status === "disponivel" || status === "reservado";
}

interface ImovelDoDestaque {
  status: Status;
  destaque: boolean;
  atualizadoEm: Date;
}

/**
 * Escolhe os imóveis em destaque: só os anunciáveis, primeiro os marcados como destaque,
 * depois os atualizados mais recentemente, até `limite`.
 */
export function selecionarDestaques<T extends ImovelDoDestaque>(
  imoveis: readonly T[],
  limite = 6,
): T[] {
  if (!Number.isInteger(limite) || limite < 0) {
    throw new RangeError(`Limite de destaques inválido: ${limite}.`);
  }
  return imoveis
    .filter((imovel) => estaAnunciavel(imovel.status))
    .toSorted(
      (a, b) =>
        Number(b.destaque) - Number(a.destaque) ||
        b.atualizadoEm.getTime() - a.atualizadoEm.getTime(),
    )
    .slice(0, limite);
}
