import LoginSignupPage from "../../support/pages/LoginSignupPage";
import { uniqueEmail } from "../../support/accounts";
import { shouldBeHtml5Invalid } from "../../support/helpers";
import account from "../../fixtures/account.json";

const { validAccount } = account;
const newEmail = () => uniqueEmail("login", validAccount.password);

describe("Login e Logout | AutomationExercise", () => {
  it("LOG-01 - deve exibir erro ao logar com credenciais inválidas", () => {
    LoginSignupPage.login(account.invalidLogin.email, account.invalidLogin.password);
    LoginSignupPage.getLoginError().should("be.visible");
  });

  it("LOG-02 - deve logar com sucesso com e-mail e senha corretos", () => {
    const email = newEmail();
    cy.createAccountViaApi(email, validAccount);

    LoginSignupPage.login(email, validAccount.password);
    LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");
  });

  it("LOG-03 - deve fazer logout e redirecionar para a página de login", () => {
    const email = newEmail();
    cy.createAccountViaApi(email, validAccount);

    LoginSignupPage.login(email, validAccount.password);
    LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");

    LoginSignupPage.logout();

    LoginSignupPage.checkOnLoginPage();
    LoginSignupPage.getLogoutLink().should("not.exist");
  });

  it("LOG-04 - deve impedir login quando a senha está vazia (validação HTML5)", () => {
    LoginSignupPage.visit();
    LoginSignupPage.fillLoginEmail("qualquer@example.com");
    LoginSignupPage.submitLogin();

    shouldBeHtml5Invalid(LoginSignupPage.getLoginPasswordField());
    LoginSignupPage.checkOnLoginPage();
  });

  it("LOG-05 - deve impedir login quando o e-mail está vazio (validação HTML5)", () => {
    LoginSignupPage.visit();
    LoginSignupPage.fillLoginPassword("algumaSenha123");
    LoginSignupPage.submitLogin();

    shouldBeHtml5Invalid(LoginSignupPage.getLoginEmailField());
    LoginSignupPage.checkOnLoginPage();
  });

  it("LOG-06 - deve impedir login com ambos os campos vazios (validação HTML5)", () => {
    LoginSignupPage.visit();
    LoginSignupPage.submitLogin();

    shouldBeHtml5Invalid(LoginSignupPage.getLoginEmailField());
    LoginSignupPage.checkOnLoginPage();
  });

  it("LOG-07 - deve exibir erro ao logar com e-mail existente e senha incorreta", () => {
    const email = newEmail();
    cy.createAccountViaApi(email, validAccount);

    LoginSignupPage.login(email, "senhaErrada123!");
    LoginSignupPage.getLoginError().should("be.visible");
  });
});
