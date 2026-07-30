import { Page, Locator, expect } from "@playwright/test";

export class AccountPage {
  readonly page: Page;
  readonly logoutLink: Locator;
  readonly deleteAccountLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.logoutLink = page.locator("a[href='/logout']");
    this.deleteAccountLink = page.locator("a[href='/delete_account']");
  }

  async visit() {
    await this.page.goto("/account");
  }

  async checkOnAccountPage() {
    await this.page.waitForSelector("a[href='/logout']", { timeout: 30000 });
  }

  getLoggedInUserName(name: string): Locator {
    return this.page.locator(`text=Logged in as ${name}`);
  }

  getLogoutLink(): Locator {
    return this.logoutLink;
  }

  getDeleteAccountLink(): Locator {
    return this.deleteAccountLink;
  }

  async visitAccountUpdate() {
    await this.page.goto("/account/edit");
  }

  async checkOnAccountUpdatePage() {
    await this.page.waitForSelector("[data-qa='update-account']", { timeout: 30000 });
  }

  async fillAccountUpdate(data: {
    name?: string;
    password?: string;
    firstName?: string;
    lastName?: string;
    address?: string;
    country?: string;
    state?: string;
    city?: string;
    zipcode?: string;
    mobileNumber?: string;
  }) {
    if (data.name) {
      const nameInput = this.page.locator("[data-qa='signup-name']");
      await nameInput.clear();
      await nameInput.fill(data.name);
    }
    if (data.password) {
      const passwordInput = this.page.locator("[data-qa='password']");
      await passwordInput.clear();
      await passwordInput.fill(data.password);
    }
    if (data.firstName) {
      const firstNameInput = this.page.locator("[data-qa='first_name']");
      await firstNameInput.clear();
      await firstNameInput.fill(data.firstName);
    }
    if (data.lastName) {
      const lastNameInput = this.page.locator("[data-qa='last_name']");
      await lastNameInput.clear();
      await lastNameInput.fill(data.lastName);
    }
    if (data.address) {
      const addressInput = this.page.locator("[data-qa='address']");
      await addressInput.clear();
      await addressInput.fill(data.address);
    }
    if (data.country) {
      const countrySelect = this.page.locator("[data-qa='country']");
      await countrySelect.selectOption(data.country);
    }
    if (data.state) {
      const stateInput = this.page.locator("[data-qa='state']");
      await stateInput.clear();
      await stateInput.fill(data.state);
    }
    if (data.city) {
      const cityInput = this.page.locator("[data-qa='city']");
      await cityInput.clear();
      await cityInput.fill(data.city);
    }
    if (data.zipcode) {
      const zipcodeInput = this.page.locator("[data-qa='zipcode']");
      await zipcodeInput.clear();
      await zipcodeInput.fill(data.zipcode);
    }
    if (data.mobileNumber) {
      const mobileNumberInput = this.page.locator("[data-qa='mobile_number']");
      await mobileNumberInput.clear();
      await mobileNumberInput.fill(data.mobileNumber);
    }
  }

  async submitAccountUpdate() {
    const updateButton = this.page.locator("[data-qa='update-account']");
    await updateButton.click();
  }

  getAccountUpdatedMessage(): Locator {
    return this.page.locator("text=Account Updated!");
  }

  async checkRedirectedToLogin() {
    await this.page.waitForSelector("[data-qa='login-email'], input[type='email'], input[name*='email']", { timeout: 30000 });
  }
}