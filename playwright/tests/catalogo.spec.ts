import { test, expect } from "../support/fixtures";
import { getProductsApi } from "../support/api";
import { ProductsPage } from "../pages/ProductsPage";
import products from "../fixtures/products.json";
import { normalizeName } from "../support/helpers";

// Dia 003 — Catálogo com validação cruzada UI ↔ API: a vitrine deve refletir
// exatamente o que o banco expõe via /api/productsList.
test.describe("Day 003 - Catálogo de Produtos | AutomationExercise", () => {
  // ==========================================================================
  // SCENARIO 19: Grid do catálogo visível e bem formado
  // ==========================================================================
  test("19 - deve exibir o grid de produtos com nome, preço e imagem", async ({ page }) => {
    const productsPage = new ProductsPage(page);
    await productsPage.visit();

    await expect(productsPage.title).toContainText("All Products");
    expect(await productsPage.productCards.count()).toBeGreaterThan(0);

    // Primeiro card bem formado: nome não vazio, preço no formato Rs. N, imagem
    await expect(productsPage.productNames.first()).not.toBeEmpty();
    await expect(productsPage.getFirstCardPrice()).toContainText(/^Rs\. \d+/);
    await expect(productsPage.getFirstCardImage()).toBeVisible();
  });

  // ==========================================================================
  // SCENARIO 20: Contagem e nomes da UI batem com GET /api/productsList
  // ==========================================================================
  test("20 - deve exibir no grid os mesmos produtos retornados pela API", async ({ page, request }) => {
    const productsPage = new ProductsPage(page);
    const apiProducts = await getProductsApi(request);

    await productsPage.visit();

    // Contagem exata: cada produto do banco tem um card na vitrine
    await expect(productsPage.productCards).toHaveCount(apiProducts.length);

    // Amostra ordenada: os 5 primeiros nomes, na mesma ordem da API
    const uiNames = await productsPage.productNamesText();
    const apiNames = apiProducts.map((p) => normalizeName(p.name));
    expect(uiNames.slice(0, 5)).toEqual(apiNames.slice(0, 5));
  });

  // ==========================================================================
  // SCENARIO 21: Navegação por categoria filtra o grid
  // ==========================================================================
  test("21 - deve filtrar por categoria e exibir os mesmos produtos do filtro na API", async ({ page, request }) => {
    const productsPage = new ProductsPage(page);
    const { user, name, id, pageTitle } = products.category;

    await productsPage.visit();
    await productsPage.openCategory(user, name);

    await expect(page).toHaveURL(new RegExp(`/category_products/${id}$`));
    await expect(productsPage.title).toContainText(pageTitle);

    // O grid filtrado deve conter exatamente os produtos da categoria na API
    const apiProducts = await getProductsApi(request);
    const expected = apiProducts
      .filter((p) => p.category.usertype.usertype === user && p.category.category === name)
      .map((p) => normalizeName(p.name))
      .sort();

    const uiNames = (await productsPage.productNamesText()).sort();
    expect(uiNames).toEqual(expected);
  });

  // ==========================================================================
  // SCENARIO 22: Navegação por marca — sidebar, página e API concordam
  // ==========================================================================
  test("22 - deve filtrar por marca com contador da sidebar, grid e API consistentes", async ({ page, request }) => {
    const productsPage = new ProductsPage(page);
    const { name } = products.brand;

    await productsPage.visit();
    const sidebarCount = await productsPage.getBrandSidebarCount(name);

    await productsPage.openBrand(name);
    await expect(page).toHaveURL(/\/brand_products\//);

    // Sidebar e grid concordam
    await expect(productsPage.productCards).toHaveCount(sidebarCount);

    // E ambos concordam com o banco via API
    const apiProducts = await getProductsApi(request);
    const apiCount = apiProducts.filter((p) => p.brand === name).length;
    expect(sidebarCount, `produtos da marca ${name}`).toBe(apiCount);
  });
});
