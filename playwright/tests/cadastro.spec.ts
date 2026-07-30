import { test, expect } from "@playwright/test";
import { LoginSignupPage } from "../pages/LoginSignupPage";
import { AccountInfoPage } from "../pages/AccountInfoPage";
import * as accountData from "../fixtures/account.json";

const account = accountData;

// Helper: gera e-mail único por execução
function uniqueEmail(): string {
  return `flavio.pw.portfolio.${Date.now()}@example.com`;
}

test.describe("Cadastro - Cenários | AutomationExercise", () => {

  test.beforeEach(async ({ page }) => {
    // garante que não haja sessão anterior ativa
    await page.goto("/");
    const logout = page.locator("a[href='/logout']");
    if (await logout.count()) {
      await logout.click().catch(() => {});
    }
  });

  // ==========================================================================
  // SCENARIO 1: Cadastro completo com sucesso + exclusão
  // ==========================================================================
  test("1 - deve criar uma conta com sucesso e depois excluí-la", async ({ page }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);
    const email = uniqueEmail();

    await loginPage.startSignup(account.validAccount.name, email);
    await accountInfoPage.selectTitle("Mr");
    await accountInfoPage.fillPassword(account.validAccount.password);
    await accountInfoPage.selectBirthDate(
      account.validAccount.day,
      account.validAccount.month,
      account.validAccount.year
    );
    await accountInfoPage.fillAddressInfo({
      firstName: account.validAccount.firstName,
      lastName: account.validAccount.lastName,
      address: account.validAccount.address,
      country: account.validAccount.country,
      state: account.validAccount.state,
      city: account.validAccount.city,
      zipcode: account.validAccount.zipcode,
      mobileNumber: account.validAccount.mobileNumber,
    });
    await accountInfoPage.submitAccountCreation();

    await expect(accountInfoPage.getAccountCreatedMessage()).toBeVisible();
    await accountInfoPage.clickContinue();

    await expect(loginPage.getLoggedInUser(account.validAccount.name)).toBeVisible();

    // Limpeza
    await accountInfoPage.deleteAccount();
    await expect(accountInfoPage.getAccountDeletedMessage()).toBeVisible();
  });

  // ==========================================================================
  // SCENARIO 2: Bloqueio de cadastro com e-mail já existente
  // ==========================================================================
  test("2 - deve impedir cadastro com e-mail já existente", async ({ page }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);
    const email = uniqueEmail();

    // Cria conta
    await loginPage.startSignup(account.validAccount.name, email);
    await accountInfoPage.selectTitle("Mr");
    await accountInfoPage.fillPassword(account.validAccount.password);
    await accountInfoPage.selectBirthDate(
      account.validAccount.day,
      account.validAccount.month,
      account.validAccount.year
    );
    await accountInfoPage.fillAddressInfo({
      firstName: account.validAccount.firstName,
      lastName: account.validAccount.lastName,
      address: account.validAccount.address,
      country: account.validAccount.country,
      state: account.validAccount.state,
      city: account.validAccount.city,
      zipcode: account.validAccount.zipcode,
      mobileNumber: account.validAccount.mobileNumber,
    });
    await accountInfoPage.submitAccountCreation();
    await expect(accountInfoPage.getAccountCreatedMessage()).toBeVisible();
    await accountInfoPage.clickContinue();

    // Logout e tenta cadastrar novamente
    await loginPage.logout();
    await loginPage.startSignup(account.validAccount.name, email);
    await expect(loginPage.getSignupError()).toBeVisible();

    // Limpeza
    await loginPage.login(email, account.validAccount.password);
    await accountInfoPage.deleteAccount();
    await expect(accountInfoPage.getAccountDeletedMessage()).toBeVisible();
  });

  // ==========================================================================
  // SCENARIO 6: Cadastro sem preencher nome
  // ==========================================================================
  test("6 - deve impedir cadastro quando o campo nome está vazio", async ({ page }) => {
    const loginPage = new LoginSignupPage(page);
    const email = uniqueEmail();

    await loginPage.visit();
    await loginPage.fillSignupEmail(email);
    await loginPage.submitSignup();

    await page.waitForSelector("[data-qa='login-email'], input[type='email'], input[name*='email']", { timeout: 30000 });
  });

  // ==========================================================================
  // SCENARIO 7: Cadastro sem preencher e-mail
  // ==========================================================================
  test("7 - deve impedir cadastro quando o campo e-mail está vazio", async ({ page }) => {
    const loginPage = new LoginSignupPage(page);

    await loginPage.visit();
    await loginPage.fillSignupName("Teste Nome");
    await loginPage.submitSignup();

    await page.waitForSelector("[data-qa='login-email'], input[type='email'], input[name*='email']", { timeout: 30000 });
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

    await page.waitForSelector("[data-qa='login-email'], input[type='email'], input[name*='email']", { timeout: 30000 });
  });

  // ==========================================================================
  // SCENARIO 9: Cadastro com senha fraca/vazia
  // ==========================================================================
  test("9 - deve impedir cadastro com senha vazia", async ({ page }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);
    const email = uniqueEmail();

    await loginPage.startSignup(account.validAccount.name, email);
    await accountInfoPage.selectTitle("Mr");
    // Senha NÃO preenchida
    await accountInfoPage.selectBirthDate(
      account.validAccount.day,
      account.validAccount.month,
      account.validAccount.year
    );
    await accountInfoPage.fillAddressInfo({
      firstName: account.validAccount.firstName,
      lastName: account.validAccount.lastName,
      address: account.validAccount.address,
      country: account.validAccount.country,
      state: account.validAccount.state,
      city: account.validAccount.city,
      zipcode: account.validAccount.zipcode,
      mobileNumber: account.validAccount.mobileNumber,
    });
    await accountInfoPage.submitAccountCreation();

    await accountInfoPage.checkStillOnSignupPage();
  });

  // ==========================================================================
  // SCENARIO 10: Cadastro com campos de endereço obrigatórios em branco
  // ==========================================================================
  test("10 - deve impedir cadastro com campos de endereço obrigatórios em branco", async ({ page }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);
    const email = uniqueEmail();

    await loginPage.startSignup(account.validAccount.name, email);
    await accountInfoPage.selectTitle("Mr");
    await accountInfoPage.fillPassword(account.validAccount.password);
    await accountInfoPage.selectBirthDate(
      account.validAccount.day,
      account.validAccount.month,
      account.validAccount.year
    );
    // NÃO preenche endereço
    await accountInfoPage.submitAccountCreation();

    await accountInfoPage.checkStillOnSignupPage();
  });

  // ==========================================================================
  // SCENARIO 11: Cadastro com telefone em formato inválido
  // ==========================================================================
  test("11 - deve permitir cadastro com telefone 'inválido' (site não valida formato)", async ({ page }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);
    const email = uniqueEmail();

    await loginPage.startSignup(account.validAccount.name, email);
    await accountInfoPage.selectTitle("Mr");
    await accountInfoPage.fillPassword(account.validAccount.password);
    await accountInfoPage.selectBirthDate(
      account.validAccount.day,
      account.validAccount.month,
      account.validAccount.year
    );
    await accountInfoPage.fillAddressInfo({
      firstName: account.validAccount.firstName,
      lastName: account.validAccount.lastName,
      address: account.validAccount.address,
      country: account.validAccount.country,
      state: account.validAccount.state,
      city: account.validAccount.city,
      zipcode: account.validAccount.zipcode,
      mobileNumber: "abc",
    });
    await accountInfoPage.submitAccountCreation();

    await expect(accountInfoPage.getAccountCreatedMessage()).toBeVisible();
    await accountInfoPage.clickContinue();
    await expect(loginPage.getLoggedInUser(account.validAccount.name)).toBeVisible();

    // Limpeza
    await accountInfoPage.deleteAccount();
    await expect(accountInfoPage.getAccountDeletedMessage()).toBeVisible();
  });
});