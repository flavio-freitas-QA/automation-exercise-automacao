import { test, expect } from "../support/fixtures";
import { getProductsApi } from "../support/api";
import { ProductDetailPage } from "../pages/ProductDetailPage";
import products from "../fixtures/products.json";

// Dia 003 — Detalhe de produto: contrato com o fixture (26), consistência com
// a API (27) e interação de quantidade (28, preparação para o dia de carrinho).
test.describe("Day 003 - Detalhe de Produto | AutomationExercise", () => {
  const detail = products.productDetail;

  // ==========================================================================
  // SCENARIO 26: Página de detalhe exibe todas as informações do produto
  // ==========================================================================
  test("26 - deve exibir nome, categoria, preço, disponibilidade, condição e marca", async ({ page }) => {
    const detailPage = new ProductDetailPage(page);
    await detailPage.visit(detail.id);

    await expect(detailPage.name).toHaveText(detail.name);
    await expect(detailPage.category).toContainText(detail.category);
    await expect(detailPage.price).toContainText(detail.price);
    await expect(detailPage.availability).toContainText(detail.availability);
    await expect(detailPage.condition).toContainText(detail.condition);
    await expect(detailPage.brand).toContainText(detail.brand);
  });

  // ==========================================================================
  // SCENARIO 27: Detalhe consistente com o registro do produto na API
  // ==========================================================================
  test("27 - deve exibir no detalhe os mesmos dados do produto na API", async ({ page, request }) => {
    const detailPage = new ProductDetailPage(page);

    const apiProducts = await getProductsApi(request);
    const product = apiProducts.find((p) => p.id === detail.id);
    expect(product, `produto ${detail.id} existe na API`).toBeDefined();

    await detailPage.visit(detail.id);

    await expect(detailPage.name).toHaveText(product!.name);
    await expect(detailPage.price).toContainText(product!.price);
    await expect(detailPage.brand).toContainText(product!.brand);
    await expect(detailPage.category).toContainText(
      `${product!.category.usertype.usertype} > ${product!.category.category}`
    );
  });

  // ==========================================================================
  // SCENARIO 28: Quantidade editável no detalhe
  // ==========================================================================
  test("28 - deve permitir alterar a quantidade do produto no detalhe", async ({ page }) => {
    const detailPage = new ProductDetailPage(page);
    await detailPage.visit(detail.id);

    await expect(detailPage.quantityInput).toHaveValue("1");
    await detailPage.setQuantity(4);
    await expect(detailPage.quantityInput).toHaveValue("4");
  });
});
