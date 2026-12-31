import type { Loader, LoaderContext } from "astro/loaders";
import { describe, expect, it, vi } from "vitest";
import { comCodigoDaPasta, verificarCodigo } from "./carregador";

const arquivoDe = (pasta: string) => `/projeto/sites/imobiliaria/src/imoveis/${pasta}/index.md`;

describe("verificarCodigo", () => {
  it("aceita código igual ao nome da pasta", () => {
    expect(() => verificarCodigo("mq-001", arquivoDe("mq-001"))).not.toThrow();
  });

  it("recusa código repetido de outro imóvel, com arquivo e campo na mensagem", () => {
    expect(() => verificarCodigo("mq-001", arquivoDe("mq-002"))).toThrow(
      'src/imoveis/mq-002/index.md → codigo: "mq-001" é diferente da pasta "mq-002"',
    );
  });

  it("entende caminhos do Windows", () => {
    expect(() =>
      verificarCodigo("mq-004", "C:\\projeto\\src\\imoveis\\mq-004\\index.md"),
    ).not.toThrow();
  });

  it("explica quando o código foi lido como número", () => {
    expect(() => verificarCodigo(123, arquivoDe("123"))).toThrow(
      'codigo: tem de ser texto; escreva entre aspas: codigo: "123"',
    );
  });

  it("recusa código ausente", () => {
    expect(() => verificarCodigo(undefined, arquivoDe("mq-003"))).toThrow(
      "→ codigo: ausente é diferente da pasta",
    );
  });
});

describe("comCodigoDaPasta", () => {
  function carregadorQueEnvia(data: Record<string, unknown>, pasta: string): Loader {
    return {
      name: "glob-loader",
      load: async (contexto) => {
        await contexto.parseData({ id: pasta, data, filePath: arquivoDe(pasta) });
      },
    };
  }

  const contextoCom = (parseData: LoaderContext["parseData"]) =>
    ({ parseData }) as unknown as LoaderContext;

  it("passa ao esquema os dados de um imóvel com código certo", async () => {
    const parseData = vi.fn(async (entrada) => entrada.data);
    const carregador = comCodigoDaPasta(carregadorQueEnvia({ codigo: "ms-001" }, "ms-001"));

    await carregador.load(contextoCom(parseData));

    expect(carregador.name).toBe("glob-loader-imoveis");
    expect(parseData).toHaveBeenCalledOnce();
  });

  it("recusa carregador que não informa o caminho do arquivo", async () => {
    const semCaminho: Loader = {
      name: "file-loader",
      load: async (contexto) => {
        await contexto.parseData({ id: "ms-001", data: { codigo: "ms-001" } });
      },
    };
    const parseData = vi.fn(async (entrada) => entrada.data);

    await expect(comCodigoDaPasta(semCaminho).load(contextoCom(parseData))).rejects.toThrow(
      "imoveis → ms-001: o carregador precisa do caminho do arquivo",
    );
  });

  it("quebra antes do esquema quando o código não bate com a pasta", async () => {
    const parseData = vi.fn(async (entrada) => entrada.data);
    const carregador = comCodigoDaPasta(carregadorQueEnvia({ codigo: "ms-001" }, "ms-002"));

    await expect(carregador.load(contextoCom(parseData))).rejects.toThrow("→ codigo:");
    expect(parseData).not.toHaveBeenCalled();
  });
});
