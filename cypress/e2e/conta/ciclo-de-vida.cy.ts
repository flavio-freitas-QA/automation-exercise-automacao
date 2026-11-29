import LoginSignupPage from "../../support/pages/LoginSignupPage";
import AccountInfoPage from "../../support/pages/AccountInfoPage";
import { uniqueEmail } from "../../support/accounts";
import { getUserDetailRaw, updateAccountRaw, deleteAccountRaw } from "../../support/autenticacao";
import account from "../../fixtures/account.json";
import auth from "../../fixtures/autenticacao.json";

const { validAccount } = account;
const newEmail = () => uniqueEmail("conta.ciclo", validAccount.password);
const HOME_URL = () => Cypress.config("baseUrl") + "/";
const ACCOUNT_DELETED = /account deleted!/i;

function loginAsNewAccount(name = validAccount.name) {
  const email = newEmail();
  cy.createAccountViaApi(email, { ...validAccount, name });
  LoginSignupPage.login(email, validAccount.password);
  LoginSignupPage.getLoggedInUser(name).should("be.visible");
  return email;
}

function deleteViaUi() {
  LoginSignupPage.clickDeleteAccount();
  AccountInfoPage.getAccountDeletedMessage().should("be.visible").invoke("text").should("match", ACCOUNT_DELETED);
}

describe("Conta: Ciclo de Vida | AutomationExercise", () => {
  it("CONTA-04 - deve excluir a conta pela UI e recusar o login posterior com Your email or password is incorrect!", () => {
    const email = loginAsNewAccount();

    deleteViaUi();
    LoginSignupPage.login(email, validAccount.password);

    LoginSignupPage.getLoginError().should("be.visible");
    LoginSignupPage.getNavbarLogoutLink().should("not.exist");
  });

  it("CONTA-05 - deve excluir a conta pela UI e a API confirmar que ela não existe mais (404)", () => {
    const email = loginAsNewAccount();

    deleteViaUi();

    getUserDetailRaw(email).then((body) => {
      expect(body.responseCode).to.eq(404);
      expect(body.message).to.eq(auth.messages.accountNotFound);
    });
  });

  it("CONTA-06 - deve encerrar a sessão já na página ACCOUNT DELETED! e o Continue levar à home como visitante", () => {
    loginAsNewAccount();

    deleteViaUi();
    LoginSignupPage.getNavbarLogoutLink().should("not.exist");
    LoginSignupPage.getNavbarSignupLoginLink().should("be.visible");

    AccountInfoPage.clickContinue();
    cy.url().should("eq", HOME_URL());
    LoginSignupPage.getNavbar().should("not.contain.text", "Logged in as");
  });

  it("CONTA-07 - deve recusar updateAccount com senha diferente da atual e manter o login com a senha original", () => {
    const email = newEmail();
    cy.createAccountViaApi(email, validAccount);

    updateAccountRaw(email, { ...validAccount, password: auth.rejectedNewPassword }).then((body) => {
      expect(body.responseCode).to.eq(404);
      expect(body.message).to.eq(auth.messages.updateAccountNotFound);
    });

    LoginSignupPage.login(email, auth.rejectedNewPassword);
    LoginSignupPage.getLoginError().should("be.visible");
    LoginSignupPage.login(email, validAccount.password);
    LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");
  });

  it("CONTA-08 - deve refletir na navbar da sessão ativa o nome atualizado via API, sem novo login", () => {
    const email = loginAsNewAccount();

    cy.updateAccountViaApi(email, { ...validAccount, name: auth.renamedViaApi });
    cy.reload();

    LoginSignupPage.getLoggedInUser(auth.renamedViaApi).should("be.visible");
    cy.contains(`Logged in as ${validAccount.name}`).should("not.exist");
  });

  it("CONTA-09 - deve invalidar a sessão ativa quando a conta é excluída via API em paralelo", () => {
    const email = loginAsNewAccount();

    deleteAccountRaw(email, validAccount.password).its("responseCode").should("eq", 200);
    cy.reload();

    LoginSignupPage.getNavbarLogoutLink().should("not.exist");
    LoginSignupPage.getNavbarSignupLoginLink().should("be.visible");
    LoginSignupPage.getNavbar().should("not.contain.text", "Logged in as");
  });

  it("CONTA-10 - deve redirecionar /account para a home mantendo a sessão quando logado", () => {
    loginAsNewAccount();

    cy.visit("/account");

    cy.url().should("eq", HOME_URL());
    LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");
  });

  it("CONTA-11 - [BUG CONHECIDO] deve renderizar ACCOUNT DELETED! em /delete_account mesmo sem sessão", () => {
    cy.request("/delete_account").its("status").should("eq", 200);
    cy.visit("/delete_account");

    AccountInfoPage.getAccountDeletedMessage().should("be.visible").invoke("text").should("match", ACCOUNT_DELETED);
    LoginSignupPage.getNavbarSignupLoginLink().should("be.visible");
  });

  it("CONTA-12 - deve excluir apenas a conta logada, preservando outra conta existente", () => {
    const otherEmail = newEmail();
    cy.createAccountViaApi(otherEmail, { ...validAccount, name: auth.secondAccountName });
    const email = loginAsNewAccount();

    deleteViaUi();

    getUserDetailRaw(email).its("responseCode").should("eq", 404);
    cy.getUserByEmail(otherEmail).its("name").should("eq", auth.secondAccountName);
  });

  it("CONTA-13 - deve permitir recadastrar o mesmo e-mail depois de excluir a conta pela UI", () => {
    const email = loginAsNewAccount();
    deleteViaUi();

    LoginSignupPage.startSignup(validAccount.name, email);

    LoginSignupPage.getSignupError().should("not.exist");
    AccountInfoPage.getEmailField().should("have.value", email);
    AccountInfoPage.completeRegistration(validAccount);
    AccountInfoPage.getAccountCreatedMessage().should("be.visible");
    cy.getUserByEmail(email).its("email").should("eq", email);
  });
});
