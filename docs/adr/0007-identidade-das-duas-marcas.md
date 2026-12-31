# 0007. Identidade visual das duas marcas

- **Status:** aceita
- **Data:** 2026-12-31

## Contexto

- Cada demo mostra ao lead "o site dele". Por isso, as marcas são separadas e fictícias.
- A identidade foi escolhida pelo Pablo no protótipo `docs/design/prototipo-identidade.html`, com o contraste medido.

## Decisão

- **Maria Sousa** (Página do Corretor):
  - sensação "próxima e pessoal";
  - paleta **Terracota** (acento `#A84B25` sobre `#FBF7F2`);
  - Fraunces nos títulos e Source Sans 3 no texto.
- **Muiraquitã Imóveis** (Vitrine):
  - sensação "portal enxuto" com acento regional;
  - paleta **Jade** (acento `#0F6B5C` sobre `#F7F8F7`), porque o muiraquitã é uma pedra verde;
  - Figtree em tudo.
- Só tema claro, só logotipo em texto (wordmark) e fontes de licença OFL servidas pelo próprio site.
- Detalhes, contraste e tom de voz estão em `docs/marca.md`.

## Alternativas

- **Maria Sousa:** Verde-mata (perto demais da Muiraquitã) e Sol do Tapajós (botão amarelo em 2,1:1, reprova).
- **Muiraquitã:** Rio e areia (o azul dos portais, sem identidade regional) e Mata fechada (botões pesados).
- **Tema escuro:** as fotos dominam, e um modo escuro automático surpreenderia o lead.
- **Logo com símbolo:** custo alto para marcas fictícias.

## Consequências

- Os componentes usam só tokens por função (`--bg`, `--accent`, ...). Trocar de marca é trocar o arquivo de tokens, e é isso que será vendido para cada cliente.
- Projeto com tema único: o contraste é medido no fundo claro e no rodapé escuro.
