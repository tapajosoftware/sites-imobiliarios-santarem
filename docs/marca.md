# Guia de marca

Duas marcas **fictícias** sobre a mesma base de código. Cada uma mostra a um lead real como seria o site dele. Nomes, CRECI, imóveis e fotos são de demonstração.

Protótipo aprovado: [`docs/design/prototipo-identidade.html`](design/prototipo-identidade.html). Decisão: [ADR 0007](adr/0007-identidade-das-duas-marcas.md).

## Posicionamento

- **Projeto:** sites rápidos no celular para corretores e imobiliárias de Santarém-PA, com o contato direto pelo WhatsApp e sem mensalidade de portal.
- **Maria Sousa:** a corretora que mostra só o que faz sentido para você, em Santarém.
- **Muiraquitã Imóveis:** imóveis de Santarém para comprar e alugar, fáceis de filtrar no celular.

## Tom de voz

- **Maria Sousa:** próxima, direta e calma. Fala em primeira pessoa.
  - Botão: "Chamar no WhatsApp".
  - Erro: não se aplica (sem formulário).
  - Vazio: "Agora não tenho imóveis em destaque. Me chame no WhatsApp que eu procuro para você."
- **Muiraquitã Imóveis:** clara, objetiva e local. Usa "você" e não usa "nós somos".
  - Botão: "Tenho interesse".
  - Vazio do filtro: "Nenhum imóvel com esses filtros. Tente outro bairro ou tire um dos filtros." com o botão "Limpar filtros".
  - 404: "Esta página não existe. Veja os imóveis disponíveis."

## Identidade visual

Só tema claro (decisão registrada). O contraste é medido no fundo claro e no rodapé escuro (WCAG 2.2: texto 4,5:1, componente 3:1).

### Maria Sousa: Terracota

| Token                 | Cor       | Papel                   | Contraste                                    |
| --------------------- | --------- | ----------------------- | -------------------------------------------- |
| `--bg`                | `#FBF7F2` | fundo creme             | —                                            |
| `--text`              | `#2B211C` | texto                   | 14,7:1 no fundo                              |
| `--muted`             | `#6B5A50` | texto secundário        | 6,2:1 no fundo                               |
| `--accent` / `--link` | `#A84B25` | botão principal e links | 5,3:1 no fundo; texto branco 5,7:1           |
| `--soft`              | `#F1E7DC` | etiquetas de bairro     | —                                            |
| `--dark`              | `#2B211C` | rodapé                  | texto `#FBF7F2` 14,7:1; link `#F0A27E` 7,6:1 |

Fontes: **Fraunces** (títulos e logotipo) e **Source Sans 3** (texto), ambas OFL. Alternativa do sistema: Georgia / system-ui.

### Muiraquitã Imóveis: Jade

| Token                 | Cor       | Papel                                           | Contraste                                    |
| --------------------- | --------- | ----------------------------------------------- | -------------------------------------------- |
| `--bg`                | `#F7F8F7` | fundo neutro                                    | —                                            |
| `--text`              | `#17211F` | texto                                           | 15,5:1 no fundo                              |
| `--muted`             | `#55635F` | texto secundário                                | 5,9:1 no fundo                               |
| `--accent` / `--link` | `#0F6B5C` | botão principal e links (o verde do muiraquitã) | 6,0:1 no fundo; texto branco 6,4:1           |
| `--soft`              | `#E7F1EE` | etiquetas e ficha                               | link sobre ele 5,6:1                         |
| `--dark`              | `#10201C` | rodapé                                          | texto `#F7F8F7` 15,8:1; link `#6FD3BE` 9,4:1 |

Fonte: **Figtree** (OFL), com o logotipo em peso 800 ("muiraquitã") e 500 ("imóveis"). Alternativa do sistema: system-ui.

### Logo

Só logotipo em texto (wordmark), sem símbolo: as marcas são fictícias. Favicon: a inicial no acento da marca.

### Medidas

Alvo de toque de 44 px, foco visível em 3 px no acento, corpo de 16 px com entrelinha 1,5 e texto com no máximo ~70 caracteres por linha.

### Evitar

"Cara de IA" (roxo, gradiente, cards iguais com sombra, CAIXA ALTA), excesso de selos nos cards, publicidade na lista, banner de cookies e aviso de "use o aplicativo".

## Briefing de experiência (2026-12-31)

