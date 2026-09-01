import { test, expect, expectHtml5Invalid } from "../support/fixtures";
import { LoginSignupPage } from "../pages/LoginSignupPage";
import { AccountInfoPage } from "../pages/AccountInfoPage";
import account from "../fixtures/account.json";

// Contas criadas via accounts.newEmail()/createViaApi() são excluídas
// automaticamente via API no teardown da fixture, mesmo quando o teste falha.
const { validAccount } = account;

test.describe("Cadastro - Cenários | AutomationExercise", () => {
  // ==========================================================================
  // SCENARIO 1: Cadastro completo com sucesso + exclusão de conta via UI
  // ==========================================================================
  test("1 - deve criar uma conta com sucesso e depois excluí-la", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);
    const email = accounts.newEmail("cadastro");

    await loginPage.startSignup(validAccount.name, email);
    await accountInfoPage.completeRegistration(validAccount);

    await expect(accountInfoPage.getAccountCreatedMessage()).toBeVisible();
    await accountInfoPage.clickContinue();
    await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();

    // A exclusão via UI é objeto deste cenário (não apenas limpeza)
    await accountInfoPage.deleteAccount();
    await expect(accountInfoPage.getAccountDeletedMessage()).toBeVisible();
  });

  // ==========================================================================
  // SCENARIO 2: Bloqueio de cadastro com e-mail já existente
  // ==========================================================================
  test("2 - deve impedir cadastro com e-mail já existente", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);

    // A conta pré-existente é pré-condição, não objeto do teste → nasce via API
    const email = await accounts.createViaApi("cadastro");

    await loginPage.startSignup(validAccount.name, email);
    await expect(loginPage.getSignupError()).toBeVisible();
  });

  // ==========================================================================
  // SCENARIO 6: Cadastro sem preencher nome (campo obrigatório)
  // ==========================================================================
  test("6 - deve impedir cadastro quando o campo nome está vazio", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);

    await loginPage.visit();
    await loginPage.fillSignupEmail(accounts.newEmail("cadastro"));
    await loginPage.submitSignup();

    await expectHtml5Invalid(loginPage.signupNameInput);
    await expect(page).toHaveURL(/\/login$/);
  });

  // ==========================================================================
  // SCENARIO 7: Cadastro sem preencher e-mail (campo obrigatório)
  // ==========================================================================
  test("7 - deve impedir cadastro quando o campo e-mail está vazio", async ({ page }) => {
    const loginPage = new LoginSignupPage(page);

    await loginPage.visit();
    await loginPage.fillSignupName("Teste Nome");
    await loginPage.submitSignup();

    await expectHtml5Invalid(loginPage.signupEmailInput);
    await expect(page).toHaveURL(/\/login$/);
  });

  // ==========================================================================
  // SCENARIO 8: Cadastro com e-mail em formato inválido
  // ==========================================================================
  test("8 - deve impedir cadastro com e-mail em formato inválido", async ({ page }) => {
    const loginPage = new LoginSignupPage(page);

    await loginPage.visit();
    await loginPage.fillSignupName("Teste Nome");
    await loginPage.fillSignupEmail("email-invalido-sem-arroba");
    await loginPage.submitSignup();

    // type="email" → o browser marca o campo como inválido
    await expectHtml5Invalid(loginPage.signupEmailInput);
    await expect(page).toHaveURL(/\/login$/);
  });

  // ==========================================================================
  // SCENARIO 9: Cadastro com senha vazia (campo obrigatório)
  // ==========================================================================
  test("9 - deve impedir cadastro com senha vazia", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);

    await loginPage.startSignup(validAccount.name, accounts.newEmail("cadastro"));

    // Preenche tudo, menos a senha
    await accountInfoPage.selectTitle("Mr");
    await accountInfoPage.selectBirthDate(validAccount.day, validAccount.month, validAccount.year);
    await accountInfoPage.fillAddressInfo(validAccount);
    await accountInfoPage.submitAccountCreation();

    await expectHtml5Invalid(accountInfoPage.passwordInput);
    await expect(page).toHaveURL(/\/signup$/);
  });

  // ==========================================================================
  // SCENARIO 10: Cadastro deixando campos de endereço obrigatórios em branco
  // ==========================================================================
  test("10 - deve impedir cadastro com campos de endereço obrigatórios em branco", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);

    await loginPage.startSignup(validAccount.name, accounts.newEmail("cadastro"));

    // Preenche apenas título, senha e data — endereço fica em branco
    await accountInfoPage.selectTitle("Mr");
    await accountInfoPage.fillPassword(validAccount.password);
    await accountInfoPage.selectBirthDate(validAccount.day, validAccount.month, validAccount.year);
    await accountInfoPage.submitAccountCreation();

    // O browser bloqueia no primeiro campo obrigatório vazio (first name)
    await expectHtml5Invalid(accountInfoPage.firstNameInput);
    await expect(page).toHaveURL(/\/signup$/);
  });

  // ==========================================================================
  // SCENARIO 11: Cadastro com número de telefone em formato inválido
  // ==========================================================================
  test("11 - deve permitir cadastro com telefone 'inválido' (site não valida formato)", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);
    const email = accounts.newEmail("cadastro");

    // O site só exige o campo preenchido; não valida formato de telefone.
    // O teste documenta esse comportamento: cadastro conclui mesmo com letras.
    await loginPage.startSignup(validAccount.name, email);
    await accountInfoPage.completeRegistration(validAccount, { mobileNumber: "abc" });

    await expect(accountInfoPage.getAccountCreatedMessage()).toBeVisible();
    await accountInfoPage.clickContinue();
    await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();
  });
});
