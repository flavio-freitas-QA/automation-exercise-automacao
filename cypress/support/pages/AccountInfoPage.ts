import type { AccountData } from "../types";

// Page Object da etapa "ENTER ACCOUNT INFORMATION" (segunda etapa do cadastro).
// Formulário extenso — bom exemplo de preenchimento de formulário complexo,
// algo que o Sauce Demo não tinha.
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

  /**
   * Preenche o formulário inteiro a partir do fixture e submete.
   * Concentra o fluxo que antes estava copiado em 8 lugares nos specs.
   */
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

  // --- Exclusão de conta via UI (o fluxo em si é objeto de teste no cenário 1;
  // a limpeza de segurança fica com o afterEach global, via API) ---
  deleteAccount() {
    cy.visit("/delete_account", { failOnStatusCode: false });
  }

  getAccountDeletedMessage() {
    return cy.get("[data-qa='account-deleted']");
  }

  // --- Campos expostos para asserções de validação HTML5 ---
  getPasswordField() {
    return cy.get("[data-qa='password']");
  }

  getFirstNameField() {
    return cy.get("[data-qa='first_name']");
  }

  /** Asserta que a navegação continua na etapa de informações da conta. */
  checkOnSignupPage() {
    cy.url().should("include", "/signup");
    cy.get("[data-qa='create-account']").should("be.visible");
  }
}

export default new AccountInfoPage();
