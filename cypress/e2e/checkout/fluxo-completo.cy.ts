import LoginSignupPage from "../../support/pages/LoginSignupPage";
import AccountInfoPage from "../../support/pages/AccountInfoPage";
import ProductsPage from "../../support/pages/ProductsPage";
import CartPage from "../../support/pages/CartPage";
import CartModal from "../../support/pages/CartModal";
import CheckoutPage from "../../support/pages/CheckoutPage";
import PaymentPage from "../../support/pages/PaymentPage";
import OrderPlacedPage from "../../support/pages/OrderPlacedPage";
import { uniqueEmail } from "../../support/accounts";
import {
  addressLinesFromAccount,
  deleteAccountViaNavbar,
  orderTotal,
  rs,
  seedOrder,
} from "../../support/checkout";
import account from "../../fixtures/account.json";
import products from "../../fixtures/products.json";
import checkout from "../../fixtures/checkout.json";

const { validAccount } = account;
const { productA, productB } = products.cart;
const { card, title, order } = checkout;
const newEmail = (prefix: string) => uniqueEmail(prefix, validAccount.password);

function loginWithNewAccount(prefix: string) {
  const email = newEmail(prefix);
  cy.createAccountViaApi(email, validAccount);
  LoginSignupPage.login(email, validAccount.password);
  LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");
}

