# 0001. Sites estáticos com Astro, sem backend

- **Status:** aceita
- **Data:** 2026-12-31

## Contexto

- As demos precisam ter nota ≥ 95 no Lighthouse do celular, porque é com isso que os pacotes de R$ 399 e R$ 799 são vendidos.
- Não há login, formulário nem dado de visitante: o contato é pelo WhatsApp. Os dados dos imóveis mudam pouco e ficam no repositório.
- O custo precisa ser zero, e o site não pode "dormir".

## Decisão

- Os dois sites são estáticos, gerados no build com **Astro 7** e TypeScript em modo strict.
- O HTML sai sem JavaScript por padrão. JS entra só onde há interação (filtro da Vitrine e galeria), sempre como melhoria: sem JS, o conteúdo aparece completo.
- As imagens são otimizadas no build pelo Astro (AVIF/WebP, `srcset`, largura e altura definidas).
- O mapa da Página do Corretor é uma imagem estática do OpenStreetMap, com atribuição, e um link "Abrir no mapa", em vez de um iframe do Google Maps.

## Alternativas

- **Eleventy:** mais simples, mas a validação dos dados e a otimização de imagens teriam de ser montadas à mão.
- **Next.js em export estático:** carrega React no navegador sem necessidade, já que não há estado, e pesa no Lighthouse.
- **Backend com banco:** fica para o pacote 3 ("Imobiliária com Painel").

## Consequências

- Hospedagem estática gratuita e sem servidor para manter.
- Atualizar um imóvel exige um novo build, o que é aceitável nos pacotes 1 e 2: a atualização é feita pelo Pablo.
- Todo JavaScript novo precisa justificar o peso e manter a página usável sem ele.
