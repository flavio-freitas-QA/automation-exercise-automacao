import { test, expect } from "../../support/fixtures";
import { LoginSignupPage } from "../../pages/LoginSignupPage";
import { CartPage } from "../../pages/CartPage";
import { CheckoutPage } from "../../pages/CheckoutPage";
import { PaymentPage } from "../../pages/PaymentPage";
import { OrderPlacedPage } from "../../pages/OrderPlacedPage";
import { seedCart } from "../../support/cart";
import { rs } from "../../support/checkout";
import account from "../../fixtures/account.json";
import products from "../../fixtures/products.json";
import checkout from "../../fixtures/checkout.json";

test.describe("Checkout: Acesso Direto e Bugs | AutomationExercise", () => {
  const { validAccount } = account;
  const { productA, productB } = products.cart;
  const { card, title } = checkout;

  test("CHK-27 - [BUG CONHECIDO] visitante acessa /checkout direto e vê endereço vazio e total Rs. 0", async ({ page }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "/checkout não redireciona o visitante para o login: renderiza endereço vazio ('.'), ignora o carrinho do visitante e mostra Total Amount Rs. 0 com Place Order ativo.",
    });

    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);

    await seedCart(page, [productA.id, productB.id]);
    await cartPage.visit();
    await expect(cartPage.rows).toHaveCount(2);

    await checkoutPage.visit();
    await expect(page).toHaveURL(/\/checkout$/);
    await expect(checkoutPage.addressName(checkoutPage.deliveryAddress)).toHaveText(/^\s*\.\s*$/);
    await expect(checkoutPage.reviewRows).toHaveCount(0);
    await expect(checkoutPage.totalAmount).toHaveText(rs(0));
    await expect(checkoutPage.placeOrderButton).toBeVisible();
  });

  test("CHK-28 - [BUG CONHECIDO] visitante confirma pedido em /payment com total 0 e o carrinho continua cheio", async ({ page }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "/payment aceita o pagamento de visitante: redireciona para /payment_done/0 com 'Order Placed!' e o carrinho do visitante permanece intacto.",
    });

    const cartPage = new CartPage(page);
    const paymentPage = new PaymentPage(page);
    const orderPlaced = new OrderPlacedPage(page);

    await seedCart(page, [productA.id]);
    await paymentPage.visit();
    await paymentPage.payWith(card);

    await expect(page).toHaveURL(/\/payment_done\/0$/);
    await expect(orderPlaced.title).toHaveText("Order Placed!");

    await cartPage.visit();
    await expect(cartPage.rows).toHaveCount(1);
    await expect(cartPage.row(productA.id)).toBeVisible();
  });

  test("CHK-29 - [BUG CONHECIDO] usuário logado com carrinho vazio finaliza pedido de Rs. 0", async ({ page, accounts }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "Com o carrinho vazio, /checkout mostra Total Amount Rs. 0 com Place Order ativo e o pagamento gera 'Order Placed!' em /payment_done/0.",
    });

    const loginPage = new LoginSignupPage(page);
    const checkoutPage = new CheckoutPage(page);
    const paymentPage = new PaymentPage(page);
    const orderPlaced = new OrderPlacedPage(page);

    const email = await accounts.createViaApi("checkout.vazio");
    await loginPage.login(email, validAccount.password);
    await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();

    await checkoutPage.visit();
    await expect(checkoutPage.addressName(checkoutPage.deliveryAddress)).toHaveText(
      `${title}. ${validAccount.firstName} ${validAccount.lastName}`
    );
    await expect(checkoutPage.reviewRows).toHaveCount(0);
    await expect(checkoutPage.totalAmount).toHaveText(rs(0));

    await checkoutPage.placeOrder();
    await paymentPage.payWith(card);

    await expect(page).toHaveURL(/\/payment_done\/0$/);
    await expect(orderPlaced.title).toHaveText("Order Placed!");
  });

  test("CHK-30 - [BUG CONHECIDO] /payment_done/<valor> acessado direto exibe Order Placed! sem pagamento", async ({ page }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "/payment_done/<n> renderiza 'Order Placed!' para qualquer valor e qualquer visitante, sem pagamento, com link de fatura para o valor forjado.",
    });

    const orderPlaced = new OrderPlacedPage(page);
    const amount = checkout.forgedPaymentDoneAmount;

    await orderPlaced.visit(amount);

    await expect(orderPlaced.title).toHaveText("Order Placed!");
    await expect(orderPlaced.confirmationMessage).toBeVisible();
    await expect(orderPlaced.downloadInvoiceLink).toHaveAttribute("href", `/download_invoice/${amount}`);
    await expect(page.locator("a[href='/login']")).toContainText("Signup / Login");
  });
});
