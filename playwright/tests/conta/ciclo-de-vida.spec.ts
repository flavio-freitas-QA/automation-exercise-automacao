import { test, expect } from "../../support/fixtures";
import { getUserByEmail, updateAccountViaApi, deleteAccountViaApi } from "../../support/api";
import { getUserDetailRaw, updateAccountRaw } from "../../support/autenticacao";
import { LoginSignupPage } from "../../pages/LoginSignupPage";
import { AccountInfoPage } from "../../pages/AccountInfoPage";
import account from "../../fixtures/account.json";
import auth from "../../fixtures/autenticacao.json";
import type { Page } from "@playwright/test";

const { validAccount } = account;
const HOME_URL = /automationexercise\.com\/$/;
const ACCOUNT_DELETED = /account deleted!/i;

async function loginAs(page: Page, email: string, name = validAccount.name) {
  const loginPage = new LoginSignupPage(page);
  await loginPage.login(email, validAccount.password);
  await expect(loginPage.getLoggedInUser(name)).toBeVisible();
  return loginPage;
}

async function deleteViaUi(page: Page) {
  await new LoginSignupPage(page).clickDeleteAccount();
  await expect(new AccountInfoPage(page).getAccountDeletedMessage()).toHaveText(ACCOUNT_DELETED);
}

test.describe("Conta: Ciclo de Vida | AutomationExercise", () => {
  test("CONTA-04 - deve excluir a conta pela UI e recusar o login posterior com Your email or password is incorrect!", async ({ page, accounts }) => {
    const email = await accounts.createViaApi("conta.ciclo");
    const loginPage = await loginAs(page, email);

    await deleteViaUi(page);
    await loginPage.login(email, validAccount.password);

    await expect(loginPage.getLoginError()).toBeVisible();
    await expect(loginPage.navbarLogoutLink).toHaveCount(0);
  });

  test("CONTA-05 - deve excluir a conta pela UI e a API confirmar que ela não existe mais (404)", async ({ page, request, accounts }) => {
    const email = await accounts.createViaApi("conta.ciclo");
    await loginAs(page, email);

    await deleteViaUi(page);

    const body = await getUserDetailRaw(request, email);
    expect(body.responseCode).toBe(404);
    expect(body.message).toBe(auth.messages.accountNotFound);
  });

  test("CONTA-06 - deve encerrar a sessão já na página ACCOUNT DELETED! e o Continue levar à home como visitante", async ({ page, accounts }) => {
    const loginPage = await loginAs(page, await accounts.createViaApi("conta.ciclo"));
    const accountInfoPage = new AccountInfoPage(page);

    await deleteViaUi(page);
    await expect(loginPage.navbarLogoutLink).toHaveCount(0);
    await expect(loginPage.navbarSignupLoginLink).toBeVisible();

    await accountInfoPage.clickContinue();
    await expect(page).toHaveURL(HOME_URL);
    await expect(loginPage.navbar).not.toContainText("Logged in as");
  });

  test("CONTA-07 - deve recusar updateAccount com senha diferente da atual e manter o login com a senha original", async ({ page, request, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const email = await accounts.createViaApi("conta.ciclo");

    const body = await updateAccountRaw(request, email, { ...validAccount, password: auth.rejectedNewPassword });
    expect(body.responseCode).toBe(404);
    expect(body.message).toBe(auth.messages.updateAccountNotFound);

    await loginPage.login(email, auth.rejectedNewPassword);
    await expect(loginPage.getLoginError()).toBeVisible();
    await loginPage.login(email, validAccount.password);
    await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();
  });

  test("CONTA-08 - deve refletir na navbar da sessão ativa o nome atualizado via API, sem novo login", async ({ page, request, accounts }) => {
    const email = await accounts.createViaApi("conta.ciclo");
    const loginPage = await loginAs(page, email);

    await updateAccountViaApi(request, email, { ...validAccount, name: auth.renamedViaApi });
    await page.reload();

    await expect(loginPage.getLoggedInUser(auth.renamedViaApi)).toBeVisible();
    await expect(loginPage.getLoggedInUser(validAccount.name)).toHaveCount(0);
  });

  test("CONTA-09 - deve invalidar a sessão ativa quando a conta é excluída via API em paralelo", async ({ page, request, accounts }) => {
    const email = await accounts.createViaApi("conta.ciclo");
    const loginPage = await loginAs(page, email);

    await deleteAccountViaApi(request, email, validAccount.password);
    expect((await getUserDetailRaw(request, email)).responseCode).toBe(404);
    await page.reload();

    await expect(loginPage.navbarLogoutLink).toHaveCount(0);
    await expect(loginPage.navbarSignupLoginLink).toBeVisible();
    await expect(loginPage.navbar).not.toContainText("Logged in as");
  });

  test("CONTA-10 - deve redirecionar /account para a home mantendo a sessão quando logado", async ({ page, accounts }) => {
    const loginPage = await loginAs(page, await accounts.createViaApi("conta.ciclo"));

    await page.goto("/account");

    await expect(page).toHaveURL(HOME_URL);
    await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();
  });

  test("CONTA-11 - [BUG CONHECIDO] deve renderizar ACCOUNT DELETED! em /delete_account mesmo sem sessão", async ({ page }) => {
    test.info().annotations.push({
      type: "known-bug",
      description: "/delete_account sem sessão renderiza a confirmação 'Account Deleted!' com HTTP 200, sem guarda de autenticação.",
    });
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);

    const response = await page.goto("/delete_account");

    expect(response?.status()).toBe(200);
    await expect(accountInfoPage.getAccountDeletedMessage()).toHaveText(ACCOUNT_DELETED);
    await expect(loginPage.navbarSignupLoginLink).toBeVisible();
  });

  test("CONTA-12 - deve excluir apenas a conta logada, preservando outra conta existente", async ({ page, request, accounts }) => {
    const otherEmail = await accounts.createViaApi("conta.ciclo.b", { ...validAccount, name: auth.secondAccountName });
    const email = await accounts.createViaApi("conta.ciclo");
    await loginAs(page, email);

    await deleteViaUi(page);

    expect((await getUserDetailRaw(request, email)).responseCode).toBe(404);
    const other = await getUserByEmail(request, otherEmail);
    expect(other.name).toBe(auth.secondAccountName);
  });

  test("CONTA-13 - deve permitir recadastrar o mesmo e-mail depois de excluir a conta pela UI", async ({ page, request, accounts }) => {
    const email = await accounts.createViaApi("conta.ciclo");
    const loginPage = await loginAs(page, email);
    const accountInfoPage = new AccountInfoPage(page);
    await deleteViaUi(page);

    await loginPage.startSignup(validAccount.name, email);

    await accountInfoPage.waitForForm();
    await expect(loginPage.getSignupError()).toHaveCount(0);
    await expect(accountInfoPage.emailInput).toHaveValue(email);
    await accountInfoPage.completeRegistration(validAccount);
    await expect(accountInfoPage.getAccountCreatedMessage()).toBeVisible();
    const user = await getUserByEmail(request, email);
    expect(user.email).toBe(email);
  });
});
