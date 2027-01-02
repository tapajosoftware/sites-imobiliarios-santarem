/**
 * Regras da galeria da página do imóvel, sem DOM: o script do navegador só liga isto à
 * rolagem, às setas e ao teclado (spec 0004).
 */

/** Mantém o índice entre a primeira e a última foto. */
export function limitarIndice(indice: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(Math.max(indice, 0), total - 1);
}

/** Foto visível a partir da rolagem horizontal; arredonda para a foto mais à mostra. */
export function indiceDaRolagem(posicao: number, largura: number, total: number): number {
  if (largura <= 0) return 0;
  return limitarIndice(Math.round(posicao / largura), total);
}

/** Para onde a tecla leva (← → Home End); `undefined` quando a tecla não é da galeria. */
export function destinoDaTecla(tecla: string, atual: number, total: number): number | undefined {
  const destinos: Record<string, number> = {
    ArrowLeft: atual - 1,
    ArrowRight: atual + 1,
    Home: 0,
    End: total - 1,
  };
  const destino = destinos[tecla];
  return destino === undefined ? undefined : limitarIndice(destino, total);
}

/** Contador visual sobre a foto: "1 / 3". */
export function textoDoContador(indice: number, total: number): string {
  return `${indice + 1} / ${total}`;
}

/** O que o leitor de tela ouve ao trocar de foto pelas setas ou pelo teclado. */
export function anuncioDaFoto(indice: number, total: number): string {
  return `Foto ${indice + 1} de ${total}`;
}
