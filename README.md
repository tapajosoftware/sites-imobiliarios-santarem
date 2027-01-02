# Sites Imobiliários Santarém

Sites rápidos no celular para corretores e imobiliárias de Santarém-PA, com contato direto pelo WhatsApp. São duas demonstrações de marcas fictícias, a **Maria Sousa** (Página do Corretor) e a **Muiraquitã Imóveis** (Vitrine de Imóveis), construídas sobre a mesma base de código.

[![CI](https://github.com/tapajosoftware/sites-imobiliarios-santarem/actions/workflows/ci.yml/badge.svg)](https://github.com/tapajosoftware/sites-imobiliarios-santarem/actions/workflows/ci.yml)
[![Licença: MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-blue)](LICENSE)
![Astro](https://img.shields.io/badge/Astro-7-BC52EE?logo=astro&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflare&logoColor=white)

> **Dados fictícios.** Nomes, CRECI, imóveis e fotos são de demonstração. As fotos vêm de bancos com licença livre e levam crédito.

## Demonstração

Abra no celular, onde a nota do Lighthouse é medida:

- **Página do Corretor (Maria Sousa):** https://maria-sousa.tapajo.workers.dev
- **Vitrine de Imóveis (Muiraquitã Imóveis):** https://muiraquita-imoveis.tapajo.workers.dev

A identidade das duas marcas está no protótipo [`docs/design/prototipo-identidade.html`](docs/design/prototipo-identidade.html) (abra o arquivo no navegador).

## Funcionalidades

Entregues pelo [quadro do projeto](https://github.com/orgs/tapajosoftware/projects/2):

- **Página do Corretor (Maria Sousa):** apresentação, CRECI, até 6 imóveis em destaque, WhatsApp, Instagram, mapa e SEO local.
- **Vitrine de Imóveis (Muiraquitã):** listagem com filtro por tipo, bairro e Comprar/Alugar no endereço da página, e uma página por imóvel com galeria, ficha, "Tenho interesse" no WhatsApp e prévia ao compartilhar.
- **Nos dois:** Lighthouse ≥ 95 no celular, garantido no CI, 404 com a cara da marca e métricas sem cookies.

## Tecnologias

| Tecnologia                 | Por quê                                                                                                                                                                                                        |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Astro 7                    | HTML estático sem JavaScript por padrão, coleções de conteúdo validadas no build e otimização de imagens: o caminho mais curto para o Lighthouse ≥ 95 ([ADR 0001](docs/adr/0001-sites-estaticos-com-astro.md)) |
| TypeScript strict          | o formato do imóvel é um contrato entre os sites e o futuro painel ([ADR 0003](docs/adr/0003-formato-do-imovel.md))                                                                                            |
| npm workspaces             | um núcleo compartilhado e um site por marca, sem ferramenta extra ([ADR 0002](docs/adr/0002-monorepo-com-nucleo-compartilhado.md))                                                                             |
| CSS com tokens             | trocar de marca é trocar um arquivo de tokens ([ADR 0007](docs/adr/0007-identidade-das-duas-marcas.md))                                                                                                        |
| Vitest e ESLint + Prettier | testes rápidos do núcleo com piso de cobertura, e lint com regras de acessibilidade para `.astro`                                                                                                              |
| Playwright                 | E2E dos fluxos críticos (WhatsApp com mensagem pronta, filtro e página do imóvel da Vitrine) sobre o build de produção                                                                                         |
| Cloudflare Workers         | hospedagem estática gratuita, uso comercial permitido e sem "dormir" ([ADR 0004](docs/adr/0004-hospedagem-cloudflare-workers.md))                                                                              |

## Arquitetura

```mermaid
flowchart LR
  core["packages/core<br/>formato do imóvel, componentes, utilitários"]
  corretor["sites/corretor<br/>Maria Sousa"]
  imobiliaria["sites/imobiliaria<br/>Muiraquitã Imóveis"]
  core --> corretor
  core --> imobiliaria
  corretor -->|build estático| w1["Worker: Página do Corretor"]
  imobiliaria -->|build estático| w2["Worker: Vitrine"]
```

Os dois sites importam o mesmo núcleo, e cada um traz sua configuração de marca, seus dados e seus tokens de cor. Os imóveis ficam em arquivos no repositório (uma pasta por imóvel) e são validados por um esquema no build. Um dado inválido quebra o build, e não o site. Não há backend: o contato é um link do WhatsApp com a mensagem pronta.

## Como rodar localmente

Pré-requisito: Node 24 (veja `.nvmrc`). O build baixa as fontes, então precisa de internet. A única variável de ambiente é opcional e pública (veja [Publicação](#publicação)).

```bash
npm ci
npm run dev:corretor      # http://localhost:4321
npm run dev:imobiliaria   # http://localhost:4322
npm run build             # gera sites/*/dist
```

## Testes

```bash
npm run lint            # ESLint (com regras de acessibilidade) e Prettier
npm run check           # tipos do núcleo e dos sites
npm run test:coverage   # Vitest, com piso de 70% de cobertura
npm run build           # build dos dois sites
npm run test:e2e        # Playwright sobre o build dos dois sites, no celular e no computador
LHCI_SITE=corretor npm run lighthouse   # Lighthouse CI sobre o build (ou LHCI_SITE=imobiliaria)
```

O Vitest cobre o formato do imóvel e da marca, os utilitários do núcleo (preço, ficha, custos, link do WhatsApp, destaques, créditos, filtro, galeria) e o SEO dos dois sites. O Playwright cobre os fluxos críticos: na Página, o WhatsApp com a mensagem pronta, os cards, o mapa, o SEO e que ela não envia JavaScript próprio (em produção, só o script do Web Analytics); na Vitrine, o filtro no endereço, o link já filtrado, o estado vazio, a lista completa sem JavaScript e, na página do imóvel, o "Tenho interesse", as tags Open Graph, a galeria por teclado e setas e o 404 de um imóvel vendido; nos dois, o 404 da marca e que nada chama outro domínio. Ele usa o Google Chrome instalado, sem baixar navegador. O CI ([`ci.yml`](.github/workflows/ci.yml)) roda lint, tipos, testes com cobertura, o build dos dois sites e o E2E em todo PR e a cada push na `main`. Em paralelo, o [Lighthouse CI](lighthouserc.cjs) mede a Página, a listagem e uma página de imóvel no perfil de celular, 3 vezes cada, e reprova o PR se a mediana de qualquer categoria ficar abaixo de 95. Os relatórios ficam nos artefatos da execução.

O mapa da Página é uma imagem gerada uma vez a partir do OpenStreetMap (`node scripts/mapa-estatico.mjs <lat> <lng> <saida.png>`) e guardada no repositório.

## Publicação

Cada site é um Worker só com arquivos estáticos no plano gratuito do Cloudflare ([ADR 0004](docs/adr/0004-hospedagem-cloudflare-workers.md)), configurado no `wrangler.jsonc` da pasta do site. O Workers Builds, ligado a este repositório, publica a cada push na `main`:

| Configuração   | Página do Corretor                                    | Vitrine de Imóveis                                       |
| -------------- | ----------------------------------------------------- | -------------------------------------------------------- |
| Worker         | `maria-sousa`                                         | `muiraquita-imoveis`                                     |
| Root directory | `sites/corretor`                                      | `sites/imobiliaria`                                      |
| Build command  | `npm run build`                                       | `npm run build`                                          |
| Deploy command | `npx wrangler deploy`                                 | `npx wrangler deploy`                                    |
| Watch paths    | `sites/corretor/*`, `packages/*`, `package-lock.json` | `sites/imobiliaria/*`, `packages/*`, `package-lock.json` |

- Rota sem página (como um imóvel já vendido) recebe o 404 da marca, com status 404.
- As métricas são do Cloudflare Web Analytics, sem cookies ([ADR 0005](docs/adr/0005-metricas-cloudflare-web-analytics.md)). O token de cada site fica na variável de build `PUBLIC_CF_WEB_ANALYTICS_TOKEN` (modelo em `sites/*/.env.example`). Ele **não é segredo**: vai no HTML de toda página. Sem ele, o site sai sem métricas, como no desenvolvimento e no E2E.

## Decisões e aprendizados

- **Estático em vez de backend:** sem login nem formulário, um servidor só traria custo e risco. O pacote com painel fica para quando houver cliente ([ADR 0001](docs/adr/0001-sites-estaticos-com-astro.md)).
- **Dados prontos para o painel:** preço em centavos, enums e um código estável por imóvel, para virar tabela de banco sem reescrever o front ([ADR 0003](docs/adr/0003-formato-do-imovel.md)).
- **Workers em vez de Pages:** os dois são gratuitos, mas a Cloudflare concentra as novidades no Workers ([ADR 0004](docs/adr/0004-hospedagem-cloudflare-workers.md)).
- **Desempenho como teste:** a nota do Lighthouse vira critério de PR, e não um print de um dia bom ([ADR 0006](docs/adr/0006-lighthouse-ci-com-piso-95.md)).

## Próximos passos

A visão e os requisitos estão no [ROADMAP](docs/ROADMAP.md); o trabalho, no [quadro](https://github.com/orgs/tapajosoftware/projects/2).

## Licença

[MIT](LICENSE).

## Autor

**Pablo Costa**

[![LinkedIn](https://img.shields.io/badge/LinkedIn-pablosilva013-0A66C2)](https://www.linkedin.com/in/pablosilva013)
[![GitHub](https://img.shields.io/badge/GitHub-pablosscosta-181717?logo=github&logoColor=white)](https://github.com/pablosscosta)
[![Portfólio](https://img.shields.io/badge/Portf%C3%B3lio-acessar-0F766E?logo=netlify&logoColor=white)](https://portfolio-pablosscosta.netlify.app/)
