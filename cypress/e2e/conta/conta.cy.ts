import LoginSignupPage from "../../support/pages/LoginSignupPage";
import AccountInfoPage from "../../support/pages/AccountInfoPage";
import { uniqueEmail } from "../../support/accounts";
import account from "../../fixtures/account.json";
import { monthNumber } from "../../support/helpers";

const { validAccount, updatedAccount } = account;
const newEmail = () => uniqueEmail("conta", validAccount.password);

describe("Conta - Gerenciamento via API + UI | AutomationExercise", () => {
  it("CONTA-01 - deve atualizar dados da conta via API e refletir a mudança no login via UI", () => {
    const email = newEmail();
    cy.createAccountViaApi(email, validAccount);
    cy.updateAccountViaApi(email, updatedAccount);

    cy.getUserByEmail(email).then((user) => {
      expect(user.name).to.eq(updatedAccount.name);
      expect(user.address1).to.eq(updatedAccount.address);
      expect(user.city).to.eq(updatedAccount.city);
      expect(user.state).to.eq(updatedAccount.state);
      expect(user.zipcode).to.eq(updatedAccount.zipcode);
    });

    LoginSignupPage.login(email, updatedAccount.password);
    LoginSignupPage.getLoggedInUser(updatedAccount.name).should("be.visible");
  });

  it("CONTA-02 - deve persistir no banco exatamente os dados preenchidos no formulário da UI", () => {
    const email = newEmail();

    LoginSignupPage.startSignup(validAccount.name, email);
    AccountInfoPage.completeRegistration(validAccount);
    AccountInfoPage.getAccountCreatedMessage().should("be.visible");

    cy.getUserByEmail(email).then((user) => {
      expect(user.name).to.eq(validAccount.name);
      expect(user.email).to.eq(email);
      expect(user.title).to.eq("Mr");
      expect(user.birth_day).to.eq(validAccount.day);
      expect(user.birth_month).to.eq(monthNumber(validAccount.month));
      expect(user.birth_year).to.eq(validAccount.year);
      expect(user.first_name).to.eq(validAccount.firstName);
      expect(user.last_name).to.eq(validAccount.lastName);
      expect(user.address1).to.eq(validAccount.address);
      expect(user.country).to.eq(validAccount.country);
      expect(user.state).to.eq(validAccount.state);
      expect(user.city).to.eq(validAccount.city);
      expect(user.zipcode).to.eq(validAccount.zipcode);
    });
  });

  it("CONTA-03 - deve redirecionar /account para a home sem expor sessão quando deslogado", () => {
    cy.visit("/account", { failOnStatusCode: false });

    cy.url().should("eq", Cypress.config("baseUrl") + "/");
    LoginSignupPage.getSignupLoginLink().should("be.visible");
    LoginSignupPage.getLogoutLink().should("not.exist");
  });
});
