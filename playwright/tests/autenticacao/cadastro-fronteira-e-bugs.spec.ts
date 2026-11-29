import { test, expect, textOfLength } from "../../support/autenticacao";
import { expectHtml5Invalid } from "../../support/fixtures";
import { createAccountViaApi, getUserByEmail } from "../../support/api";
import { LoginSignupPage } from "../../pages/LoginSignupPage";
import { AccountInfoPage } from "../../pages/AccountInfoPage";
import account from "../../fixtures/account.json";
import auth from "../../fixtures/autenticacao.json";

const { validAccount } = account;

test.describe("Cadastro: Fronteiras e Bugs | AutomationExercise", () => {
  test("CAD-19 - deve cadastrar e logar com senha de caracteres especiais e unicode", async ({ page, extraAccounts }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);
    const password = auth.specialPassword;
    const email = extraAccounts.newEmail("cad.fronteira", password);

    await loginPage.startSignup(validAccount.name, email);
    await accountInfoPage.completeRegistration(validAccount, { password });
    await expect(accountInfoPage.getAccountCreatedMessage()).toBeVisible();

    await accountInfoPage.clickContinue();
    await expect(page).toHaveURL(/automationexercise\.com\/$/);
    await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();
    await loginPage.logout();
    await expect(page).toHaveURL(/\/login$/);
    await loginPage.login(email, password);
    await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();
  });

  test("CAD-20 - deve aceitar e persistir textos de 1000 caracteres e nome de 300 (sem limite de tamanho)", async ({ page, request, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);
    const email = accounts.newEmail("cad.fronteira");
    const longText = textOfLength(auth.longFieldLength);
    const longName = textOfLength(auth.longNameLength, "N");

    await loginPage.startSignup(longName, email);
    await accountInfoPage.waitForForm();
    await accountInfoPage.fillPassword(validAccount.password);
    await accountInfoPage.fillAddressInfo(validAccount);
    for (const field of ["first_name", "company", "address", "city"]) {
      await accountInfoPage.field(field).fill(longText);
    }
    await accountInfoPage.submitAccountCreation();
    await expect(accountInfoPage.getAccountCreatedMessage()).toBeVisible();

    const user = await getUserByEmail(request, email);
    expect(user.name).toBe(longName);
    expect(user.first_name).toBe(longText);
    expect(user.company).toBe(longText);
    expect(user.address1).toBe(longText);
    expect(user.city).toBe(longText);
  });

  test("CAD-21 - deve escapar HTML do nome exibido em Logged in as, sem executar script injetado", async ({ page, request, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);
    const email = accounts.newEmail("cad.fronteira");
    const injected = auth.htmlInjectionName;

    await loginPage.startSignup(injected, email);
    await accountInfoPage.completeRegistration(validAccount);
    await expect(accountInfoPage.getAccountCreatedMessage()).toBeVisible();
    await accountInfoPage.clickContinue();

    await expect(loginPage.navbarLoggedInAs).toContainText(`Logged in as ${injected}`);
    await expect(page.locator("#xss-probe")).toHaveCount(0);
    expect(
      await page.evaluate(() => (window as unknown as Record<string, unknown>).__xssProbe),
      "script injetado não executou"
    ).toBeUndefined();
    const user = await getUserByEmail(request, email);
    expect(user.name).toBe(injected);
  });

  test("CAD-22 - [BUG CONHECIDO] deve aceitar senha de 1 caractere (sem política de senha)", async ({ page, request, extraAccounts }) => {
    test.info().annotations.push({
      type: "known-bug",
      description: "Cadastro sem política de senha: senha de 1 caractere é aceita no cliente e no servidor.",
    });
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);
    const email = extraAccounts.newEmail("cad.fronteira", auth.weakPassword);

    await loginPage.startSignup(validAccount.name, email);
    await accountInfoPage.completeRegistration(validAccount, { password: auth.weakPassword });

    await expect(accountInfoPage.getAccountCreatedMessage()).toBeVisible();
    const user = await getUserByEmail(request, email);
    expect(user.email).toBe(email);
  });

  test("CAD-23 - [BUG CONHECIDO] deve aceitar campos obrigatórios preenchidos só com espaços", async ({ page, request, accounts }) => {
    test.info().annotations.push({
      type: "known-bug",
      description: "Campos obrigatórios aceitam só espaços: nem o cliente nem o servidor aparam o valor, e a conta é persistida com first_name/address1 em branco.",
    });
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);
    const email = accounts.newEmail("cad.fronteira");

    await loginPage.startSignup(validAccount.name, email);
    await accountInfoPage.completeRegistration(validAccount, { firstName: auth.blankValue, address: auth.blankValue });

    await expect(accountInfoPage.getAccountCreatedMessage()).toBeVisible();
    const user = await getUserByEmail(request, email);
    expect(user.first_name).toBe(auth.blankValue);
    expect(user.address1).toBe(auth.blankValue);
  });

  test("CAD-24 - [BUG CONHECIDO] deve permitir conta duplicada com o mesmo e-mail em maiúsculas", async ({ page, request, accounts, extraAccounts }) => {
    test.info().annotations.push({
      type: "known-bug",
      description: "Unicidade de e-mail case-sensitive: o mesmo e-mail em maiúsculas não dispara 'Email Address already exist!' e cria uma segunda conta.",
    });
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);
    const email = await accounts.createViaApi("cad.fronteira");
    const upperEmail = extraAccounts.track(email.toUpperCase(), validAccount.password);

    await loginPage.startSignup(validAccount.name, upperEmail);
    await expect(accountInfoPage.accountInfoTitle).toBeVisible();
    await expect(loginPage.getSignupError()).toHaveCount(0);
    await accountInfoPage.completeRegistration(validAccount);
    await expect(accountInfoPage.getAccountCreatedMessage()).toBeVisible();

    const original = await getUserByEmail(request, email);
    const duplicate = await getUserByEmail(request, upperEmail);
    expect(duplicate.email).toBe(upperEmail);
    expect(duplicate.id, "a variante em maiúsculas é outra conta").not.toBe(original.id);
  });

  test("CAD-25 - deve barrar e-mail existente no bloco de signup sem abrir a etapa 2 nem alterar a conta original", async ({ page, request, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);
    const email = await accounts.createViaApi("cad.fronteira");

    await loginPage.startSignup(auth.secondAccountName, email);

    await expect(loginPage.signupForm).toContainText("Email Address already exist!");
    await expect(loginPage.loginForm).not.toContainText("Email Address already exist!");
    await expect(page).toHaveURL(/\/signup$/);
    await expect(accountInfoPage.passwordInput).toHaveCount(0);
    const user = await getUserByEmail(request, email);
    expect(user.name).toBe(validAccount.name);
  });

  test("CAD-26 - deve exibir a tela de login/signup ao acessar /signup direto, sem o formulário de informações", async ({ page }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);

    await page.goto("/signup");

    await expect(page).toHaveURL(/\/signup$/);
    await expect(loginPage.signupFormTitle).toHaveText("New User Signup!");
    await expect(loginPage.loginFormTitle).toHaveText("Login to your account");
    await expect(accountInfoPage.passwordInput).toHaveCount(0);
    await expect(accountInfoPage.accountInfoTitle).toHaveCount(0);
  });

  test("CAD-27 - deve bloquear o cadastro quando qualquer campo obrigatório isolado está vazio", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);

    await loginPage.startSignup(validAccount.name, accounts.newEmail("cad.fronteira"));
    await accountInfoPage.selectTitle("Mr");
    await accountInfoPage.fillPassword(validAccount.password);
    await accountInfoPage.selectBirthDate(validAccount.day, validAccount.month, validAccount.year);
    await accountInfoPage.fillAddressInfo(validAccount);

    for (const field of auth.requiredAccountFields) {
      const input = accountInfoPage.field(field);
      const original = await input.inputValue();
      await input.fill("");
      await accountInfoPage.submitAccountCreation();

      await expectHtml5Invalid(input);
      await expect(page).toHaveURL(/\/signup$/);
      await expect(accountInfoPage.createAccountButton).toBeVisible();

      await input.fill(original);
    }
  });
});
