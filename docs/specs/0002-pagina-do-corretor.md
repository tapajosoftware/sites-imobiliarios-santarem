# Spec 0002: Página do Corretor (Maria Sousa)

- **Status:** implementada
- **Issue:** #2
- **Base:** [protótipo aprovado](../design/prototipo-identidade.html) (Tela 1), [guia de marca](../marca.md), [ADR 0001](../adr/0001-sites-estaticos-com-astro.md), [spec 0001](0001-formato-do-imovel.md)

## Objetivo

Mostrar ao **corretor autônomo** (lead) como seria o pacote de R$ 399: uma página única, rápida no celular, que apresenta a corretora e leva o **visitante final** ao WhatsApp com a mensagem pronta.

Saberemos que deu certo quando a página publicada localmente (`npm run build` + `astro preview`) tiver Lighthouse ≥ 95 no celular nas quatro categorias e o lead conseguir tocar em "Chamar no WhatsApp" e ver a mensagem pronta.

## Comportamento

### Estrutura da página (ordem do protótipo)

1. **Topo:** logotipo "Maria Sousa" em Fraunces e o link "Contato" (âncora para "Onde me encontrar").
2. **Apresentação:** foto da corretora, título "Encontro a casa certa para você em Santarém.", linha com nome, profissão e CRECI, frase em primeira pessoa e dois botões empilhados: **"Chamar no WhatsApp"** (cheio, acento) e **Instagram** (secundário).
3. **Imóveis em destaque:** até 6 cards.
4. **Como eu trabalho:** parágrafo e os bairros atendidos (vindos de `marca.bairros`) como etiquetas.
5. **Onde me encontrar:** mapa estático, endereço, horário e o botão "Abrir no mapa".
6. **Rodapé** escuro: nome e CRECI, aviso de demonstração, créditos das fotos e "Site feito pela Tapajó Software".

### Imóveis em destaque

- **Dado** a coleção `imoveis` **quando** a página é gerada **então** entram os imóveis com status `disponivel` ou `reservado`, primeiro os com `destaque: true`, depois os mais recentes por `atualizadoEm`, no máximo 6.
- **Dado** um imóvel `vendido` ou `alugado` **então** ele não aparece.
- Cada card mostra foto (4:3, com o `alt` do dado), **preço como primeira e maior informação** (`R$ 385.000` na venda, `R$ 1.800/mês` no aluguel, sempre por `formatarPreco`), título, ficha numa linha (`3 quartos · 2 banheiros · 140 m²`, singular quando for 1, sem quartos e banheiros no terreno) e a etiqueta "Venda"/"Aluguel". Um imóvel `reservado` ganha a etiqueta "Reservado".
- O card inteiro é um link para o WhatsApp com a mensagem do imóvel (ver abaixo), já que a Página não tem página de imóvel.
- **Dado** nenhum imóvel elegível **então** a seção mostra o texto de vazio da marca: "Agora não tenho imóveis em destaque. Me chame no WhatsApp que eu procuro para você."
- A primeira foto não é carregada com prioridade (fica abaixo da dobra no celular); a foto da corretora é a candidata a LCP e carrega com `fetchpriority="high"`.

### WhatsApp (decisão em aberto, ver Perguntas)

- Mensagem geral: "Olá, Maria! Vi o seu site e quero ajuda para encontrar um imóvel em Santarém."
- Mensagem de um card: "Olá, Maria! Vi no seu site o imóvel ms-001 (Sobrado com quintal e varanda na Aldeia) e quero saber mais."
- O link é montado pelo `core` (`linkWhatsApp`), com a mensagem codificada na URL (`encodeURIComponent`), abrindo em nova aba com `rel="noopener"`.
- **Proposta para a demo:** a marca ganha `demonstracao: true` e o número vira opcional. Em demonstração, o link é `https://wa.me/?text=...`, **sem destinatário**: o WhatsApp abre com a mensagem pronta e pede para escolher o contato. O lead vê a mensagem funcionando e ninguém de verdade recebe nada. No site de um cliente, `demonstracao: false` e o número comercial dele: o link vira `https://wa.me/5593...?text=...`. O esquema exige o número quando não é demonstração.
- O número de mentira `+5593900000000` sai do `marca.ts` das duas marcas.

