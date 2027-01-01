import { expect, test, type Page } from "@playwright/test";

// Números dos dados fictícios da Muiraquitã: 30 imóveis, 2 já negociados.
const ANUNCIADOS = 28;
const ALUGUEIS_NO_CENTRO = 3;

const cards = (page: Page) => page.getByRole("article");
const contagem = (page: Page) => page.getByRole("status");
const filtro = (page: Page) => page.getByRole("form", { name: "Filtrar imóveis" });

test.describe("Vitrine: listagem com filtro", () => {
  test("lista todos os anunciados, com a contagem", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Imóveis em Santarém");
    await expect(cards(page)).toHaveCount(ANUNCIADOS);
    await expect(contagem(page)).toHaveText(`${ANUNCIADOS} imóveis`);
  });

  test("filtra por Alugar e bairro, atualiza a contagem e guarda o filtro no endereço", async ({
    page,
  }) => {
    await page.goto("/");
    await filtro(page).getByRole("radio", { name: "Alugar" }).check();
    await page.getByLabel("Bairro").selectOption({ label: "Centro" });

    await expect(contagem(page)).toHaveText(`${ALUGUEIS_NO_CENTRO} imóveis · 2 filtros ativos`);
    await expect(cards(page).filter({ visible: true })).toHaveCount(ALUGUEIS_NO_CENTRO);
    for (const card of await cards(page).filter({ visible: true }).all()) {
      await expect(card).toContainText("Aluguel");
      await expect(card).toContainText("Centro");
      await expect(card).toContainText("/mês");
    }
    await expect(page).toHaveURL(/\/\?finalidade=aluguel&bairro=centro$/);
  });

  test("o link com filtro abre já filtrado, com os controles marcados", async ({ page }) => {
    await page.goto("/?finalidade=aluguel&bairro=centro");
    await expect(filtro(page).getByRole("radio", { name: "Alugar" })).toBeChecked();
    await expect(page.getByLabel("Bairro")).toHaveValue("centro");
    await expect(cards(page).filter({ visible: true })).toHaveCount(ALUGUEIS_NO_CENTRO);
  });

  test("ignora parâmetro inválido e tira ele do endereço", async ({ page }) => {
    await page.goto("/?tipo=mansao&bairro=centro&utm_source=zap");
    await expect(page).toHaveURL(/\/\?bairro=centro$/);
    await expect(page.getByLabel("Tipo")).toHaveValue("");
    await expect(contagem(page)).toContainText("1 filtro ativo");
  });

  test("sem resultado, mostra o estado vazio e Limpar filtros restaura a lista", async ({
    page,
  }) => {
    await page.goto("/");
    await filtro(page).getByRole("radio", { name: "Alugar" }).check();
    await page.getByLabel("Tipo").selectOption({ label: "Terreno" });

    await expect(
      page.getByRole("heading", { name: "Nenhum imóvel com esses filtros" }),
    ).toBeVisible();
    await expect(contagem(page)).toHaveText("0 imóveis · 2 filtros ativos");
    await expect(cards(page).filter({ visible: true })).toHaveCount(0);

    await page.getByRole("button", { name: "Limpar filtros" }).click();
    await expect(cards(page).filter({ visible: true })).toHaveCount(ANUNCIADOS);
    await expect(contagem(page)).toHaveText(`${ANUNCIADOS} imóveis`);
    await expect(page).toHaveURL(/\/$/);
    await expect(filtro(page).getByRole("radio", { name: "Todos" })).toBeFocused();
  });

  test("Enter no filtro não recarrega a página", async ({ page }) => {
    await page.goto("/");
    await page.getByLabel("Tipo").selectOption("casa");
    await page.evaluate(() => Object.assign(window, { semRecarregar: true }));
    await page.getByLabel("Tipo").press("Enter");
    expect(await page.evaluate(() => "semRecarregar" in window)).toBe(true);
    await expect(page).toHaveURL(/\/\?tipo=casa$/);
  });

  test("cada card leva à página do imóvel", async ({ page }) => {
    await page.goto("/");
    const link = cards(page).first().getByRole("link");
    await expect(link).toHaveAttribute("href", /^\/imoveis\/mq-\d{3}\/$/);
  });

  test("tem SEO local com canonical sem a query do filtro", async ({ page }) => {
    await page.goto("/?finalidade=venda");
    await expect(page).toHaveTitle(/Santarém/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /Santarém/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      /^https:\/\/[^?]+\/$/,
    );
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      /^https:\/\//,
    );
    const json = await page.locator('script[type="application/ld+json"]').textContent();
    const dados = JSON.parse(json ?? "{}");
    expect(dados["@type"]).toBe("RealEstateAgent");
    expect(dados.address.addressLocality).toBe("Santarém");
    expect(dados).not.toHaveProperty("telephone");
  });

  test("rodapé com contato no WhatsApp, aviso de demonstração e créditos", async ({ page }) => {
    await page.goto("/");
    const botao = page.locator("#contato").getByRole("link", { name: /Chamar no WhatsApp/ });
    const href = (await botao.getAttribute("href")) ?? "";
    expect(href).toMatch(/^https:\/\/wa\.me\/\?text=/);
    expect(new URL(href).searchParams.get("text")).toBe(
      "Olá! Vi o site da Muiraquitã Imóveis e quero ajuda para encontrar um imóvel em Santarém.",
    );
    const rodape = page.getByRole("contentinfo");
    await expect(rodape).toContainText("Site de demonstração");
    await expect(rodape).toContainText("Site feito pela Tapajó Software");
    await rodape.getByText("Créditos das fotos").click();
    await expect(rodape.getByRole("link").first()).toBeVisible();
  });

  test("o link Contato leva ao contato sem o título ficar sob o topo fixo", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Contato", exact: true }).click();
    await expect(page).toHaveURL(/#contato$/);
    const titulo = page.getByRole("heading", { name: /Fale com a Muiraquitã/ });
    await expect(titulo).toBeInViewport();
    const topo = await page.getByRole("banner").boundingBox();
    await expect
      .poll(async () => (await titulo.boundingBox())?.y ?? 0)
      .toBeGreaterThanOrEqual((topo?.y ?? 0) + (topo?.height ?? 0));
  });

  test("não faz requisição a outro domínio ao abrir", async ({ page }) => {
    const externas: string[] = [];
    page.on("request", (requisicao) => {
      if (!requisicao.url().startsWith("http://localhost")) externas.push(requisicao.url());
    });
    await page.goto("/");
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForLoadState("networkidle");
    expect(externas).toEqual([]);
  });
});

test.describe("Vitrine sem JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("mostra a lista completa e esconde o filtro, mesmo com link filtrado", async ({ page }) => {
    await page.goto("/?finalidade=aluguel&bairro=centro");
    await expect(cards(page).filter({ visible: true })).toHaveCount(ANUNCIADOS);
    await expect(contagem(page)).toHaveText(`${ANUNCIADOS} imóveis`);
    await expect(filtro(page)).toBeHidden();
  });
});
