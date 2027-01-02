import { describe, expect, it } from "vitest";
import {
  blocosDaFicha,
  custosDoAnuncio,
  estaAnunciavel,
  fichaDoImovel,
  precoDoAnuncio,
  rotuloDaFinalidade,
  rotuloDoTipo,
  selecionarDestaques,
} from "./anuncio";

describe("precoDoAnuncio", () => {
  it("mostra o preço de venda sem sufixo", () => {
    expect(precoDoAnuncio({ preco: 38500000, finalidade: "venda" })).toBe("R$ 385.000");
  });

  it("mostra o aluguel por mês", () => {
    expect(precoDoAnuncio({ preco: 180000, finalidade: "aluguel" })).toBe("R$ 1.800/mês");
  });
});

describe("fichaDoImovel", () => {
  it("junta quartos, banheiros e área numa linha", () => {
    expect(fichaDoImovel({ tipo: "casa", quartos: 3, banheiros: 2, areaUtil: 140 })).toBe(
      "3 quartos · 2 banheiros · 140 m²",
    );
  });

  it("usa o singular quando é 1", () => {
    expect(fichaDoImovel({ tipo: "apartamento", quartos: 1, banheiros: 1, areaUtil: 45 })).toBe(
      "1 quarto · 1 banheiro · 45 m²",
    );
  });

  it("mostra só a área no terreno", () => {
    expect(fichaDoImovel({ tipo: "terreno", quartos: 0, banheiros: 0, areaUtil: 360 })).toBe(
      "360 m²",
    );
  });

  it("omite contagens zeradas e formata área com vírgula", () => {
    expect(
      fichaDoImovel({ tipo: "sala-comercial", quartos: 0, banheiros: 1, areaUtil: 32.5 }),
    ).toBe("1 banheiro · 32,5 m²");
  });
});

describe("rotuloDaFinalidade e estaAnunciavel", () => {
  it("usa Venda e Aluguel", () => {
    expect(rotuloDaFinalidade("venda")).toBe("Venda");
    expect(rotuloDaFinalidade("aluguel")).toBe("Aluguel");
  });

  it.each([
    ["disponivel", true],
    ["reservado", true],
    ["vendido", false],
    ["alugado", false],
  ] as const)("%s anunciável: %s", (status, esperado) => {
    expect(estaAnunciavel(status)).toBe(esperado);
  });
});

describe("rotuloDoTipo", () => {
  it("escreve o tipo como o visitante lê", () => {
    expect(rotuloDoTipo("sala-comercial")).toBe("Sala comercial");
    expect(rotuloDoTipo("chacara")).toBe("Chácara");
  });
});

describe("selecionarDestaques", () => {
  const imovel = (
    codigo: string,
    destaque: boolean,
    atualizadoEm: string,
    status: "disponivel" | "reservado" | "vendido" | "alugado" = "disponivel",
  ) => ({ codigo, destaque, status, atualizadoEm: new Date(atualizadoEm) });

  it("põe os destaques primeiro e depois os mais recentes", () => {
    const lista = [
      imovel("a", false, "2026-10-01"),
      imovel("b", true, "2026-09-01"),
      imovel("c", false, "2026-12-01"),
      imovel("d", true, "2026-11-01"),
    ];
    expect(selecionarDestaques(lista).map((i) => i.codigo)).toEqual(["d", "b", "c", "a"]);
  });

  it("tira os vendidos e alugados e mantém os reservados", () => {
    const lista = [
      imovel("vendido", true, "2026-12-01", "vendido"),
      imovel("alugado", false, "2026-12-01", "alugado"),
      imovel("reservado", false, "2026-11-01", "reservado"),
    ];
    expect(selecionarDestaques(lista).map((i) => i.codigo)).toEqual(["reservado"]);
  });

  it("respeita o limite de 6 e não altera a lista original", () => {
    const lista = Array.from({ length: 8 }, (_, n) => imovel(`i${n}`, false, `2026-01-0${n + 1}`));
    const copia = [...lista];
    expect(selecionarDestaques(lista)).toHaveLength(6);
    expect(lista).toEqual(copia);
  });

  it("devolve lista vazia quando nada é anunciável", () => {
    expect(selecionarDestaques([imovel("x", true, "2026-01-01", "vendido")])).toEqual([]);
  });

  it("recusa limite inválido", () => {
    expect(() => selecionarDestaques([], -1)).toThrow(RangeError);
  });
});

