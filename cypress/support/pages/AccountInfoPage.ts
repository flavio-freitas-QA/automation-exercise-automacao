// Page Object da etapa "ENTER ACCOUNT INFORMATION" (segunda etapa do cadastro).
// Formulário extenso — bom exemplo de preenchimento de formulário complexo
// pra portfólio, algo que o Sauce Demo não tinha.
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
    country: string;
    state: string;
    city: string;
    zipcode: string;
    mobileNumber: string;
  }) {
    cy.get("[data-qa='first_name']").clear().type(data.firstName);
    cy.get("[data-qa='last_name']").clear().type(data.lastName);
    if (data.company) cy.get("[data-qa='company']").type(data.company);
    cy.get("[data-qa='address']").clear().type(data.address);
    cy.get("[data-qa='country']").select(data.country);
    cy.get("[data-qa='state']").clear().type(data.state);
    cy.get("[data-qa='city']").clear().type(data.city);
    cy.get("[data-qa='zipcode']").clear().type(data.zipcode);
    cy.get("[data-qa='mobile_number']").clear().type(data.mobileNumber);
  }

  /** Preenche dados de endereço com campos opcionais (company, address2) */
  fillAddressInfoWithOptional(data: {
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

  submitAccountCreation() {
    cy.get("[data-qa='create-account']").click();
  }

  /** Submete o formulário forçando a ação (útil para testar validação HTML5) */
  submitAccountCreationForce() {
    cy.get("[data-qa='create-account']").click({ force: true });
  }

  getAccountCreatedMessage() {
    return cy.get("[data-qa='account-created']");
  }

  clickContinue() {
    cy.get("[data-qa='continue-button']").click();
  }

  // --- Exclusão de conta (limpeza pós-teste, evita poluir a base do site) ---
  deleteAccount() {
    cy.visit("/delete_account", { failOnStatusCode: false });
  }

  getAccountDeletedMessage() {
    return cy.get("[data-qa='account-deleted']");
  }

  /** Clica no link "Continue" após exclusão de conta */
  clickContinueAfterDelete() {
    cy.get("[data-qa='continue-button']").click();
  }

  // --- Validação de campos do formulário de conta ---
  getPasswordField() {
    return cy.get("[data-qa='password']");
  }

  getFirstNameField() {
    return cy.get("[data-qa='first_name']");
  }

  getAddressField() {
    return cy.get("[data-qa='address']");
  }

  getCountryField() {
    return cy.get("[data-qa='country']");
  }

  getStateField() {
    return cy.get("[data-qa='state']");
  }

  getCityField() {
    return cy.get("[data-qa='city']");
  }

  getZipcodeField() {
    return cy.get("[data-qa='zipcode']");
  }

  getMobileNumberField() {
    return cy.get("[data-qa='mobile_number']");
  }

  /** Verifica que ainda está na página de cadastro (/signup) */
  checkStillOnSignupPage() {
    cy.get("body").then(($body) => {
      const hasDataQa = $body.find("[data-qa='signup-email']").length;
      const hasEmailInput = $body.find("input[type='email'], input[name*='email']").length;
      expect(hasDataQa || hasEmailInput, "signup page presence").to.be.ok;
    });
  }

  // --- Métodos de preenchimento parcial para testes de validação ---
  fillRequiredFieldsOnly(data: {
    firstName: string;
    lastName: string;
    address: string;
    country: string;
    state: string;
    city: string;
    zipcode: string;
    mobileNumber: string;
  }) {
    cy.get("[data-qa='first_name']").clear().type(data.firstName);
    cy.get("[data-qa='last_name']").clear().type(data.lastName);
    cy.get("[data-qa='address']").clear().type(data.address);
    cy.get("[data-qa='country']").select(data.country);
    cy.get("[data-qa='state']").clear().type(data.state);
    cy.get("[data-qa='city']").clear().type(data.city);
    cy.get("[data-qa='zipcode']").clear().type(data.zipcode);
    cy.get("[data-qa='mobile_number']").clear().type(data.mobileNumber);
  }
}

export default new AccountInfoPage();