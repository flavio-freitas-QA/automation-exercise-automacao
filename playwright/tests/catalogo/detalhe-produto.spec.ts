import { test, expect } from "../../support/fixtures";
import { getProductsApi } from "../../support/api";
import { ProductDetailPage } from "../../pages/ProductDetailPage";
import products from "../../fixtures/products.json";

test.describe("Detalhe de Produto | AutomationExercise", () => {
  const detail = products.productDetail;

  test("PROD-01 - deve exibir nome, categoria, preço, disponibilidade, condição e marca", async ({ page }) => {
    const detailPage = new ProductDetailPage(page);
    await detailPage.visit(detail.id);

    await expect(detailPage.name).toHaveText(detail.name);
    await expect(detailPage.category).toContainText(detail.category);
    await expect(detailPage.price).toContainText(detail.price);
    await expect(detailPage.availability).toContainText(detail.availability);
    await expect(detailPage.condition).toContainText(detail.condition);
    await expect(detailPage.brand).toContainText(detail.brand);
  });

  test("PROD-02 - deve exibir no detalhe os mesmos dados do produto na API", async ({ page, request }) => {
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

  test("PROD-03 - deve permitir alterar a quantidade do produto no detalhe", async ({ page }) => {
    const detailPage = new ProductDetailPage(page);
    await detailPage.visit(detail.id);

    await expect(detailPage.quantityInput).toHaveValue("1");
    await detailPage.setQuantity(4);
    await expect(detailPage.quantityInput).toHaveValue("4");
  });
});
