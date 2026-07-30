import { test, expect } from "@playwright/test";
import { LoginSignupPage } from "../pages/LoginSignupPage";
import { AccountInfoPage } from "../pages/AccountInfoPage";
import * as accountData from "../fixtures/account.json";

const account = accountData;

function uniqueEmail(): string {
  return `flavio.pw.login.${Date.now()}@example.com`;
}

async function createAccount(
  page: import("@playwright/test").Page,
  name: string,
  email: string
) {
  const loginPage = new LoginSignupPage(page);
  const accountInfoPage = new AccountInfoPage(page);

  await loginPage.startSignup(name, email);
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
}

test.describe("Login - Cenários Específicos | AutomationExercise", () => {

  test.beforeEach(async ({ page }) => {
    // garante que não haja sessão anterior ativa
    await page.goto("/");
    const logout = page.locator("a[href='/logout']");
    if (await logout.count()) {
      await logout.click().catch(() => {});
    }
  });

  // ==========================================================================
  // SCENARIO 3: Login com credenciais inválidas
  // ==========================================================================
  test("3 - deve exibir erro ao logar com credenciais inválidas", async ({ page }) => {
    const loginPage = new LoginSignupPage(page);

    await loginPage.login(account.invalidLogin.email, account.invalidLogin.password);
    await expect(loginPage.getLoginError()).toBeVisible();
  });

  // ==========================================================================
  // SCENARIO 4: Login com e-mail e senha corretos (fluxo feliz isolado)
  // ==========================================================================
  test("4 - deve logar com sucesso com e-mail e senha corretos", async ({ page }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);
    const email = uniqueEmail();

    await createAccount(page, account.validAccount.name, email);
    await loginPage.logout();

    // Login com as credenciais corretas
    await loginPage.login(email, account.validAccount.password);
    await expect(loginPage.getLoggedInUser(account.validAccount.name)).toBeVisible();

    // Limpeza
    await accountInfoPage.deleteAccount();
    await expect(accountInfoPage.getAccountDeletedMessage()).toBeVisible();
  });

  // ==========================================================================
  // SCENARIO 5: Logout do usuário
  // ==========================================================================
  test("5 - deve fazer logout e redirecionar para a página de login", async ({ page }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);
    const email = uniqueEmail();

    await createAccount(page, account.validAccount.name, email);

    // Verifica que está logado
    await expect(loginPage.getLoggedInUser(account.validAccount.name)).toBeVisible();

    // Faz logout
    await loginPage.logout();

    // Verifica que voltou para a página de login (procura campo de email)
    await page.waitForSelector("[data-qa='login-email'], input[type='email'], input[name*='email']", { timeout: 30000 });
  });

  // ==========================================================================
  // SCENARIO 12: Login com e-mail válido mas sem senha
  // ==========================================================================
  test("12 - deve impedir login quando a senha está vazia", async ({ page }) => {
    const loginPage = new LoginSignupPage(page);

    await loginPage.visit();
    await loginPage.fillLoginEmail(uniqueEmail());
    // Não preenche a senha
    await loginPage.submitLogin();

    await page.waitForSelector("[data-qa='login-email'], input[type='email'], input[name*='email']", { timeout: 30000 });
  });

  // ==========================================================================
  // SCENARIO 13: Login com senha válida mas sem e-mail
  // ==========================================================================
  test("13 - deve impedir login quando o e-mail está vazio", async ({ page }) => {
    const loginPage = new LoginSignupPage(page);

    await loginPage.visit();
    await loginPage.fillLoginPassword("algumaSenha123");
    await loginPage.submitLogin();

    await page.waitForSelector("[data-qa='login-email'], input[type='email'], input[name*='email']", { timeout: 30000 });
  });

  // ==========================================================================
  // SCENARIO 14: Login deixando os dois campos em branco
  // ==========================================================================
  test("14 - deve impedir login com ambos os campos vazios", async ({ page }) => {
    const loginPage = new LoginSignupPage(page);

    await loginPage.visit();
    await loginPage.submitLogin();

    await page.waitForSelector("[data-qa='login-email'], input[type='email'], input[name*='email']", { timeout: 30000 });
  });

  // ==========================================================================
  // SCENARIO 15: Login com e-mail existente mas senha incorreta
  // ==========================================================================
  test("15 - deve exibir erro ao logar com e-mail existente e senha incorreta", async ({ page }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);
    const email = uniqueEmail();

    await createAccount(page, account.validAccount.name, email);
    await loginPage.logout();

    // Tenta logar com o e-mail existente mas senha errada
    await loginPage.login(email, "senhaErrada123!");
    await expect(loginPage.getLoginError()).toBeVisible();

    // Limpeza: loga com senha correta e exclui conta
    await loginPage.login(email, account.validAccount.password);
    await accountInfoPage.deleteAccount();
    await expect(accountInfoPage.getAccountDeletedMessage()).toBeVisible();
  });
});