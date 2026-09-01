import { test, expect, expectHtml5Invalid } from "../support/fixtures";
import { LoginSignupPage } from "../pages/LoginSignupPage";
import account from "../fixtures/account.json";

// Nestes cenários o cadastro é só pré-condição — a conta nasce via API
// (accounts.createViaApi) e é excluída no teardown da fixture, via API.
const { validAccount } = account;

test.describe("Login - Cenários Específicos | AutomationExercise", () => {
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
  test("4 - deve logar com sucesso com e-mail e senha corretos", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const email = await accounts.createViaApi("login");

    await loginPage.login(email, validAccount.password);
    await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();
  });

  // ==========================================================================
  // SCENARIO 5: Logout do usuário
  // ==========================================================================
  test("5 - deve fazer logout e redirecionar para a página de login", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const email = await accounts.createViaApi("login");

    await loginPage.login(email, validAccount.password);
    await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();

    await loginPage.logout();

    await expect(page).toHaveURL(/\/login$/);
    await expect(loginPage.loginButton).toBeVisible();
    await expect(loginPage.logoutLink).toHaveCount(0);
  });

  // ==========================================================================
  // SCENARIO 12: Login com e-mail válido mas sem senha
  // ==========================================================================
  test("12 - deve impedir login quando a senha está vazia", async ({ page }) => {
    const loginPage = new LoginSignupPage(page);

    await loginPage.visit();
    await loginPage.fillLoginEmail("qualquer@example.com");
    await loginPage.submitLogin();

    await expectHtml5Invalid(loginPage.loginPasswordInput);
    await expect(page).toHaveURL(/\/login$/);
  });

  // ==========================================================================
  // SCENARIO 13: Login com senha válida mas sem e-mail
  // ==========================================================================
  test("13 - deve impedir login quando o e-mail está vazio", async ({ page }) => {
    const loginPage = new LoginSignupPage(page);

    await loginPage.visit();
    await loginPage.fillLoginPassword("algumaSenha123");
    await loginPage.submitLogin();

    await expectHtml5Invalid(loginPage.loginEmailInput);
    await expect(page).toHaveURL(/\/login$/);
  });

  // ==========================================================================
  // SCENARIO 14: Login deixando os dois campos em branco
  // ==========================================================================
  test("14 - deve impedir login com ambos os campos vazios", async ({ page }) => {
    const loginPage = new LoginSignupPage(page);

    await loginPage.visit();
    await loginPage.submitLogin();

    await expectHtml5Invalid(loginPage.loginEmailInput);
    await expect(page).toHaveURL(/\/login$/);
  });

  // ==========================================================================
  // SCENARIO 15: Login com e-mail existente mas senha incorreta
  // ==========================================================================
  test("15 - deve exibir erro ao logar com e-mail existente e senha incorreta", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const email = await accounts.createViaApi("login");

    await loginPage.login(email, "senhaErrada123!");
    await expect(loginPage.getLoginError()).toBeVisible();
  });
});
