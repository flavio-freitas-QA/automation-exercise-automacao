import { test, expect, expectHtml5Invalid } from "../../support/fixtures";
import { LoginSignupPage } from "../../pages/LoginSignupPage";
import { PaymentPage, CardField } from "../../pages/PaymentPage";
import { OrderPlacedPage } from "../../pages/OrderPlacedPage";
import { seedCart } from "../../support/cart";
import account from "../../fixtures/account.json";
import products from "../../fixtures/products.json";
import checkout from "../../fixtures/checkout.json";

test.describe("Checkout: Pagamento | AutomationExercise", () => {
  const { validAccount } = account;
  const { productA } = products.cart;
  const { card } = checkout;

  test.beforeEach(async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const email = await accounts.createViaApi("checkout.pagamento");
    await loginPage.login(email, validAccount.password);
    await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();
    await seedCart(page, [productA.id]);
  });

  const requiredFields: { id: string; field: CardField; label: string }[] = [
    { id: "CHK-17", field: "nameOnCard", label: "o nome no cartão" },
    { id: "CHK-18", field: "cardNumber", label: "o número do cartão" },
    { id: "CHK-19", field: "cvc", label: "o CVC" },
    { id: "CHK-20", field: "expiryMonth", label: "o mês de expiração" },
    { id: "CHK-21", field: "expiryYear", label: "o ano de expiração" },
  ];

  for (const { id, field, label } of requiredFields) {
    test(`${id} - deve bloquear o pagamento sem ${label} (validação HTML5)`, async ({ page }) => {
      const paymentPage = new PaymentPage(page);

      await paymentPage.visit();
      await paymentPage.fillCard(card, [field]);
      await paymentPage.pay();

      await expectHtml5Invalid(paymentPage.field(field));
      await expect(paymentPage.successMessage).toHaveClass(/\bhide\b/);
      await expect(page).toHaveURL(/\/payment$/);

      for (const other of Object.keys(card) as CardField[]) {
        if (other === field) continue;
        const valid = await paymentPage.field(other).evaluate((el) => (el as HTMLInputElement).checkValidity());
        expect(valid, `campo ${other} preenchido deve ser válido`).toBe(true);
      }
    });
  }

  test("CHK-22 - [BUG CONHECIDO] servidor aceita dados de cartão inválidos e confirma o pedido", async ({ page }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "O pagamento não valida formato: número de cartão com letras, CVC não numérico, mês 99 e ano 1900 geram 'Order Placed!'.",
    });

    const paymentPage = new PaymentPage(page);
    const orderPlaced = new OrderPlacedPage(page);

    await paymentPage.visit();
    await paymentPage.payWith(checkout.invalidCard);

    await expect(page).toHaveURL(new RegExp(`/payment_done/${productA.price}$`));
    await expect(orderPlaced.title).toHaveText("Order Placed!");
  });

  test("CHK-23 - [BUG CONHECIDO] campos de pagamento preenchidos só com espaços confirmam o pedido", async ({ page }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "Campos de pagamento com apenas espaços passam no required do HTML5 e o servidor confirma o pedido sem dados de cartão.",
    });

    const paymentPage = new PaymentPage(page);
    const orderPlaced = new OrderPlacedPage(page);

    await paymentPage.visit();
    await paymentPage.payWith(checkout.blankCard);

    await expect(page).toHaveURL(new RegExp(`/payment_done/${productA.price}$`));
    await expect(orderPlaced.title).toHaveText("Order Placed!");
  });
});
