import LoginSignupPage from "../../support/pages/LoginSignupPage";
import CartPage from "../../support/pages/CartPage";
import CheckoutPage from "../../support/pages/CheckoutPage";
import PaymentPage from "../../support/pages/PaymentPage";
import OrderPlacedPage from "../../support/pages/OrderPlacedPage";
import { uniqueEmail } from "../../support/accounts";
import { rs } from "../../support/checkout";
import account from "../../fixtures/account.json";
import products from "../../fixtures/products.json";
import checkout from "../../fixtures/checkout.json";

const { validAccount } = account;
const { productA, productB } = products.cart;
const { card, title } = checkout;

describe("Checkout: Acesso Direto e Bugs | AutomationExercise", () => {
  it("CHK-27 - [BUG CONHECIDO] visitante acessa /checkout direto e vê endereço vazio e total Rs. 0", () => {
    cy.seedCart([productA.id, productB.id]);
    CartPage.visit();
    CartPage.getRows().should("have.length", 2);

    CheckoutPage.visit();
    cy.location("pathname").should("eq", "/checkout");
    CheckoutPage.getAddressName("delivery")
      .invoke("text")
      .should("match", /^\s*\.\s*$/);
    CheckoutPage.getReviewRows().should("not.exist");
    CheckoutPage.getTotalAmount().should("have.text", rs(0));
    CheckoutPage.getPlaceOrderButton().should("be.visible");
  });

  it("CHK-28 - [BUG CONHECIDO] visitante confirma pedido em /payment com total 0 e o carrinho continua cheio", () => {
    cy.seedCart([productA.id]);
    PaymentPage.visit();
    PaymentPage.payWith(card);

    cy.location("pathname").should("eq", "/payment_done/0");
    OrderPlacedPage.getTitle().should("have.text", "Order Placed!");

    CartPage.visit();
    CartPage.getRows().should("have.length", 1);
    CartPage.getRow(productA.id).should("be.visible");
  });

  it("CHK-29 - [BUG CONHECIDO] usuário logado com carrinho vazio finaliza pedido de Rs. 0", () => {
    const email = uniqueEmail("checkout.vazio", validAccount.password);
    cy.createAccountViaApi(email, validAccount);
    LoginSignupPage.login(email, validAccount.password);
    LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");

    CheckoutPage.visit();
    CheckoutPage.getAddressName("delivery").should(
      "have.text",
      `${title}. ${validAccount.firstName} ${validAccount.lastName}`
    );
    CheckoutPage.getReviewRows().should("not.exist");
    CheckoutPage.getTotalAmount().should("have.text", rs(0));

    CheckoutPage.placeOrder();
    PaymentPage.payWith(card);

    cy.location("pathname").should("eq", "/payment_done/0");
    OrderPlacedPage.getTitle().should("have.text", "Order Placed!");
  });

  it("CHK-30 - [BUG CONHECIDO] /payment_done/<valor> acessado direto exibe Order Placed! sem pagamento", () => {
    const amount = checkout.forgedPaymentDoneAmount;

    OrderPlacedPage.visit(amount);

    OrderPlacedPage.getTitle().should("have.text", "Order Placed!");
    OrderPlacedPage.getConfirmationMessage().should("be.visible");
    OrderPlacedPage.getDownloadInvoiceLink().should("have.attr", "href", `/download_invoice/${amount}`);
    cy.get("a[href='/login']").should("contain.text", "Signup / Login");
  });
});
