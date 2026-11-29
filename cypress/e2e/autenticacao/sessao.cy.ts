import LoginSignupPage from "../../support/pages/LoginSignupPage";
import { uniqueEmail } from "../../support/accounts";
import { textOfLength } from "../../support/autenticacao";
import account from "../../fixtures/account.json";
import auth from "../../fixtures/autenticacao.json";

const { validAccount } = account;
const newEmail = (password = validAccount.password) => uniqueEmail("login.sessao", password);
const HOME_URL = () => Cypress.config("baseUrl") + "/";

function loginAsNewAccount() {
  const email = newEmail();
  cy.createAccountViaApi(email, validAccount);
  LoginSignupPage.login(email, validAccount.password);
  LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");
  return email;
}

describe("Login e Sessão | AutomationExercise", () => {
  it("LOG-08 - [BUG CONHECIDO] deve recusar login com o e-mail cadastrado digitado em maiúsculas", () => {
    const email = newEmail();
    cy.createAccountViaApi(email, validAccount);

    LoginSignupPage.login(email.toUpperCase(), validAccount.password);

    LoginSignupPage.getLoginError().should("be.visible");
    LoginSignupPage.getNavbarLogoutLink().should("not.exist");
  });

  it("LOG-09 - deve logar com espaços nas bordas do e-mail, aparados pelo input type=email do browser", () => {
    const email = newEmail();
    cy.createAccountViaApi(email, validAccount);

    LoginSignupPage.visit();
    LoginSignupPage.fillLoginEmail(`  ${email}  `);
    LoginSignupPage.getLoginEmailField().should("have.value", email);
    LoginSignupPage.fillLoginPassword(validAccount.password);
    LoginSignupPage.submitLogin();

    LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");
  });

  it("LOG-10 - deve recusar login com a senha em caixa diferente (senha case-sensitive)", () => {
    const email = newEmail();
    const wrongCase = validAccount.password.toLowerCase();
    expect(wrongCase, "a variante precisa diferir da senha real").not.to.eq(validAccount.password);
    cy.createAccountViaApi(email, validAccount);

    LoginSignupPage.login(email, wrongCase);

    LoginSignupPage.getLoginError().should("be.visible");
  });

  it("LOG-11 - deve recusar login com espaço extra no fim da senha (senha não é aparada)", () => {
    const email = newEmail();
    cy.createAccountViaApi(email, validAccount);

    LoginSignupPage.login(email, `${validAccount.password} `);

    LoginSignupPage.getLoginError().should("be.visible");
  });

  it("LOG-12 - deve manter a sessão após recarregar a página", () => {
    loginAsNewAccount();

    cy.reload();

    LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");
    LoginSignupPage.getNavbarLogoutLink().should("be.visible");
  });

  it("LOG-13 - deve compartilhar a sessão com uma nova aba do mesmo navegador", () => {
    loginAsNewAccount();

    cy.getCookie("sessionid").then((cookie) => {
      expect(cookie, "cookie de sessão").not.to.be.null;
      expect(cookie!.httpOnly, "sessionid httpOnly").to.be.true;
      expect(cookie!.expiry, "sessionid persistente (com expiração)").to.be.a("number");
    });
    cy.request("/").its("body").should("include", `Logged in as <b>${validAccount.name}</b>`);
  });

  it("LOG-14 - deve redirecionar /login para a home quando o usuário já está logado", () => {
    loginAsNewAccount();

    cy.visit("/login");

    cy.url().should("eq", HOME_URL());
    cy.get("[data-qa='login-button']").should("not.exist");
    LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");
  });

  it("LOG-15 - deve alternar a navbar entre Signup / Login (visitante) e Logout + Delete Account (logado)", () => {
    cy.visit("/");
    LoginSignupPage.getNavbarSignupLoginLink().should("be.visible");
    LoginSignupPage.getNavbarLogoutLink().should("not.exist");
    LoginSignupPage.getDeleteAccountLink().should("not.exist");
    LoginSignupPage.getNavbar().should("not.contain.text", "Logged in as");

    loginAsNewAccount();

    LoginSignupPage.getNavbarLogoutLink().should("be.visible");
    LoginSignupPage.getDeleteAccountLink().should("be.visible");
    LoginSignupPage.getNavbarLoggedInAs().should("contain.text", `Logged in as ${validAccount.name}`);
    LoginSignupPage.getNavbarSignupLoginLink().should("not.exist");
  });

  it("LOG-16 - deve encerrar a sessão no servidor no logout (voltar no histórico não restaura o login)", () => {
    loginAsNewAccount();
    cy.visit("/products");

    LoginSignupPage.logout();
    LoginSignupPage.checkOnLoginPage();

    cy.go("back");
    cy.url().should("include", "/products");
    cy.reload();
    LoginSignupPage.getNavbarLogoutLink().should("not.exist");
    LoginSignupPage.getNavbarSignupLoginLink().should("be.visible");
    cy.request("/").its("body").should("not.include", "Logged in as");
  });

  it("LOG-17 - [BUG CONHECIDO] deve responder erro 500 do Django com DEBUG exposto ao acessar /logout deslogado", () => {
    cy.request({ url: "/logout", failOnStatusCode: false }).then((response) => {
      expect(response.status).to.eq(500);
      expect(response.body).to.include("KeyError");
      expect(response.body).to.include("user_id");
      expect(response.body).to.include("DEBUG = True");
    });
  });

  it("LOG-18 - deve logar com senha longa de 200 caracteres", () => {
    const password = textOfLength(auth.longPasswordLength, "x");
    const email = newEmail(password);
    cy.createAccountViaApi(email, { ...validAccount, password });

    LoginSignupPage.loginWithLiteralText(email, password);

    LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");
  });

  it("LOG-19 - deve trocar de conta após logout sem vazar o nome da sessão anterior", () => {
    const emailB = newEmail();
    cy.createAccountViaApi(emailB, { ...validAccount, name: auth.secondAccountName });
    loginAsNewAccount();

    LoginSignupPage.logout();
    LoginSignupPage.login(emailB, validAccount.password);

    LoginSignupPage.getLoggedInUser(auth.secondAccountName).should("be.visible");
    cy.contains(`Logged in as ${validAccount.name}`).should("not.exist");
  });

  it("LOG-20 - [BUG CONHECIDO] deve exibir /signup com navbar de visitante mesmo com a sessão ativa", () => {
    loginAsNewAccount();

    cy.visit("/signup");
    cy.get("[data-qa='login-button']").should("be.visible");
    LoginSignupPage.getNavbarLogoutLink().should("not.exist");
    LoginSignupPage.getNavbarSignupLoginLink().should("be.visible");

    cy.visit("/");
    LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");
  });

  it("LOG-21 - [BUG CONHECIDO] deve devolver a senha digitada em texto puro no HTML após login inválido", () => {
    cy.intercept("POST", "/login").as("loginPost");

    LoginSignupPage.login(account.invalidLogin.email, auth.echoedPassword);

    cy.wait("@loginPost").its("response.body").should("include", `value="${auth.echoedPassword}"`);
    LoginSignupPage.getLoginError().should("be.visible");
    LoginSignupPage.getLoginPasswordField().should("have.value", auth.echoedPassword);
  });

  it("LOG-22 - deve exibir o erro de credenciais dentro do bloco de login, sem afetar o bloco de signup", () => {
    LoginSignupPage.login(account.invalidLogin.email, account.invalidLogin.password);

    LoginSignupPage.getLoginForm().should("contain.text", "Your email or password is incorrect!");
    LoginSignupPage.getSignupForm().should("not.contain.text", "Your email or password is incorrect!");
    LoginSignupPage.getLoginEmailField().should("have.value", account.invalidLogin.email);
    LoginSignupPage.getSignupNameField().should("have.value", "");
  });
});
