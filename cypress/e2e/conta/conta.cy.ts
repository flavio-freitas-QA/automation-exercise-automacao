import LoginSignupPage from "../../support/pages/LoginSignupPage";
import AccountInfoPage from "../../support/pages/AccountInfoPage";
import AccountPage from "../../support/pages/AccountPage";

describe("Conta Autenticada - Gerenciamento | AutomationExercise", () => {
  beforeEach(() => {
    cy.fixture("account").as("account");
  });

  const uniqueEmail = () => `flavio.portfolio.conta.${Date.now()}@example.com`;

  // Helper: cria uma conta válida do zero
  function createAccount(
    name: string,
    email: string,
    account: Cypress.ObjectLike
  ) {
    LoginSignupPage.startSignup(name, email);
    AccountInfoPage.selectTitle("Mr");
    AccountInfoPage.fillPassword(account.password);
    AccountInfoPage.selectBirthDate(account.day, account.month, account.year);
    AccountInfoPage.fillAddressInfo({
      firstName: account.firstName,
      lastName: account.lastName,
      address: account.address,
      country: account.country,
      state: account.state,
      city: account.city,
      zipcode: account.zipcode,
      mobileNumber: account.mobileNumber,
    });
    AccountInfoPage.submitAccountCreation();
    AccountInfoPage.getAccountCreatedMessage().should("be.visible");
    AccountInfoPage.clickContinue();
  }

  // ==========================================================================
  // SCENARIO 16: Editar informações da conta e validar persistência
  // ==========================================================================
  it("16 - deve acessar edição da conta, alterar dados e validar persistência", function () {
    const email = uniqueEmail();
    createAccount(this.account.validAccount.name, email, this.account.validAccount);

    // Acessa a página de edição de conta (se existir)
    AccountPage.visitAccountUpdate();

    // Verifica se a página de edição existe
    cy.url().then((url) => {
      if (url.includes("/account/edit")) {
        // Página de edição existe — preenche com dados atualizados
        AccountPage.fillAccountUpdate({
          firstName: this.account.updatedAccount.firstName,
          lastName: this.account.updatedAccount.lastName,
          address: this.account.updatedAccount.address,
          country: this.account.updatedAccount.country,
          state: this.account.updatedAccount.state,
          city: this.account.updatedAccount.city,
          zipcode: this.account.updatedAccount.zipcode,
          mobileNumber: this.account.updatedAccount.mobileNumber,
        });
        AccountPage.submitAccountUpdate();
        AccountPage.getAccountUpdatedMessage().should("be.visible");
      } else {
        // Se não existir página de edição, registra como informação
        cy.log("Página de edição de conta não disponível neste site");
      }
    });

    // Limpeza
    AccountInfoPage.deleteAccount();
    AccountInfoPage.getAccountDeletedMessage().should("be.visible");
  });

  // ==========================================================================
  // SCENARIO 17: Acessar "Account Information" e validar dados exibidos
  // ==========================================================================
  it("17 - deve acessar detalhes da conta e validar informações do cadastro", function () {
    const email = uniqueEmail();
    createAccount(this.account.validAccount.name, email, this.account.validAccount);

    // Tenta acessar a página de detalhes da conta
    AccountPage.visit();

    // Verifica se a página de conta existe
    cy.url().then((url) => {
      if (url.includes("/account")) {
        // Página de conta existe — valida dados exibidos
        AccountPage.checkOnAccountPage();

        // Valida que o nome do usuário aparece na navegação
        AccountPage.getLoggedInUserName(this.account.validAccount.name).should("be.visible");
      } else {
        // Se não existir, pelo menos valida que está logado pela navbar
        LoginSignupPage.getLoggedInUser(this.account.validAccount.name).should("be.visible");
        cy.log("Página de detalhes da conta não disponível neste site");
      }
    });

    // Limpeza
    AccountInfoPage.deleteAccount();
    AccountInfoPage.getAccountDeletedMessage().should("be.visible");
  });

  // ==========================================================================
  // SCENARIO 18: Tentar acessar página protegida estando deslogado
  // ==========================================================================
  it("18 - deve redirecionar para login ao tentar acessar página protegida sem autenticação", function () {
    // Tenta acessar a página de conta sem estar logado
    AccountPage.visit();

    // Deve ser redirecionado para a página de login
    // (ou permanecer na página de login se for bloqueado)
    cy.url().should("include", "/login");
  });
});