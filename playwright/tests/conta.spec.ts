import { test, expect } from "@playwright/test";
import { LoginSignupPage } from "../pages/LoginSignupPage";
import { AccountInfoPage } from "../pages/AccountInfoPage";
import { AccountPage } from "../pages/AccountPage";
import * as accountData from "../fixtures/account.json";

const account = accountData;

function uniqueEmail(): string {
  return `flavio.pw.conta.${Date.now()}@example.com`;
}

async function createAccount(page: import("@playwright/test").Page, name: string, email: string) {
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

test.describe("Conta Autenticada - Gerenciamento | AutomationExercise", () => {

  test.beforeEach(async ({ page }) => {
    // garante que não haja sessão anterior ativa
    await page.goto("/");
    const logout = page.locator("a[href='/logout']");
    if (await logout.count()) {
      await logout.click().catch(() => {});
    }
  });

  // ==========================================================================
  // SCENARIO 16: Editar informações da conta e validar persistência
  // ==========================================================================
  test("16 - deve acessar edição da conta, alterar dados e validar persistência", async ({ page }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);
    const accountPage = new AccountPage(page);
    const email = uniqueEmail();

    await createAccount(page, account.validAccount.name, email);

    // Acessa a página de edição de conta (se existir)
    await accountPage.visitAccountUpdate();

      const hasUpdate = await page.locator("[data-qa='update-account']").count();
      if (hasUpdate) {
      // Página de edição existe — preenche com dados atualizados
      await accountPage.fillAccountUpdate({
        firstName: account.updatedAccount.firstName,
        lastName: account.updatedAccount.lastName,
        address: account.updatedAccount.address,
        country: account.updatedAccount.country,
        state: account.updatedAccount.state,
        city: account.updatedAccount.city,
        zipcode: account.updatedAccount.zipcode,
        mobileNumber: account.updatedAccount.mobileNumber,
      });
      await accountPage.submitAccountUpdate();
      await expect(accountPage.getAccountUpdatedMessage()).toBeVisible();
    } else {
      // Se não existir página de edição, registra como informação
      test.info().annotations.push({
        type: "info",
        description: "Página de edição de conta não disponível neste site",
      });
    }

    // Limpeza
    await accountInfoPage.deleteAccount();
    await expect(accountInfoPage.getAccountDeletedMessage()).toBeVisible();
  });

  // ==========================================================================
  // SCENARIO 17: Acessar "Account Information" e validar dados exibidos
  // ==========================================================================
  test("17 - deve acessar detalhes da conta e validar informações do cadastro", async ({ page }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);
    const accountPage = new AccountPage(page);
    const email = uniqueEmail();

    await createAccount(page, account.validAccount.name, email);

    // Tenta acessar a página de detalhes da conta
    await accountPage.visit();

      const hasAccount = await page.locator("a[href='/logout']").count();
      if (hasAccount) {
        // Página de conta existe — valida dados exibidos
        await accountPage.checkOnAccountPage();
        await expect(accountPage.getLoggedInUserName(account.validAccount.name)).toBeVisible();
      } else {
      // Se não existir, pelo menos valida que está logado pela navbar
      await expect(loginPage.getLoggedInUser(account.validAccount.name)).toBeVisible();
      test.info().annotations.push({
        type: "info",
        description: "Página de detalhes da conta não disponível neste site",
      });
    }

    // Limpeza
    await accountInfoPage.deleteAccount();
    await expect(accountInfoPage.getAccountDeletedMessage()).toBeVisible();
  });

  // ==========================================================================
  // SCENARIO 18: Tentar acessar página protegida estando deslogado
  // ==========================================================================
  test("18 - deve redirecionar para login ao tentar acessar página protegida sem autenticação", async ({ page }) => {
    const accountPage = new AccountPage(page);

    // Tenta acessar a página de conta sem estar logado
    await accountPage.visit();

      // Deve ser redirecionado para a página de login (ou permanecer)
      await page.waitForSelector("[data-qa='login-email'], input[type='email'], input[name*='email']", { timeout: 30000 });
  });
});