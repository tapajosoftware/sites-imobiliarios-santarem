import { describe, expect, it } from "vitest";
import { creditosDasFotos } from "./creditos";

const foto = (credito: string, id: string) => ({
  credito,
  licenca: "Unsplash License",
  fonte: `https://unsplash.com/photos/${id}`,
});

describe("creditosDasFotos", () => {
  it("não repete a mesma foto usada em dois imóveis", () => {
    expect(creditosDasFotos([foto("Ana", "a"), foto("Ana", "a")])).toHaveLength(1);
  });

  it("mantém fotos diferentes do mesmo autor, em ordem alfabética", () => {
    const creditos = creditosDasFotos([foto("Zé", "z"), foto("Ágata", "b"), foto("Ágata", "c")]);
    expect(creditos.map((c) => `${c.autor} ${c.fonte.slice(-1)}`)).toEqual([
      "Ágata b",
      "Ágata c",
      "Zé z",
    ]);
  });

  it("devolve lista vazia sem fotos", () => {
    expect(creditosDasFotos([])).toEqual([]);
  });
});
