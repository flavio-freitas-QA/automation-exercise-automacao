import { test, expect } from "../../support/fixtures";
import { ProductsPage } from "../../pages/ProductsPage";
import { ProductDetailPage } from "../../pages/ProductDetailPage";
import { CartPage } from "../../pages/CartPage";
import { CartModal } from "../../pages/CartModal";
import { seedCart } from "../../support/cart";
import products from "../../fixtures/products.json";

test.describe("Carrinho | AutomationExercise", () => {
  const { productA, productB } = products.cart;

  test("CART-01 - deve adicionar dois produtos pelo grid e exibi-los no carrinho com nome, preço, quantidade e total", async ({ page }) => {
    const productsPage = new ProductsPage(page);
    const cartModal = new CartModal(page);
    const cartPage = new CartPage(page);

    await productsPage.visit();

    await productsPage.addToCartFromGrid(productA.id);
    await expect(cartModal.modal).toBeVisible();
    await expect(cartModal.title).toHaveText("Added!");
    await cartModal.clickContinueShopping();

    await productsPage.addToCartFromGrid(productB.id);
    await expect(cartModal.modal).toBeVisible();
    await cartModal.clickViewCart();
    await expect(page).toHaveURL(/view_cart/);

    for (const product of [productA, productB]) {
      await expect(cartPage.row(product.id)).toBeVisible();
      await expect(cartPage.rowName(product.id)).toHaveText(product.name);
      await expect(cartPage.rowPrice(product.id)).toHaveText(`Rs. ${product.price}`);
      await expect(cartPage.rowQuantity(product.id)).toHaveText("1");
      await expect(cartPage.rowTotal(product.id)).toHaveText(`Rs. ${product.price * 1}`);
    }
  });

  test("CART-02 - deve acumular quantidade ao adicionar o mesmo produto duas vezes pelo grid", async ({ page }) => {
    const productsPage = new ProductsPage(page);
    const cartModal = new CartModal(page);
    const cartPage = new CartPage(page);

    await productsPage.visit();

    await productsPage.addToCartFromGrid(productA.id);
    await expect(cartModal.modal).toBeVisible();
    await cartModal.clickContinueShopping();

    await productsPage.addToCartFromGrid(productA.id);
    await expect(cartModal.modal).toBeVisible();
    await cartModal.clickViewCart();

    await expect(cartPage.rows).toHaveCount(1);
    await expect(cartPage.rowQuantity(productA.id)).toHaveText("2");
    await expect(cartPage.rowTotal(productA.id)).toHaveText(`Rs. ${productA.price * 2}`);
  });

  test("CART-03 - deve adicionar produtos com quantidades independentes a partir da página de detalhe", async ({ page }) => {
    const detailPage = new ProductDetailPage(page);
    const cartModal = new CartModal(page);
    const cartPage = new CartPage(page);

    await detailPage.visit(productA.id);
    await detailPage.setQuantity(3);
    await detailPage.addToCart();
    await expect(cartModal.modal).toBeVisible();
    await cartModal.clickContinueShopping();

    await detailPage.visit(productB.id);
    await detailPage.setQuantity(2);
    await detailPage.addToCart();
    await expect(cartModal.modal).toBeVisible();
    await cartModal.clickViewCart();

    await expect(cartPage.rowQuantity(productA.id)).toHaveText("3");
    await expect(cartPage.rowTotal(productA.id)).toHaveText(`Rs. ${productA.price * 3}`);
    await expect(cartPage.rowQuantity(productB.id)).toHaveText("2");
    await expect(cartPage.rowTotal(productB.id)).toHaveText(`Rs. ${productB.price * 2}`);
  });

  test("CART-04 - deve somar a quantidade ao re-adicionar um produto que já está no carrinho", async ({ page }) => {
    const detailPage = new ProductDetailPage(page);
    const cartModal = new CartModal(page);
    const cartPage = new CartPage(page);

    await detailPage.visit(productA.id);
    await detailPage.setQuantity(3);
    await detailPage.addToCart();
    await expect(cartModal.modal).toBeVisible();
    await cartModal.clickContinueShopping();

    await detailPage.visit(productA.id);
    await detailPage.setQuantity(2);
    await detailPage.addToCart();
    await expect(cartModal.modal).toBeVisible();
    await cartModal.clickViewCart();

    await expect(cartPage.rows).toHaveCount(1);
    await expect(cartPage.rowQuantity(productA.id)).toHaveText("5");
    await expect(cartPage.rowTotal(productA.id)).toHaveText(`Rs. ${productA.price * 5}`);
  });

  test("CART-05 - deve remover um item via AJAX mantendo os demais intactos", async ({ page }) => {
    const cartPage = new CartPage(page);

    await seedCart(page, [productA.id, productB.id]);
    await cartPage.visit();
    await expect(cartPage.rows).toHaveCount(2);

    await cartPage.removeItem(productA.id);

    await expect(cartPage.row(productA.id)).toHaveCount(0);
    await expect(page).toHaveURL(/view_cart/);
    await expect(cartPage.row(productB.id)).toBeVisible();
    await expect(cartPage.rowName(productB.id)).toHaveText(productB.name);
    await expect(cartPage.rowQuantity(productB.id)).toHaveText("1");
  });

  test("CART-06 - deve exibir o estado de carrinho vazio após remover o último item", async ({ page }) => {
    const cartPage = new CartPage(page);

    await seedCart(page, [productA.id]);
    await cartPage.visit();
    await expect(cartPage.row(productA.id)).toBeVisible();

    await cartPage.removeItem(productA.id);
    await expect(cartPage.row(productA.id)).toHaveCount(0);

    await expect(cartPage.emptyCartMessage).toBeVisible();
    await expect(cartPage.emptyCartMessage).toContainText(
      "Cart is empty! Click here to buy products."
    );

    await expect(cartPage.cartTable).not.toBeVisible();
    await expect(cartPage.proceedToCheckoutButton).not.toBeVisible();

    await expect(cartPage.emptyCartLink).toHaveText("here");
    await cartPage.emptyCartLink.click();
    await expect(page).toHaveURL(/\/products$/);
  });
});
