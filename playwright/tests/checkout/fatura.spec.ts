import { readFile } from "fs/promises";
import { test, expect } from "../../support/fixtures";
import { LoginSignupPage } from "../../pages/LoginSignupPage";
import { CheckoutPage } from "../../pages/CheckoutPage";
import { PaymentPage } from "../../pages/PaymentPage";
import { OrderPlacedPage } from "../../pages/OrderPlacedPage";
import { invoiceText, orderTotal, seedOrder } from "../../support/checkout";
import account from "../../fixtures/account.json";
import checkout from "../../fixtures/checkout.json";

test.describe("Checkout: Fatura | AutomationExercise", () => {
  const { validAccount } = account;
  const { order, card } = checkout;
  const customerName = `${validAccount.firstName} ${validAccount.lastName}`;

  test("CHK-24 - deve baixar a fatura após o pedido com o nome do cliente e o total", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const checkoutPage = new CheckoutPage(page);
    const paymentPage = new PaymentPage(page);
    const orderPlaced = new OrderPlacedPage(page);
    const expectedTotal = orderTotal(order.items);

    const email = await accounts.createViaApi("checkout.fatura");
    await loginPage.login(email, validAccount.password);
    await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();
    await seedOrder(page, order.items);

    await checkoutPage.visit();
    await checkoutPage.placeOrder();
    await paymentPage.payWith(card);
    await expect(orderPlaced.title).toHaveText("Order Placed!");

    const [download] = await Promise.all([
      page.waitForEvent("download"),
      orderPlaced.downloadInvoiceLink.click(),
    ]);

    expect(download.suggestedFilename()).toBe("invoice.txt");
    const content = await readFile(await download.path(), "utf8");
    expect(content.trim()).toBe(invoiceText(customerName, expectedTotal));
  });

  test("CHK-25 - [BUG CONHECIDO] fatura é emitida com qualquer valor informado na URL", async ({ page, accounts }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "/download_invoice/<n> gera invoice.txt com o valor arbitrário da URL para o usuário logado, sem nenhum pedido correspondente.",
    });

    const loginPage = new LoginSignupPage(page);
    const email = await accounts.createViaApi("checkout.fatura.forjada");
    await loginPage.login(email, validAccount.password);
    await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();

    const response = await page.request.get(`/download_invoice/${checkout.forgedInvoiceAmount}`);
    expect(response.headers()["content-disposition"]).toContain("filename=invoice.txt");
    expect((await response.text()).trim()).toBe(
      invoiceText(customerName, checkout.forgedInvoiceAmount)
    );
  });

  test("CHK-26 - [BUG CONHECIDO] visitante baixa fatura sem nome de cliente", async ({ page }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "/download_invoice/<n> não exige login: o visitante recebe invoice.txt com o nome em branco ('Hi , ...').",
    });

    const response = await page.request.get(`/download_invoice/${checkout.forgedInvoiceAmount}`);
    expect(response.headers()["content-disposition"]).toContain("filename=invoice.txt");
    expect((await response.text()).trim()).toBe(
      invoiceText("", checkout.forgedInvoiceAmount)
    );
  });
});
