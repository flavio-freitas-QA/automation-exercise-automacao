import LoginSignupPage from "../../support/pages/LoginSignupPage";
import AccountInfoPage from "../../support/pages/AccountInfoPage";
import CheckoutPage from "../../support/pages/CheckoutPage";
import { uniqueEmail } from "../../support/accounts";
import {
  CheckoutAccount,
  addressLinesFromAccount,
  addressLinesFromApiUser,
} from "../../support/checkout";
import account from "../../fixtures/account.json";
import products from "../../fixtures/products.json";
import checkout from "../../fixtures/checkout.json";

const { validAccount, updatedAccount } = account;
const { productA } = products.cart;
const { title } = checkout;
const fullAccount: CheckoutAccount = { ...validAccount, ...checkout.addressExtras };

function registerFullAccountViaUi(prefix: string) {
  const email = uniqueEmail(prefix, fullAccount.password);
  LoginSignupPage.startSignup(fullAccount.name, email);
  AccountInfoPage.checkOnSignupPage();
  AccountInfoPage.completeRegistration(fullAccount);
  AccountInfoPage.getAccountCreatedMessage().should("be.visible");
  AccountInfoPage.clickContinue();
  LoginSignupPage.getLoggedInUser(fullAccount.name).should("be.visible");
  return email;
}

describe("Checkout: Endereços | AutomationExercise", () => {
  it("CHK-13 - deve exibir o endereço de entrega igual aos dados do cadastro feito pela UI", () => {
    const email = registerFullAccountViaUi("checkout.endereco");
    cy.seedCart([productA.id]);
    CheckoutPage.visit();

    CheckoutPage.getAddressLines("delivery").then((delivery) => {
      expect(delivery).to.deep.equal(addressLinesFromAccount(fullAccount, title));

      cy.getUserByEmail(email).then((apiUser) => {
        expect(delivery.slice(0, 6)).to.deep.equal(addressLinesFromApiUser(apiUser));
      });
    });
  });

  it("CHK-14 - deve exibir o endereço de cobrança idêntico ao de entrega e ao cadastro", () => {
    const email = registerFullAccountViaUi("checkout.cobranca");
    cy.seedCart([productA.id]);
    CheckoutPage.visit();

    CheckoutPage.getAddressBlock("billing")
      .find(".address_title")
      .should("have.text", "Your billing address");

    CheckoutPage.getAddressLines("delivery").then((delivery) => {
      CheckoutPage.getAddressLines("billing").then((billing) => {
        expect(billing).to.deep.equal(addressLinesFromAccount(fullAccount, title));
        expect(billing).to.deep.equal(delivery);
        cy.getUserByEmail(email).then((apiUser) => {
          expect(billing.slice(0, 6)).to.deep.equal(addressLinesFromApiUser(apiUser));
        });
      });
    });
  });

  it("CHK-15 - deve refletir no checkout o endereço atualizado depois do login", () => {
    const email = uniqueEmail("checkout.atualizado", validAccount.password);
    cy.createAccountViaApi(email, validAccount);
    LoginSignupPage.login(email, validAccount.password);
    LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");
    cy.seedCart([productA.id]);

    CheckoutPage.visit();
    CheckoutPage.getAddressLines("delivery").should(
      "deep.equal",
      addressLinesFromAccount(validAccount, title)
    );

    cy.updateAccountViaApi(email, updatedAccount);
    CheckoutPage.visit();

    const expected = addressLinesFromAccount(updatedAccount, title);
    CheckoutPage.getAddressLines("delivery").should("deep.equal", expected);
    CheckoutPage.getAddressLines("billing").should("deep.equal", expected);
  });

  it("CHK-16 - deve manter vazias as linhas de empresa e complemento de cadastro sem esses dados", () => {
    const email = uniqueEmail("checkout.semempresa", validAccount.password);
    cy.createAccountViaApi(email, validAccount);
    LoginSignupPage.login(email, validAccount.password);
    LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");
    cy.seedCart([productA.id]);
    CheckoutPage.visit();

    CheckoutPage.getAddressLines("delivery").then((lines) => {
      expect(lines).to.have.length(7);
      expect(lines[1], "linha de empresa").to.eq("");
      expect(lines[3], "linha de complemento").to.eq("");
      expect(lines).to.deep.equal(addressLinesFromAccount(validAccount, title));
    });
  });
});