### Instagram

- Em demonstração, `@mariasousa.demo` aparece como **texto** com o ícone, no lugar do botão secundário, sem link: mesmo que o perfil não exista hoje, alguém pode criá-lo depois.
- Fora da demonstração, vira o botão secundário "Ver no Instagram" com link para `https://www.instagram.com/<usuario>/`.

### Mapa

- Imagem estática do Centro de Santarém (`marca.coordenadas`) com um marcador no acento, gerada **uma vez** por um script do repositório (`scripts/mapa-estatico.mjs`) a partir de poucos tiles do OpenStreetMap (dentro da política de uso: User-Agent próprio, sem download em massa) e salva no site como imagem otimizada pelo Astro.
- Atribuição visível junto da imagem: "© colaboradores do OpenStreetMap", com link para a página de direitos autorais do OSM.
- "Abrir no mapa" leva a `https://www.openstreetmap.org/?mlat=<lat>&mlon=<lng>#map=17/<lat>/<lng>`.
- Endereço exibido: o de `marca.endereco` ("Centro, Santarém-PA"), sem rua e número inventados; horário "Seg. a sáb., das 8h às 18h".

### SEO local

- `<title>`: "Maria Sousa · Corretora de imóveis em Santarém-PA".
- `<meta name="description">` com "Santarém" e os bairros atendidos (até ~155 caracteres).
- `<link rel="canonical">` e Open Graph (`og:type=website`, `og:title`, `og:description`, `og:url`, `og:image` absoluto com largura e altura, `og:locale=pt_BR`), a partir do `site` do `astro.config.mjs`.
- Dados estruturados JSON-LD `RealEstateAgent`: `name`, `image`, `url`, `address` (`addressLocality: Santarém`, `addressRegion: PA`, `addressCountry: BR`), `geo`, `areaServed` (bairros) e `openingHours`. **Sem `telephone` em demonstração**, para não publicar um número que não é da marca.
- Favicon: a inicial "M" no acento, em SVG.

### Fontes

- Fraunces (títulos) e Source Sans 3 (texto) servidas pelo próprio site pela **API de fontes do Astro** (estável no Astro 7, sem dependência nova): baixadas no build, com subconjunto latino, `font-display: swap` e pré-carregamento só da fonte do título principal. Alternativas do sistema: Georgia / system-ui, com ajuste de métricas para evitar CLS.

### Sem JavaScript

- A página não envia JavaScript nenhum: tudo é link e HTML.

### Componentes no `core`

Vão para `packages/core`, sem conhecer a marca (recebem tudo por propriedades), porque a Vitrine também os usa:

- `linkWhatsApp({ numero?, mensagem })` e `mensagemDoImovel(...)`: funções puras.
- `fichaDoImovel(imovel)` (linha "3 quartos · 2 banheiros · 140 m²") e `precoDoAnuncio(imovel)` ("/mês" no aluguel).
- `CardImovel.astro`, `BotaoWhatsApp.astro` e `IconeWhatsApp` (SVG inline).

O que é só da Página (apresentação, mapa, rodapé) fica em `sites/corretor`.

## Contrato

- Tela: `sites/corretor/src/pages/index.astro` (rota `/`).
- Mudança no esquema da marca (`@sites/core`): novo `demonstracao: boolean` (obrigatório) e `whatsapp` opcional, obrigatório quando `demonstracao` é `false`. Muda o `marca.ts` dos dois sites e os testes no mesmo PR.
- Novos dados da marca da Maria no `sites/corretor` (não no `core`): título, frase, texto de "Como eu trabalho", horário e a foto com crédito.

## Requisitos não funcionais

