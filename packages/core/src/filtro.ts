import { rotuloDoTipo } from "./anuncio";
import { finalidades, tiposDeImovel, type Finalidade, type TipoDeImovel } from "./valores";

/** Filtro da Vitrine. Campo ausente vale "Todos". O bairro vem como slug (`jardim-santarem`). */
export interface Filtro {
  finalidade?: Finalidade;
  tipo?: TipoDeImovel;
  bairro?: string;
}

/** Valores que o filtro aceita, tirados dos imóveis anunciados. */
export interface OpcoesDoFiltro {
  tipos: readonly string[];
  bairros: readonly string[];
}

/** Campos de um card já comparáveis ao filtro (no navegador, vêm dos atributos `data-*`). */
export interface ItemDoFiltro {
  finalidade?: string;
  tipo?: string;
  bairro?: string;
}

const CAMPOS = ["finalidade", "tipo", "bairro"] as const;

/** Slug do bairro para o endereço: sem acento, minúsculo e com hífens ("Jardim Santarém" → "jardim-santarem"). */
export function slugDoBairro(nome: string): string {
  return nome
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function aceito<T extends string>(valor: string | null, permitidos: readonly T[]): T | undefined {
  return permitidos.find((permitido) => permitido === valor);
}

/**
 * Lê o filtro do endereço. Valor desconhecido (`?tipo=mansao`) é descartado e vale "Todos",
 * para um link antigo ou digitado errado não quebrar a página.
 */
export function lerFiltro(params: URLSearchParams, opcoes: OpcoesDoFiltro): Filtro {
  const tiposAceitos = tiposDeImovel.filter((tipo) => opcoes.tipos.includes(tipo));
  const filtro: Filtro = {};
  const finalidade = aceito(params.get("finalidade"), finalidades);
  const tipo = aceito(params.get("tipo"), tiposAceitos);
  const bairro = aceito(params.get("bairro"), opcoes.bairros);
  if (finalidade) filtro.finalidade = finalidade;
  if (tipo) filtro.tipo = tipo;
  if (bairro) filtro.bairro = bairro;
  return filtro;
}

/** O item passa quando atende a todos os campos preenchidos (finalidade e tipo e bairro). */
export function combina(item: ItemDoFiltro, filtro: Filtro): boolean {
  return CAMPOS.every((campo) => !filtro[campo] || filtro[campo] === item[campo]);
}

/** Query do endereço (`?finalidade=aluguel&bairro=centro`), sem os campos vazios; "" sem filtro. */
export function queryDoFiltro(filtro: Filtro): string {
  const params = new URLSearchParams();
  for (const campo of CAMPOS) {
    const valor = filtro[campo];
    if (valor) params.set(campo, valor);
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}

export function contarFiltrosAtivos(filtro: Filtro): number {
  return CAMPOS.filter((campo) => filtro[campo]).length;
}

/** Contagem anunciada: "28 imóveis", "1 imóvel · 1 filtro ativo", "0 imóveis · 2 filtros ativos". */
export function textoDaContagem(total: number, ativos: number): string {
  const imoveis = `${total} ${total === 1 ? "imóvel" : "imóveis"}`;
  if (ativos === 0) return imoveis;
  return `${imoveis} · ${ativos} ${ativos === 1 ? "filtro ativo" : "filtros ativos"}`;
}

export interface OpcaoDoFiltro {
  valor: string;
  rotulo: string;
}

/**
 * Opções das listas de tipo e bairro: só o que existe nos imóveis recebidos (os anunciados),
 * sem repetição e em ordem alfabética do rótulo, para nenhuma opção dar sempre vazio.
 */
export function opcoesDaVitrine(imoveis: readonly { tipo: TipoDeImovel; bairro: string }[]): {
  tipos: OpcaoDoFiltro[];
  bairros: OpcaoDoFiltro[];
} {
  const porRotulo = (a: OpcaoDoFiltro, b: OpcaoDoFiltro) =>
    a.rotulo.localeCompare(b.rotulo, "pt-BR");
  const tipos = new Map(
    imoveis.map(({ tipo }) => [tipo, { valor: tipo, rotulo: rotuloDoTipo(tipo) }]),
  );
  const bairros = new Map(
    imoveis.map(({ bairro }) => [bairro, { valor: slugDoBairro(bairro), rotulo: bairro }]),
  );
  return {
    tipos: [...tipos.values()].toSorted(porRotulo),
    bairros: [...bairros.values()].toSorted(porRotulo),
  };
}
