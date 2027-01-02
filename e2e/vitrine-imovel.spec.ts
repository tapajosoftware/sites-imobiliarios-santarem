import { expect, test, type Page } from "@playwright/test";

// Imóveis fictícios da Muiraquitã usados aqui: mq-001 (venda, 3 fotos), mq-005 (aluguel com
// condomínio, 2 fotos), mq-004 (terreno, 1 foto) e mq-018 (já vendido, sem página).
const CASA = "/imoveis/mq-001/";
const TITULO = "Casa com piscina e área gourmet na Aldeia";

const galeria = (page: Page) => page.getByRole("list", { name: /^Fotos do imóvel/ });
const contador = (page: Page) => page.locator("[data-contador]");
const tenhoInteresse = (page: Page) => page.getByRole("link", { name: /Tenho interesse/ });

test.describe("Vitrine: página do imóvel", () => {
  test("abre pelo card da listagem, com título, preço, ficha e descrição", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: TITULO }).click();
    await expect(page).toHaveURL(CASA);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(TITULO);
    await expect(page.getByText("Aldeia, Santarém · código mq-001")).toBeVisible();
    await expect(page.locator(".anuncio__preco")).toHaveText("R$ 690.000");
    await expect(page.getByRole("term")).toHaveText(["Quartos", "Banheiros", "Vagas", "Área"]);
    await expect(page.getByRole("heading", { name: "Sobre o imóvel" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Características" })).toBeVisible();
  });

  test("Tenho interesse abre o WhatsApp com código e título, sem destinatário", async ({
    page,
  }) => {
    await page.goto(CASA);
    const botao = tenhoInteresse(page);
    await expect(botao).toBeVisible();
    await expect(botao).toHaveAttribute("target", "_blank");
    const href = (await botao.getAttribute("href")) ?? "";
    expect(href).toMatch(/^https:\/\/wa\.me\/\?text=/);
    expect(new URL(href).searchParams.get("text")).toBe(
      `Olá! Tenho interesse no imóvel mq-001 — ${TITULO}.`,
    );
  });

  test("o botão continua à vista ao rolar até o fim do texto", async ({ page }) => {
    await page.goto(CASA);
    await page.getByRole("heading", { name: "Características" }).scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollBy(0, 400));
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
    await expect(tenhoInteresse(page)).toBeInViewport();
  });

  test("tem Open Graph com foto absoluta, título e preço, e canonical", async ({ page }) => {
    await page.goto(CASA);
    const og = (propriedade: string) => page.locator(`meta[property="og:${propriedade}"]`);
    await expect(og("title")).toHaveAttribute("content", `${TITULO} · R$ 690.000`);
    await expect(og("description")).toHaveAttribute("content", /Santarém-PA/);
    await expect(og("image")).toHaveAttribute("content", /^https:\/\/.+\.jpg$/);
    await expect(og("image:width")).toHaveAttribute("content", "1200");
    await expect(og("image:height")).toHaveAttribute("content", "900");
    await expect(og("url")).toHaveAttribute("content", /^https:\/\/[^?]+\/imoveis\/mq-001\/$/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      /^https:\/\/[^?]+\/imoveis\/mq-001\/$/,
    );
    await expect(page).toHaveTitle(`${TITULO} · R$ 690.000 · Muiraquitã Imóveis`);

    // A imagem da prévia existe de verdade no build (o WhatsApp a busca pelo caminho).
    const imagem = new URL((await og("image").getAttribute("content")) ?? "");
    const resposta = await page.request.get(imagem.pathname);
    expect(resposta.ok()).toBe(true);
    expect(resposta.headers()["content-type"]).toContain("image/jpeg");

    const json = await page.locator('script[type="application/ld+json"]').textContent();
    const dados = JSON.parse(json ?? "{}");
    expect(dados["@type"]).toBe("RealEstateListing");
    expect(dados.offers).toMatchObject({ price: 690000, priceCurrency: "BRL" });
    expect(json).not.toContain("telephone");
  });

  test("a galeria troca de foto pelo teclado e atualiza o contador", async ({ page }) => {
    await page.goto(CASA);
    await expect(contador(page)).toHaveText("1 / 3");
    await galeria(page).focus();
    await page.keyboard.press("ArrowRight");
    await expect(contador(page)).toHaveText("2 / 3");
    await expect(page.locator("[data-anuncio]")).toHaveText("Foto 2 de 3");
    await page.keyboard.press("End");
    await expect(contador(page)).toHaveText("3 / 3");
    await page.keyboard.press("ArrowRight");
    await expect(contador(page)).toHaveText("3 / 3");
    await page.keyboard.press("Home");
    await expect(contador(page)).toHaveText("1 / 3");
  });

  test("a galeria deixa as teclas com modificador para o navegador", async ({ page }) => {
    await page.goto(CASA);
    await galeria(page).focus();
    await page.keyboard.press("Shift+ArrowRight");
    await page.keyboard.press("Control+End");
    await expect(contador(page)).toHaveText("1 / 3");
  });

  test("o contador acompanha a rolagem do trilho (como no toque)", async ({ page }) => {
    await page.goto(CASA);
    await galeria(page).evaluate((trilho) =>
      trilho.scrollTo({ left: trilho.clientWidth, behavior: "instant" }),
    );
    await expect(contador(page)).toHaveText("2 / 3");
  });

  test("uma foto só não tem contador nem setas", async ({ page }) => {
    await page.goto("/imoveis/mq-004/");
    await expect(page.getByRole("list", { name: "Foto do imóvel" })).toBeVisible();
    await expect(contador(page)).toHaveCount(0);
    await expect(page.getByRole("button", { name: /foto/ })).toHaveCount(0);
  });

  test("mostra condomínio e o total no aluguel", async ({ page }) => {
    await page.goto("/imoveis/mq-005/");
    await expect(page.locator(".anuncio__preco")).toHaveText("R$ 1.800/mês");
    await expect(page.locator(".anuncio__custos")).toHaveText("Condomínio R$ 300/mês");
    await expect(page.locator(".anuncio__total")).toHaveText("Total R$ 2.100/mês");
  });

  test("Voltar para a lista leva à listagem com o filtro de onde veio", async ({ page }) => {
    await page.goto("/?finalidade=venda&bairro=aldeia");
    await page.getByRole("link", { name: TITULO }).click();
    await expect(page).toHaveURL(CASA);
    await page.getByRole("link", { name: "Voltar para a lista" }).click();
    await expect(page).toHaveURL(/\/\?finalidade=venda&bairro=aldeia$/);
    await expect(page.getByLabel("Bairro")).toHaveValue("aldeia");
  });

  test("Voltar para a lista vai à listagem sem filtro quando a página abriu direto", async ({
    page,
  }) => {
    await page.goto(CASA);
    await expect(page.getByRole("link", { name: "Voltar para a lista" })).toHaveAttribute(
      "href",
      "/",
    );
  });

  test("imóvel já vendido cai no 404 da marca, que leva à lista", async ({ page }) => {
    const resposta = await page.goto("/imoveis/mq-018/");
    expect(resposta?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Esta página não existe.");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    await expect(page.getByRole("contentinfo")).toContainText("Site de demonstração");
    await page.getByRole("link", { name: "Ver os imóveis disponíveis" }).click();
    await expect(page).toHaveURL("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Imóveis em Santarém");
  });

  test("rodapé com os créditos das fotos do imóvel e o aviso de demonstração", async ({ page }) => {
    await page.goto(CASA);
    const rodape = page.getByRole("contentinfo");
    await expect(rodape).toContainText("Site de demonstração");
    await rodape.getByText("Créditos das fotos").click();
    await expect(rodape.getByRole("listitem")).toHaveCount(3);
  });

  test("não faz requisição a outro domínio ao abrir", async ({ page }) => {
    const externas: string[] = [];
    page.on("request", (requisicao) => {
      if (!requisicao.url().startsWith("http://localhost")) externas.push(requisicao.url());
    });
    await page.goto(CASA);
    await page.waitForLoadState("networkidle");
    expect(externas).toEqual([]);
  });
});

