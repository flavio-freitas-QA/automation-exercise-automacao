import { test, expect } from "../../support/fixtures";
import { getProductsApi } from "../../support/api";
import { ProductsPage } from "../../pages/ProductsPage";
import catalogo from "../../fixtures/catalogo.json";

test.describe("Catálogo: Integridade do Grid | AutomationExercise", () => {
  test("CAT-30 - deve exibir em cada card do grid o mesmo preço do produto na API", async ({ page, request }) => {
    const productsPage = new ProductsPage(page);
    const apiProducts = await getProductsApi(request);

    await productsPage.visit();
    await expect(productsPage.productCards).toHaveCount(apiProducts.length);

    expect(await productsPage.gridPrices()).toEqual(apiProducts.map(({ id, price }) => ({ id, price })));
  });

  test("CAT-31 - deve carregar a imagem de todos os cards do grid", async ({ page, request }) => {
    const productsPage = new ProductsPage(page);
    const apiProducts = await getProductsApi(request);

    await productsPage.visit();
    await expect(productsPage.gridImages).toHaveCount(apiProducts.length);

    const srcs = await productsPage.gridImages.evaluateAll((imgs) => imgs.map((img) => img.getAttribute("src")));
    expect(srcs).toEqual(apiProducts.map(({ id }) => `/get_product_picture/${id}`));

    await expect
      .poll(
        () =>
          productsPage.gridImages.evaluateAll((imgs) =>
            (imgs as HTMLImageElement[]).filter((img) => !(img.complete && img.naturalWidth > 0)).map((img) => img.src)
          ),
        { message: "imagens do grid sem carregar" }
      )
      .toEqual([]);
  });

  test("CAT-32 - deve exibir na aba do browser o título de cada listagem (todos, categoria e marca)", async ({ page }) => {
    const productsPage = new ProductsPage(page);
    const { name, id } = catalogo.categoryNavigation.from;
    const brand = catalogo.brandNavigation.from;

    await productsPage.visit();
    await expect(page).toHaveTitle("Automation Exercise - All Products");

    await productsPage.visitCategory(id);
    await expect(page).toHaveTitle(`Automation Exercise - ${name} Products`);

    await productsPage.visitBrand(brand);
    await expect(page).toHaveTitle(`Automation Exercise - ${brand} Products`);
  });
});
