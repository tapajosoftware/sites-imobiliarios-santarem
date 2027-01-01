# Spec 0003: Vitrine: listagem com filtro (Muiraquitã Imóveis)

- **Status:** implementada
- **Issue:** #3
- **Base:** [protótipo aprovado](../design/prototipo-identidade.html) (Tela 2), [guia de marca](../marca.md), [spec 0001](0001-formato-do-imovel.md), [spec 0002](0002-pagina-do-corretor.md)

## Objetivo

Mostrar à **imobiliária** (lead) como seria o pacote de R$ 799: uma vitrine rápida no celular em que o **visitante final** acha um imóvel por finalidade, tipo e bairro e manda o link já filtrado para alguém.

Saberemos que deu certo quando a listagem publicada localmente (`npm run build` + `astro preview`) tiver Lighthouse ≥ 95 no celular nas quatro categorias e o link `/?finalidade=aluguel&bairro=centro` abrir mostrando só os aluguéis do Centro.

A direção visual é a da Tela 2 do protótipo já aprovado (ADR 0007); não há nova rodada de protótipo.

## Comportamento

### Estrutura da página (ordem do protótipo)

1. **Topo** fixo (sticky): logotipo "muiraquitã imóveis" em Figtree (800 + 500) e o link "Contato" (âncora para o contato no rodapé).
2. **Título:** `h1` "Imóveis em Santarém".
3. **Filtro:** Finalidade (Todos / Comprar / Alugar, em botões segmentados), Tipo e Bairro (listas de seleção).
4. **Contagem:** "28 imóveis" e, com filtro, "5 imóveis · 2 filtros ativos".
5. **Lista** de cards (1 coluna no celular, 2 a partir de 640 px, 3 a partir de 1024 px).
6. **Estado vazio** (só quando nada combina).
7. **Rodapé** escuro: contato (botão "Chamar no WhatsApp" com a mensagem geral, endereço), nome e CRECI fictício, aviso de demonstração, créditos das fotos e "Site feito pela Tapajó Software".

### Lista

- **Dado** a coleção `imoveis` **quando** a página é gerada **então** entram todos os imóveis anunciáveis (`estaAnunciavel`: `disponivel` ou `reservado`), primeiro os com `destaque: true`, depois os mais recentes por `atualizadoEm` (mesma ordem da Página). Hoje: 28 dos 30.
- **Dado** um imóvel `vendido` ou `alugado` **então** ele não aparece nem conta.
- Cada card é o `CardImovel` do `core`, com a etiqueta "Venda"/"Aluguel" (e "Reservado"), e aponta para `/imoveis/<codigo>/`. **Esse destino só passa a existir com a #4**; até lá o link leva a um 404 do servidor. Na Vitrine, o card não abre o WhatsApp.
- **Dado** a coleção sem nenhum imóvel anunciável **então** o filtro some e aparece "Agora não há imóveis anunciados. Chame no WhatsApp que a gente procura para você." com o botão do WhatsApp.
- A foto do primeiro card fica visível na primeira tela do celular e é a candidata a LCP: carrega sem `lazy` e com `fetchpriority="high"`; as demais, com `loading="lazy"`. Para isso o `CardImovel` ganha a propriedade opcional `prioridade` (padrão `false`, a Página não muda).

### Filtro

- **Opções:** Finalidade: Todos, Comprar (`venda`), Alugar (`aluguel`). Tipo e Bairro: "Todos" mais **só os valores presentes** nos imóveis anunciáveis, em ordem alfabética, com o rótulo em português ("Sala comercial", "Chácara"). Assim o visitante não escolhe uma opção que daria sempre vazio.
- **Endereço:** `?finalidade=<venda|aluguel>&tipo=<tipo>&bairro=<slug>`. Tipo usa o valor do esquema (`sala-comercial`); bairro usa um slug sem acento (`jardim-santarem`), para o link ficar legível no WhatsApp. Parâmetro vazio ou "Todos" não entra no endereço.
- **Dado** o visitante muda qualquer controle **quando** o JavaScript está ativo **então** a lista filtra na hora (sem recarregar), a contagem é atualizada e anunciada (`role="status"`, `aria-live="polite"`) e o endereço muda com `history.replaceState` (substitui, não empilha: o "voltar" do celular sai da página em vez de desfazer filtro por filtro).
- **Dado** um link com filtro **quando** a página abre **então** os controles já vêm marcados e a lista já vem filtrada.
- **Dado** um parâmetro desconhecido ou com valor inválido (`?tipo=mansao`, `?bairro=xyz`, `?finalidade=permuta`) **então** ele é ignorado (vale "Todos") e some do endereço; os demais parâmetros válidos continuam valendo.
- Os critérios se combinam com "e": finalidade **e** tipo **e** bairro.
- O formulário é `<form method="get" action="/">`: apertar Enter num controle não recarrega a página (o JS intercepta o envio), e o formato do endereço é o mesmo que o navegador geraria.