- **Lighthouse no celular** (preset padrão, build de produção servido localmente): Desempenho, Acessibilidade, Boas práticas e SEO ≥ 95.
- **Core Web Vitals no laboratório:** LCP < 2,5 s, CLS < 0,1; sem JS, o INP não se aplica.
- **Peso:** página inicial abaixo de ~400 KB transferidos no celular (HTML, CSS, fontes e imagens visíveis); imagens em AVIF/WebP com `srcset`, `width`/`height` e `loading="lazy"` abaixo da dobra.
- **Acessibilidade WCAG 2.2 AA:** contraste do `docs/marca.md`, alvos de 44 px, foco visível de 3 px no acento, um `h1`, ordem de títulos sem saltos, `alt` em toda imagem, links que abrem nova aba avisam no nome acessível ("abre o WhatsApp").
- **Dados:** nenhum dado de visitante coletado; nenhuma requisição a terceiros ao abrir a página (fontes, mapa e imagens servidos pelo próprio site).
- **Responsivo:** celular primeiro (375 px) e computador (1440 px) com o conteúdo limitado a ~70 caracteres por linha e cards em grade.

## Critérios de aceite

- [ ] Página com topo, apresentação com foto, CRECI fictício, até 6 imóveis em destaque, botão de WhatsApp, Instagram, mapa estático com atribuição e "Abrir no mapa", na ordem do protótipo.
- [ ] Regras dos destaques (status, ordem, limite 6) e estado vazio com testes no Vitest.
- [ ] `linkWhatsApp`, mensagens, ficha e preço do anúncio no `core` com testes (acentos e caracteres especiais na mensagem, com e sem número, singular/plural, terreno, aluguel).
- [ ] Esquema da marca atualizado com testes: `demonstracao` sem número passa; sem demonstração e sem número falha citando `whatsapp`.
- [ ] SEO: título e descrição com "Santarém", canonical, Open Graph com imagem absoluta e JSON-LD `RealEstateAgent` válido (teste que lê o HTML gerado).
- [ ] Rodapé com aviso de demonstração, créditos das fotos exibidas (autor e licença, com link para a fonte) e "Site feito pela Tapajó Software".
- [ ] Segue o protótipo e o `docs/marca.md` (Terracota, Fraunces + Source Sans 3), com prints em 375 e 1440 px.
- [ ] Lighthouse ≥ 95 no celular nas quatro categorias, com o relatório anexado ao PR.
- [ ] Teste E2E no Playwright do fluxo crítico: abrir a página, achar o botão de WhatsApp e conferir o `href` com a mensagem; e um card com a mensagem do imóvel.
- [ ] `npm run lint`, `check`, `test:coverage` (≥ 70%) e `build` verdes.
- [ ] **Não muda:** o formato do imóvel (spec 0001), a Vitrine além do `marca.ts`, a hospedagem e o CI de Lighthouse.

## Fora do escopo

- Listagem, filtro, página do imóvel e 404 (issues #3 e #4).
- Deploy, Lighthouse CI e Web Analytics (issue #5).
- Galeria de fotos nos cards: a Página mostra só a primeira foto.
- Formulário de contato: o contato é só pelo WhatsApp (ROADMAP).
- Imagem de prévia (Open Graph) desenhada sob medida: usa a foto da corretora.

## Suposições

1. O card leva ao WhatsApp com a mensagem do imóvel, porque a Página não tem página de imóvel.
2. "Até 6 em destaque" significa: os marcados como destaque primeiro, completando com os mais recentes; os 6 imóveis atuais aparecem todos.
3. A API de fontes do Astro baixa as fontes no build (precisa de rede no build e no CI); a alternativa é guardar os `.woff2` no repositório.
4. O `site` do `astro.config.mjs` (`https://maria-sousa.workers.dev`) é provisório; a #5 troca pelo endereço do Worker, e o Open Graph acompanha.
5. O Playwright entra como dependência de desenvolvimento nova (`@playwright/test`), já prevista na stack do `CLAUDE.md`, com o Chromium que já está na máquina.

## Decisões (2026-12-31)

Aprovadas pelo Pablo com as recomendações:

1. **WhatsApp na demo:** `demonstracao: true` e link `https://wa.me/?text=...` sem destinatário. O número de mentira sai das duas marcas e o requisito do ROADMAP muda no mesmo PR.
2. **Mensagens prontas:** as duas frases da seção WhatsApp.
3. **Instagram:** texto sem link em demonstração.
4. **Foto da corretora:** retrato de banco livre com crédito e `alt` de foto de demonstração. Download de 1 foto e de poucos tiles do OpenStreetMap autorizado.
