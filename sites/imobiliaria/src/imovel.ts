import {
  fichaDoImovel,
  precoDoAnuncio,
  rotuloDaFinalidade,
  rotuloDoTipo,
  type ImovelDoAnuncio,
} from "@sites/core";

const LIMITE_DA_DESCRICAO = 155;

type ImovelDaPagina = ImovelDoAnuncio & { codigo: string; titulo: string; bairro: string };

/** Mensagem do "Tenho interesse", no tom da marca (protótipo, Tela 3). */
export function mensagemDeInteresse(imovel: Pick<ImovelDaPagina, "codigo" | "titulo">): string {
  return `Olá! Tenho interesse no imóvel ${imovel.codigo} — ${imovel.titulo}.`;
}

/** Título da prévia (Open Graph): o WhatsApp mostra título e preço juntos. */
export function tituloDaPrevia(imovel: Pick<ImovelDaPagina, "titulo" | "preco" | "finalidade">) {
  return `${imovel.titulo} · ${precoDoAnuncio(imovel)}`;
}

function cortarNaPalavra(texto: string, limite: number): string {
  if (texto.length <= limite) return texto;
  const corte = texto.slice(0, limite - 1);
  const ultimoEspaco = corte.lastIndexOf(" ");
  return `${(ultimoEspaco > 0 ? corte.slice(0, ultimoEspaco) : corte).replace(/[\s,.;:]+$/, "")}…`;
}

/** Texto do Markdown sem a marcação, para a descrição não mostrar `**` nem `[link](url)`. */
export function textoSemMarcacao(markdown: string): string {
  return markdown
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+/gm, "")
    .replace(/(\*\*|__|\*|_|`)(.+?)\1/g, "$2")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Descrição para buscadores e para a prévia: "Venda · Casa · 4 quartos · 3 banheiros · 180 m²
 * · Aldeia, Santarém-PA." e o começo do texto do imóvel, até ~155 caracteres.
 */
export function descricaoDoImovel(imovel: ImovelDaPagina, texto: string): string {
  const resumo = [
    rotuloDaFinalidade(imovel.finalidade),
    rotuloDoTipo(imovel.tipo),
    fichaDoImovel(imovel),
    `${imovel.bairro}, Santarém-PA.`,
  ].join(" · ");
  const corpo = textoSemMarcacao(texto);
  if (!corpo) return resumo;
  return cortarNaPalavra(`${resumo} ${corpo}`, LIMITE_DA_DESCRICAO);
}
