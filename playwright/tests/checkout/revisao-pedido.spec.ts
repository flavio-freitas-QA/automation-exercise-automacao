import { test, expect } from "../../support/fixtures";
import { LoginSignupPage } from "../../pages/LoginSignupPage";
import { CartPage } from "../../pages/CartPage";
import { CheckoutPage } from "../../pages/CheckoutPage";
import { lineTotal, orderTotal, rs, seedOrder } from "../../support/checkout";
import account from "../../fixtures/account.json";
import checkout from "../../fixtures/checkout.json";

test.describe("Checkout: Revisão do Pedido | AutomationExercise", () => {
  const { validAccount } = account;
  const { order } = checkout;

  test.beforeEach(async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const email = await accounts.createViaApi("checkout.revisao");
    await loginPage.login(email, validAccount.password);
    await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();
  });

  test("CHK-09 - deve listar cada item com nome, categoria, preço, quantidade e total por linha", async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);

    await seedOrder(page, order.items);
    await checkoutPage.visit();

    await expect(checkoutPage.reviewRows).toHaveCount(order.items.length);
    for (const item of order.items) {
      await expect(checkoutPage.rowName(item.id)).toHaveText(item.name);
      await expect(checkoutPage.rowCategory(item.id)).toHaveText(item.category);
      await expect(checkoutPage.rowPrice(item.id)).toHaveText(rs(item.price));
      await expect(checkoutPage.rowQuantity(item.id)).toHaveText(String(item.quantity));
      await expect(checkoutPage.rowTotal(item.id)).toHaveText(rs(lineTotal(item)));
    }
  });

  test("CHK-10 - deve exibir Total Amount igual à soma dos totais por linha", async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);

    await seedOrder(page, order.items);
    await checkoutPage.visit();
    await expect(checkoutPage.reviewRows).toHaveCount(order.items.length);

    const lineTotals = await checkoutPage.reviewRows
      .locator("p.cart_total_price")
      .allTextContents();
    const uiSum = lineTotals.reduce((sum, text) => sum + Number(text.replace(/\D/g, "")), 0);

    expect(uiSum).toBe(orderTotal(order.items));
    await expect(checkoutPage.totalAmount).toHaveText(rs(uiSum));
  });

  test("CHK-11 - deve refletir na revisão a remoção de item feita no carrinho", async ({ page }) => {
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);
    const [removed, ...kept] = order.items;

    await seedOrder(page, order.items);
    await cartPage.visit();
    await cartPage.removeItem(removed.id);
    await expect(cartPage.row(removed.id)).toHaveCount(0);

    await cartPage.proceedToCheckoutButton.click();
    await expect(page).toHaveURL(/\/checkout$/);

    await expect(checkoutPage.row(removed.id)).toHaveCount(0);
    await expect(checkoutPage.reviewRows).toHaveCount(kept.length);
    await expect(checkoutPage.totalAmount).toHaveText(rs(orderTotal(kept)));
  });

  test("CHK-12 - [BUG CONHECIDO] comentário do pedido é descartado e não chega ao servidor", async ({ page }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "O campo de comentário do /checkout não pertence a nenhum form e o Place Order é um link GET para /payment: o comentário digitado é descartado.",
    });

    const checkoutPage = new CheckoutPage(page);

    await seedOrder(page, order.items.slice(0, 1));
    await checkoutPage.visit();
    await checkoutPage.fillComment(checkout.comment);
    await expect(checkoutPage.commentInput).toHaveValue(checkout.comment);

    const paymentRequest = page.waitForRequest(
      (req) => req.isNavigationRequest() && new URL(req.url()).pathname === "/payment"
    );
    await checkoutPage.placeOrder();
    const request = await paymentRequest;

    expect(request.method()).toBe("GET");
    expect(request.postData()).toBeNull();
    expect(new URL(request.url()).search).toBe("");
  });
});
