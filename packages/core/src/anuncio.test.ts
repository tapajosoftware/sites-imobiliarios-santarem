import { describe, expect, it } from "vitest";
import {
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
