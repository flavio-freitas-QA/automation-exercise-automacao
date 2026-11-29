import { test, expect } from "../../support/fixtures";
import { getProductsApi } from "../../support/api";
import { ProductsPage } from "../../pages/ProductsPage";
import products from "../../fixtures/products.json";
import { normalizeName } from "../../support/helpers";

test.describe("Catálogo de Produtos | AutomationExercise", () => {
  test("CAT-01 - deve exibir o grid de produtos com nome, preço e imagem", async ({ page }) => {
    const productsPage = new ProductsPage(page);
    await productsPage.visit();

    await expect(productsPage.title).toContainText("All Products");
    expect(await productsPage.productCards.count()).toBeGreaterThan(0);

    await expect(productsPage.productNames.first()).not.toBeEmpty();
    await expect(productsPage.getFirstCardPrice()).toContainText(/^Rs\. \d+/);
    await expect(productsPage.getFirstCardImage()).toBeVisible();
  });

  test("CAT-02 - deve exibir no grid os mesmos produtos retornados pela API", async ({ page, request }) => {
    const productsPage = new ProductsPage(page);
    const apiProducts = await getProductsApi(request);

    await productsPage.visit();

    await expect(productsPage.productCards).toHaveCount(apiProducts.length);

    const uiNames = await productsPage.productNamesText();
    const apiNames = apiProducts.map((p) => normalizeName(p.name));
    expect(uiNames.slice(0, 5)).toEqual(apiNames.slice(0, 5));
  });

  test("CAT-03 - deve filtrar por categoria e exibir os mesmos produtos do filtro na API", async ({ page, request }) => {
    const productsPage = new ProductsPage(page);
    const { user, name, id, pageTitle } = products.category;

    await productsPage.visit();
    await productsPage.openCategory(user, name);

    await expect(page).toHaveURL(new RegExp(`/category_products/${id}$`));
    await expect(productsPage.title).toContainText(pageTitle);

    const apiProducts = await getProductsApi(request);
    const expected = apiProducts
      .filter((p) => p.category.usertype.usertype === user && p.category.category === name)
      .map((p) => normalizeName(p.name))
      .sort();

    const uiNames = (await productsPage.productNamesText()).sort();
    expect(uiNames).toEqual(expected);
  });

  test("CAT-04 - deve filtrar por marca com contador da sidebar, grid e API consistentes", async ({ page, request }) => {
    const productsPage = new ProductsPage(page);
    const { name } = products.brand;

    await productsPage.visit();
    const sidebarCount = await productsPage.getBrandSidebarCount(name);

    await productsPage.openBrand(name);
    await expect(page).toHaveURL(/\/brand_products\//);

    await expect(productsPage.productCards).toHaveCount(sidebarCount);

    const apiProducts = await getProductsApi(request);
    const apiCount = apiProducts.filter((p) => p.brand === name).length;
    expect(sidebarCount, `produtos da marca ${name}`).toBe(apiCount);
  });
});
