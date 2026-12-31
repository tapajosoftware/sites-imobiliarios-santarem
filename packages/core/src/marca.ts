import { z } from "zod";
import { formatarErros } from "./erros";

const semRepeticao = (lista: readonly string[]) => new Set(lista).size === lista.length;

/** Configuração de uma marca (corretor ou imobiliária). O `core` não conhece nenhuma marca. */
export const esquemaMarca = z
  .strictObject({
    /**
     * Site de demonstração (marca fictícia): o WhatsApp abre sem destinatário e o Instagram
     * fica em texto, para nenhum contato de verdade receber mensagem (spec 0002).
     */
    demonstracao: z.boolean(),
    nome: z.string().trim().min(2),
    creci: z
      .string()
      .regex(
        /^CRECI-[A-Z]{2} \d{5}-[FJ]$/,
        "use o formato CRECI-UF 00000-F (pessoa física) ou -J (jurídica)",
      ),
    whatsapp: z
      .string()
      .regex(/^\+55[1-9]{2}\d{8,9}$/, "use o formato E.164 brasileiro, ex.: +5593912345678")
      .optional(),
    instagram: z.string().regex(/^[a-z0-9._]{1,30}$/, "use só o nome de usuário, sem @ nem URL"),
    endereco: z.string().trim().min(2),
    coordenadas: z.strictObject({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    }),
    bairros: z
      .array(z.string().trim().min(2))
      .min(1)
      .refine(semRepeticao, "há bairro repetido na lista"),
  })
  .refine((marca) => marca.demonstracao || marca.whatsapp !== undefined, {
    path: ["whatsapp"],
    error: "obrigatório quando o site não é de demonstração",
  });

export type Marca = z.infer<typeof esquemaMarca>;

/**
 * Valida a configuração da marca no carregamento do site. Um erro quebra o build
 * com o arquivo e o campo na mensagem.
 */
export function definirMarca(dados: unknown, arquivo = "src/marca.ts"): Marca {
  const resultado = esquemaMarca.safeParse(dados);
  if (!resultado.success) {
    throw new Error(`Configuração da marca inválida:\n${formatarErros(arquivo, resultado.error)}`);
  }
  return resultado.data;
}
