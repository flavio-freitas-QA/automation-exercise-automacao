import LoginSignupPage from "../../support/pages/LoginSignupPage";
import CartPage from "../../support/pages/CartPage";
import { uniqueEmail } from "../../support/accounts";
import account from "../../fixtures/account.json";
import products from "../../fixtures/products.json";

const { validAccount } = account;
const { productA, productB, productC } = products.cart;
const newEmail = () => uniqueEmail("carrinho", validAccount.password);

const rs = (value: number) => `Rs. ${value}`;

function startNewBrowserSession() {
  cy.clearCookies();
  cy.clearLocalStorage();
}

describe("Carrinho e Sessão | AutomationExercise", () => {
  it("CART-07 - deve mesclar o carrinho de visitante no login, esvaziar no logout e restaurar no re-login", () => {
    const email = newEmail();
    cy.createAccountViaApi(email, validAccount);

    cy.seedCart([productA.id, productB.id]);
    CartPage.visit();
    CartPage.getRow(productA.id).should("be.visible");
    CartPage.getRow(productB.id).should("be.visible");

    LoginSignupPage.login(email, validAccount.password);
    LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");
    CartPage.visit();
    CartPage.getRow(productA.id).should("be.visible");
    CartPage.getRow(productB.id).should("be.visible");

    cy.seedCart([productC.id]);
    CartPage.visit();
    CartPage.getRow(productA.id).should("be.visible");
    CartPage.getRow(productB.id).should("be.visible");
    CartPage.getRow(productC.id).should("be.visible");

    LoginSignupPage.logout();
    CartPage.visit();
    CartPage.getEmptyCartMessage().should("be.visible");

    LoginSignupPage.login(email, validAccount.password);
    CartPage.visit();
    CartPage.getRow(productA.id).should("be.visible");
    CartPage.getRow(productB.id).should("be.visible");
    CartPage.getRow(productC.id).should("be.visible");
  });

  it("CART-08 - deve persistir o carrinho da conta entre sessões de browser distintas", () => {
    const email = newEmail();
    cy.createAccountViaApi(email, validAccount);

    LoginSignupPage.login(email, validAccount.password);
    LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");
    cy.seedCart([productA.id, productB.id]);
    CartPage.visit();
    CartPage.getRow(productA.id).should("be.visible");
    CartPage.getRow(productB.id).should("be.visible");

    startNewBrowserSession();
    LoginSignupPage.login(email, validAccount.password);
    LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");
    CartPage.visit();
    CartPage.getRow(productA.id).should("be.visible");
    CartPage.getRow(productB.id).should("be.visible");

    CartPage.removeItem(productA.id);
    CartPage.getRow(productA.id).should("not.exist");

    startNewBrowserSession();
    LoginSignupPage.login(email, validAccount.password);
    LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");
    CartPage.visit();
    CartPage.getRow(productA.id).should("not.exist");
    CartPage.getRow(productB.id).should("be.visible");
  });

  it("CART-09 - deve somar as quantidades ao logar com carrinho de visitante sobre conta que já tem itens", () => {
    const email = newEmail();
    cy.createAccountViaApi(email, validAccount);

    LoginSignupPage.login(email, validAccount.password);
    LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");
    cy.seedCart([productA.id]);
    CartPage.visit();
    CartPage.getRowQuantity(productA.id).should("have.text", "1");
    LoginSignupPage.logout();

    startNewBrowserSession();
    cy.seedCart([productA.id, productC.id]);
    CartPage.visit();
    CartPage.getRows().should("have.length", 2);
    CartPage.getRowQuantity(productA.id).should("have.text", "1");
    CartPage.getRowQuantity(productC.id).should("have.text", "1");

    LoginSignupPage.login(email, validAccount.password);
    LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");
    CartPage.visit();

    CartPage.getRows().should("have.length", 2);
    CartPage.getRowQuantity(productA.id).should("have.text", "2");
    CartPage.getRowPrice(productA.id).should("have.text", rs(productA.price));
    CartPage.getRowTotal(productA.id).should("have.text", rs(productA.price * 2));
    CartPage.getRowQuantity(productC.id).should("have.text", "1");
    CartPage.getRowTotal(productC.id).should("have.text", rs(productC.price));
  });
});
