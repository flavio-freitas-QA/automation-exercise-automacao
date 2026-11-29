import { test, expect } from "../../support/fixtures";
import { Page } from "@playwright/test";
import { getProductsApi } from "../../support/api";
import { countByBrand, getBrandsApi, productsOfBrand, sortedIds } from "../../support/catalogo";
import { ProductsPage } from "../../pages/ProductsPage";
import catalogo from "../../fixtures/catalogo.json";

const brandTitle = (brand: string) => `Brand - ${brand} Products`;

async function expectBrandPath(page: Page, brand: string) {
  await expect
    .poll(() => decodeURIComponent(new URL(page.url()).pathname))
    .toBe(`/brand_products/${brand}`);
}

test.describe("Catálogo: Marcas | AutomationExercise", () => {
  test("CAT-17 - deve listar na sidebar as marcas da API com contadores que somam o catálogo inteiro", async ({ page, request }) => {
    const productsPage = new ProductsPage(page);
    const expectedCounts = countByBrand(await getBrandsApi(request));

    await productsPage.visit();
    const sidebar = await productsPage.sidebarBrands();

    const sidebarCounts = Object.fromEntries(sidebar.map(({ name, count }) => [name, count]));
    expect(sidebarCounts, "marca → contador da sidebar = ocorrências em brandsList").toEqual(expectedCounts);

    const total = sidebar.reduce((sum, { count }) => sum + count, 0);
    expect(total).toBe((await getProductsApi(request)).length);
  });

  for (const { testId, name } of catalogo.brands) {
    test(`${testId} - deve filtrar a marca ${name} com título, contador da sidebar e grid iguais à API`, async ({ page, request }) => {
      const productsPage = new ProductsPage(page);

      await productsPage.visit();
      const sidebarCount = await productsPage.getBrandSidebarCount(name);

      await productsPage.openBrand(name);
      await expectBrandPath(page, name);
      await expect(productsPage.title).toHaveText(brandTitle(name));
      await expect(productsPage.productCards).toHaveCount(sidebarCount);

      const expected = sortedIds(productsOfBrand(await getProductsApi(request), name));
      expect(expected, `contador da sidebar para ${name}`).toHaveLength(sidebarCount);
      expect(await productsPage.gridProductIdsSorted()).toEqual(expected);
    });
  }

  test("CAT-26 - deve navegar entre marcas pela sidebar da página de marca", async ({ page, request }) => {
    const productsPage = new ProductsPage(page);
    const { from, to } = catalogo.brandNavigation;

    await productsPage.visit();
    await productsPage.openBrand(from);
    await expectBrandPath(page, from);
    await expect(productsPage.title).toHaveText(brandTitle(from));

    await expect(productsPage.brandsSidebar).toBeVisible();
    await productsPage.openBrand(to);
    await expectBrandPath(page, to);
    await expect(productsPage.title).toHaveText(brandTitle(to));

    const expected = sortedIds(productsOfBrand(await getProductsApi(request), to));
    await expect(productsPage.productCards).toHaveCount(expected.length);
    expect(await productsPage.gridProductIdsSorted()).toEqual(expected);
  });

  test("CAT-27 - [BUG CONHECIDO] marca inexistente responde 200 com o nome refletido no título em vez de 404", async ({ page }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "/brand_products/<qualquer texto> responde HTTP 200, reflete o texto no título ('Brand - <texto> Products') e mostra grid vazio (soft 404).",
    });
    const productsPage = new ProductsPage(page);
    const brand = catalogo.inexistentBrand;

    const response = await productsPage.visitBrand(brand);

    expect(response?.status()).toBe(200);
    await expect(productsPage.title).toHaveText(brandTitle(brand));
    await expect(productsPage.productCards).toHaveCount(0);
  });

  test("CAT-28 - deve tratar o nome da marca na URL com diferença entre maiúsculas e minúsculas", async ({ page, request }) => {
    const productsPage = new ProductsPage(page);
    const { typed, real } = catalogo.brandWrongCase;

    expect(productsOfBrand(await getProductsApi(request), real), `a marca ${real} tem produtos`).not.toHaveLength(0);

    await productsPage.visitBrand(typed);
    await expect(productsPage.title).toHaveText(brandTitle(typed));
    await expect(productsPage.productCards).toHaveCount(0);
  });

  test("CAT-29 - deve escapar o HTML do nome de marca refletido no título", async ({ page }) => {
    const productsPage = new ProductsPage(page);
    const injected = catalogo.brandHtmlInjection;

    await productsPage.visitBrand(encodeURIComponent(injected));

    await expect(productsPage.title).toHaveText(brandTitle(injected));
    await expect(productsPage.title.locator("b")).toHaveCount(0);
    await expect(productsPage.productCards).toHaveCount(0);
  });
});
