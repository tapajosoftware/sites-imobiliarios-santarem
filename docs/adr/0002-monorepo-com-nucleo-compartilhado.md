# 0002. Monorepo com núcleo compartilhado e um site por marca

- **Status:** aceita
- **Data:** 2026-12-31

## Contexto

- São duas demos com marcas separadas (Maria Sousa e Muiraquitã Imóveis), mas com o mesmo formato de imóvel e os mesmos componentes (card, galeria, botão de WhatsApp).
- O argumento de venda e de portfólio é o reúso: duas marcas sobre a mesma base.

## Decisão

- Um repositório só, com **npm workspaces**:
  - `packages/core`: formato do imóvel, componentes e utilitários;
  - `sites/corretor`: a Página do Corretor (Maria Sousa);
  - `sites/imobiliaria`: a Vitrine (Muiraquitã Imóveis).
- Cada site tem seus dados, seu tema (tokens de CSS) e seu deploy. Um teste e um CI cobrem os dois.

## Alternativas

- **Dois repositórios:** dão um link mais simples para cada demo, mas duplicam código e CI e enfraquecem o argumento de reúso.
- **pnpm ou Turborepo:** não trazem ganho com dois sites e um pacote; o npm já vem com o Node.

## Consequências

- Uma correção num componente vale para os dois sites.
- O `core` não pode conhecer nenhuma marca: tudo o que é da marca vem da configuração do site.
- O CI constrói os dois sites a cada PR.
