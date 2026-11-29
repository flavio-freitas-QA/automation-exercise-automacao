import type { AccountData } from "../types";

class AccountInfoPage {
  selectTitle(title: "Mr" | "Mrs") {
    cy.get(`#id_gender${title === "Mr" ? 1 : 2}`).check({ force: true });
  }

  fillPassword(password: string) {
    cy.get("[data-qa='password']").clear().type(password);
  }

  selectBirthDate(day: string, month: string, year: string) {
    cy.get("[data-qa='days']").select(day);
    cy.get("[data-qa='months']").select(month);
    cy.get("[data-qa='years']").select(year);
  }

  fillAddressInfo(data: {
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
    cy.get("[data-qa='first_name']").clear().type(data.firstName);
    cy.get("[data-qa='last_name']").clear().type(data.lastName);
    if (data.company) cy.get("[data-qa='company']").clear().type(data.company);
    cy.get("[data-qa='address']").clear().type(data.address);
    if (data.address2) cy.get("[data-qa='address2']").clear().type(data.address2);
    cy.get("[data-qa='country']").select(data.country);
    cy.get("[data-qa='state']").clear().type(data.state);
    cy.get("[data-qa='city']").clear().type(data.city);
    cy.get("[data-qa='zipcode']").clear().type(data.zipcode);
    cy.get("[data-qa='mobile_number']").clear().type(data.mobileNumber);
  }

  completeRegistration(account: AccountData, overrides: Partial<AccountData> = {}) {
    const data = { ...account, ...overrides };
    this.selectTitle("Mr");
    this.fillPassword(data.password);
    this.selectBirthDate(data.day, data.month, data.year);
    this.fillAddressInfo(data);
    this.submitAccountCreation();
  }

  submitAccountCreation() {
    cy.get("[data-qa='create-account']").click();
  }

  getAccountCreatedMessage() {
    return cy.get("[data-qa='account-created']");
  }

  clickContinue() {
    cy.get("[data-qa='continue-button']").click();
  }

  deleteAccount() {
    cy.visit("/delete_account", { failOnStatusCode: false });
  }

  getAccountDeletedMessage() {
    return cy.get("[data-qa='account-deleted']");
  }

  getPasswordField() {
    return cy.get("[data-qa='password']");
  }

  getFirstNameField() {
    return cy.get("[data-qa='first_name']");
  }

  checkOnSignupPage() {
    cy.url().should("include", "/signup");
    cy.get("[data-qa='create-account']").should("be.visible");
  }

  getAccountInfoTitle() {
    return cy.contains("h2.title", /enter account information/i);
  }

  getAddressInfoTitle() {
    return cy.contains("h2.title", /address information/i);
  }

  getNameField() {
    return cy.get("[data-qa='name']");
  }

  getEmailField() {
    return cy.get("[data-qa='email']");
  }

  fillName(name: string) {
    cy.get("[data-qa='name']").clear().type(name);
  }

  getTitleRadio(title: "Mr" | "Mrs") {
    return cy.get(`#id_gender${title === "Mr" ? 1 : 2}`);
  }

  checkNewsletter() {
    cy.get("#newsletter").check();
  }

  checkSpecialOffers() {
    cy.get("#optin").check();
  }

  getDaysSelect() {
    return cy.get("[data-qa='days']");
  }

  getMonthsSelect() {
    return cy.get("[data-qa='months']");
  }

  getYearsSelect() {
    return cy.get("[data-qa='years']");
  }

  getCountrySelect() {
    return cy.get("[data-qa='country']");
  }

  getField(dataQa: string) {
    return cy.get(`[data-qa='${dataQa}']`);
  }

  fillFieldLiteral(dataQa: string, value: string) {
    cy.get(`[data-qa='${dataQa}']`)
      .clear()
      .type(value, { parseSpecialCharSequences: false, delay: 0 });
  }
}

export default new AccountInfoPage();
