# 0006. Lighthouse CI com piso de 95 como critério de PR

- **Status:** aceita
- **Data:** 2026-12-31

## Contexto

- Desempenho no celular é o argumento de venda. Uma nota medida uma vez à mão não prova nada depois da próxima mudança.

## Decisão

- O **Lighthouse CI** roda no GitHub Actions em cada PR, no perfil de celular, na Página do Corretor, na listagem da Vitrine e numa página de imóvel.
- O PR é reprovado se Desempenho, Acessibilidade, Boas práticas ou SEO ficar abaixo de **95**.
- Os testes seguem a pirâmide: Vitest no `core` (piso de 70% de cobertura) e Playwright nos fluxos críticos (filtro, WhatsApp, tags Open Graph).

## Alternativas

- **Medir à mão antes de cada entrega:** é esquecível e não deixa histórico.
- **PageSpeed Insights:** mede o site já publicado, depois do problema.

## Consequências

- Imagem pesada, JS desnecessário ou contraste ruim são barrados antes do merge.
- A nota do Lighthouse no CI simulado varia um pouco; usar 3 execuções e a mediana para evitar teste instável.
- Entra na funcionalidade "Qualidade e publicação"; até lá, o CI roda lint, tipos, testes e build.
