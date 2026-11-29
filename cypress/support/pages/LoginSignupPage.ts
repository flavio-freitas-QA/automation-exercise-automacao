class LoginSignupPage {
  visit() {
    cy.visit("/login", { failOnStatusCode: false });
  }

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

  checkOnLoginPage() {
    cy.url().should("include", "/login");
    cy.get("[data-qa='login-button']").should("be.visible");
  }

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

  loginWithLiteralText(email: string, password: string) {
    this.visit();
    cy.get("[data-qa='login-email']").clear().type(email, { parseSpecialCharSequences: false });
    cy.get("[data-qa='login-password']")
      .clear()
      .type(password, { parseSpecialCharSequences: false, delay: 0 });
    this.submitLogin();
  }

  startSignupWithLiteralName(name: string, email: string) {
    this.visit();
    cy.get("[data-qa='signup-name']").clear().type(name, { parseSpecialCharSequences: false, delay: 0 });
    this.fillSignupEmail(email);
    this.submitSignup();
  }

  getLoginForm() {
    return cy.get(".login-form");
  }

  getSignupForm() {
    return cy.get(".signup-form");
  }

  getLoginFormTitle() {
    return cy.get(".login-form h2");
  }

  getSignupFormTitle() {
    return cy.get(".signup-form h2");
  }

  getNavbar() {
    return cy.get(".shop-menu");
  }

  getNavbarLoggedInAs() {
    return cy.get(".shop-menu").contains("a", "Logged in as");
  }

  getNavbarSignupLoginLink() {
    return cy.get(".shop-menu a[href='/login']");
  }

  getNavbarLogoutLink() {
    return cy.get(".shop-menu a[href='/logout']");
  }

  getDeleteAccountLink() {
    return cy.get(".shop-menu a[href='/delete_account']");
  }

  clickDeleteAccount() {
    this.getDeleteAccountLink().click();
  }

  clickSignupLoginLink() {
    this.getNavbarSignupLoginLink().click();
  }
}

export default new LoginSignupPage();
