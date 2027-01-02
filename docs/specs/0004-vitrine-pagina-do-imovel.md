# Spec 0004: Vitrine: página do imóvel (Muiraquitã Imóveis)

- **Status:** implementada
- **Issue:** #4
- **Base:** [protótipo aprovado](../design/prototipo-identidade.html) (Tela 3), [guia de marca](../marca.md), [spec 0001](0001-formato-do-imovel.md), [spec 0002](0002-pagina-do-corretor.md), [spec 0003](0003-vitrine-listagem.md)

## Objetivo

Dar a cada imóvel da Vitrine uma página que convence o **visitante final** e o leva ao WhatsApp com o imóvel já identificado, e que aparece bem quando o link é compartilhado. Para a **imobiliária** (lead), é a tela que fecha a demonstração do pacote de R$ 799: filtrar, abrir um imóvel, tocar em "Tenho interesse".

Saberemos que deu certo quando `/imoveis/mq-001/` publicada localmente (`npm run build` + `astro preview`) tiver Lighthouse ≥ 95 no celular nas quatro categorias, o botão "Tenho interesse" abrir o WhatsApp com código e título na mensagem e as tags Open Graph trouxerem foto, título e preço.

A direção visual é a da Tela 3 do protótipo já aprovado (ADR 0007); não há nova rodada de protótipo. A pendência registrada no protótipo (setas no computador e teclado na galeria) é resolvida aqui.

## Comportamento

### Quais páginas existem

