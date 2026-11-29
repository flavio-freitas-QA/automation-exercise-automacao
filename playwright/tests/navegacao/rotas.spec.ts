import { test, expect } from "../../support/fixtures";
import { HeaderNav } from "../../pages/HeaderNav";
import { HomePage } from "../../pages/HomePage";
import nav from "../../fixtures/navegacao.json";

const { routes } = nav;
const pathname = (url: string) => new URL(url).pathname;

test.describe("Navegação: Rotas e Páginas de Erro | AutomationExercise", () => {
  test("NAV-37 - deve redirecionar rota inexistente de um segmento para a home", async ({ page, request, baseURL }) => {
    const response = await request.get(routes.unknownSingleSegment, { maxRedirects: 0 });
    expect(response.status(), "redirect do catch-all").toBe(302);
    expect(new URL(response.headers()["location"], baseURL).pathname).toBe("/");

    await page.goto(routes.unknownSingleSegment);
    expect(pathname(page.url())).toBe("/");
    const homePage = new HomePage(page);
    await expect(homePage.featuresTitle).toBeVisible();
    await expect(homePage.featuresTitle).toHaveText("Features Items");
  });

  test("NAV-38 - [BUG CONHECIDO] rota inexistente com subcaminho expõe a página de debug do Django com as rotas internas", async ({ page, request }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "DEBUG = True em produção: URL inexistente com subcaminho responde 404 com a página de debug do Django, listando todas as rotas internas (admin/, API, parâmetros).",
    });

    const response = await request.get(routes.unknownNested);
    expect(response.status()).toBe(404);
    const body = await response.text();
    for (const marker of routes.debugMarkers) {
      expect(body, `página de erro expõe "${marker}"`).toContain(marker);
    }

    await page.goto(routes.unknownNested);
    await expect(page).toHaveTitle(`Page not found at ${routes.unknownNested}`);
    await expect(page.locator("#header")).toHaveCount(0);
  });

  test("NAV-39 - deve responder 404 para rotas conhecidas acessadas com barra final", async ({ request }) => {
    for (const path of routes.trailingSlash) {
      const withSlash = await request.get(path, { maxRedirects: 0 });
      expect(withSlash.status(), `${path} com barra final`).toBe(404);
      const withoutSlash = await request.get(path.replace(/\/$/, ""));
      expect(withoutSlash.status(), `${path} sem barra final`).toBe(200);
    }
  });

  test("NAV-40 - [BUG CONHECIDO] /home exibe a página 'Coming Soon' da hospedagem em vez da home da loja", async ({ page }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "/home serve a página 'Coming Soon' padrão da hospedagem (link para /cpanel) em vez de levar à home da loja; /Home e outras rotas de um segmento redirecionam para /.",
    });
    const { parked } = routes;

    await page.goto(parked.path);
    expect(pathname(page.url())).toBe(parked.path);
    await expect(page).toHaveTitle(parked.title);
    await expect(page.locator("h1", { hasText: parked.text })).toBeVisible();
    await expect(page.locator("#header")).toHaveCount(0);

    await page.goto(parked.caseVariant);
    expect(pathname(page.url())).toBe("/");
    await expect(new HeaderNav(page).logo).toBeVisible();
  });
});
