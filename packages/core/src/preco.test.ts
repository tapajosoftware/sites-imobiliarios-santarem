import { describe, expect, it } from "vitest";
import { formatarPreco } from "./preco";

describe("formatarPreco", () => {
  it("formata centavos como reais sem casas decimais", () => {
    expect(formatarPreco(38_500_000)).toBe("R$ 385.000");
  });

  it("arredonda centavos para o real mais próximo", () => {
    expect(formatarPreco(180_050)).toBe("R$ 1.801");
  });

  it("aceita zero", () => {
    expect(formatarPreco(0)).toBe("R$ 0");
  });

  it.each([-1, 10.5, Number.NaN])("recusa valor inválido %s", (valor) => {
    expect(() => formatarPreco(valor)).toThrow(RangeError);
  });
});
