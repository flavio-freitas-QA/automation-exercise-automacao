import { test, expect } from "../../support/fixtures";
import { HomePage } from "../../pages/HomePage";
import { texts, hrefs } from "../../support/navegacao";
import nav from "../../fixtures/navegacao.json";

const { categories } = nav;

async function expectExpanded(homePage: HomePage, name: string) {
  const panel = homePage.categoryPanel(name);
  await expect(panel).toHaveClass(/\bin\b/);
  await expect(panel).not.toHaveClass(/\bcollapsing\b/);
  await expect(panel).toBeVisible();
}

async function expectCollapsed(homePage: HomePage, name: string) {
  const panel = homePage.categoryPanel(name);
  await expect(panel).not.toHaveClass(/\bcollapsing\b/);
  await expect(panel).not.toHaveClass(/\bin\b/);
  await expect(panel).toBeHidden();
}

test.describe("Navegação: Sidebar da Home | AutomationExercise", () => {
  test.beforeEach(async ({ page }) => {
    await new HomePage(page).visit();
  });

  test("NAV-13 - deve iniciar o accordion da home recolhido e apontar cada subcategoria para /category_products/<id>", async ({ page }) => {
    const homePage = new HomePage(page);

    for (const { name, subcategories } of categories) {
      await expectCollapsed(homePage, name);
      await homePage.categoryToggle(name).click();
      await expectExpanded(homePage, name);

      const links = homePage.subcategoryLinks(name);
      expect(await texts(links), `subcategorias de ${name}`).toEqual(subcategories.map((s) => s.name));
      expect(await hrefs(links), `rotas das subcategorias de ${name}`).toEqual(
        subcategories.map((s) => `/category_products/${s.id}`)
      );
    }
  });

  test("NAV-14 - deve recolher e reabrir o painel de categoria ao clicar de novo no seu cabeçalho", async ({ page }) => {
    const homePage = new HomePage(page);
    const [, second] = categories;
    const toggle = homePage.categoryToggle(second.name);

    await toggle.click();
    await expectExpanded(homePage, second.name);

    await toggle.click();
    await expectCollapsed(homePage, second.name);
    await expect(toggle).toHaveClass(/\bcollapsed\b/);

    await toggle.click();
    await expectExpanded(homePage, second.name);
    await expect(toggle).not.toHaveClass(/\bcollapsed\b/);
  });

  test("NAV-15 - deve apontar cada marca da sidebar da home para /brand_products/<marca> na ordem da API", async ({ page, request }) => {
    const homePage = new HomePage(page);

    const response = await request.get("/api/brandsList");
    const body = JSON.parse(await response.text());
    expect(body.responseCode, "brandsList via API").toBe(200);
    const distinct = [...new Set((body.brands as { brand: string }[]).map((b) => b.brand))];

    expect(await homePage.brandNamesText()).toEqual(distinct);
    expect((await hrefs(homePage.brandLinks)).map((h) => decodeURIComponent(h ?? ""))).toEqual(
      distinct.map((brand) => `/brand_products/${brand}`)
    );
  });
});
