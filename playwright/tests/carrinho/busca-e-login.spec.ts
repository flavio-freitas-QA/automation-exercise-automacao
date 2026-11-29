import { test, expect } from "../../support/fixtures";
import { searchProductsApi } from "../../support/api";
import { LoginSignupPage } from "../../pages/LoginSignupPage";
import { ProductsPage } from "../../pages/ProductsPage";
import { CartPage } from "../../pages/CartPage";
import { CartModal } from "../../pages/CartModal";
import { normalizeName } from "../../support/helpers";
import account from "../../fixtures/account.json";
import checkout from "../../fixtures/checkout.json";

test.describe("Carrinho: Busca e Login | AutomationExercise", () => {
  const { validAccount } = account;
  const { term } = checkout.cartSearch;

  test("CART-13 - deve buscar produtos, adicionar todos ao carrinho e mantê-los após o login", async ({ page, request, accounts }) => {
    const productsPage = new ProductsPage(page);
    const cartModal = new CartModal(page);
    const cartPage = new CartPage(page);
    const loginPage = new LoginSignupPage(page);

    const expected = await searchProductsApi(request, term);
    expect(expected.length, `a busca "${term}" precisa ter resultados`).toBeGreaterThan(1);
    const expectedIds = expected.map((p) => p.id).sort((a, b) => a - b);

    await productsPage.visit();
    await productsPage.search(term);
    await expect(productsPage.title).toHaveText("Searched Products");
    await expect(productsPage.productCards).toHaveCount(expected.length);

    for (const product of expected) {
      await productsPage.addToCartFromGrid(product.id);
      await expect(cartModal.modal).toBeVisible();
      await cartModal.clickContinueShopping();
    }

    const expectCartToHaveSearchResults = async () => {
      await cartPage.visit();
      await expect(cartPage.rows).toHaveCount(expected.length);
      const ids = await cartPage.rows.evaluateAll((rows) =>
        rows.map((row) => Number(row.id.replace("product-", "")))
      );
      expect(ids.sort((a, b) => a - b)).toEqual(expectedIds);
      for (const product of expected) {
        const name = (await cartPage.rowName(product.id).textContent()) ?? "";
        expect(normalizeName(name)).toBe(normalizeName(product.name));
        await expect(cartPage.rowQuantity(product.id)).toHaveText("1");
      }
    };

    await expectCartToHaveSearchResults();

    const email = await accounts.createViaApi("carrinho.busca");
    await loginPage.login(email, validAccount.password);
    await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();

    await expectCartToHaveSearchResults();
  });
});
