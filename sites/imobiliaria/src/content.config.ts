import { criarEsquemaImovel } from "@sites/core";
import { comCodigoDaPasta } from "@sites/core/carregador";
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { marca } from "./marca";

const imoveis = defineCollection({
  loader: comCodigoDaPasta(glob({ pattern: "*/index.md", base: "./src/imoveis" })),
  schema: ({ image }) => criarEsquemaImovel({ bairros: marca.bairros, imagem: image }),
});

export const collections = { imoveis };
