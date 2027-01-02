import { describe, expect, it } from "vitest";
import {
  anuncioDaFoto,
  destinoDaTecla,
  indiceDaRolagem,
  limitarIndice,
  textoDoContador,
} from "./galeria";

describe("limitarIndice", () => {
  it("não passa da primeira nem da última foto", () => {
    expect(limitarIndice(-1, 3)).toBe(0);
    expect(limitarIndice(3, 3)).toBe(2);
    expect(limitarIndice(1, 3)).toBe(1);
  });

  it("vale 0 numa galeria sem fotos", () => {
    expect(limitarIndice(2, 0)).toBe(0);
  });
});

describe("indiceDaRolagem", () => {
  it("arredonda para a foto mais à mostra", () => {
    expect(indiceDaRolagem(0, 375, 3)).toBe(0);
    expect(indiceDaRolagem(180, 375, 3)).toBe(0);
    expect(indiceDaRolagem(200, 375, 3)).toBe(1);
    expect(indiceDaRolagem(750, 375, 3)).toBe(2);
  });

  it("não passa da última foto quando a rolagem estica além do fim", () => {
    expect(indiceDaRolagem(2000, 375, 3)).toBe(2);
  });

  it("vale 0 quando a galeria ainda não tem largura", () => {
    expect(indiceDaRolagem(100, 0, 3)).toBe(0);
  });
});

describe("destinoDaTecla", () => {
  it("anda uma foto com as setas, dentro dos limites", () => {
    expect(destinoDaTecla("ArrowRight", 0, 3)).toBe(1);
    expect(destinoDaTecla("ArrowLeft", 1, 3)).toBe(0);
    expect(destinoDaTecla("ArrowLeft", 0, 3)).toBe(0);
    expect(destinoDaTecla("ArrowRight", 2, 3)).toBe(2);
  });

  it("vai à primeira e à última com Home e End", () => {
    expect(destinoDaTecla("Home", 2, 3)).toBe(0);
    expect(destinoDaTecla("End", 0, 3)).toBe(2);
  });

  it("ignora as outras teclas", () => {
    expect(destinoDaTecla("Enter", 0, 3)).toBeUndefined();
    expect(destinoDaTecla("ArrowDown", 0, 3)).toBeUndefined();
  });

  it("fica na única foto", () => {
    expect(destinoDaTecla("ArrowRight", 0, 1)).toBe(0);
  });
});

describe("textos da galeria", () => {
  it("mostra o contador e o anúncio a partir de 1", () => {
    expect(textoDoContador(0, 3)).toBe("1 / 3");
    expect(anuncioDaFoto(1, 3)).toBe("Foto 2 de 3");
  });
});