describe("Checkout: Pedido Completo | AutomationExercise", () => {
  it("CHK-01 - deve registrar durante o checkout, finalizar o pedido e excluir a conta pela UI", () => {
    ProductsPage.visit();
    ProductsPage.addToCartFromGrid(productA.id);
    CartModal.getModal().should("be.visible");
    CartModal.clickContinueShopping();
    CartModal.getModal().should("not.be.visible");
    ProductsPage.addToCartFromGrid(productB.id);
    CartModal.getModal().should("be.visible");
    CartModal.clickViewCart();
    cy.location("pathname").should("eq", "/view_cart");

    CartPage.getProceedToCheckoutButton().click();
    CartPage.getCheckoutModal().should("be.visible");
    CartPage.getCheckoutModalLoginLink().click();
    cy.location("pathname").should("eq", "/login");

    LoginSignupPage.fillSignupName(validAccount.name);
    LoginSignupPage.fillSignupEmail(newEmail("checkout.tc14"));
    LoginSignupPage.submitSignup();
    AccountInfoPage.checkOnSignupPage();
    AccountInfoPage.completeRegistration(validAccount);
    AccountInfoPage.getAccountCreatedMessage().should("have.text", "Account Created!");
    AccountInfoPage.clickContinue();
    LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");

    CartPage.visit();
    CartPage.getRows().should("have.length", 2);
    CartPage.getProceedToCheckoutButton().click();
    cy.location("pathname").should("eq", "/checkout");

    CheckoutPage.getAddressLines("delivery").should(
      "deep.equal",
      addressLinesFromAccount(validAccount, title)
    );
    CheckoutPage.getReviewRows().should("have.length", 2);
    CheckoutPage.getTotalAmount().should("have.text", rs(productA.price + productB.price));

    CheckoutPage.fillComment(checkout.comment);
    CheckoutPage.placeOrder();
    PaymentPage.payWith(card);

    cy.location("pathname").should("eq", `/payment_done/${productA.price + productB.price}`);
    OrderPlacedPage.getTitle().should("have.text", "Order Placed!");
    OrderPlacedPage.getConfirmationMessage().should("be.visible");

    deleteAccountViaNavbar();
  });

  it("CHK-02 - deve registrar antes do checkout, finalizar o pedido e excluir a conta pela UI", () => {
    LoginSignupPage.startSignup(validAccount.name, newEmail("checkout.tc15"));
    AccountInfoPage.checkOnSignupPage();
    AccountInfoPage.completeRegistration(validAccount);
    AccountInfoPage.getAccountCreatedMessage().should("have.text", "Account Created!");
    AccountInfoPage.clickContinue();
    LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");

    ProductsPage.visit();
    ProductsPage.addToCartFromGrid(productA.id);
    CartModal.getModal().should("be.visible");
    CartModal.clickViewCart();

    CartPage.getRow(productA.id).should("be.visible");
    CartPage.getProceedToCheckoutButton().click();
    cy.location("pathname").should("eq", "/checkout");

    CheckoutPage.getAddressLines("delivery").should(
      "deep.equal",
      addressLinesFromAccount(validAccount, title)
    );
    CheckoutPage.getRowName(productA.id).should("have.text", productA.name);
    CheckoutPage.getTotalAmount().should("have.text", rs(productA.price));

    CheckoutPage.fillComment(checkout.comment);
    CheckoutPage.placeOrder();
    PaymentPage.payWith(card);

    OrderPlacedPage.getTitle().should("have.text", "Order Placed!");
    deleteAccountViaNavbar();
  });

  it("CHK-03 - deve logar antes do checkout, finalizar o pedido e excluir a conta pela UI", () => {
    loginWithNewAccount("checkout.tc16");

    ProductsPage.visit();
    ProductsPage.addToCartFromGrid(productB.id);
    CartModal.getModal().should("be.visible");
    CartModal.clickViewCart();

    CartPage.getProceedToCheckoutButton().click();
    cy.location("pathname").should("eq", "/checkout");
    CheckoutPage.getAddressLines("delivery").should(
      "deep.equal",
      addressLinesFromAccount(validAccount, title)
    );
    CheckoutPage.getRowName(productB.id).should("have.text", productB.name);
    CheckoutPage.getTotalAmount().should("have.text", rs(productB.price));

    CheckoutPage.fillComment(checkout.comment);
    CheckoutPage.placeOrder();
    PaymentPage.payWith(card);

    OrderPlacedPage.getTitle().should("have.text", "Order Placed!");
    deleteAccountViaNavbar();
  });

  it("CHK-04 - deve ir direto para /checkout, sem o modal de login, ao clicar em Proceed To Checkout logado", () => {
    loginWithNewAccount("checkout.proceed");

    cy.seedCart([productA.id]);
    CartPage.visit();
    CartPage.getProceedToCheckoutButton().click();

    cy.location("pathname").should("eq", "/checkout");
    CartPage.getCheckoutModal().should("not.exist");
    CheckoutPage.getAddressName("delivery").should(
      "have.text",
      `${title}. ${validAccount.firstName} ${validAccount.lastName}`
    );
    CheckoutPage.getPlaceOrderButton().should("be.visible");
  });

  it("CHK-05 - deve exibir a mensagem de sucesso ao submeter o pagamento", () => {
    loginWithNewAccount("checkout.sucesso");
    cy.seedCart([productA.id]);

    PaymentPage.visit();
    PaymentPage.getSuccessMessage().should("not.be.visible");
    PaymentPage.fillCard(card);
    PaymentPage.holdSubmitOnPage();
    PaymentPage.pay();

    PaymentPage.getSuccessMessage()
      .should("be.visible")
      .invoke("text")
      .then((text) => expect(text.trim()).to.eq("Your order has been placed successfully!"));
    cy.location("pathname").should("eq", "/payment");
  });

  it("CHK-06 - deve finalizar pedido com múltiplos produtos e quantidades levando o total calculado à confirmação", () => {
    const expectedTotal = orderTotal(order.items);

    loginWithNewAccount("checkout.multi");
    seedOrder(order.items);

    CheckoutPage.visit();
    CheckoutPage.getReviewRows().should("have.length", order.items.length);
    CheckoutPage.getTotalAmount().should("have.text", rs(expectedTotal));
    CheckoutPage.placeOrder();
    PaymentPage.payWith(card);

    cy.location("pathname").should("eq", `/payment_done/${expectedTotal}`);
    OrderPlacedPage.getTitle().should("have.text", "Order Placed!");
    OrderPlacedPage.getDownloadInvoiceLink().should(
      "have.attr",
      "href",
      `/download_invoice/${expectedTotal}`
    );
  });

  it("CHK-07 - deve esvaziar o carrinho após o pedido concluído", () => {
    loginWithNewAccount("checkout.esvazia");
    cy.seedCart([productA.id, productB.id]);

    CartPage.visit();
    CartPage.getRows().should("have.length", 2);

    CheckoutPage.visit();
    CheckoutPage.placeOrder();
    PaymentPage.payWith(card);

    CartPage.visit();
    CartPage.getEmptyCartMessage().should("be.visible");
    CartPage.getRows().should("not.exist");
  });

  it("CHK-08 - deve voltar à home ainda logado ao clicar em Continue após Order Placed!", () => {
    loginWithNewAccount("checkout.continue");
    cy.seedCart([productA.id]);

    CheckoutPage.visit();
    CheckoutPage.placeOrder();
    PaymentPage.payWith(card);
    OrderPlacedPage.getTitle().should("be.visible");

    OrderPlacedPage.clickContinue();
    cy.location("pathname").should("eq", "/");
    cy.get("#slider-carousel").should("be.visible");
    LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");
  });
});
