import { describe, expect, it } from "vitest";
import { marca } from "./marca";

describe("marca de demonstração", () => {
  it("usa um CRECI impossível, para não se passar por um registro real", () => {
    expect(marca.creci).toBe("CRECI-PA 00000-J");
  });

  it("tem bairros de Santarém para o filtro e o esquema do imóvel", () => {
    expect(marca.bairros).toContain("Centro");
  });
});
