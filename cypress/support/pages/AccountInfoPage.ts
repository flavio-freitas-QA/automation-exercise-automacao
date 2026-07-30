// Page Object da etapa "ENTER ACCOUNT INFORMATION" (segunda etapa do cadastro).
// Formulário extenso — bom exemplo de preenchimento de formulário complexo
// pra portfólio, algo que o Sauce Demo não tinha.
class AccountInfoPage {
  selectTitle(title: "Mr" | "Mrs") {
    cy.get(`#id_gender${title === "Mr" ? 1 : 2}`).check({ force: true });
  }

  fillPassword(password: string) {
    cy.get("[data-qa='password']").type(password);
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
    cy.get("[data-qa='address']").type(data.address);
    cy.get("[data-qa='country']").select(data.country);
    cy.get("[data-qa='state']").type(data.state);
    cy.get("[data-qa='city']").type(data.city);
    cy.get("[data-qa='zipcode']").type(data.zipcode);
    cy.get("[data-qa='mobile_number']").type(data.mobileNumber);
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

  // --- Exclusão de conta (limpeza pós-teste, evita poluir a base do site) ---
  deleteAccount() {
    cy.visit("/delete_account");
  }

  getAccountDeletedMessage() {
    return cy.get("[data-qa='account-deleted']");
  }
}

export default new AccountInfoPage();
