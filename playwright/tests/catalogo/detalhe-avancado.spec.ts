import { test, expect } from "../../support/fixtures";
import { ApiProduct, getProductsApi } from "../../support/api";
import { ProductsPage } from "../../pages/ProductsPage";
import { ProductDetailPage } from "../../pages/ProductDetailPage";
import products from "../../fixtures/products.json";

const detail = products.productDetail;

async function expectDetailMatchesApi(detailPage: ProductDetailPage, product: ApiProduct) {
  await expect(detailPage.name).toHaveText(product.name);
  await expect(detailPage.price).toHaveText(product.price);
  await expect(detailPage.brand).toHaveText(`Brand: ${product.brand}`);
  await expect(detailPage.category).toHaveText(
    `Category: ${product.category.usertype.usertype} > ${product.category.category}`
  );
}

test.describe("Detalhe de Produto: Navegação e Fronteiras | AutomationExercise", () => {
  test('PROD-04 - deve ter em cada card do grid um "View Product" apontando para o detalhe do próprio produto', async ({ page, request }) => {
    const productsPage = new ProductsPage(page);
    const apiIds = (await getProductsApi(request)).map((p) => p.id);

    await productsPage.visit();
    await expect(productsPage.viewProductLinks).toHaveCount(apiIds.length);

    const links = await productsPage.viewProductLinks.evaluateAll((els) =>
      els.map((a) => ({ text: (a.textContent ?? "").trim(), href: a.getAttribute("href") ?? "" }))
    );
    expect(links.every((l) => l.text === "View Product"), 'todo link com o texto "View Product"').toBe(true);

    expect(links.map((l) => Number(l.href.replace("/product_details/", "")))).toEqual(apiIds);
    expect(await productsPage.gridProductIds()).toEqual(apiIds);
  });

  test('PROD-05 - deve abrir pelo "View Product" o detalhe do mesmo produto do card', async ({ page, request }) => {
    const productsPage = new ProductsPage(page);
    const detailPage = new ProductDetailPage(page);
    const apiProducts = await getProductsApi(request);
    const sample = [0, Math.floor(apiProducts.length / 2), apiProducts.length - 1].map((i) => apiProducts[i]);

    for (const product of sample) {
      await productsPage.visit();
      await productsPage.openViewProduct(product.id);

      await expect(page).toHaveURL(new RegExp(`/product_details/${product.id}$`));
      await expectDetailMatchesApi(detailPage, product);
    }
  });

  test("PROD-06 - deve carregar a imagem do produto no detalhe", async ({ page }) => {
    const detailPage = new ProductDetailPage(page);
    await detailPage.visit(detail.id);

    await expect(detailPage.image).toHaveAttribute("src", `/get_product_picture/${detail.id}`);
    await expect
      .poll(() => detailPage.image.evaluate((img: HTMLImageElement) => (img.complete ? img.naturalWidth : 0)), {
        message: "imagem decodificada (naturalWidth)",
      })
      .toBeGreaterThan(0);
  });

  test("PROD-07 - deve exibir detalhe igual à API para um produto de cada subcategoria", async ({ page, request }) => {
    const detailPage = new ProductDetailPage(page);

    const bySubcategory = new Map<string, ApiProduct>();
    for (const p of await getProductsApi(request)) {
      const key = `${p.category.usertype.usertype} > ${p.category.category}`;
      if (!bySubcategory.has(key)) bySubcategory.set(key, p);
    }

    for (const [subcategory, product] of bySubcategory) {
      await test.step(`${subcategory}: produto ${product.id}`, async () => {
        await detailPage.visit(product.id);
        await expectDetailMatchesApi(detailPage, product);
      });
    }
  });

  test("PROD-08 - deve exibir o título da aba e a sidebar de categorias e marcas no detalhe", async ({ page }) => {
    const detailPage = new ProductDetailPage(page);
    const productsPage = new ProductsPage(page);
    await detailPage.visit(detail.id);

    await expect(page).toHaveTitle("Automation Exercise - Product Details");
    await expect(productsPage.categoryToggle("Women")).toBeVisible();
    await expect(productsPage.brandsSidebar).toBeVisible();
    expect((await productsPage.sidebarBrands()).length).toBeGreaterThan(0);
  });

  test("PROD-09 - [BUG CONHECIDO] produto inexistente responde 200 com a página de detalhe vazia em vez de 404", async ({ page, request }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "/product_details/<id inexistente> responde HTTP 200 com o template vazio (sem nome, preço e marca, imagem quebrada) mas com 'In Stock' e 'Add to cart'.",
    });
    const detailPage = new ProductDetailPage(page);

    const missingId = Math.max(...(await getProductsApi(request)).map((p) => p.id)) + 1000;

    const response = await detailPage.visitRaw(String(missingId));

    expect(response?.status()).toBe(200);
    await expect(detailPage.name).toHaveText("");
    await expect(detailPage.price).toHaveText("");
    await expect(detailPage.productIdInput).toHaveValue("");
    await expect(detailPage.brand).toHaveText("Brand:");
    await expect(detailPage.availability).toContainText("In Stock");
    await expect(detailPage.addToCartButton).toBeVisible();
    await expect
      .poll(() => detailPage.image.evaluate((img: HTMLImageElement) => ({ complete: img.complete, width: img.naturalWidth })))
      .toEqual({ complete: true, width: 0 });
  });

  test("PROD-10 - [BUG CONHECIDO] id não numérico responde 404 com a página de debug do Django expondo as rotas", async ({ page }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "Django em produção com DEBUG = True: o 404 de /product_details/abc é a página de debug, que lista todas as rotas (admin/, api/getUserDetailByEmail...).",
    });
    const detailPage = new ProductDetailPage(page);

    const response = await detailPage.visitRaw("abc");

    expect(response?.status()).toBe(404);
    await expect(page).toHaveTitle("Page not found at /product_details/abc");
    await expect(page.getByText("DEBUG = True")).toBeVisible();
    await expect(page.getByText("Django tried these URL patterns")).toBeVisible();
    await expect(page.locator("li", { hasText: "api/getUserDetailByEmail" })).toHaveCount(1);
    await expect(page.locator("li", { hasText: "admin/" })).toHaveCount(1);
  });
});
