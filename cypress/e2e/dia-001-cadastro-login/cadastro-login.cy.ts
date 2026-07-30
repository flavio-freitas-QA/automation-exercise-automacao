import LoginSignupPage from "../../support/pages/LoginSignupPage";
import AccountInfoPage from "../../support/pages/AccountInfoPage";

describe("Day 001 - Cadastro e Login | AutomationExercise", () => {
  beforeEach(() => {
    cy.fixture("account").as("account");
  });

  // Gera e-mail único por execução, evitando colisão com contas de runs anteriores.
  // Site real com persistência de dados exige essa estratégia — diferente do
  // Sauce Demo, que não tinha estado real entre execuções.
  const uniqueEmail = () => `flavio.portfolio.${Date.now()}@example.com`;

  it("deve criar uma conta com sucesso e depois excluí-la (fluxo feliz + limpeza)", function () {
    const email = uniqueEmail();

    LoginSignupPage.startSignup(this.account.validAccount.name, email);

    AccountInfoPage.selectTitle("Mr");
    AccountInfoPage.fillPassword(this.account.validAccount.password);
    AccountInfoPage.selectBirthDate(
      this.account.validAccount.day,
      this.account.validAccount.month,
      this.account.validAccount.year
    );
    AccountInfoPage.fillAddressInfo({
      firstName: this.account.validAccount.firstName,
      lastName: this.account.validAccount.lastName,
      address: this.account.validAccount.address,
      country: this.account.validAccount.country,
      state: this.account.validAccount.state,
      city: this.account.validAccount.city,
      zipcode: this.account.validAccount.zipcode,
      mobileNumber: this.account.validAccount.mobileNumber,
    });
    AccountInfoPage.submitAccountCreation();

    AccountInfoPage.getAccountCreatedMessage().should("be.visible");
    AccountInfoPage.clickContinue();

    cy.contains(`Logged in as ${this.account.validAccount.name}`).should("be.visible");

    // Limpeza: exclui a conta criada para não acumular dados de teste no site real
    AccountInfoPage.deleteAccount();
    AccountInfoPage.getAccountDeletedMessage().should("be.visible");
  });

  it("deve impedir cadastro com e-mail já existente", function () {
    const email = uniqueEmail();

    // Cria a conta uma primeira vez
    LoginSignupPage.startSignup(this.account.validAccount.name, email);
    AccountInfoPage.selectTitle("Mr");
    AccountInfoPage.fillPassword(this.account.validAccount.password);
    AccountInfoPage.selectBirthDate(
      this.account.validAccount.day,
      this.account.validAccount.month,
      this.account.validAccount.year
    );
    AccountInfoPage.fillAddressInfo({
      firstName: this.account.validAccount.firstName,
      lastName: this.account.validAccount.lastName,
      address: this.account.validAccount.address,
      country: this.account.validAccount.country,
      state: this.account.validAccount.state,
      city: this.account.validAccount.city,
      zipcode: this.account.validAccount.zipcode,
      mobileNumber: this.account.validAccount.mobileNumber,
    });
    AccountInfoPage.submitAccountCreation();
    AccountInfoPage.getAccountCreatedMessage().should("be.visible");
    AccountInfoPage.clickContinue();

    // Faz logout e tenta cadastrar de novo com o mesmo e-mail
    cy.get("[data-qa='logout-link'], a[href='/logout']").click({ force: true });
    LoginSignupPage.startSignup(this.account.validAccount.name, email);
    LoginSignupPage.getSignupError().should("be.visible");

    // Limpeza: loga de volta e exclui a conta criada no início do teste
    LoginSignupPage.login(email, this.account.validAccount.password);
    AccountInfoPage.deleteAccount();
    AccountInfoPage.getAccountDeletedMessage().should("be.visible");
  });

  it("deve exibir erro ao logar com credenciais inválidas", function () {
    LoginSignupPage.login(this.account.invalidLogin.email, this.account.invalidLogin.password);
    LoginSignupPage.getLoginError().should("be.visible");
  });
});
