import { describe, expect, it } from "vitest";
import { marca } from "./marca";
import { descricaoDaPagina, linkDoMapa } from "./seo";

describe("descricaoDaPagina", () => {
  it("cita Santarém e cabe no limite dos buscadores", () => {
    const descricao = descricaoDaPagina(marca);
    expect(descricao).toContain("Santarém");
    expect(descricao).toContain("Aldeia");
    expect(descricao.length).toBeLessThanOrEqual(155);
  });

  it("corta os bairros que passariam do limite", () => {
    const bairros = Array.from({ length: 30 }, (_, n) => `Bairro ${n}`);
    const descricao = descricaoDaPagina({ nome: "Ana", bairros });
    expect(descricao.length).toBeLessThanOrEqual(155);
    expect(descricao).not.toContain("Bairro 29");
  });

  it("fica sem bairros quando nem o primeiro cabe", () => {
    expect(descricaoDaPagina({ nome: "Ana", bairros: ["x".repeat(200)] })).toBe(
      "Ana, corretora de imóveis em Santarém-PA.",
    );
  });
});

describe("linkDoMapa", () => {
  it("abre o OpenStreetMap com o marcador", () => {
    expect(linkDoMapa({ lat: -2.443, lng: -54.7083 })).toBe(
      "https://www.openstreetmap.org/?mlat=-2.443&mlon=-54.7083#map=17/-2.443/-54.7083",
    );
  });
});
