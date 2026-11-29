import LoginSignupPage from "../../support/pages/LoginSignupPage";
import AccountInfoPage from "../../support/pages/AccountInfoPage";
import { uniqueEmail } from "../../support/accounts";
import { shouldBeHtml5Invalid } from "../../support/helpers";
import account from "../../fixtures/account.json";

const { validAccount } = account;
const newEmail = () => uniqueEmail("cadastro", validAccount.password);

describe("Cadastro | AutomationExercise", () => {
  it("CAD-01 - deve criar uma conta com sucesso e depois excluí-la (fluxo feliz + limpeza)", () => {
    const email = newEmail();

    LoginSignupPage.startSignup(validAccount.name, email);
    AccountInfoPage.completeRegistration(validAccount);

    AccountInfoPage.getAccountCreatedMessage().should("be.visible");
    AccountInfoPage.clickContinue();
    LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");

    AccountInfoPage.deleteAccount();
    AccountInfoPage.getAccountDeletedMessage().should("be.visible");
  });

  it("CAD-02 - deve impedir cadastro com e-mail já existente", () => {
    const email = newEmail();

    cy.createAccountViaApi(email, validAccount);

    LoginSignupPage.startSignup(validAccount.name, email);
    LoginSignupPage.getSignupError().should("be.visible");
  });

  it("CAD-03 - deve impedir cadastro quando o campo nome está vazio (validação HTML5)", () => {
    LoginSignupPage.visit();
    LoginSignupPage.fillSignupEmail(newEmail());
    LoginSignupPage.submitSignup();

    shouldBeHtml5Invalid(LoginSignupPage.getSignupNameField());
    LoginSignupPage.checkOnLoginPage();
  });

  it("CAD-04 - deve impedir cadastro quando o campo e-mail está vazio (validação HTML5)", () => {
    LoginSignupPage.visit();
    LoginSignupPage.fillSignupName("Teste Nome");
    LoginSignupPage.submitSignup();

    shouldBeHtml5Invalid(LoginSignupPage.getSignupEmailField());
    LoginSignupPage.checkOnLoginPage();
  });

  it("CAD-05 - deve impedir cadastro com e-mail em formato inválido (validação HTML5)", () => {
    LoginSignupPage.visit();
    LoginSignupPage.fillSignupName("Teste Nome");
    LoginSignupPage.fillSignupEmail("email-invalido-sem-arroba");
    LoginSignupPage.submitSignup();

    shouldBeHtml5Invalid(LoginSignupPage.getSignupEmailField());
    LoginSignupPage.checkOnLoginPage();
  });

  it("CAD-06 - deve impedir cadastro com senha vazia (campo obrigatório)", () => {
    LoginSignupPage.startSignup(validAccount.name, newEmail());

    AccountInfoPage.selectTitle("Mr");
    AccountInfoPage.selectBirthDate(validAccount.day, validAccount.month, validAccount.year);
    AccountInfoPage.fillAddressInfo(validAccount);
    AccountInfoPage.submitAccountCreation();

    shouldBeHtml5Invalid(AccountInfoPage.getPasswordField());
    AccountInfoPage.checkOnSignupPage();
  });

  it("CAD-07 - deve impedir cadastro com campos de endereço obrigatórios em branco", () => {
    LoginSignupPage.startSignup(validAccount.name, newEmail());

    AccountInfoPage.selectTitle("Mr");
    AccountInfoPage.fillPassword(validAccount.password);
    AccountInfoPage.selectBirthDate(validAccount.day, validAccount.month, validAccount.year);
    AccountInfoPage.submitAccountCreation();

    shouldBeHtml5Invalid(AccountInfoPage.getFirstNameField());
    AccountInfoPage.checkOnSignupPage();
  });

  it("CAD-08 - deve permitir cadastro com telefone 'inválido' (site não valida formato)", () => {
    const email = newEmail();

    LoginSignupPage.startSignup(validAccount.name, email);
    AccountInfoPage.completeRegistration(validAccount, { mobileNumber: "abc" });

    AccountInfoPage.getAccountCreatedMessage().should("be.visible");
    AccountInfoPage.clickContinue();
    LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");
  });
});
