import LoginSignupPage from "../../support/pages/LoginSignupPage";
import AccountInfoPage from "../../support/pages/AccountInfoPage";

describe("Login - Cenários Específicos | AutomationExercise", () => {
  beforeEach(() => {
    cy.fixture("account").as("account");
  });

  // Gera e-mail único por execução, evitando colisão com contas de runs anteriores.
  const uniqueEmail = () => `flavio.portfolio.login.${Date.now()}@example.com`;

  // Helper: cria uma conta válida e retorna ao login (logada)
  function createAccountAndLogin(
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

  // Helper: cria uma conta, faz logout e retorna o email usado
  function createAccountAndLogout(
    name: string,
    account: Cypress.ObjectLike
  ): string {
    const email = uniqueEmail();
    createAccountAndLogin(name, email, account);
    LoginSignupPage.logout();
    return email;
  }

  // ==========================================================================
  // SCENARIO 4: Login com e-mail e senha corretos (fluxo feliz isolado)
  // ==========================================================================
  it("4 - deve logar com sucesso com e-mail e senha corretos", function () {
    const email = createAccountAndLogout(
      this.account.validAccount.name,
      this.account.validAccount
    );

    // Login com as credenciais corretas
    LoginSignupPage.login(email, this.account.validAccount.password);
    LoginSignupPage.getLoggedInUser(this.account.validAccount.name).should("be.visible");

    // Limpeza
    AccountInfoPage.deleteAccount();
    AccountInfoPage.getAccountDeletedMessage().should("be.visible");
  });

  // ==========================================================================
  // SCENARIO 5: Logout do usuário
  // ==========================================================================
  it("5 - deve fazer logout e redirecionar para a página de login", function () {
    const email = uniqueEmail();
    createAccountAndLogin(this.account.validAccount.name, email, this.account.validAccount);

    // Verifica que está logado
    LoginSignupPage.getLoggedInUser(this.account.validAccount.name).should("be.visible");

    // Faz logout
    LoginSignupPage.logout();

    // Verifica que voltou para a página de login
    LoginSignupPage.checkStillOnLoginPage();
    // O link de logout não deve mais estar visível
    cy.get("a[href='/logout']").should("not.exist");
  });

  // ==========================================================================
  // SCENARIO 12: Login com e-mail válido mas sem senha
  // ==========================================================================
  it("12 - deve impedir login quando a senha está vazia (HTML5 validation)", function () {
    LoginSignupPage.visit();
    LoginSignupPage.fillLoginEmail(uniqueEmail());
    // Não preenche a senha
    LoginSignupPage.submitLogin();

    // HTML5 validation deve impedir o submit
    LoginSignupPage.checkStillOnLoginPage();
  });

  // ==========================================================================
  // SCENARIO 13: Login com senha válida mas sem e-mail
  // ==========================================================================
  it("13 - deve impedir login quando o e-mail está vazio (HTML5 validation)", function () {
    LoginSignupPage.visit();
    LoginSignupPage.fillLoginPassword("algumaSenha123");
    LoginSignupPage.submitLogin();

    // HTML5 validation deve impedir o submit
    LoginSignupPage.checkStillOnLoginPage();
  });

  // ==========================================================================
  // SCENARIO 14: Login deixando os dois campos em branco
  // ==========================================================================
  it("14 - deve impedir login com ambos os campos vazios (HTML5 validation)", function () {
    LoginSignupPage.visit();
    LoginSignupPage.submitLogin();

    // HTML5 validation deve impedir o submit
    LoginSignupPage.checkStillOnLoginPage();
  });

  // ==========================================================================
  // SCENARIO 15: Login com e-mail existente mas senha incorreta
  // ==========================================================================
  it("15 - deve exibir erro ao logar com e-mail existente e senha incorreta", function () {
    const email = createAccountAndLogout(
      this.account.validAccount.name,
      this.account.validAccount
    );

    // Tenta logar com o e-mail existente mas senha errada
    LoginSignupPage.login(email, "senhaErrada123!");
    LoginSignupPage.getLoginError().should("be.visible");

    // Agora loga com a senha correta para limpeza
    LoginSignupPage.login(email, this.account.validAccount.password);
    AccountInfoPage.deleteAccount();
    AccountInfoPage.getAccountDeletedMessage().should("be.visible");
  });
});