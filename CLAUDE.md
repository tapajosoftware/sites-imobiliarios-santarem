# Sites Imobiliários Santarém

Dois sites estáticos de demonstração, de marcas fictícias, para vender sites a corretores e imobiliárias de Santarém-PA e servir de portfólio:

- **Página do Corretor:** `sites/corretor`, marca Maria Sousa.
- **Vitrine de Imóveis:** `sites/imobiliaria`, marca Muiraquitã Imóveis.

O argumento de venda é a nota **≥ 95 no Lighthouse do celular**.

Quadro: https://github.com/orgs/tapajosoftware/projects/2 (dono tapajosoftware, número 2)
Repositório: https://github.com/tapajosoftware/sites-imobiliarios-santarem

## Stack

- Astro 7 (sites estáticos, sem backend) com TypeScript strict, num monorepo de npm workspaces. Node 24 (`.nvmrc`).
- CSS próprio com tokens por função (`src/styles/tokens.css` de cada site), sem framework de UI.
- Vitest com cobertura v8 (piso de 70%), Playwright nos fluxos críticos e Lighthouse CI com piso de 95 (ADR 0006).
- ESLint (typescript-eslint, eslint-plugin-astro, jsx-a11y-x) e Prettier.
- Hospedagem no Cloudflare Workers com arquivos estáticos, um Worker por site (ADR 0004).

Modo: páginas no servidor (HTML gerado no build pelo Astro; sem API nem React).

## Comandos

- `npm ci`: instalar.
- `npm run dev:corretor` (porta 4321) e `npm run dev:imobiliaria` (porta 4322).
- `npm run lint`: ESLint e Prettier. `npm run format` corrige a formatação.
- `npm run check`: tipos do `core` (tsc) e `astro check` dos sites.
- `npm test` e `npm run test:coverage`.
- `npm run build`: build dos dois sites em `sites/*/dist`.
- `LHCI_SITE=corretor npm run lighthouse` (ou `imobiliaria`): Lighthouse CI sobre o build.
- Publicação: Workers Builds a cada push na `main` (README, "Publicação"). Sem `.env` local, o build sai sem Web Analytics, como o E2E espera.

## Arquitetura

- `packages/core`: formato do imóvel (esquema Zod), componentes `.astro` e utilitários (preço, link do WhatsApp, filtro). Não conhece nenhuma marca.
- `sites/<site>`: configuração da marca, dados (`imoveis/<codigo>/index.md` com as fotos ao lado), tokens e páginas.
- Dados validados no build. Preço sempre em **centavos inteiros**. O esquema é o contrato com o futuro pacote 3 (ADR 0003): mudar o esquema muda os dados e os testes no mesmo PR.
- JavaScript só onde há interação (filtro, galeria), e a página funciona sem ele.

## Regras do projeto

- Marcas, nomes, CRECI, imóveis e fotos são **fictícios** ou de banco com licença livre, com crédito. Nunca use dados de leads reais.
- O CRECI exibido é impossível (`00000-F` / `00000-J`) e o rodapé tem o aviso de demonstração.
- Identidade em `docs/marca.md` e protótipo aprovado em `docs/design/prototipo-identidade.html`. Só tema claro.
- ADRs em `docs/adr/`; requisitos em `docs/ROADMAP.md`; especificações em `docs/specs/`.
