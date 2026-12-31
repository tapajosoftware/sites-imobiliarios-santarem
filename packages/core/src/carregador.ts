import type { Loader } from "astro/loaders";

/**
 * Confere que o `codigo` do imóvel é igual ao nome da pasta (`imoveis/<codigo>/index.md`).
 * Como duas pastas não têm o mesmo nome, isso também impede código repetido na coleção.
 */
export function verificarCodigo(codigo: unknown, caminhoDoArquivo: string): void {
  const pasta = caminhoDoArquivo.split(/[\\/]/).at(-2);
  if (codigo === pasta) return;

  if (String(codigo) === pasta) {
    throw new Error(
      `${caminhoDoArquivo} → codigo: tem de ser texto; escreva entre aspas: codigo: "${pasta}"`,
    );
  }

  const recebido = codigo === undefined ? "ausente" : `"${String(codigo)}"`;
  throw new Error(
    `${caminhoDoArquivo} → codigo: ${recebido} é diferente da pasta "${pasta}". ` +
      "O código tem de ser igual ao nome da pasta, e cada imóvel tem a sua pasta.",
  );
}

/** Envolve um carregador do Astro para verificar o código de cada imóvel antes do esquema. */
export function comCodigoDaPasta(carregador: Loader): Loader {
  return {
    ...carregador,
    name: `${carregador.name}-imoveis`,
    load: (contexto) =>
      carregador.load({
        ...contexto,
        parseData: (entrada) => {
          if (!entrada.filePath) {
            throw new Error(
              `imoveis → ${entrada.id}: o carregador precisa do caminho do arquivo (use o glob)`,
            );
          }
          verificarCodigo(entrada.data.codigo, entrada.filePath);
          return contexto.parseData(entrada);
        },
      }),
  };
}
