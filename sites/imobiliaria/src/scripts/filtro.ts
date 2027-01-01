import {
  combina,
  contarFiltrosAtivos,
  lerFiltro,
  queryDoFiltro,
  textoDaContagem,
  type Filtro,
  type OpcoesDoFiltro,
} from "@sites/core/filtro";

/**
 * Liga o filtro da Vitrine ao HTML gerado no build: mostra e esconde os cards, atualiza a
 * contagem (anunciada pela região `role="status"`) e guarda o filtro no endereço (spec 0003).
 */
function iniciar(form: HTMLFormElement): void {
  const campo = <T extends Element>(seletor: string): T => {
    const elemento = document.querySelector<T>(seletor);
    if (!elemento) throw new Error(`Filtro da Vitrine: falta ${seletor} na página.`);
    return elemento;
  };
  const finalidade = form.elements.namedItem("finalidade") as RadioNodeList;
  const tipo = campo<HTMLSelectElement>("#filtro-tipo");
  const bairro = campo<HTMLSelectElement>("#filtro-bairro");
  const lista = campo<HTMLElement>("[data-lista]");
  const contagem = campo<HTMLElement>("[data-contagem]");
  const vazio = campo<HTMLElement>("[data-vazio]");
  const limpar = campo<HTMLButtonElement>("[data-limpar]");
  const itens = [...lista.querySelectorAll<HTMLElement>("[data-imovel]")];

  const valoresDe = (select: HTMLSelectElement) =>
    [...select.options].map((opcao) => opcao.value).filter(Boolean);
  const opcoes: OpcoesDoFiltro = { tipos: valoresDe(tipo), bairros: valoresDe(bairro) };

  const doFormulario = (): Filtro =>
    lerFiltro(
      new URLSearchParams({
        finalidade: finalidade.value,
        tipo: tipo.value,
        bairro: bairro.value,
      }),
      opcoes,
    );

  const marcar = (filtro: Filtro) => {
    // `RadioNodeList.value = ""` não marca o "Todos" (valor vazio) no Chrome: marca um a um.
    for (const opcao of finalidade) {
      if (opcao instanceof HTMLInputElement)
        opcao.checked = opcao.value === (filtro.finalidade ?? "");
    }
    tipo.value = filtro.tipo ?? "";
    bairro.value = filtro.bairro ?? "";
  };

  const aplicar = (filtro: Filtro) => {
    let total = 0;
    for (const item of itens) {
      const passa = combina(item.dataset, filtro);
      item.hidden = !passa;
      if (passa) total += 1;
    }
    const texto = textoDaContagem(total, contarFiltrosAtivos(filtro));
    // Só troca o texto quando muda, para o leitor de tela não repetir a mesma contagem.
    if (contagem.textContent !== texto) contagem.textContent = texto;
    lista.hidden = total === 0;
    vazio.hidden = total > 0;

    const endereco = `${location.pathname}${queryDoFiltro(filtro)}${location.hash}`;
    if (endereco !== `${location.pathname}${location.search}${location.hash}`) {
      // Substitui em vez de empilhar: o "voltar" sai da página, não desfaz filtro por filtro.
      history.replaceState(history.state, "", endereco);
    }
  };

  form.addEventListener("change", () => aplicar(doFormulario()));
  form.addEventListener("submit", (evento) => {
    evento.preventDefault();
    aplicar(doFormulario());
  });
  limpar.addEventListener("click", () => {
    marcar({});
    aplicar({});
    form.querySelector<HTMLInputElement>('input[name="finalidade"]:checked')?.focus();
  });

  const inicial = lerFiltro(new URLSearchParams(location.search), opcoes);
  marcar(inicial);
  aplicar(inicial);
}

const form = document.querySelector<HTMLFormElement>("[data-filtro]");
if (form) iniciar(form);