### Estado vazio

- **Dado** uma combinação sem resultado (ex.: Alugar + Terreno) **então** a lista some e aparece o `h2` "Nenhum imóvel com esses filtros", o texto "Tente outro bairro ou tire um dos filtros." e o botão **"Limpar filtros"**, que volta tudo para "Todos", limpa o endereço, mostra os 28 e leva o foco para o primeiro controle do filtro.
- A contagem diz "0 imóveis · 2 filtros ativos".

### Sem JavaScript

- A lista aparece **completa** (28 cards) e a contagem diz "28 imóveis".
- O filtro fica **escondido**, porque um site estático não filtra no servidor e um filtro que não faz nada seria pior que nenhum. Um script em linha de uma linha no `<head>` põe a classe `com-js` no `<html>` antes de desenhar a página, e só com ela o filtro aparece: sem CLS. (Um `<noscript><style>` foi descartado: o Playwright desliga o JS sem mudar como o navegador lê o `<noscript>`, então o critério não seria testável.)
- Um link com filtro aberto sem JS mostra a lista completa.

### JavaScript

- Um script pequeno (alvo: < 3 KB comprimido) processado pelo Astro, sem framework. Os itens da lista (`<li>` em volta de cada card) saem do build com `data-finalidade`, `data-tipo` e `data-bairro`; o script só mostra ou esconde (`hidden`) os itens e atualiza contagem, estado vazio e endereço.
- A lógica pura vai para o `core` (`filtro.ts`, sem DOM, testada no Vitest): `lerFiltro(params, opcoes)` (valida e descarta o inválido), `combina(imovel, filtro)`, `queryDoFiltro(filtro)`, `contarFiltrosAtivos(filtro)`, `textoDaContagem(total, ativos)` e `slugDoBairro(nome)`. O script da página só liga isso ao DOM.

### WhatsApp

- Mensagem geral (rodapé e estado sem imóveis): "Olá! Vi o site da Muiraquitã Imóveis e quero ajuda para encontrar um imóvel em Santarém."
- Em demonstração (`demonstracao: true`, já na marca), o link é `https://wa.me/?text=...`, sem destinatário, como na Página (spec 0002).

### SEO local

- `<title>`: "Imóveis à venda e para alugar em Santarém-PA · Muiraquitã Imóveis".
- `<meta name="description">` com "Santarém", comprar e alugar e alguns bairros (até ~155 caracteres).
- `<link rel="canonical">` sempre para `/`, **sem** os parâmetros do filtro (as combinações não viram páginas próprias para o Google).
- Open Graph como na Página (`og:image` absoluto: a capa do primeiro imóvel da lista, com largura e altura) e JSON-LD `RealEstateAgent` sem `telephone` em demonstração.
- Favicon: a inicial "m" no acento Jade, em SVG.
- Se o gerador de descrição e de JSON-LD da Página servir às duas marcas sem conhecer nenhuma, ele sobe para o `core`; o que for só da Página fica lá.

### Fontes

- Figtree (400 no texto, 600 em rótulos e títulos dos cards, 800 no logotipo e no `h1`) pela API de fontes do Astro; o "imóveis" do logotipo usa 400 em vez do 500 do `docs/marca.md`, para não baixar um quarto arquivo de fonte, como na #2: subconjunto latino, `font-display: swap`, pré-carregamento só do peso do título e alternativa system-ui com ajuste de métricas.

## Contrato

- Tela: `sites/imobiliaria/src/pages/index.astro` (rota `/`), com layout próprio em `sites/imobiliaria/src/layouts/Base.astro`.
- Endereço do filtro: `/?finalidade=&tipo=&bairro=` (valores acima).
- `core`: novo `filtro.ts` (exportado no `index.ts`) e `rotuloDoTipo(tipo)` em `anuncio.ts`; `CardImovel` ganha `prioridade?: boolean`; `dadosEstruturados` e `jsonParaScript` sobem da Página para o `core` (`horario` passa a ser opcional); as constantes do imóvel vão para `valores.ts`, sem Zod, para o script do navegador importar sem levar o validador. Nada muda no esquema do imóvel nem da marca.
- E2E: o `playwright.config.ts` ganha um servidor e projetos para a Vitrine (porta própria), mantendo os da Página.

## Requisitos não funcionais

