# Roadmap

## Visão

Dois sites de demonstração, de uma corretora e de uma imobiliária fictícias de Santarém-PA, para mostrar a corretores e imobiliárias reais o que recebem nos pacotes **Página do Corretor** e **Vitrine de Imóveis**: um site próprio, rápido no celular, com contato direto pelo WhatsApp. O formato dos dados já serve ao pacote 3 ("Imobiliária com Painel", com backend), que fica para depois.

Quadro: https://github.com/orgs/tapajosoftware/projects/2

## Requisitos

Aprovados em 2026-12-31.

- **Resultado:** um repositório público com dois sites estáticos de marcas fictícias separadas, para vender os pacotes e servir de portfólio.
- **Usuários:**
  - **Lead (corretor ou imobiliária real):** abre o link ou o PDF no celular e testa o WhatsApp; só lê.
  - **Visitante final:** é a persona do design. Navega, filtra, abre um imóvel e chama no WhatsApp.
  - **Mantenedor:** edita os arquivos de dados no repositório; o deploy é automático.
  - **Recrutador:** lê o README, o código, as ADRs e o CI.
- **Sucesso:**
  - Lighthouse ≥ 95 no celular nas 4 categorias, na Página, na listagem e numa página de imóvel.
  - LCP < 2,5 s, CLS < 0,1 e INP < 200 ms.
  - O Lighthouse CI reprova o PR que baixar disso.
  - Os dois sites publicados em até 4 semanas, com a Página primeiro.
  - A prévia aparece certa ao compartilhar um imóvel no WhatsApp.
- **Restrições:**
  - Custo zero e sem backend nem formulário com servidor.
  - Cloudflare como hospedagem (Netlify fora).
  - Dados e fotos fictícios ou de banco com licença livre; nunca dados de leads reais.
  - Formato dos dados compatível com o pacote 3.
- **Requisitos não funcionais:**
  - Celular primeiro e navegadores atuais.
  - Acessibilidade WCAG 2.2 AA.
  - Os sites não dormem.
  - Nenhum dado de visitante coletado; métricas sem cookies.
  - Só português, online.
  - Dados validados no build.
- **Decisões de conteúdo:**
  - O botão de WhatsApp das demos abre o WhatsApp com a mensagem pronta e sem destinatário (spec 0002); no site de um cliente, aponta para o número comercial dele.
  - Aviso "Site de demonstração" no rodapé.
  - CRECI claramente fictício.
- **Fora do escopo:**
  - Painel, backend e banco (pacote 3).
  - Formulário com servidor.
  - Domínio próprio.
  - Rastrear qual lead abriu o link.
  - Busca por texto e filtro por preço.
  - Mapa por imóvel.
  - Outros idiomas e modo offline.
  - O PDF de apresentação.
