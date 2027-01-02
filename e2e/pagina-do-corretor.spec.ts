import { expect, test } from "@playwright/test";

const mensagemDe = (href: string | null) => new URL(href ?? "").searchParams.get("text");

test.describe("Página do Corretor", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("leva ao WhatsApp com a mensagem pronta e sem destinatário na demo", async ({ page }) => {
    const botao = page.getByRole("link", { name: /Chamar no WhatsApp/ }).first();
    await expect(botao).toBeVisible();
    const href = await botao.getAttribute("href");
    expect(href).toMatch(/^https:\/\/wa\.me\/\?text=/);
    expect(mensagemDe(href)).toBe(
      "Olá, Maria! Vi o seu site e quero ajuda para encontrar um imóvel em Santarém.",
    );
    await expect(botao).toHaveAttribute("target", "_blank");
  });

  test("cada card chama no WhatsApp citando o código e o título do próprio imóvel", async ({
    page,
  }) => {
    const cards = page.getByRole("article");
    await expect(cards).toHaveCount(6);
    const mensagens = new Set<string>();
    for (const card of await cards.all()) {
      const link = card.getByRole("heading").getByRole("link");
      const titulo = await link.evaluate((a) => a.firstChild?.textContent?.trim() ?? "");
      const mensagem = mensagemDe(await link.getAttribute("href")) ?? "";
      expect(titulo).not.toBe("");
      expect(mensagem).toMatch(
        /^Olá, Maria! Vi no seu site o imóvel ms-\d{3} \(.+\) e quero saber mais\.$/,
      );
      expect(mensagem).toContain(`(${titulo})`);
      mensagens.add(mensagem);
    }
    expect(mensagens.size).toBe(6);
  });

  test("mostra o Instagram em texto e o mapa com atribuição e link", async ({ page }) => {
    await expect(page.getByText("@mariasousa.demo")).toBeVisible();
    await expect(page.locator('a[href*="instagram.com"]')).toHaveCount(0);
    await expect(page.getByRole("link", { name: /colaboradores do OpenStreetMap/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /Abrir no mapa/ })).toHaveAttribute(
      "href",
      /openstreetmap\.org\/\?mlat=/,
    );
  });

  test("o link Contato leva à seção Onde me encontrar", async ({ page }) => {
    await page.getByRole("link", { name: "Contato" }).click();
    await expect(page).toHaveURL(/#contato$/);
    await expect(page.getByRole("heading", { name: "Onde me encontrar" })).toBeInViewport();
  });

  test("tem SEO local, Open Graph e dados estruturados", async ({ page }) => {
    await expect(page).toHaveTitle(/Santarém/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /Santarém/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /^https:\/\/.+\/$/);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", /^https:\/\//);
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute("content", "pt_BR");
    await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute("content", "800");
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      /^https:\/\//,
    );
    const json = await page.locator('script[type="application/ld+json"]').textContent();
    const dados = JSON.parse(json ?? "{}");
    expect(dados["@type"]).toBe("RealEstateAgent");
    expect(dados.address.addressLocality).toBe("Santarém");
    expect(dados.geo.latitude).toBeCloseTo(-2.443);
    expect(dados).not.toHaveProperty("telephone");
  });

  test("rodapé com aviso de demonstração, créditos e autoria", async ({ page }) => {
    const rodape = page.getByRole("contentinfo");
    await expect(rodape).toContainText("Site de demonstração");
    await expect(rodape).toContainText("Site feito pela Tapajó Software");
    await rodape.getByText("Créditos das fotos").click();
    await expect(rodape.getByRole("link", { name: "Norbaine Glory Tamar" })).toBeVisible();
  });

  test("não faz requisição a outro domínio ao abrir", async ({ page }) => {
    const externas: string[] = [];
    page.on("request", (requisicao) => {
      if (!requisicao.url().startsWith("http://localhost")) externas.push(requisicao.url());
    });
    await page.reload();
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForLoadState("networkidle");
    expect(externas).toEqual([]);
  });

  test("não envia JavaScript", async ({ page }) => {
    await expect(page.locator("script:not([type='application/ld+json'])")).toHaveCount(0);
  });
});

test.describe("Página do Corretor: endereço inexistente", () => {
  test("mostra o 404 da Maria, fora dos buscadores, com caminho de volta", async ({ page }) => {
    const resposta = await page.goto("/imovel-que-nao-existe/");
    expect(resposta?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Não achei esta página.");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
    await expect(page.locator('meta[property="og:image"]')).toHaveCount(0);
    const whatsapp = page.getByRole("link", { name: /Chamar no WhatsApp/ });
    expect(await whatsapp.getAttribute("href")).toMatch(/^https:\/\/wa\.me\/\?text=/);
    await page.getByRole("link", { name: "Ver a página da Maria" }).click();
    await expect(page).toHaveURL("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});
