import { test, expect } from "../../support/fixtures";
import { getProductsApi } from "../../support/api";
import { ProductDetailPage } from "../../pages/ProductDetailPage";
import { CartPage } from "../../pages/CartPage";
import { CartModal } from "../../pages/CartModal";
import { seedCart } from "../../support/cart";
import { normalizeName } from "../../support/helpers";
import products from "../../fixtures/products.json";

test.describe("Carrinho: Fronteiras e Bugs | AutomationExercise", () => {
  const { productA } = products.cart;

  test("CART-10 - deve exigir login no checkout de visitante mantendo o carrinho intacto", async ({ page }) => {
    const cartPage = new CartPage(page);

    await seedCart(page, [productA.id]);
    await cartPage.visit();
    await expect(page).toHaveURL(/view_cart/);
    await expect(cartPage.row(productA.id)).toBeVisible();

    await cartPage.proceedToCheckoutButton.click();
    await expect(cartPage.checkoutModal).toBeVisible();
    await expect(cartPage.checkoutModal).toContainText(
      "Register / Login account to proceed on checkout."
    );

    await cartPage.continueOnCartButton.click();
    await expect(cartPage.checkoutModal).not.toBeVisible();
    await expect(page).toHaveURL(/view_cart/);
    await expect(cartPage.row(productA.id)).toBeVisible();
    await expect(cartPage.rowQuantity(productA.id)).toHaveText("1");

    await cartPage.proceedToCheckoutButton.click();
    await expect(cartPage.checkoutModal).toBeVisible();
    await cartPage.checkoutModalLoginLink.click();
    await expect(page).toHaveURL(/\/login$/);
  });

  test("CART-11 - [BUG CONHECIDO] servidor aceita quantidade zero e negativa no carrinho", async ({ page }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "AutomationExercise não valida quantidade mínima: qty 0 e negativa são aceitas no cliente e persistidas pelo servidor, gerando totais Rs. 0 e negativos no carrinho.",
    });

    const detailPage = new ProductDetailPage(page);
    const cartModal = new CartModal(page);
    const cartPage = new CartPage(page);

    await detailPage.visit(productA.id);
    await detailPage.setQuantity(0);
    await detailPage.addToCart();
    await expect(cartModal.modal).toBeVisible();
    await cartModal.clickViewCart();

    await expect(cartPage.rowQuantity(productA.id)).toHaveText("0");
    await expect(cartPage.rowTotal(productA.id)).toHaveText(`Rs. ${productA.price * 0}`);

    await cartPage.removeItem(productA.id);
    await expect(cartPage.row(productA.id)).toHaveCount(0);

    await detailPage.visit(productA.id);
    await detailPage.setQuantity(-2);
    await detailPage.addToCart();
    await expect(cartModal.modal).toBeVisible();
    await cartModal.clickViewCart();

    await expect(cartPage.rowQuantity(productA.id)).toHaveText("-2");
    await expect(cartPage.rowTotal(productA.id)).toHaveText(`Rs. ${productA.price * -2}`);
  });

  test("CART-12 - deve adicionar o produto correto a partir do carrossel recommended items", async ({ page, request }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "No carrossel recommended items, o card do produto 3 exibe o preço no lugar do nome — a verificação de nome é feita contra a API, não contra o texto do card.",
    });

    const cartModal = new CartModal(page);
    const cartPage = new CartPage(page);

    await page.goto("/");
    const recommended = page.locator(".recommended_items");
    await recommended.scrollIntoViewIfNeeded();

    const productId = await recommended
      .locator(".item.active a.add-to-cart")
      .first()
      .evaluate((el) => {
        const id = Number(el.getAttribute("data-product-id"));
        (el as HTMLElement).click();
        return id;
      });
    expect(productId).toBeGreaterThan(0);

    await expect(cartModal.modal).toBeVisible();
    await cartModal.clickViewCart();

    const apiProducts = await getProductsApi(request);
    const apiProduct = apiProducts.find((p) => p.id === productId);
    expect(apiProduct, `produto ${productId} existe na API`).toBeDefined();

    await expect(cartPage.row(productId)).toBeVisible();
    const rowName = normalizeName((await cartPage.rowName(productId).textContent()) ?? "");
    expect(rowName).toBe(normalizeName(apiProduct!.name));
  });
});
