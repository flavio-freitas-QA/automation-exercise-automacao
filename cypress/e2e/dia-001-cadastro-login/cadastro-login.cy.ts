import LoginSignupPage from "../../support/pages/LoginSignupPage";
import AccountInfoPage from "../../support/pages/AccountInfoPage";
import { uniqueEmail } from "../../support/accounts";
import { shouldBeHtml5Invalid } from "../../support/helpers";
import account from "../../fixtures/account.json";

// Contas criadas com uniqueEmail() são excluídas automaticamente via API no
// afterEach global (cypress/support/e2e.ts), mesmo quando o teste falha.
const { validAccount } = account;
const newEmail = () => uniqueEmail("cadastro", validAccount.password);

describe("Day 001 - Cadastro e Login | AutomationExercise", () => {
  // ==========================================================================
  // SCENARIO 1: Cadastro completo com sucesso + exclusão de conta via UI
  // ==========================================================================
  it("1 - deve criar uma conta com sucesso e depois excluí-la (fluxo feliz + limpeza)", () => {
    const email = newEmail();

    LoginSignupPage.startSignup(validAccount.name, email);
    AccountInfoPage.completeRegistration(validAccount);

    AccountInfoPage.getAccountCreatedMessage().should("be.visible");
    AccountInfoPage.clickContinue();
    LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");

    // A exclusão via UI é objeto deste cenário (não apenas limpeza)
    AccountInfoPage.deleteAccount();
    AccountInfoPage.getAccountDeletedMessage().should("be.visible");
  });

  // ==========================================================================
  // SCENARIO 2: Bloqueio de cadastro com e-mail já existente
  // ==========================================================================
  it("2 - deve impedir cadastro com e-mail já existente", () => {
    const email = newEmail();

    // A conta pré-existente é pré-condição, não objeto do teste → nasce via API
    cy.createAccountViaApi(email, validAccount);

    LoginSignupPage.startSignup(validAccount.name, email);
    LoginSignupPage.getSignupError().should("be.visible");
  });

  // ==========================================================================
  // SCENARIO 3: Login com credenciais inválidas
  // ==========================================================================
  it("3 - deve exibir erro ao logar com credenciais inválidas", () => {
    LoginSignupPage.login(account.invalidLogin.email, account.invalidLogin.password);
    LoginSignupPage.getLoginError().should("be.visible");
  });

  // ==========================================================================
  // SCENARIO 6: Cadastro sem preencher nome (campo obrigatório)
  // ==========================================================================
  it("6 - deve impedir cadastro quando o campo nome está vazio (HTML5 validation)", () => {
    LoginSignupPage.visit();
    LoginSignupPage.fillSignupEmail(newEmail());
    LoginSignupPage.submitSignup();

    shouldBeHtml5Invalid(LoginSignupPage.getSignupNameField());
    LoginSignupPage.checkOnLoginPage();
  });

  // ==========================================================================
  // SCENARIO 7: Cadastro sem preencher e-mail (campo obrigatório)
  // ==========================================================================
  it("7 - deve impedir cadastro quando o campo e-mail está vazio (HTML5 validation)", () => {
    LoginSignupPage.visit();
    LoginSignupPage.fillSignupName("Teste Nome");
    LoginSignupPage.submitSignup();

    shouldBeHtml5Invalid(LoginSignupPage.getSignupEmailField());
    LoginSignupPage.checkOnLoginPage();
  });

  // ==========================================================================
  // SCENARIO 8: Cadastro com e-mail em formato inválido
  // ==========================================================================
  it("8 - deve impedir cadastro com e-mail em formato inválido", () => {
    LoginSignupPage.visit();
    LoginSignupPage.fillSignupName("Teste Nome");
    LoginSignupPage.fillSignupEmail("email-invalido-sem-arroba");
    LoginSignupPage.submitSignup();

    // type="email" → o browser marca o campo como inválido
    shouldBeHtml5Invalid(LoginSignupPage.getSignupEmailField());
    LoginSignupPage.checkOnLoginPage();
  });

  // ==========================================================================
  // SCENARIO 9: Cadastro com senha vazia (campo obrigatório)
  // ==========================================================================
  it("9 - deve impedir cadastro com senha vazia (campo obrigatório)", () => {
    LoginSignupPage.startSignup(validAccount.name, newEmail());

    // Preenche tudo, menos a senha
    AccountInfoPage.selectTitle("Mr");
    AccountInfoPage.selectBirthDate(validAccount.day, validAccount.month, validAccount.year);
    AccountInfoPage.fillAddressInfo(validAccount);
    AccountInfoPage.submitAccountCreation();

    shouldBeHtml5Invalid(AccountInfoPage.getPasswordField());
    AccountInfoPage.checkOnSignupPage();
  });

  // ==========================================================================
  // SCENARIO 10: Cadastro deixando campos de endereço obrigatórios em branco
  // ==========================================================================
  it("10 - deve impedir cadastro com campos de endereço obrigatórios em branco", () => {
    LoginSignupPage.startSignup(validAccount.name, newEmail());

    // Preenche apenas título, senha e data — endereço fica em branco
    AccountInfoPage.selectTitle("Mr");
    AccountInfoPage.fillPassword(validAccount.password);
    AccountInfoPage.selectBirthDate(validAccount.day, validAccount.month, validAccount.year);
    AccountInfoPage.submitAccountCreation();

    // O browser bloqueia no primeiro campo obrigatório vazio (first name)
    shouldBeHtml5Invalid(AccountInfoPage.getFirstNameField());
    AccountInfoPage.checkOnSignupPage();
  });

  // ==========================================================================
  // SCENARIO 11: Cadastro com número de telefone em formato inválido
  // ==========================================================================
  it("11 - deve permitir cadastro com telefone 'inválido' (site não valida formato)", () => {
    const email = newEmail();

    // O site só exige o campo preenchido; não valida formato de telefone.
    // O teste documenta esse comportamento: cadastro conclui mesmo com letras.
    LoginSignupPage.startSignup(validAccount.name, email);
    AccountInfoPage.completeRegistration(validAccount, { mobileNumber: "abc" });

    AccountInfoPage.getAccountCreatedMessage().should("be.visible");
    AccountInfoPage.clickContinue();
    LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");
  });
});
