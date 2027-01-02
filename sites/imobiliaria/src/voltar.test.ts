import { describe, expect, it } from "vitest";
import { destinoDoVoltar } from "./voltar";

const origem = "https://muiraquita.test";

describe("destinoDoVoltar", () => {
  it("volta para a listagem com o filtro de onde o visitante veio", () => {
    expect(destinoDoVoltar(`${origem}/?finalidade=aluguel&bairro=centro`, origem)).toBe(
      "/?finalidade=aluguel&bairro=centro",
    );
    expect(destinoDoVoltar(`${origem}/`, origem)).toBe("/");
  });

  it("vai para a listagem sem filtro quando veio de outro site ou de outra página", () => {
    expect(destinoDoVoltar("https://www.google.com/?q=casa", origem)).toBe("/");
    expect(destinoDoVoltar(`${origem}/imoveis/mq-002/`, origem)).toBe("/");
  });

  it("vai para a listagem sem filtro quando não há página anterior ou ela é inválida", () => {
    expect(destinoDoVoltar("", origem)).toBe("/");
    expect(destinoDoVoltar("não é url", origem)).toBe("/");
  });
});
