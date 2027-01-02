// Lighthouse CI (ADR 0006): perfil de celular (o padrão do Lighthouse), 3 execuções por página
// e a mediana de cada categoria precisa ficar em 95 ou mais. Rode um site por vez:
// LHCI_SITE=corretor npm run lighthouse (depois do `npm run build`).
const paginasPorSite = {
  corretor: ["/"],
  imobiliaria: ["/", "/imoveis/mq-001/"],
};

const site = process.env.LHCI_SITE;
const paginas = paginasPorSite[site];
if (!paginas) {
  throw new Error(`LHCI_SITE precisa ser um de: ${Object.keys(paginasPorSite).join(", ")}.`);
}

const piso = ["error", { minScore: 0.95, aggregationMethod: "median" }];

module.exports = {
  ci: {
    collect: {
      staticDistDir: `sites/${site}/dist`,
      url: paginas.map((caminho) => `http://localhost${caminho}`),
      numberOfRuns: 3,
      settings: { blockedUrlPatterns: ["*cloudflareinsights.com/cdn-cgi/rum*"] },
    },
    assert: {
      assertions: {
        "categories:performance": piso,
        "categories:accessibility": piso,
        "categories:best-practices": piso,
        "categories:seo": piso,
      },
    },
    upload: { target: "filesystem", outputDir: `.lighthouseci/${site}` },
  },
};
