// Page Object da tela unificada de Login / Signup do AutomationExercise.
// O site usa atributos data-qa como estratégia de seletor (diferente do
// data-test usado no Sauce Demo) — vale documentar essa diferença no dia 1.
class LoginSignupPage {
  visit() {
    cy.visit("/login");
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
}

export default new LoginSignupPage();
