// Page Object para páginas de conta autenticada do AutomationExercise.
// Após o login, o usuário pode acessar detalhes da conta e editá-los.
class AccountPage {
  /** Visita a página de detalhes da conta */
  visit() {
    cy.visit("/account", { failOnStatusCode: false });
  }

  /** Verifica se está na página de conta */
  checkOnAccountPage() {
    cy.get("a[href='/logout']").should("be.visible");
  }

  /** Verifica o nome do usuário logado na barra de navegação */
  getLoggedInUserName(name: string) {
    return cy.contains(`Logged in as ${name}`);
  }

  /** Verifica o link de logout */
  getLogoutLink() {
    return cy.get("a[href='/logout']");
  }

  /** Verifica o link de delete account */
  getDeleteAccountLink() {
    return cy.get("a[href='/delete_account']");
  }

  /** Tenta atualizar informações da conta */
  visitAccountUpdate() {
    cy.visit("/account/edit", { failOnStatusCode: false });
  }

  /** Verifica se está na página de edição de conta */
  checkOnAccountUpdatePage() {
    cy.get("[data-qa='update-account']").should("exist");
  }

  /** Preenche formulário de atualização de conta */
  fillAccountUpdate(data: {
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
    if (data.name) cy.get("[data-qa='signup-name']").clear().type(data.name);
    if (data.password) cy.get("[data-qa='password']").clear().type(data.password);
    if (data.firstName) cy.get("[data-qa='first_name']").clear().type(data.firstName);
    if (data.lastName) cy.get("[data-qa='last_name']").clear().type(data.lastName);
    if (data.address) cy.get("[data-qa='address']").clear().type(data.address);
    if (data.country) cy.get("[data-qa='country']").select(data.country);
    if (data.state) cy.get("[data-qa='state']").clear().type(data.state);
    if (data.city) cy.get("[data-qa='city']").clear().type(data.city);
    if (data.zipcode) cy.get("[data-qa='zipcode']").clear().type(data.zipcode);
    if (data.mobileNumber) cy.get("[data-qa='mobile_number']").clear().type(data.mobileNumber);
  }

  /** Submete o formulário de atualização */
  submitAccountUpdate() {
    cy.get("[data-qa='update-account']").click();
  }

  /** Verifica mensagem de sucesso após atualização */
  getAccountUpdatedMessage() {
    return cy.contains("Account Updated!");
  }

  /** Verifica se o usuário NÃO está logado (redirecionado para login) */
  checkRedirectedToLogin() {
    cy.get("[data-qa='login-email']").should("exist");
  }
}

export default new AccountPage();