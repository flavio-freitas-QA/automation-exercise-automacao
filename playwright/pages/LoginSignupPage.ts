import { Page, Locator } from "@playwright/test";

export class LoginSignupPage {
  readonly page: Page;
  readonly loginEmailInput: Locator;
  readonly loginPasswordInput: Locator;
  readonly loginButton: Locator;
  readonly signupNameInput: Locator;
  readonly signupEmailInput: Locator;
  readonly signupButton: Locator;
  readonly logoutLink: Locator;
  readonly signupLoginLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.loginEmailInput = page.locator("[data-qa='login-email']");
    this.loginPasswordInput = page.locator("[data-qa='login-password']");
    this.loginButton = page.locator("[data-qa='login-button']");
    this.signupNameInput = page.locator("[data-qa='signup-name']");
    this.signupEmailInput = page.locator("[data-qa='signup-email']");
    this.signupButton = page.locator("[data-qa='signup-button']");
    this.logoutLink = page.locator("a[href='/logout']");
    this.signupLoginLink = page.locator("a[href='/login']");
  }

  async visit() {
    await this.page.goto("/login");
  }

  async fillLoginEmail(email: string) {
    await this.loginEmailInput.fill(email);
  }

  async fillLoginPassword(password: string) {
    await this.loginPasswordInput.fill(password);
  }

  async submitLogin() {
    await this.loginButton.click();
  }

  async login(email: string, password: string) {
    await this.visit();
    await this.fillLoginEmail(email);
    await this.fillLoginPassword(password);
    await this.submitLogin();
  }

  getLoginError(): Locator {
    return this.page.getByText("Your email or password is incorrect!");
  }

  async fillSignupName(name: string) {
    await this.signupNameInput.fill(name);
  }

  async fillSignupEmail(email: string) {
    await this.signupEmailInput.fill(email);
  }

  async submitSignup() {
    await this.signupButton.click();
  }

  async startSignup(name: string, email: string) {
    await this.visit();
    await this.fillSignupName(name);
    await this.fillSignupEmail(email);
    await this.submitSignup();
  }

  getSignupError(): Locator {
    return this.page.getByText("Email Address already exist!");
  }

  async logout() {
    await this.logoutLink.click();
  }

  getLoggedInUser(name: string): Locator {
    return this.page.getByText(`Logged in as ${name}`);
  }

  get loginForm(): Locator {
    return this.page.locator(".login-form");
  }

  get signupForm(): Locator {
    return this.page.locator(".signup-form");
  }

  get loginFormTitle(): Locator {
    return this.page.locator(".login-form h2");
  }

  get signupFormTitle(): Locator {
    return this.page.locator(".signup-form h2");
  }

  get navbar(): Locator {
    return this.page.locator(".shop-menu");
  }

  get navbarLoggedInAs(): Locator {
    return this.page.locator(".shop-menu a", { hasText: "Logged in as" });
  }

  get navbarSignupLoginLink(): Locator {
    return this.page.locator(".shop-menu a[href='/login']");
  }

  get navbarLogoutLink(): Locator {
    return this.page.locator(".shop-menu a[href='/logout']");
  }

  get deleteAccountLink(): Locator {
    return this.page.locator(".shop-menu a[href='/delete_account']");
  }

  async clickDeleteAccount() {
    await this.deleteAccountLink.click();
  }
}
