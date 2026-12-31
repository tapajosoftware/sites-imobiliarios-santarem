import { describe, expect, it } from "vitest";
import { z } from "zod";
import { formatarErros } from "./erros";
import { criarEsquemaImovel } from "./imovel";

const esquema = criarEsquemaImovel({
  bairros: ["Aldeia", "Centro"],
  imagem: () => z.string(),
});

const fotoValida = {
  arquivo: "./fachada.jpg",
  alt: "Fachada de casa térrea branca",
  credito: "Autora Fictícia",
  licenca: "Unsplash License",
  fonte: "https://unsplash.com/photos/exemplo",
};

const imovelValido = {
  codigo: "mq-014",
  titulo: "Casa com quintal na Aldeia",
  tipo: "casa",
  finalidade: "venda",
  preco: 42_000_000,
  iptu: 8_500,
  bairro: "Aldeia",
  areaUtil: 120,
  areaTerreno: 300,
  quartos: 3,
  suites: 1,
  banheiros: 2,
  vagas: 2,
  caracteristicas: ["Quintal", "Área gourmet"],
  fotos: [fotoValida],
  publicadoEm: "2026-11-20",
  atualizadoEm: "2026-12-15",
};

function semCampo(objeto: Record<string, unknown>, campo: string) {
  return Object.fromEntries(Object.entries(objeto).filter(([chave]) => chave !== campo));
}

function erroDe(dados: unknown): string {
  const resultado = esquema.safeParse(dados);
  if (resultado.success) throw new Error("era para o esquema recusar estes dados");
  return formatarErros("imoveis/mq-014/index.md", resultado.error);
}

describe("criarEsquemaImovel", () => {
  it("aceita um imóvel válido e aplica os padrões", () => {
    const imovel = esquema.parse(semCampo(imovelValido, "caracteristicas"));

    expect(imovel.destaque).toBe(false);
    expect(imovel.status).toBe("disponivel");
    expect(imovel.caracteristicas).toEqual([]);
    expect(imovel.publicadoEm).toEqual(new Date("2026-11-20"));
  });

  it.each([
    ["codigo", "MQ 014", "codigo: use minúsculas"],
    ["codigo", "mq--014", "codigo: use minúsculas"],
    ["titulo", "Casa", "titulo:"],
    ["tipo", "mansao", "tipo:"],
    ["finalidade", "temporada", "finalidade:"],
    ["preco", 420_000.5, "preco: use centavos inteiros"],
    ["preco", 0, "preco:"],
    ["condominio", -1, "condominio:"],
    ["iptu", 10.5, "iptu: use centavos inteiros"],
    ["bairro", "Jardim Europa", 'bairro: "Jardim Europa" não está na lista de bairros da marca'],
    ["areaUtil", 0, "areaUtil:"],
    ["areaTerreno", -10, "areaTerreno:"],
    ["quartos", 1.5, "quartos:"],
    ["banheiros", -1, "banheiros:"],
    ["vagas", -1, "vagas:"],
    ["caracteristicas", ["Quintal", "Quintal"], "caracteristicas: há característica repetida"],
    ["fotos", [], "fotos: o imóvel precisa de pelo menos uma foto"],
    ["destaque", "sim", "destaque:"],
    ["status", "vendida", "status:"],
    ["publicadoEm", "ontem", "publicadoEm:"],
  ])("recusa %s = %j", (campo, valor, mensagem) => {
    expect(erroDe({ ...imovelValido, [campo]: valor })).toContain(
      `imoveis/mq-014/index.md → ${mensagem}`,
    );
  });

  it("recusa mais suítes que quartos", () => {
    expect(erroDe({ ...imovelValido, quartos: 2, suites: 3 })).toContain(
      "→ suites: não pode passar de quartos (suites: 3, quartos: 2)",
    );
  });

  it("aceita suítes iguais aos quartos", () => {
    expect(esquema.safeParse({ ...imovelValido, quartos: 2, suites: 2 }).success).toBe(true);
  });

  it("aceita atualizadoEm igual a publicadoEm", () => {
    const mesmoDia = { ...imovelValido, atualizadoEm: imovelValido.publicadoEm };
    expect(esquema.safeParse(mesmoDia).success).toBe(true);
  });

  it.each([
    ["venda", "alugado"],
    ["aluguel", "vendido"],
  ])("recusa finalidade %s com status %s", (finalidade, status) => {
    expect(erroDe({ ...imovelValido, finalidade, status })).toContain(
      "→ status: vendido só vale para venda, e alugado só para aluguel",
    );
  });

  it.each([
    ["venda", "vendido"],
    ["aluguel", "alugado"],
    ["aluguel", "reservado"],
  ])("aceita finalidade %s com status %s", (finalidade, status) => {
    expect(esquema.safeParse({ ...imovelValido, finalidade, status }).success).toBe(true);
  });

  it("recusa terreno com quartos e aceita terreno sem cômodos", () => {
    const terreno = { ...imovelValido, tipo: "terreno", quartos: 0, suites: 0, banheiros: 0 };
    expect(esquema.safeParse(terreno).success).toBe(true);
    expect(erroDe({ ...terreno, quartos: 1 })).toContain(
      "→ tipo: terreno não tem quartos, suítes nem banheiros",
    );
  });

  it("recusa atualizadoEm anterior a publicadoEm", () => {
    expect(erroDe({ ...imovelValido, atualizadoEm: "2026-11-19" })).toContain(
      "→ atualizadoEm: não pode ser anterior a publicadoEm",
    );
  });

  it("recusa foto sem alt ou com alt vazio, apontando a foto", () => {
    const fotoSemAlt = semCampo(fotoValida, "alt");
    expect(erroDe({ ...imovelValido, fotos: [fotoValida, fotoSemAlt] })).toContain(
      "→ fotos[1].alt: obrigatório",
    );
    expect(erroDe({ ...imovelValido, fotos: [{ ...fotoValida, alt: "  " }] })).toContain(
      "→ fotos[0].alt: obrigatório",
    );
  });

  it.each(["credito", "licenca", "fonte"])("recusa foto sem %s", (campo) => {
    const foto = { ...fotoValida, [campo]: undefined };
    expect(erroDe({ ...imovelValido, fotos: [foto] })).toContain(`→ fotos[0].${campo}:`);
  });

  it("recusa campo desconhecido, como um erro de digitação", () => {
    const erro = esquema.safeParse({ ...imovelValido, quarto: 3 }).error;
    expect(erro?.issues).toEqual([
      expect.objectContaining({ code: "unrecognized_keys", keys: ["quarto"], path: [] }),
    ]);
  });

  it("recusa campo obrigatório ausente", () => {
    expect(erroDe(semCampo(imovelValido, "bairro"))).toContain("→ bairro:");
  });
});
