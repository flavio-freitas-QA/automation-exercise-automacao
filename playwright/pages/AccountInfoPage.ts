import { Page, Locator, expect } from "@playwright/test";

export class AccountInfoPage {
  readonly page: Page;
  readonly passwordInput: Locator;
  readonly daysSelect: Locator;
  readonly monthsSelect: Locator;
  readonly yearsSelect: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly companyInput: Locator;
  readonly addressInput: Locator;
  readonly address2Input: Locator;
  readonly countrySelect: Locator;
  readonly stateInput: Locator;
  readonly cityInput: Locator;
  readonly zipcodeInput: Locator;
  readonly mobileNumberInput: Locator;
  readonly createAccountButton: Locator;
  readonly accountCreatedMessage: Locator;
  readonly continueButton: Locator;
  readonly accountDeletedMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.passwordInput = page.locator("[data-qa='password']");
    this.daysSelect = page.locator("[data-qa='days']");
    this.monthsSelect = page.locator("[data-qa='months']");
    this.yearsSelect = page.locator("[data-qa='years']");
    this.firstNameInput = page.locator("[data-qa='first_name']");
    this.lastNameInput = page.locator("[data-qa='last_name']");
    this.companyInput = page.locator("[data-qa='company']");
    this.addressInput = page.locator("[data-qa='address']");
    this.address2Input = page.locator("[data-qa='address2']");
    this.countrySelect = page.locator("[data-qa='country']");
    this.stateInput = page.locator("[data-qa='state']");
    this.cityInput = page.locator("[data-qa='city']");
    this.zipcodeInput = page.locator("[data-qa='zipcode']");
    this.mobileNumberInput = page.locator("[data-qa='mobile_number']");
    this.createAccountButton = page.locator("[data-qa='create-account']");
    this.accountCreatedMessage = page.locator("[data-qa='account-created']");
    this.continueButton = page.locator("[data-qa='continue-button']");
    this.accountDeletedMessage = page.locator("[data-qa='account-deleted']");
  }

  async selectTitle(title: "Mr" | "Mrs") {
    const id = title === "Mr" ? "#id_gender1" : "#id_gender2";
    await this.page.locator(id).check({ force: true });
  }

  async fillPassword(password: string) {
    await this.passwordInput.clear();
    await this.passwordInput.fill(password);
  }

  async selectBirthDate(day: string, month: string, year: string) {
    await this.daysSelect.selectOption(day);
    await this.monthsSelect.selectOption(month);
    await this.yearsSelect.selectOption(year);
  }

  async fillAddressInfo(data: {
    firstName: string;
    lastName: string;
    company?: string;
    address: string;
    country: string;
    state: string;
    city: string;
    zipcode: string;
    mobileNumber: string;
  }) {
    await this.firstNameInput.clear();
    await this.firstNameInput.fill(data.firstName);
    await this.lastNameInput.clear();
    await this.lastNameInput.fill(data.lastName);
    if (data.company) {
      await this.companyInput.clear();
      await this.companyInput.fill(data.company);
    }
    await this.addressInput.clear();
    await this.addressInput.fill(data.address);
    await this.countrySelect.selectOption(data.country);
    await this.stateInput.clear();
    await this.stateInput.fill(data.state);
    await this.cityInput.clear();
    await this.cityInput.fill(data.city);
    await this.zipcodeInput.clear();
    await this.zipcodeInput.fill(data.zipcode);
    await this.mobileNumberInput.clear();
    await this.mobileNumberInput.fill(data.mobileNumber);
  }

  async submitAccountCreation() {
    await this.createAccountButton.click();
  }

  async submitAccountCreationForce() {
    await this.createAccountButton.click({ force: true });
  }

  getAccountCreatedMessage(): Locator {
    return this.accountCreatedMessage;
  }

  async clickContinue() {
    await this.continueButton.click();
  }

  async deleteAccount() {
    await this.page.goto("/delete_account");
  }

  getAccountDeletedMessage(): Locator {
    return this.accountDeletedMessage;
  }

  async clickContinueAfterDelete() {
    await this.continueButton.click();
  }

  getPasswordField(): Locator {
    return this.passwordInput;
  }

  getFirstNameField(): Locator {
    return this.firstNameInput;
  }

  getAddressField(): Locator {
    return this.addressInput;
  }

  getCountryField(): Locator {
    return this.countrySelect;
  }

  getStateField(): Locator {
    return this.stateInput;
  }

  getCityField(): Locator {
    return this.cityInput;
  }

  getZipcodeField(): Locator {
    return this.zipcodeInput;
  }

  getMobileNumberField(): Locator {
    return this.mobileNumberInput;
  }

  async checkStillOnSignupPage() {
    await this.page.waitForSelector("[data-qa='signup-email'], input[type='email'], input[name*='email']", { timeout: 30000 });
  }
}