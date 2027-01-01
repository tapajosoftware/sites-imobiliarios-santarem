import { describe, expect, it } from "vitest";
import {
  combina,
  contarFiltrosAtivos,
  lerFiltro,
  opcoesDaVitrine,
  queryDoFiltro,
  slugDoBairro,
  textoDaContagem,
} from "./filtro";

const opcoes = {
  tipos: ["casa", "apartamento", "sala-comercial"] as const,
  bairros: ["centro", "jardim-santarem", "sale"],
};

const ler = (query: string) => lerFiltro(new URLSearchParams(query), opcoes);

describe("slugDoBairro", () => {
  it("tira acento, espaço e maiúscula", () => {
    expect(slugDoBairro("Jardim Santarém")).toBe("jardim-santarem");
    expect(slugDoBairro("Salé")).toBe("sale");
    expect(slugDoBairro("Aeroporto Velho")).toBe("aeroporto-velho");
  });

  it("junta separadores repetidos e não deixa hífen nas pontas", () => {
    expect(slugDoBairro("  São  João / Norte ")).toBe("sao-joao-norte");
  });
});

describe("lerFiltro", () => {
  it("lê os três campos válidos", () => {
    expect(ler("?finalidade=aluguel&tipo=casa&bairro=jardim-santarem")).toEqual({
      finalidade: "aluguel",
      tipo: "casa",
      bairro: "jardim-santarem",
    });
  });

  it("sem parâmetros, vale Todos", () => {
    expect(ler("")).toEqual({});
  });

  it("descarta valores inválidos e mantém os válidos", () => {
    expect(ler("?finalidade=permuta&tipo=mansao&bairro=centro")).toEqual({ bairro: "centro" });
  });

  it("descarta tipo que existe no esquema mas não está entre as opções anunciadas", () => {
    expect(ler("?tipo=terreno")).toEqual({});
  });

  it("descarta o nome do bairro com acento: o endereço usa o slug", () => {
    expect(ler("?bairro=Jardim%20Santar%C3%A9m")).toEqual({});
  });

  it("ignora parâmetros desconhecidos e campos vazios", () => {
    expect(ler("?utm_source=zap&finalidade=&tipo=apartamento")).toEqual({ tipo: "apartamento" });
  });
});

describe("combina", () => {
  const casaNoCentro = { finalidade: "venda", tipo: "casa", bairro: "centro" } as const;

  it("sem filtro, tudo passa", () => {
    expect(combina(casaNoCentro, {})).toBe(true);
  });

  it("exige todos os campos preenchidos ao mesmo tempo", () => {
    expect(combina(casaNoCentro, { finalidade: "venda", tipo: "casa", bairro: "centro" })).toBe(
      true,
    );
    expect(combina(casaNoCentro, { finalidade: "venda", bairro: "sale" })).toBe(false);
    expect(combina(casaNoCentro, { finalidade: "aluguel" })).toBe(false);
    expect(combina(casaNoCentro, { tipo: "apartamento" })).toBe(false);
  });
});

describe("queryDoFiltro", () => {
  it("monta a query na ordem finalidade, tipo, bairro", () => {
    expect(queryDoFiltro({ bairro: "centro", finalidade: "aluguel", tipo: "sala-comercial" })).toBe(
      "?finalidade=aluguel&tipo=sala-comercial&bairro=centro",
    );
  });

  it("sem filtro, fica vazia", () => {
    expect(queryDoFiltro({})).toBe("");
  });

  it("volta ao mesmo filtro quando lida de novo", () => {
    const filtro = { finalidade: "venda", bairro: "jardim-santarem" } as const;
    expect(ler(queryDoFiltro(filtro))).toEqual(filtro);
  });
});

describe("contagem", () => {
  it("conta só os campos preenchidos", () => {
    expect(contarFiltrosAtivos({})).toBe(0);
    expect(contarFiltrosAtivos({ tipo: "casa", bairro: "centro" })).toBe(2);
  });

  it("usa singular e plural", () => {
    expect(textoDaContagem(28, 0)).toBe("28 imóveis");
    expect(textoDaContagem(1, 1)).toBe("1 imóvel · 1 filtro ativo");
    expect(textoDaContagem(0, 2)).toBe("0 imóveis · 2 filtros ativos");
  });
});

describe("opcoesDaVitrine", () => {
  it("lista só tipos e bairros presentes, sem repetir, em ordem alfabética do rótulo", () => {
    const opcoesGeradas = opcoesDaVitrine([
      { tipo: "sala-comercial", bairro: "Salé" },
      { tipo: "chacara", bairro: "Aeroporto Velho" },
      { tipo: "casa", bairro: "Salé" },
      { tipo: "casa", bairro: "Centro" },
    ]);
    expect(opcoesGeradas.tipos).toEqual([
      { valor: "casa", rotulo: "Casa" },
      { valor: "chacara", rotulo: "Chácara" },
      { valor: "sala-comercial", rotulo: "Sala comercial" },
    ]);
    expect(opcoesGeradas.bairros).toEqual([
      { valor: "aeroporto-velho", rotulo: "Aeroporto Velho" },
      { valor: "centro", rotulo: "Centro" },
      { valor: "sale", rotulo: "Salé" },
    ]);
  });

  it("sem imóveis, fica sem opções", () => {
    expect(opcoesDaVitrine([])).toEqual({ tipos: [], bairros: [] });
  });
});
