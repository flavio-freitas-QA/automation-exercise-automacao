import LoginSignupPage from "../../support/pages/LoginSignupPage";
import { uniqueEmail } from "../../support/accounts";
import { shouldBeHtml5Invalid } from "../../support/helpers";
import account from "../../fixtures/account.json";

// Nestes cenários o cadastro é só pré-condição — a conta nasce via API
// (cy.createAccountViaApi) e é excluída no afterEach global, via API.
const { validAccount } = account;
const newEmail = () => uniqueEmail("login", validAccount.password);

describe("Login - Cenários Específicos | AutomationExercise", () => {
  // ==========================================================================
  // SCENARIO 4: Login com e-mail e senha corretos (fluxo feliz isolado)
  // ==========================================================================
  it("4 - deve logar com sucesso com e-mail e senha corretos", () => {
    const email = newEmail();
    cy.createAccountViaApi(email, validAccount);

    LoginSignupPage.login(email, validAccount.password);
    LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");
  });

  // ==========================================================================
  // SCENARIO 5: Logout do usuário
  // ==========================================================================
  it("5 - deve fazer logout e redirecionar para a página de login", () => {
    const email = newEmail();
    cy.createAccountViaApi(email, validAccount);

    LoginSignupPage.login(email, validAccount.password);
    LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");

    LoginSignupPage.logout();

    LoginSignupPage.checkOnLoginPage();
    LoginSignupPage.getLogoutLink().should("not.exist");
  });

  // ==========================================================================
  // SCENARIO 12: Login com e-mail válido mas sem senha
  // ==========================================================================
  it("12 - deve impedir login quando a senha está vazia (HTML5 validation)", () => {
    LoginSignupPage.visit();
    LoginSignupPage.fillLoginEmail("qualquer@example.com");
    LoginSignupPage.submitLogin();

    shouldBeHtml5Invalid(LoginSignupPage.getLoginPasswordField());
    LoginSignupPage.checkOnLoginPage();
  });

  // ==========================================================================
  // SCENARIO 13: Login com senha válida mas sem e-mail
  // ==========================================================================
  it("13 - deve impedir login quando o e-mail está vazio (HTML5 validation)", () => {
    LoginSignupPage.visit();
    LoginSignupPage.fillLoginPassword("algumaSenha123");
    LoginSignupPage.submitLogin();

    shouldBeHtml5Invalid(LoginSignupPage.getLoginEmailField());
    LoginSignupPage.checkOnLoginPage();
  });

  // ==========================================================================
  // SCENARIO 14: Login deixando os dois campos em branco
  // ==========================================================================
  it("14 - deve impedir login com ambos os campos vazios (HTML5 validation)", () => {
    LoginSignupPage.visit();
    LoginSignupPage.submitLogin();

    shouldBeHtml5Invalid(LoginSignupPage.getLoginEmailField());
    LoginSignupPage.checkOnLoginPage();
  });

  // ==========================================================================
  // SCENARIO 15: Login com e-mail existente mas senha incorreta
  // ==========================================================================
  it("15 - deve exibir erro ao logar com e-mail existente e senha incorreta", () => {
    const email = newEmail();
    cy.createAccountViaApi(email, validAccount);

    LoginSignupPage.login(email, "senhaErrada123!");
    LoginSignupPage.getLoginError().should("be.visible");
  });
});
