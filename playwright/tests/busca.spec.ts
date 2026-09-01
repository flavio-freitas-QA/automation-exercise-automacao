import { test, expect } from "../support/fixtures";
import { getProductsApi, searchProductsApi } from "../support/api";
import { ProductsPage } from "../pages/ProductsPage";
import products from "../fixtures/products.json";
import { normalizeName } from "../support/helpers";

// Dia 003 — Busca de produtos: o resultado da UI deve ser o mesmo da API
// (POST /api/searchProduct) para o mesmo termo.
test.describe("Day 003 - Busca de Produtos | AutomationExercise", () => {
  // ==========================================================================
  // SCENARIO 23: Busca válida — UI e API retornam o mesmo conjunto
  // ==========================================================================
  test("23 - deve buscar por termo válido e exibir os mesmos resultados da API", async ({ page, request }) => {
    const productsPage = new ProductsPage(page);
    const { term } = products.search;

    await productsPage.visit();
    await productsPage.search(term);

    await expect(page).toHaveURL(new RegExp(`/products\\?search=${term}$`));
    await expect(productsPage.title).toContainText("Searched Products");

    const apiProducts = await searchProductsApi(request, term);
    await expect(productsPage.productCards).toHaveCount(apiProducts.length);

    const uiNames = (await productsPage.productNamesText()).sort();
    const apiNames = apiProducts.map((p) => normalizeName(p.name)).sort();
    expect(uiNames).toEqual(apiNames);
  });

  // ==========================================================================
  // SCENARIO 24: Busca sem resultados
  // ==========================================================================
  test("24 - deve exibir lista vazia sem erro ao buscar termo inexistente", async ({ page }) => {
    const productsPage = new ProductsPage(page);

    await productsPage.visit();
    await productsPage.search(products.search.noResultsTerm);

    await expect(productsPage.title).toContainText("Searched Products");
    await expect(productsPage.productCards).toHaveCount(0);
  });

  // ==========================================================================
  // SCENARIO 25: Busca vazia recarrega o catálogo completo
  // ==========================================================================
  test("25 - deve recarregar o catálogo completo ao buscar com o campo vazio", async ({ page, request }) => {
    // Comportamento do site (documentado na sondagem do dia 003): busca vazia
    // não é bloqueada — volta para "All Products" com a lista inteira.
    const productsPage = new ProductsPage(page);

    await productsPage.visit();
    await productsPage.search("");

    await expect(productsPage.title).toContainText("All Products");
    const apiProducts = await getProductsApi(request);
    await expect(productsPage.productCards).toHaveCount(apiProducts.length);
  });
});
