import { Page, Locator, expect } from "@playwright/test";

export class LoginSignupPage {
  readonly page: Page;
  readonly loginEmailInput: Locator;
  readonly loginPasswordInput: Locator;
  readonly loginButton: Locator;
  readonly signupNameInput: Locator;
  readonly signupEmailInput: Locator;
  readonly signupButton: Locator;
  readonly logoutLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.loginEmailInput = page.locator("[data-qa='login-email']");
    this.loginPasswordInput = page.locator("[data-qa='login-password']");
    this.loginButton = page.locator("[data-qa='login-button']");
    this.signupNameInput = page.locator("[data-qa='signup-name']");
    this.signupEmailInput = page.locator("[data-qa='signup-email']");
    this.signupButton = page.locator("[data-qa='signup-button']");
    this.logoutLink = page.locator("a[href='/logout']");
  }

  async visit() {
    await this.page.goto("/login");
  }

  // --- Login ---
  async fillLoginEmail(email: string) {
    await this.loginEmailInput.clear();
    await this.loginEmailInput.fill(email);
  }

  async fillLoginPassword(password: string) {
    await this.loginPasswordInput.clear();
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
    return this.page.locator("text=Your email or password is incorrect!");
  }

  async checkStillOnLoginPage() {
    await this.page.waitForSelector("[data-qa='login-email'], input[type='email'], input[name*='email']", { timeout: 30000 });
  }

  // --- Signup ---
  async fillSignupName(name: string) {
    await this.signupNameInput.clear();
    await this.signupNameInput.fill(name);
  }

  async fillSignupEmail(email: string) {
    await this.signupEmailInput.clear();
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
    return this.page.locator("text=Email Address already exist!");
  }

  async startSignupWithoutEmail(name: string) {
    await this.visit();
    await this.fillSignupName(name);
    await this.submitSignup();
  }

  async startSignupWithoutName(email: string) {
    await this.visit();
    await this.fillSignupEmail(email);
    await this.submitSignup();
  }

  async startSignupWithInvalidEmail(name: string, email: string) {
    await this.visit();
    await this.fillSignupName(name);
    await this.fillSignupEmail(email);
    await this.submitSignup();
  }

  async checkOnSignupPage() {
    await this.page.waitForSelector("[data-qa='signup-email'], input[type='email'], input[name*='email']", { timeout: 30000 });
  }

  // --- Logout ---
  async logout() {
    await this.logoutLink.click();
  }

  getLoggedInUser(name: string): Locator {
    return this.page.locator(`text=Logged in as ${name}`);
  }

  getLogoutLink(): Locator {
    return this.logoutLink;
  }

  async visitAccountDetails() {
    await this.page.goto("/account");
  }
}