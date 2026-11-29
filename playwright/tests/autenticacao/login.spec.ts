import { test, expect, expectHtml5Invalid } from "../../support/fixtures";
import { LoginSignupPage } from "../../pages/LoginSignupPage";
import account from "../../fixtures/account.json";

const { validAccount } = account;

test.describe("Login e Logout | AutomationExercise", () => {
  test("LOG-01 - deve exibir erro ao logar com credenciais inválidas", async ({ page }) => {
    const loginPage = new LoginSignupPage(page);

    await loginPage.login(account.invalidLogin.email, account.invalidLogin.password);
    await expect(loginPage.getLoginError()).toBeVisible();
  });

  test("LOG-02 - deve logar com sucesso com e-mail e senha corretos", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const email = await accounts.createViaApi("login");

    await loginPage.login(email, validAccount.password);
    await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();
  });

  test("LOG-03 - deve fazer logout e redirecionar para a página de login", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const email = await accounts.createViaApi("login");

    await loginPage.login(email, validAccount.password);
    await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();

    await loginPage.logout();

    await expect(page).toHaveURL(/\/login$/);
    await expect(loginPage.loginButton).toBeVisible();
    await expect(loginPage.logoutLink).toHaveCount(0);
  });

  test("LOG-04 - deve impedir login quando a senha está vazia (validação HTML5)", async ({ page }) => {
    const loginPage = new LoginSignupPage(page);

    await loginPage.visit();
    await loginPage.fillLoginEmail("qualquer@example.com");
    await loginPage.submitLogin();

    await expectHtml5Invalid(loginPage.loginPasswordInput);
    await expect(page).toHaveURL(/\/login$/);
  });

  test("LOG-05 - deve impedir login quando o e-mail está vazio (validação HTML5)", async ({ page }) => {
    const loginPage = new LoginSignupPage(page);

    await loginPage.visit();
    await loginPage.fillLoginPassword("algumaSenha123");
    await loginPage.submitLogin();

    await expectHtml5Invalid(loginPage.loginEmailInput);
    await expect(page).toHaveURL(/\/login$/);
  });

  test("LOG-06 - deve impedir login com ambos os campos vazios (validação HTML5)", async ({ page }) => {
    const loginPage = new LoginSignupPage(page);

    await loginPage.visit();
    await loginPage.submitLogin();

    await expectHtml5Invalid(loginPage.loginEmailInput);
    await expect(page).toHaveURL(/\/login$/);
  });

  test("LOG-07 - deve exibir erro ao logar com e-mail existente e senha incorreta", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const email = await accounts.createViaApi("login");

    await loginPage.login(email, "senhaErrada123!");
    await expect(loginPage.getLoginError()).toBeVisible();
  });
});
