import { z } from "zod";

export const tiposDeImovel = [
  "casa",
  "apartamento",
  "terreno",
  "sala-comercial",
  "ponto-comercial",
  "chacara",
] as const;
export const finalidades = ["venda", "aluguel"] as const;
export const statusDoImovel = ["disponivel", "reservado", "vendido", "alugado"] as const;

/** Formato de endereço: minúsculas, números e hífens (ex.: `mq-014`). */
export const formatoDoCodigo = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const centavos = z.int("use centavos inteiros, ex.: 38500000 para R$ 385.000");
const contagem = z.int().min(0);
const metrosQuadrados = z.number().positive();

function statusCombinaComFinalidade(
  status: (typeof statusDoImovel)[number],
  finalidade: (typeof finalidades)[number],
): boolean {
  if (status === "vendido") return finalidade === "venda";
  if (status === "alugado") return finalidade === "aluguel";
  return true;
}

interface OpcoesDoEsquema<TImagem extends z.ZodType> {
  /** Bairros aceitos, vindos da configuração da marca. */
  bairros: readonly string[];
  /** Esquema da foto: o `image()` do Astro no site, ou um texto nos testes. */
  imagem: () => TImagem;
}

/**
 * Monta o esquema do imóvel (ADR 0003) para uma marca. Valores em dinheiro são centavos
 * inteiros; `condominio` e `iptu` são mensais, para somar ao aluguel.
 */
export function criarEsquemaImovel<TImagem extends z.ZodType>({
  bairros,
  imagem,
}: OpcoesDoEsquema<TImagem>) {
  const listaDeBairros = bairros.join(", ");

  const foto = z.strictObject({
    arquivo: imagem(),
    alt: z.string("obrigatório").trim().min(1, "obrigatório"),
    credito: z.string().trim().min(1),
    licenca: z.string().trim().min(1),
    fonte: z.url(),
  });

  return z
    .strictObject({
      codigo: z.string().regex(formatoDoCodigo, "use minúsculas, números e hífens, ex.: mq-014"),
      titulo: z.string().trim().min(10).max(80),
      tipo: z.enum(tiposDeImovel),
      finalidade: z.enum(finalidades),
      preco: centavos.positive(),
      condominio: centavos.min(0).optional(),
      iptu: centavos.min(0).optional(),
      bairro: z.string().refine((bairro) => bairros.includes(bairro), {
        error: (problema) =>
          `"${String(problema.input)}" não está na lista de bairros da marca (${listaDeBairros})`,
      }),
      areaUtil: metrosQuadrados,
      areaTerreno: metrosQuadrados.optional(),
      quartos: contagem,
      suites: contagem,
      banheiros: contagem,
      vagas: contagem,
      caracteristicas: z
        .array(z.string().trim().min(1))
        .refine((lista) => new Set(lista).size === lista.length, "há característica repetida")
        .default([]),
      fotos: z.array(foto).min(1, "o imóvel precisa de pelo menos uma foto"),
      destaque: z.boolean().default(false),
      status: z.enum(statusDoImovel).default("disponivel"),
      publicadoEm: z.coerce.date(),
      atualizadoEm: z.coerce.date(),
    })
    .refine((imovel) => imovel.suites <= imovel.quartos, {
      path: ["suites"],
      error: (problema) => {
        const { suites, quartos } = problema.input as { suites: number; quartos: number };
        return `não pode passar de quartos (suites: ${suites}, quartos: ${quartos})`;
      },
    })
    .refine((imovel) => statusCombinaComFinalidade(imovel.status, imovel.finalidade), {
      path: ["status"],
      error: "vendido só vale para venda, e alugado só para aluguel",
    })
    .refine(
      (imovel) =>
        imovel.tipo !== "terreno" || imovel.quartos + imovel.suites + imovel.banheiros === 0,
      {
        path: ["tipo"],
        error: "terreno não tem quartos, suítes nem banheiros",
      },
    )
    .refine((imovel) => imovel.atualizadoEm >= imovel.publicadoEm, {
      path: ["atualizadoEm"],
      error: "não pode ser anterior a publicadoEm",
    });
}

/** Imóvel já validado. O tipo da foto depende do esquema de imagem usado. */
export type Imovel<TImagem extends z.ZodType = z.ZodString> = z.output<
  ReturnType<typeof criarEsquemaImovel<TImagem>>
>;
