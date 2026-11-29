import { Page, Locator } from "@playwright/test";
import type { AccountData } from "../support/api";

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

  async waitForForm() {
    await this.page.waitForURL(/\/signup/);
    await this.passwordInput.waitFor({ state: "visible" });
  }

  async selectTitle(title: "Mr" | "Mrs") {
    await this.waitForForm();
    const id = title === "Mr" ? "#id_gender1" : "#id_gender2";
    await this.page.locator(id).check({ force: true });
  }

  async fillPassword(password: string) {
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
    address2?: string;
    country: string;
    state: string;
    city: string;
    zipcode: string;
    mobileNumber: string;
  }) {
    await this.firstNameInput.fill(data.firstName);
    await this.lastNameInput.fill(data.lastName);
    if (data.company) await this.companyInput.fill(data.company);
    await this.addressInput.fill(data.address);
    if (data.address2) await this.address2Input.fill(data.address2);
    await this.countrySelect.selectOption(data.country);
    await this.stateInput.fill(data.state);
    await this.cityInput.fill(data.city);
    await this.zipcodeInput.fill(data.zipcode);
    await this.mobileNumberInput.fill(data.mobileNumber);
  }

  async completeRegistration(account: AccountData, overrides: Partial<AccountData> = {}) {
    const data = { ...account, ...overrides };
    await this.selectTitle("Mr");
    await this.fillPassword(data.password);
    await this.selectBirthDate(data.day, data.month, data.year);
    await this.fillAddressInfo(data);
    await this.submitAccountCreation();
  }

  async submitAccountCreation() {
    await this.createAccountButton.click();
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

  get accountInfoTitle(): Locator {
    return this.page.locator("h2.title", { hasText: /enter account information/i });
  }

  get addressInfoTitle(): Locator {
    return this.page.locator("h2.title", { hasText: /address information/i });
  }

  get nameInput(): Locator {
    return this.page.locator("[data-qa='name']");
  }

  get emailInput(): Locator {
    return this.page.locator("[data-qa='email']");
  }

  titleRadio(title: "Mr" | "Mrs"): Locator {
    return this.page.locator(title === "Mr" ? "#id_gender1" : "#id_gender2");
  }

  get newsletterCheckbox(): Locator {
    return this.page.locator("#newsletter");
  }

  get specialOffersCheckbox(): Locator {
    return this.page.locator("#optin");
  }

  field(dataQa: string): Locator {
    return this.page.locator(`[data-qa='${dataQa}']`);
  }

  async fillName(name: string) {
    await this.waitForForm();
    await this.nameInput.fill(name);
  }
}
