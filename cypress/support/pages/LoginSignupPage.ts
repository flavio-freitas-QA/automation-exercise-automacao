// Page Object da tela unificada de Login / Signup do AutomationExercise.
// O site usa atributos data-qa como estratégia de seletor (diferente do
// data-test usado no Sauce Demo) — vale documentar essa diferença no dia 1.
class LoginSignupPage {
  visit() {
    cy.visit("/login", { failOnStatusCode: false });
  }

  // --- Bloco de login ---
  fillLoginEmail(email: string) {
    cy.get("[data-qa='login-email']").clear().type(email);
  }

  fillLoginPassword(password: string) {
    cy.get("[data-qa='login-password']").clear().type(password);
  }

  submitLogin() {
    cy.get("[data-qa='login-button']").click();
  }

  login(email: string, password: string) {
    this.visit();
    this.fillLoginEmail(email);
    this.fillLoginPassword(password);
    this.submitLogin();
  }

  getLoginError() {
    return cy.contains("Your email or password is incorrect!");
  }

  /** Verifica se o campo de email de login está inválido (HTML5 validation) */
  getLoginEmailField() {
    return cy.get("[data-qa='login-email']");
  }

  /** Verifica se o campo de senha de login está inválido (HTML5 validation) */
  getLoginPasswordField() {
    return cy.get("[data-qa='login-password']");
  }

  /** Verifica se a página atual ainda é a de login (não houve navegação) */
  checkStillOnLoginPage() {
    cy.get("body").then(($body) => {
      const hasDataQa = $body.find("[data-qa='login-email']").length;
      const hasEmailInput = $body.find("input[type='email'], input[name*='email']").length;
      expect(hasDataQa || hasEmailInput, "login page presence").to.be.ok;
    });
  }

  // --- Bloco de signup (etapa 1: nome + email) ---
  fillSignupName(name: string) {
    cy.get("[data-qa='signup-name']").clear().type(name);
  }

  fillSignupEmail(email: string) {
    cy.get("[data-qa='signup-email']").clear().type(email);
  }

  submitSignup() {
    cy.get("[data-qa='signup-button']").click();
  }

  startSignup(name: string, email: string) {
    this.visit();
    this.fillSignupName(name);
    this.fillSignupEmail(email);
    this.submitSignup();
  }

  getSignupError() {
    return cy.contains("Email Address already exist!");
  }

  /** Preenche apenas o nome e submete o signup (para testar validação de email) */
  startSignupWithoutEmail(name: string) {
    this.visit();
    this.fillSignupName(name);
    this.submitSignup();
  }

  /** Preenche apenas o email e submete o signup (para testar validação de nome) */
  startSignupWithoutName(email: string) {
    this.visit();
    this.fillSignupEmail(email);
    this.submitSignup();
  }

  /** Preenche nome e email inválido e submete (para testar validação de formato) */
  startSignupWithInvalidEmail(name: string, email: string) {
    this.visit();
    this.fillSignupName(name);
    this.fillSignupEmail(email);
    this.submitSignup();
  }

  /** Verifica se o campo de nome do signup está inválido */
  getSignupNameField() {
    return cy.get("[data-qa='signup-name']");
  }

  /** Verifica se o campo de email do signup está inválido */
  getSignupEmailField() {
    return cy.get("[data-qa='signup-email']");
  }

  /** Verifica se a página de signup (/signup) está visível (após startSignup bem-sucedido) */
  checkOnSignupPage() {
    cy.url().should("include", "/signup");
  }

  // --- Logout ---
  logout() {
    cy.get("a[href='/logout']").click();
  }

  getLoggedInUser(name: string) {
    return cy.contains(`Logged in as ${name}`);
  }

  getLogoutLink() {
    return cy.get("a[href='/logout']");
  }

  // --- Navegação pós-login ---
  visitAccountDetails() {
    cy.visit("/account");
  }
}

export default new LoginSignupPage();