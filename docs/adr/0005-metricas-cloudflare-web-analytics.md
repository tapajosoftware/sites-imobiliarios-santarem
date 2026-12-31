# 0005. Métricas com o Cloudflare Web Analytics

- **Status:** aceita
- **Data:** 2026-12-31

## Contexto

- O Pablo quer saber se os leads abriram as demos e quais páginas viram.
- As métricas não podem derrubar o Lighthouse nem exigir banner de cookies: a ausência do banner é parte do argumento de venda.

## Decisão

- Usar o **Cloudflare Web Analytics**, gratuito, sem cookies e sem dado pessoal, com o script leve carregado depois da página.
- Não identificar qual lead abriu o link (nada de `?ref=` por lead).

## Alternativas

- **Google Analytics:** pesa no Lighthouse e exige consentimento pela LGPD.
- **Sem métricas:** perde a única evidência de que o lead abriu o link.

## Consequências

- Visitas por página e por dia, sem saber quem visitou.
- O Lighthouse CI mede a página já com o script, para provar que ele não derruba a nota.
