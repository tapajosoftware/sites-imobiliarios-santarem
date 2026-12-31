interface OpcoesDoLink {
  /** Número em E.164 (`+5593912345678`). Sem número, o WhatsApp pede para escolher o contato. */
  numero?: string;
  mensagem: string;
}

/**
 * Monta o link `wa.me` com a mensagem pronta. Sem número (site de demonstração), o link
 * abre o WhatsApp com o texto e deixa a pessoa escolher o contato (spec 0002).
 */
export function linkWhatsApp({ numero, mensagem }: OpcoesDoLink): string {
  const texto = mensagem.trim();
  if (!texto) throw new Error("A mensagem do WhatsApp não pode ficar vazia.");
  const destino = numero ? numero.replace(/\D/g, "") : "";
  return `https://wa.me/${destino}?text=${encodeURIComponent(texto)}`;
}

interface ImovelDaMensagem {
  codigo: string;
  titulo: string;
}

/** Mensagem pronta sobre um imóvel, com código e título para o corretor saber qual é. */
export function mensagemDoImovel(primeiroNome: string, imovel: ImovelDaMensagem): string {
  return `Olá, ${primeiroNome}! Vi no seu site o imóvel ${imovel.codigo} (${imovel.titulo}) e quero saber mais.`;
}
