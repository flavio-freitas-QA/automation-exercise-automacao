import { test, expect, textOfLength } from "../../support/autenticacao";
import { createAccountViaApi } from "../../support/api";
import { LoginSignupPage } from "../../pages/LoginSignupPage";
import account from "../../fixtures/account.json";
import auth from "../../fixtures/autenticacao.json";
import type { Page } from "@playwright/test";

const { validAccount } = account;
const HOME_URL = /automationexercise\.com\/$/;

async function loginAs(page: Page, email: string) {
  const loginPage = new LoginSignupPage(page);
  await loginPage.login(email, validAccount.password);
  await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();
  return loginPage;
}

test.describe("Login e Sessão | AutomationExercise", () => {
  test("LOG-08 - [BUG CONHECIDO] deve recusar login com o e-mail cadastrado digitado em maiúsculas", async ({ page, accounts }) => {
    test.info().annotations.push({
      type: "known-bug",
      description: "Login com e-mail case-sensitive: o e-mail cadastrado digitado em maiúsculas recebe 'Your email or password is incorrect!'.",
    });
    const loginPage = new LoginSignupPage(page);
    const email = await accounts.createViaApi("login.sessao");

    await loginPage.login(email.toUpperCase(), validAccount.password);

    await expect(loginPage.getLoginError()).toBeVisible();
    await expect(loginPage.navbarLogoutLink).toHaveCount(0);
  });

  test("LOG-09 - deve logar com espaços nas bordas do e-mail, aparados pelo input type=email do browser", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const email = await accounts.createViaApi("login.sessao");

    await loginPage.visit();
    await loginPage.fillLoginEmail(`  ${email}  `);
    await expect(loginPage.loginEmailInput).toHaveValue(email);
    await loginPage.fillLoginPassword(validAccount.password);
    await loginPage.submitLogin();

    await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();
  });

  test("LOG-10 - deve recusar login com a senha em caixa diferente (senha case-sensitive)", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const wrongCase = validAccount.password.toLowerCase();
    expect(wrongCase, "a variante precisa diferir da senha real").not.toBe(validAccount.password);
    const email = await accounts.createViaApi("login.sessao");

    await loginPage.login(email, wrongCase);

    await expect(loginPage.getLoginError()).toBeVisible();
  });

  test("LOG-11 - deve recusar login com espaço extra no fim da senha (senha não é aparada)", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const email = await accounts.createViaApi("login.sessao");

    await loginPage.login(email, `${validAccount.password} `);

    await expect(loginPage.getLoginError()).toBeVisible();
  });

  test("LOG-12 - deve manter a sessão após recarregar a página", async ({ page, accounts }) => {
    const loginPage = await loginAs(page, await accounts.createViaApi("login.sessao"));

    await page.reload();

    await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();
    await expect(loginPage.navbarLogoutLink).toBeVisible();
  });

  test("LOG-13 - deve compartilhar a sessão com uma nova aba do mesmo navegador", async ({ page, context, accounts }) => {
    await loginAs(page, await accounts.createViaApi("login.sessao"));

    const session = (await context.cookies()).find((cookie) => cookie.name === "sessionid");
    expect(session, "cookie de sessão").toBeDefined();
    expect(session!.httpOnly, "sessionid httpOnly").toBe(true);
    expect(session!.expires, "sessionid persistente (com expiração)").toBeGreaterThan(0);

    const newTab = await context.newPage();
    await newTab.goto("/");
    await expect(new LoginSignupPage(newTab).getLoggedInUser(validAccount.name)).toBeVisible();
  });

  test("LOG-14 - deve redirecionar /login para a home quando o usuário já está logado", async ({ page, accounts }) => {
    const loginPage = await loginAs(page, await accounts.createViaApi("login.sessao"));

    await page.goto("/login");

    await expect(page).toHaveURL(HOME_URL);
    await expect(loginPage.loginButton).toHaveCount(0);
    await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();
  });

  test("LOG-15 - deve alternar a navbar entre Signup / Login (visitante) e Logout + Delete Account (logado)", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);

    await page.goto("/");
    await expect(loginPage.navbarSignupLoginLink).toBeVisible();
    await expect(loginPage.navbarLogoutLink).toHaveCount(0);
    await expect(loginPage.deleteAccountLink).toHaveCount(0);
    await expect(loginPage.navbar).not.toContainText("Logged in as");

    await loginAs(page, await accounts.createViaApi("login.sessao"));

    await expect(loginPage.navbarLogoutLink).toBeVisible();
    await expect(loginPage.deleteAccountLink).toBeVisible();
    await expect(loginPage.navbarLoggedInAs).toContainText(`Logged in as ${validAccount.name}`);
    await expect(loginPage.navbarSignupLoginLink).toHaveCount(0);
  });

  test("LOG-16 - deve encerrar a sessão no servidor no logout (voltar no histórico não restaura o login)", async ({ page, accounts }) => {
    const loginPage = await loginAs(page, await accounts.createViaApi("login.sessao"));
    await page.goto("/products");

    await loginPage.logout();
    await expect(page).toHaveURL(/\/login$/);

    await page.goBack();
    await expect(page).toHaveURL(/\/products$/);
    await page.reload();
    await expect(loginPage.navbarLogoutLink).toHaveCount(0);
    await expect(loginPage.navbarSignupLoginLink).toBeVisible();
    const home = await page.request.get("/");
    expect(await home.text()).not.toContain("Logged in as");
  });

  test("LOG-17 - [BUG CONHECIDO] deve responder erro 500 do Django com DEBUG exposto ao acessar /logout deslogado", async ({ page }) => {
    test.info().annotations.push({
      type: "known-bug",
      description: "GET /logout sem sessão responde 500 (KeyError 'user_id') com a página de debug do Django (DEBUG = True) exposta.",
    });

    const response = await page.goto("/logout");

    expect(response?.status()).toBe(500);
    const body = (await response?.text()) ?? "";
    expect(body).toContain("KeyError");
    expect(body).toContain("user_id");
    expect(body).toContain("DEBUG = True");
  });

  test("LOG-18 - deve logar com senha longa de 200 caracteres", async ({ page, request, extraAccounts }) => {
    const loginPage = new LoginSignupPage(page);
    const password = textOfLength(auth.longPasswordLength, "x");
    const email = extraAccounts.newEmail("login.sessao", password);
    await createAccountViaApi(request, email, { ...validAccount, password });

    await loginPage.login(email, password);

    await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();
  });

  test("LOG-19 - deve trocar de conta após logout sem vazar o nome da sessão anterior", async ({ page, accounts }) => {
    const emailB = await accounts.createViaApi("login.sessao.b", { ...validAccount, name: auth.secondAccountName });
    const loginPage = await loginAs(page, await accounts.createViaApi("login.sessao"));

    await loginPage.logout();
    await loginPage.login(emailB, validAccount.password);

    await expect(loginPage.getLoggedInUser(auth.secondAccountName)).toBeVisible();
    await expect(loginPage.getLoggedInUser(validAccount.name)).toHaveCount(0);
  });

  test("LOG-20 - [BUG CONHECIDO] deve exibir /signup com navbar de visitante mesmo com a sessão ativa", async ({ page, accounts }) => {
    test.info().annotations.push({
      type: "known-bug",
      description: "GET /signup com sessão ativa mostra a tela de login e a navbar de visitante, embora a sessão continue válida nas outras páginas.",
    });
    const loginPage = await loginAs(page, await accounts.createViaApi("login.sessao"));

    await page.goto("/signup");
    await expect(loginPage.loginButton).toBeVisible();
    await expect(loginPage.navbarLogoutLink).toHaveCount(0);
    await expect(loginPage.navbarSignupLoginLink).toBeVisible();

    await page.goto("/");
    await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();
  });

  test("LOG-21 - [BUG CONHECIDO] deve devolver a senha digitada em texto puro no HTML após login inválido", async ({ page }) => {
    test.info().annotations.push({
      type: "known-bug",
      description: "Após login inválido, o HTML da resposta traz a senha digitada no atributo value do campo de senha.",
    });
    const loginPage = new LoginSignupPage(page);
    const loginResponse = page.waitForResponse(
      (res) => res.url().endsWith("/login") && res.request().method() === "POST"
    );

    await loginPage.login(account.invalidLogin.email, auth.echoedPassword);

    expect(await (await loginResponse).text()).toContain(`value="${auth.echoedPassword}"`);
    await expect(loginPage.getLoginError()).toBeVisible();
    await expect(loginPage.loginPasswordInput).toHaveValue(auth.echoedPassword);
  });

  test("LOG-22 - deve exibir o erro de credenciais dentro do bloco de login, sem afetar o bloco de signup", async ({ page }) => {
    const loginPage = new LoginSignupPage(page);

    await loginPage.login(account.invalidLogin.email, account.invalidLogin.password);

    await expect(loginPage.loginForm).toContainText("Your email or password is incorrect!");
    await expect(loginPage.signupForm).not.toContainText("Your email or password is incorrect!");
    await expect(loginPage.loginEmailInput).toHaveValue(account.invalidLogin.email);
    await expect(loginPage.signupNameInput).toHaveValue("");
  });
});