- **Lighthouse no celular** (preset padrão, build servido localmente): Desempenho, Acessibilidade, Boas práticas e SEO ≥ 95.
- **Core Web Vitals no laboratório:** LCP < 2,5 s, CLS < 0,1 e INP < 200 ms ao filtrar (28 itens, só `hidden`).
- **Peso:** primeira tela abaixo de ~400 KB transferidos no celular; fotos dos cards em AVIF/WebP com `srcset`, `width`/`height` e `lazy` a partir do segundo card; JavaScript < 3 KB comprimido.
- **Acessibilidade WCAG 2.2 AA:** contraste do `docs/marca.md`, alvos de 44 px (inclusive os botões segmentados), foco visível de 3 px no acento, grupo de finalidade em `fieldset` com `legend`, cada lista com `label`, um `h1`, contagem anunciada uma vez por mudança, links de nova aba avisam no nome acessível.
- **Dados:** nenhum dado de visitante coletado; o filtro fica só no endereço; nenhuma requisição a terceiros ao abrir a página.
- **Responsivo:** 375 px e 1440 px, com o filtro numa linha no computador.

## Critérios de aceite

- [ ] Lista com os 28 anunciáveis, na ordem (destaque, depois mais recente), sem vendidos nem alugados, contagem visível e anunciada ao filtrar.
- [ ] Filtro por finalidade (Comprar/Alugar), tipo e bairro, com as opções vindas dos dados; o filtro fica no endereço (`?finalidade=&tipo=&bairro=`) e o link abre já filtrado.
- [ ] Parâmetro inválido ignorado sem quebrar a página.
- [ ] Sem JavaScript, a lista aparece completa e o filtro não aparece.
- [ ] Estado vazio com "Nenhum imóvel com esses filtros" e "Limpar filtros", que restaura os 28 e limpa o endereço.
- [ ] `filtro.ts` do `core` com testes no Vitest (combinação dos três, inválidos, slug com acento e espaço, contagem no singular e plural, query sem vazios).
- [ ] SEO: título e descrição com "Santarém", canonical sem query, Open Graph com imagem absoluta e JSON-LD válido (teste que lê o HTML gerado).
- [ ] Rodapé com contato no WhatsApp, aviso de demonstração, créditos das fotos exibidas e "Site feito pela Tapajó Software".
- [ ] Segue a Tela 2 do protótipo e o `docs/marca.md` (Jade, Figtree), com prints em 375 e 1440 px.
- [ ] E2E no Playwright (celular e computador): filtrar Alugar + Centro e conferir contagem, cards e endereço; abrir um link filtrado; chegar ao estado vazio e limpar; abrir sem JS e ver os 28.
- [ ] Lighthouse ≥ 95 no celular nas quatro categorias, medido localmente, com o relatório no PR.
- [ ] `npm run lint`, `check`, `test:coverage` (≥ 70%) e `build` verdes.
- [ ] **Não muda:** o esquema do imóvel e da marca, a Página do Corretor (além de passar a usar o `core` que subir), a hospedagem e o CI de Lighthouse.

## Fora do escopo

- Página do imóvel e 404 (issue #4): os cards já apontam para `/imoveis/<codigo>/`.
- Deploy, Lighthouse CI e Web Analytics (issue #5).
- Busca por texto, filtro por preço e mapa (fora do escopo do ROADMAP).
- Ordenação escolhida pelo visitante e paginação: 28 imóveis cabem numa página.
- Filtro sem JavaScript (páginas pré-geradas por combinação): ver Perguntas.

## Suposições

1. A listagem é a página inicial da Vitrine (`/`), como no protótipo; não há outra "home".
2. Opções de tipo e bairro só com o que existe nos anúncios (hoje 6 tipos e 11 bairros).
3. "Contato" do topo leva ao rodapé, onde fica o botão de WhatsApp com a mensagem geral; o botão "Tenho interesse" da marca fica para a página do imóvel (#4).
4. O `site` do `astro.config.mjs` da Vitrine é provisório até a #5.

## Perguntas em aberto

1. **Filtro sem JS:** recomendo escondê-lo sem JS (acima). Alternativa: mostrar o filtro com um botão "Filtrar" que recarrega em `/?...`, mas como o site é estático a página recarregada viria sem filtro, o que parece defeito.
2. **Bairro no endereço:** recomendo o slug (`?bairro=jardim-santarem`). Alternativa: o nome (`?bairro=Jardim%20Santar%C3%A9m`), mais simples, mas feio no link compartilhado.
3. **Histórico:** recomendo `replaceState` (o "voltar" sai da página). Alternativa: `pushState`, em que cada mudança de filtro vira um passo do "voltar".
