import LoginSignupPage from "../../support/pages/LoginSignupPage";
import AccountInfoPage from "../../support/pages/AccountInfoPage";

describe("Day 001 - Cadastro e Login | AutomationExercise", () => {
  beforeEach(() => {
    cy.fixture("account").as("account");
  });

  // Gera e-mail único por execução, evitando colisão com contas de runs anteriores.
  const uniqueEmail = () => `flavio.portfolio.${Date.now()}@example.com`;

  // ==========================================================================
  // SCENARIO 1: Cadastro completo com sucesso + exclusão de conta
  // ==========================================================================
  it("1 - deve criar uma conta com sucesso e depois excluí-la (fluxo feliz + limpeza)", function () {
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

    LoginSignupPage.getLoggedInUser(this.account.validAccount.name).should("be.visible");

    // Limpeza: exclui a conta criada para não acumular dados de teste no site real
    AccountInfoPage.deleteAccount();
    AccountInfoPage.getAccountDeletedMessage().should("be.visible");
  });

  // ==========================================================================
  // SCENARIO 2: Bloqueio de cadastro com e-mail já existente
  // ==========================================================================
  it("2 - deve impedir cadastro com e-mail já existente", function () {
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
    LoginSignupPage.logout();
    LoginSignupPage.startSignup(this.account.validAccount.name, email);
    LoginSignupPage.getSignupError().should("be.visible");

    // Limpeza: loga de volta e exclui a conta criada no início do teste
    LoginSignupPage.login(email, this.account.validAccount.password);
    AccountInfoPage.deleteAccount();
    AccountInfoPage.getAccountDeletedMessage().should("be.visible");
  });

  // ==========================================================================
  // SCENARIO 3: Login com credenciais inválidas
  // ==========================================================================
  it("3 - deve exibir erro ao logar com credenciais inválidas", function () {
    LoginSignupPage.login(this.account.invalidLogin.email, this.account.invalidLogin.password);
    LoginSignupPage.getLoginError().should("be.visible");
  });

  // ==========================================================================
  // SCENARIO 6: Cadastro sem preencher nome (campo obrigatório)
  // ==========================================================================
  it("6 - deve impedir cadastro quando o campo nome está vazio (HTML5 validation)", function () {
    const email = uniqueEmail();

    LoginSignupPage.visit();
    LoginSignupPage.fillSignupEmail(email);
    LoginSignupPage.submitSignup();

    // HTML5 validation deve impedir o submit — permanece na página de login
    LoginSignupPage.checkStillOnLoginPage();
  });

  // ==========================================================================
  // SCENARIO 7: Cadastro sem preencher e-mail (campo obrigatório)
  // ==========================================================================
  it("7 - deve impedir cadastro quando o campo e-mail está vazio (HTML5 validation)", function () {
    LoginSignupPage.visit();
    LoginSignupPage.fillSignupName("Teste Nome");
    LoginSignupPage.submitSignup();

    // HTML5 validation deve impedir o submit — permanece na página de login
    LoginSignupPage.checkStillOnLoginPage();
  });

  // ==========================================================================
  // SCENARIO 8: Cadastro com e-mail em formato inválido
  // ==========================================================================
  it("8 - deve impedir cadastro com e-mail em formato inválido", function () {
    LoginSignupPage.visit();
    LoginSignupPage.fillSignupName("Teste Nome");
    LoginSignupPage.fillSignupEmail("email-invalido-sem-arroba");
    LoginSignupPage.submitSignup();

    // HTML5 validation (type="email") deve impedir o submit
    LoginSignupPage.checkStillOnLoginPage();
  });

  // ==========================================================================
  // SCENARIO 9: Cadastro com senha fraca/vazia
  // ==========================================================================
  it("9 - deve impedir cadastro com senha vazia (campo obrigatório)", function () {
    const email = uniqueEmail();

    // Passa pela primeira etapa do cadastro (nome + email)
    LoginSignupPage.startSignup(this.account.validAccount.name, email);

    // Preenche apenas os campos obrigatórios, mas deixa a senha vazia
    AccountInfoPage.selectTitle("Mr");
    // Senha não é preenchida (deixada em branco)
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

    // HTML5 validation deve impedir — deve permanecer na página /signup
    AccountInfoPage.checkStillOnSignupPage();
  });

  // ==========================================================================
  // SCENARIO 10: Cadastro deixando campos de endereço obrigatórios em branco
  // ==========================================================================
  it("10 - deve impedir cadastro com campos de endereço obrigatórios em branco", function () {
    const email = uniqueEmail();

    // Passa pela primeira etapa do cadastro (nome + email)
    LoginSignupPage.startSignup(this.account.validAccount.name, email);

    // Preenche apenas senha, data — deixa endereço em branco
    AccountInfoPage.selectTitle("Mr");
    AccountInfoPage.fillPassword(this.account.validAccount.password);
    AccountInfoPage.selectBirthDate(
      this.account.validAccount.day,
      this.account.validAccount.month,
      this.account.validAccount.year
    );
    // NÃO preenche os campos de endereço
    AccountInfoPage.submitAccountCreation();

    // HTML5 validation deve impedir — deve permanecer na página /signup
    AccountInfoPage.checkStillOnSignupPage();
  });

  // ==========================================================================
  // SCENARIO 11: Cadastro com número de telefone em formato inválido
  // ==========================================================================
  it("11 - deve permitir cadastro com telefone 'inválido' (site não valida formato)", function () {
    const email = uniqueEmail();

    // Site não parece ter validação de formato de telefone, apenas campo obrigatório.
    // O teste verifica se o cadastro é concluído mesmo com caracteres não numéricos.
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
      mobileNumber: "abc", // telefone com formato inválido (letras)
    });
    AccountInfoPage.submitAccountCreation();

    // Se o site aceitar, o cadastro é concluído
    AccountInfoPage.getAccountCreatedMessage().should("be.visible");
    AccountInfoPage.clickContinue();

    LoginSignupPage.getLoggedInUser(this.account.validAccount.name).should("be.visible");

    // Limpeza
    AccountInfoPage.deleteAccount();
    AccountInfoPage.getAccountDeletedMessage().should("be.visible");
  });
});