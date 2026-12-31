# 0004. Hospedagem no Cloudflare Workers (arquivos estáticos)

- **Status:** aceita
- **Data:** 2026-12-31

## Contexto

- Custo zero, uso comercial permitido (as demos vendem um serviço), dois sites a partir de um repositório e sem "dormir".
- O Netlify está fora porque divide créditos com o portfólio.
- Planos comparados em 31/12/2026, pelas páginas oficiais.

## Decisão

- Cada site é um **Worker com arquivos estáticos** no plano gratuito do Cloudflare, com build pela integração Git do próprio Cloudflare (Workers Builds) apontando para a pasta do site.
- O endereço é o subdomínio gratuito `<site>.<subdomínio-da-conta>.workers.dev`, sem domínio próprio.

## Alternativas

- **Cloudflare Pages:** também gratuito, com requisições estáticas ilimitadas e 500 builds por mês. Continua funcionando, mas a Cloudflare indica o Workers para projetos novos e concentra nele os recursos novos.
- **GitHub Pages:** só um site por repositório e restrição a sites comerciais.
- **Vercel Hobby:** os termos proíbem uso comercial.
- **Netlify:** divide créditos com o portfólio.

## Consequências

- Requisições a arquivos estáticos são gratuitas e ilimitadas. O plano gratuito permite até 20.000 arquivos por versão e 3.000 minutos de build por mês, muito acima do necessário.
- O endereço muda de `.pages.dev` (combinado na descoberta) para `.workers.dev`.
- A configuração de cada Worker (`wrangler.jsonc`) e o deploy entram na funcionalidade "Qualidade e publicação".
- Fontes: [Pages limits](https://developers.cloudflare.com/pages/platform/limits), [Migrate from Pages](https://developers.cloudflare.com/workers/static-assets/migrate-from-pages/), [Workers Builds limits](https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/), [Vercel Fair Use](https://vercel.com/docs/limits/fair-use-guidelines), [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).