test.describe("Página do imóvel no computador", () => {
  test.skip(({ isMobile }) => isMobile, "As setas só aparecem com mouse.");

  test("as setas trocam de foto e ficam desabilitadas nas pontas", async ({ page }) => {
    await page.goto(CASA);
    const anterior = page.getByRole("button", { name: "Foto anterior" });
    const proxima = page.getByRole("button", { name: "Próxima foto" });
    await expect(anterior).toHaveAttribute("aria-disabled", "true");
    await proxima.click();
    await expect(contador(page)).toHaveText("2 / 3");
    await proxima.click();
    await expect(contador(page)).toHaveText("3 / 3");
    // Na ponta, a seta fica marcada como desabilitada sem perder o foco (WCAG 2.4.3).
    await expect(proxima).toHaveAttribute("aria-disabled", "true");
    await expect(proxima).toBeFocused();
    // Quem usa teclado aperta de novo na ponta: nada acontece e o foco continua ali.
    await page.keyboard.press("Enter");
    await expect(contador(page)).toHaveText("3 / 3");
    await anterior.click();
    await expect(contador(page)).toHaveText("2 / 3");
  });
});

test.describe("Página do imóvel no celular", () => {
  test.skip(({ isMobile }) => !isMobile, "As setas somem só no celular.");

  test("não mostra as setas, porque o gesto basta", async ({ page }) => {
    await page.goto(CASA);
    await expect(page.getByRole("button", { name: "Próxima foto" })).toBeHidden();
  });
});

test.describe("Página do imóvel sem JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("mostra as fotos, o selo de quantas são e o botão de interesse", async ({ page }) => {
    await page.goto(CASA);
    await expect(galeria(page).getByRole("img")).toHaveCount(3);
    await expect(page.getByText("3 fotos")).toBeVisible();
    await expect(contador(page)).toBeHidden();
    await expect(tenhoInteresse(page)).toHaveAttribute("href", /^https:\/\/wa\.me\/\?text=/);
  });
});
