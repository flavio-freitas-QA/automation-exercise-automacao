// Page Object da tela unificada de Login / Signup do AutomationExercise.
// O site usa atributos data-qa como estratégia de seletor (diferente do
// data-test usado no Sauce Demo).
class LoginSignupPage {
  visit() {
    cy.visit("/login", { failOnStatusCode: false });
  }

  // --- Login ---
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

  getLoginEmailField() {
    return cy.get("[data-qa='login-email']");
  }

  getLoginPasswordField() {
    return cy.get("[data-qa='login-password']");
  }

  /** Asserta que a navegação continua na página de login (submit bloqueado). */
  checkOnLoginPage() {
    cy.url().should("include", "/login");
    cy.get("[data-qa='login-button']").should("be.visible");
  }

  // --- Signup (etapa 1: nome + e-mail) ---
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

  getSignupNameField() {
    return cy.get("[data-qa='signup-name']");
  }

  getSignupEmailField() {
    return cy.get("[data-qa='signup-email']");
  }

  // --- Sessão ---
  logout() {
    cy.get("a[href='/logout']").click();
  }

  getLoggedInUser(name: string) {
    return cy.contains(`Logged in as ${name}`);
  }

  getLogoutLink() {
    return cy.get("a[href='/logout']");
  }

  getSignupLoginLink() {
    return cy.get("a[href='/login']");
  }
}

export default new LoginSignupPage();
