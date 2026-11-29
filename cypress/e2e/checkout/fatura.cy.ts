import LoginSignupPage from "../../support/pages/LoginSignupPage";
import CheckoutPage from "../../support/pages/CheckoutPage";
import PaymentPage from "../../support/pages/PaymentPage";
import OrderPlacedPage from "../../support/pages/OrderPlacedPage";
import { uniqueEmail } from "../../support/accounts";
import { invoiceText, orderTotal, seedOrder } from "../../support/checkout";
import account from "../../fixtures/account.json";
import checkout from "../../fixtures/checkout.json";

const { validAccount } = account;
const { order, card } = checkout;
const customerName = `${validAccount.firstName} ${validAccount.lastName}`;

function loginWithNewAccount(prefix: string) {
  const email = uniqueEmail(prefix, validAccount.password);
  cy.createAccountViaApi(email, validAccount);
  LoginSignupPage.login(email, validAccount.password);
  LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");
}

describe("Checkout: Fatura | AutomationExercise", () => {
  it("CHK-24 - deve baixar a fatura após o pedido com o nome do cliente e o total", () => {
    const expectedTotal = orderTotal(order.items);
    const invoicePath = `${Cypress.config("downloadsFolder")}/invoice.txt`;
    cy.writeFile(invoicePath, "");

    loginWithNewAccount("checkout.fatura");
    seedOrder(order.items);

    CheckoutPage.visit();
    CheckoutPage.placeOrder();
    PaymentPage.payWith(card);
    OrderPlacedPage.getTitle().should("have.text", "Order Placed!");

    OrderPlacedPage.clickDownloadInvoice();

    cy.readFile(invoicePath).should((content: string) => {
      expect(content.trim()).to.eq(invoiceText(customerName, expectedTotal));
    });
  });

  it("CHK-25 - [BUG CONHECIDO] fatura é emitida com qualquer valor informado na URL", () => {
    loginWithNewAccount("checkout.fatura.forjada");

    cy.request(`/download_invoice/${checkout.forgedInvoiceAmount}`).then((response) => {
      expect(response.headers["content-disposition"]).to.contain("filename=invoice.txt");
      expect(String(response.body).trim()).to.eq(
        invoiceText(customerName, checkout.forgedInvoiceAmount)
      );
    });
  });

  it("CHK-26 - [BUG CONHECIDO] visitante baixa fatura sem nome de cliente", () => {
    cy.request(`/download_invoice/${checkout.forgedInvoiceAmount}`).then((response) => {
      expect(response.headers["content-disposition"]).to.contain("filename=invoice.txt");
      expect(String(response.body).trim()).to.eq(invoiceText("", checkout.forgedInvoiceAmount));
    });
  });
});