- **Dado** a coleção `imoveis` **quando** o site é gerado **então** cada imóvel anunciável (`estaAnunciavel`: `disponivel` ou `reservado`) ganha a página `/imoveis/<codigo>/` (código em minúsculas, como no dado: `/imoveis/mq-001/`). Hoje: 28 páginas.
- **Dado** um imóvel `vendido` ou `alugado` **então** a página **não é gerada**, e o endereço dá o 404 do servidor (o 404 próprio, com link para a lista, é da #5). Motivo: a regra do site é "só aparece o que ainda pode ser negociado" (`estaAnunciavel`), e uma página "já vendido" sem imóveis parecidos (fora do escopo) só frustra. Ver Perguntas.
- **Dado** um imóvel `reservado` **então** a página existe, com a etiqueta "Reservado" e o botão "Tenho interesse" normal (a reserva pode cair).
- Os cards da listagem (#3) já apontam para essas páginas; nada muda neles.

### Estrutura da página (ordem do protótipo)

Sem topo: como no protótipo, a galeria ocupa o início da tela e o botão de voltar fica sobre a foto.

1. **Galeria** com "Voltar para a lista" (canto superior esquerdo) e o contador "1 / N" (canto inferior direito) sobre a foto.
2. **Cabeçalho do anúncio:** etiqueta "Venda · Casa" (mais "Reservado" quando for o caso), `h1` com o título, linha "Aldeia, Santarém · código mq-001", preço (`precoDoAnuncio`, primeira e maior informação) e custos mensais (abaixo).
3. **Ficha em 4 blocos** (`<dl>`): Quartos, Banheiros, Vagas, Área (regras abaixo).
4. **Sobre o imóvel** (`h2`): o texto Markdown do `index.md`.
5. **Características** (`h2`): as etiquetas de `caracteristicas`; a seção some quando a lista é vazia.
6. **Barra de interesse** fixa (abaixo).
7. **Rodapé** escuro, o mesmo da listagem (vira componente): nome e CRECI fictício, aviso de demonstração, créditos **das fotos deste imóvel** e "Site feito pela Tapajó Software". O contato desta página é o "Tenho interesse"; a seção "Fale com a Muiraquitã" fica só na listagem.

### Galeria

- Fotos na ordem do dado, proporção 4:3, largura toda no celular e até ~960 px no computador, com o `alt` do dado. Rolagem horizontal com `scroll-snap`: o **toque** (arrastar) funciona pelo próprio navegador, sem script.
- **Teclado:** a galeria é uma região focável (`tabindex="0"`, `aria-label="Fotos do imóvel, 3 fotos"`) e as setas ← e → andam uma foto; Home e End vão à primeira e à última.
- **Setas visíveis** (botões "Foto anterior" / "Próxima foto", 44 px) em telas com mouse (`(hover: hover) and (pointer: fine)`). Na primeira foto, "anterior" fica desabilitado; na última, "próxima". No celular não aparecem (o gesto basta e as setas tapariam a foto).
- **Contador:** "1 / 3", atualizado quando a foto visível muda (toque, setas ou teclado). Ele é visual (`aria-hidden`); quem usa leitor de tela ouve "Foto 2 de 3" numa região `aria-live="polite"`, só quando a mudança veio de seta ou teclado (o toque já é percebido pela pessoa).
- **Uma foto só:** sem setas e sem contador.
- **Sem JavaScript:** a rolagem por toque e por barra de rolagem continua; setas e contador "1 / N" não aparecem (mesma técnica da classe `com-js` da #3, sem CLS) e, no lugar do contador, um selo fixo "3 fotos".
- **Desempenho:** a primeira foto é a candidata a LCP: sem `lazy` e com `fetchpriority="high"`; as demais com `loading="lazy"`. Todas em AVIF/WebP com `srcset`, `width` e `height`.
- Script pequeno (alvo < 2 KB comprimido), sem framework; a lógica pura (índice da foto a partir da rolagem, próximo/anterior com limites, texto do contador) vai para um módulo sem DOM testado no Vitest.

### Voltar para a lista

- Link de 44 px sobre a foto, com o nome acessível "Voltar para a lista", que leva a `/`.
- **Dado** o visitante veio da listagem filtrada (ex.: `/?finalidade=aluguel&bairro=centro`) **quando** o JavaScript está ativo **então** o link leva de volta a esse mesmo endereço, com o filtro. O script lê `document.referrer` e só o usa se for do mesmo site e da rota `/`; senão, fica `/`.

### Custos e ficha

- Abaixo do preço, quando houver, em uma linha: "Condomínio R$ 400/mês · IPTU R$ 75/mês" (no esquema os dois são mensais, spec 0001; o protótipo dizia "/ano", que não bate com o dado).
- **Dado** um aluguel com condomínio ou IPTU **então** aparece também "Total R$ 2.275/mês" (aluguel + condomínio + IPTU), como no QuintoAndar citado no protótipo. Na venda não há total.
- **Ficha:** até 4 blocos, nesta ordem, e o bloco com valor zero some:
  - **Quartos:** `quartos`, com "2 suítes" em letra menor quando houver suíte.
  - **Banheiros:** `banheiros`.
  - **Vagas:** `vagas`.
  - **Área:** `areaUtil` em m². Terreno e chácara mostram a área do terreno (`areaTerreno`) quando existir, com o rótulo "Terreno".
- A lógica (blocos, custos, total) vai para o `core` em funções puras, testadas, para a futura página de imóvel de outras marcas.

### Tenho interesse (WhatsApp)

- Mensagem (protótipo e tom de voz da marca): "Olá! Tenho interesse no imóvel mq-001 — Casa com piscina e área gourmet na Aldeia."
- Montada pelo `linkWhatsApp` do `core`; em demonstração (`demonstracao: true`), sem destinatário (`https://wa.me/?text=...`), como na Página e na listagem. Abre em nova aba com `rel="noopener"` e avisa no nome acessível ("Tenho interesse, abre o WhatsApp").
- O texto da mensagem é da marca, então fica no `conteudo.ts` da Vitrine; o `mensagemDoImovel` do `core` (que começa com "Olá, Maria!") não serve e não muda.
- **Celular (< 1024 px):** barra fixa no rodapé da tela com o preço, o código e o botão "Tenho interesse"; a página ganha um espaço no fim para a barra não cobrir o rodapé.
- **Computador (≥ 1024 px):** o conteúdo abaixo da galeria vira duas colunas; a barra vira uma caixa fixa (`position: sticky`) na coluna da direita, com preço, custos, código e o botão.

### SEO e prévia no WhatsApp

- `<title>`: "Casa com piscina e área gourmet na Aldeia · R$ 690.000 · Muiraquitã Imóveis".
- `<meta name="description">`: "Venda · Casa · 4 quartos · 3 banheiros · 180 m² · Aldeia, Santarém-PA." seguido do começo do texto do imóvel, até ~155 caracteres (corta na palavra, com "…").
- `<link rel="canonical">`: `/imoveis/<codigo>/`, absoluto.
- Open Graph: `og:title` com título e preço ("Casa com piscina e área gourmet na Aldeia · R$ 690.000"), `og:description` como a descrição, `og:url` canônico, `og:image` **absoluto** com a primeira foto em JPG 1200×900 (largura, altura e `og:image:alt`), `og:locale=pt_BR`, `og:site_name`. O WhatsApp monta a prévia com essas tags.
- JSON-LD `RealEstateListing` (schema.org): `name`, `url`, `image`, `datePosted` (`publicadoEm`), `offers` (`price` em reais, `priceCurrency: BRL`, `businessFunction` venda ou aluguel) e `offeredBy` com o `RealEstateAgent` da marca (sem telefone em demonstração). Função pura no `core`, sem conhecer a marca.
- O `Base.astro` da Vitrine ganha o `og:site_name` e continua servindo às duas páginas.

## Contrato

- Tela nova: `sites/imobiliaria/src/pages/imoveis/[codigo].astro`, com `getStaticPaths` a partir da coleção (só anunciáveis). O rodapé sai do `index.astro` para um componente da Vitrine e as duas páginas o usam.
- `core`: novas funções puras para ficha em blocos, custos mensais com total do aluguel, lógica da galeria e o JSON-LD do anúncio; exportadas no `index.ts`. Nada muda no esquema do imóvel nem da marca.
- Vitrine: `mensagemDeInteresse(imovel)` e a descrição da página do imóvel no próprio site, com testes.
- E2E: o projeto `imobiliaria-*` do `playwright.config.ts` passa a casar `vitrine*.spec.ts`, e a página do imóvel ganha o próprio arquivo de teste.

## Requisitos não funcionais

- **Lighthouse no celular** (preset padrão, build servido localmente) em `/imoveis/mq-001/` (3 fotos): Desempenho, Acessibilidade, Boas práticas e SEO ≥ 95.
- **Core Web Vitals no laboratório:** LCP < 2,5 s (primeira foto), CLS < 0,1 (fotos com tamanho reservado, barra fixa sem empurrar conteúdo), INP < 200 ms ao trocar de foto.
- **Peso:** primeira tela abaixo de ~400 KB transferidos no celular; JavaScript da página < 2 KB comprimido.
- **Acessibilidade WCAG 2.2 AA:** contraste do `docs/marca.md`, alvos de 44 px (voltar, setas, botão), foco visível de 3 px no acento (inclusive na região da galeria), um `h1`, títulos sem saltos, `alt` em toda foto, galeria operável só pelo teclado, a barra fixa não cobre o elemento em foco (2.4.11, com `scroll-padding-bottom`), respeita `prefers-reduced-motion` (sem rolagem suave).
- **Dados:** nenhum dado de visitante coletado; o `referrer` só é lido no navegador para o link de voltar; nenhuma requisição a terceiros ao abrir a página.
- **Responsivo:** 375 px e 1440 px.

## Critérios de aceite

- [ ] Uma página por imóvel anunciável em `/imoveis/<codigo>/` (28 hoje); vendidos e alugados sem página; reservado com a etiqueta.
- [ ] Galeria operável por toque (rolagem com encaixe), teclado (← → Home End) e, no computador, setas visíveis; contador "1 / N" atualizado; uma foto só sem setas e contador; sem JS, fotos roláveis e o selo "N fotos".
- [ ] "Voltar para a lista" sobre a foto, levando à listagem com o filtro de onde o visitante veio.
- [ ] Cabeçalho (etiqueta, título, bairro e código, preço, custos e total do aluguel), ficha em 4 blocos, "Sobre o imóvel" e "Características", na ordem do protótipo.
- [ ] Barra fixa no celular e caixa fixa no computador com preço, código e "Tenho interesse", com a mensagem "Olá! Tenho interesse no imóvel <codigo> — <titulo>." e sem destinatário em demonstração.
- [ ] Open Graph com foto absoluta (1200×900), título e preço; canonical; descrição com "Santarém"; JSON-LD `RealEstateListing` válido (teste que lê o HTML gerado).
- [ ] Rodapé com os créditos das fotos do imóvel e o aviso de demonstração.
- [ ] Funções do `core` com testes no Vitest (blocos: terreno, sala sem quarto, suítes; custos: só condomínio, só IPTU, nenhum, total só no aluguel; galeria: limites, uma foto, arredondamento do índice; JSON-LD: venda e aluguel, sem telefone em demonstração).
- [ ] E2E no Playwright (celular e computador): abrir pelo card da listagem; conferir o `href` do "Tenho interesse" com a mensagem; conferir `og:title` com preço, `og:image` absoluto e canonical; trocar de foto pelo teclado (e pelas setas no computador) e ver o contador; voltar para a lista com o filtro; abrir um vendido e receber 404; abrir sem JS e ver as fotos e o botão.
- [ ] Lighthouse ≥ 95 no celular nas quatro categorias numa página de imóvel, medido localmente, com o relatório no PR.
- [ ] Segue a Tela 3 do protótipo e o `docs/marca.md` (Jade, Figtree), com prints em 375 e 1440 px.
- [ ] `npm run lint`, `check`, `test:coverage` (≥ 70%) e `build` verdes.
- [ ] **Não muda:** o esquema do imóvel e da marca, a listagem (além de o rodapé virar componente), a Página do Corretor, a hospedagem e o CI de Lighthouse.

## Fora do escopo

- 404 próprio, deploy, Lighthouse CI e Web Analytics (issue #5).
- Imóveis parecidos e mapa por imóvel (o dado não tem endereço nem coordenadas do imóvel).
- Galeria em tela cheia com zoom: o `srcset` já entrega foto nítida na largura da tela.
- Botão de compartilhar: o link da página já é o que se compartilha, e o `navigator.share` não existe em todo computador.
- Prévia da listagem sem imóveis (issue #12) e ajustes de CSS e tokens (issue #10).

## Suposições

1. O código aparece como está no dado (`mq-001`), igual ao endereço e à mensagem da Página; o "MI-012" do protótipo era ilustrativo.
2. IPTU e condomínio são mensais, como diz o esquema (spec 0001), e não anuais como no protótipo.
3. Sem topo na página, como no protótipo; a marca aparece no rodapé e o voltar resolve a navegação.
4. A imagem de prévia é a primeira foto do imóvel em 1200×900 (4:3), não uma arte com o preço desenhado; o preço vai no `og:title`.

## Perguntas em aberto

1. **Vendido ou alugado:** recomendo não gerar a página (acima). Alternativa: gerar com "Este imóvel já foi vendido", sem "Tenho interesse", com link para a lista e `noindex`; segura links antigos compartilhados no WhatsApp, mas mostra no site o que não se negocia mais e é mais uma tela para manter até existir "imóveis parecidos".
2. **Setas no celular:** recomendo só o gesto no celular (acima). Alternativa: setas pequenas também no celular, que ajudam quem não percebe que dá para arrastar, mas tapam parte da foto.
3. **Caixa de interesse no computador:** recomendo a caixa fixa na coluna da direita. Alternativa mais simples: a mesma barra do celular no rodapé da tela, em todas as larguras.