describe("blocosDaFicha", () => {
  const casa = {
    tipo: "casa" as const,
    quartos: 4,
    suites: 2,
    banheiros: 3,
    vagas: 2,
    areaUtil: 180,
    areaTerreno: 400,
  };

  it("monta os 4 blocos na ordem, com as suítes no detalhe dos quartos", () => {
    expect(blocosDaFicha(casa)).toEqual([
      { rotulo: "Quartos", valor: "4", detalhe: "2 suítes" },
      { rotulo: "Banheiros", valor: "3" },
      { rotulo: "Vagas", valor: "2" },
      { rotulo: "Área", valor: "180", unidade: "m²" },
    ]);
  });

  it("usa o singular com uma suíte e some com o detalhe sem suíte", () => {
    expect(blocosDaFicha({ ...casa, suites: 1 })[0]?.detalhe).toBe("1 suíte");
    expect(blocosDaFicha({ ...casa, suites: 0 })[0]?.detalhe).toBeUndefined();
  });

  it("tira os blocos zerados, como numa sala comercial sem quarto", () => {
    const sala = { ...casa, tipo: "sala-comercial" as const, quartos: 0, suites: 0, vagas: 0 };
    expect(blocosDaFicha(sala).map((bloco) => bloco.rotulo)).toEqual(["Banheiros", "Área"]);
  });

  it("mostra a área do terreno no terreno e na chácara", () => {
    const terreno = { ...casa, tipo: "terreno" as const, quartos: 0, suites: 0, banheiros: 0 };
    expect(blocosDaFicha({ ...terreno, vagas: 0, areaTerreno: 360 })).toEqual([
      { rotulo: "Terreno", valor: "360", unidade: "m²" },
    ]);
    expect(blocosDaFicha({ ...casa, tipo: "chacara", areaTerreno: 5000 }).at(-1)).toEqual({
      rotulo: "Terreno",
      valor: "5.000",
      unidade: "m²",
    });
  });

  it("cai na área útil quando o terreno não informa a área do lote", () => {
    const terreno = { ...casa, tipo: "terreno" as const, areaTerreno: undefined };
    expect(blocosDaFicha(terreno).at(-1)).toEqual({ rotulo: "Área", valor: "180", unidade: "m²" });
  });

  it("não usa a área do terreno numa casa", () => {
    expect(blocosDaFicha(casa).at(-1)?.rotulo).toBe("Área");
  });
});

describe("custosDoAnuncio", () => {
  it("lista condomínio e IPTU por mês e soma o total no aluguel", () => {
    expect(
      custosDoAnuncio({ finalidade: "aluguel", preco: 180000, condominio: 40000, iptu: 7500 }),
    ).toEqual({
      itens: ["Condomínio R$ 400/mês", "IPTU R$ 75/mês"],
      total: "Total R$ 2.275/mês",
    });
  });

  it("soma só o que existe: aluguel só com condomínio", () => {
    expect(custosDoAnuncio({ finalidade: "aluguel", preco: 180000, condominio: 40000 })).toEqual({
      itens: ["Condomínio R$ 400/mês"],
      total: "Total R$ 2.200/mês",
    });
  });

  it("não mostra total na venda", () => {
    expect(custosDoAnuncio({ finalidade: "venda", preco: 69000000, iptu: 21000 })).toEqual({
      itens: ["IPTU R$ 210/mês"],
    });
  });

  it("fica vazio sem custos, e custo zero não aparece", () => {
    expect(custosDoAnuncio({ finalidade: "aluguel", preco: 180000 })).toEqual({ itens: [] });
    expect(custosDoAnuncio({ finalidade: "aluguel", preco: 180000, condominio: 0 })).toEqual({
      itens: [],
    });
  });
});