- **Prioridade:** o visitante final é a persona do design, e o lead é quem avalia. Quando os dois conflitam, ganha o que faz o lead imaginar o próprio site, como o aviso de demonstração discreto no rodapé.
- **Sensação da Página:** "próxima e pessoal": foto grande, primeira pessoa, uma cor quente de acento e bastante respiro.
- **Sensação da Vitrine:** "portal enxuto": cards compactos, filtro sempre à vista e a foto como protagonista, com acento regional só na cor.
- **Tema:** só claro.
- **Logo:** só wordmark.

## Referências (verificadas em 2026-12-31, navegador interno, sem conta)

- **QuintoAndar** (listagem de aluguel):
  - Pegar: ficha numa linha só e o valor "total" junto do aluguel.
  - Evitar: excesso de selos no mesmo card.
- **ZAP Imóveis** (venda em Santarém):
  - Pegar: contagem no título e texto local para SEO.
  - Evitar: publicidade no meio da lista.
- **Loft** (listagem no celular):
  - Pegar: mostrar quantos filtros estão ativos.
  - Evitar: banner de cookies cobrindo metade da tela.
- **Airbnb** (página de anúncio):
  - Pegar: galeria com contador "1 / N", botão de voltar sobre a foto e ficha resumida.
  - Evitar: aviso de "use o aplicativo".
- **Zillow** (listagem):
  - Pegar: o preço como primeira e maior informação do card.
- **Linktree** (perfil, fora do domínio):
  - Pegar: o topo da Página (foto, nome, frase e botões empilhados).
  - Evitar: visual de lista de links.
- **Idealista:** não verificado, porque a verificação anti-robô bloqueou a página.
- Sites de imobiliárias de Santarém não foram usados como referência, porque são potenciais clientes.

## Revisão de impacto (2027-01-02)

Protótipo aprovado: [`docs/design/prototipo-impacto.html`](design/prototipo-impacto.html). Paletas, fontes, tom de voz e logo da ADR 0007 não mudam; muda a primeira impressão, na direção **"Santarém em primeiro plano"**:

- **Topo com paisagem real de Santarém** e véu na cor escura da marca (no mínimo 70% sob o texto: branco a 5,8:1 na Terracota e 6,2:1 na Jade, no pior pixel da foto). Página: orla ao pôr do sol, em tela cheia. Vitrine: faixa curta de Alter do Chão, com o filtro num cartão sobre a foto.
- **Título com escala de cartaz** (`clamp`, de 40 a 72 px) e preço de 22 a 26 px; no computador, o primeiro destaque da Página tem tamanho duplo.
- **Sinais de confiança:** cartão da corretora (CRECI e três números, em linhas), "Como eu trabalho" em 3 passos, depoimento com o rótulo "exemplo (fictício)"; na Vitrine, contagem, "atualizado em" (vindo dos dados) e "Resposta pelo WhatsApp".
- **Fotos:** uma foto única por imóvel, com cara do Norte (casa térrea com varanda, muro, quintal arborizado, prédio baixo); nada de vila europeia nem resort. Moldura de foto com fundo `--soft` enquanto carrega.
- **Movimento:** só CSS e no máximo um efeito por momento (foto do topo assenta, cards aparecem ao rolar, transição nativa entre a lista e a ficha). Acima da dobra anima só `transform`, nunca `opacity` (LCP). Nada de `<ClientRouter />`. Tudo desliga com `prefers-reduced-motion`.
- **Velocidade à vista:** selo "Esta página carregou em X s no seu aparelho" no rodapé, medido no próprio aparelho.
- **Demo personalizada:** nada de nome de prospect no link nem em página gerada (dados de lead real e risco de se passar por uma empresa real). Aprovado o "Ver com a minha marca": o lead digita o nome no próprio aparelho e escolhe entre 4 paletas com contraste medido (Jade, Rio `#1D5C8C`, Açaí `#6A2C5B`, Terra `#8A4B16`); nada vai para a URL, o servidor ou o Analytics.

### Referências (verificadas em 2027-01-02, navegador interno, sem conta)

- **Compass** (início): pegar a busca sobre a foto cheia e um número concreto como argumento; evitar o carrossel horizontal de cards.
- **Lopes** (início): contraexemplo; o topo ficou em branco enquanto carregava e o aviso de cookies cobre o rodapé.
- **MDN, `@view-transition`:** transição entre documentos só com CSS (Baseline 2026).
- **Astro, View transitions:** a transição nativa não adiciona JavaScript; o `<ClientRouter />` é opcional e vira SPA.
- **Wikimedia Commons:** "Crepúsculo", de Wellington-stm (CC BY 2.0), e Alter do Chão, de Tiago Silveira/MTur (domínio público, crédito pedido).
- **Sotheby's International Realty:** não verificado (a página abriu em branco).
