import { test, expect, expectHtml5Invalid } from "../../support/fixtures";
import { LoginSignupPage } from "../../pages/LoginSignupPage";
import { AccountInfoPage } from "../../pages/AccountInfoPage";
import account from "../../fixtures/account.json";

const { validAccount } = account;

test.describe("Cadastro | AutomationExercise", () => {
  test("CAD-01 - deve criar uma conta com sucesso e depois excluí-la (fluxo feliz + limpeza)", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);
    const email = accounts.newEmail("cadastro");

    await loginPage.startSignup(validAccount.name, email);
    await accountInfoPage.completeRegistration(validAccount);

    await expect(accountInfoPage.getAccountCreatedMessage()).toBeVisible();
    await accountInfoPage.clickContinue();
    await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();

    await accountInfoPage.deleteAccount();
    await expect(accountInfoPage.getAccountDeletedMessage()).toBeVisible();
  });

  test("CAD-02 - deve impedir cadastro com e-mail já existente", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);

    const email = await accounts.createViaApi("cadastro");

    await loginPage.startSignup(validAccount.name, email);
    await expect(loginPage.getSignupError()).toBeVisible();
  });

  test("CAD-03 - deve impedir cadastro quando o campo nome está vazio (validação HTML5)", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);

    await loginPage.visit();
    await loginPage.fillSignupEmail(accounts.newEmail("cadastro"));
    await loginPage.submitSignup();

    await expectHtml5Invalid(loginPage.signupNameInput);
    await expect(page).toHaveURL(/\/login$/);
  });

  test("CAD-04 - deve impedir cadastro quando o campo e-mail está vazio (validação HTML5)", async ({ page }) => {
    const loginPage = new LoginSignupPage(page);

    await loginPage.visit();
    await loginPage.fillSignupName("Teste Nome");
    await loginPage.submitSignup();

    await expectHtml5Invalid(loginPage.signupEmailInput);
    await expect(page).toHaveURL(/\/login$/);
  });

  test("CAD-05 - deve impedir cadastro com e-mail em formato inválido (validação HTML5)", async ({ page }) => {
    const loginPage = new LoginSignupPage(page);

    await loginPage.visit();
    await loginPage.fillSignupName("Teste Nome");
    await loginPage.fillSignupEmail("email-invalido-sem-arroba");
    await loginPage.submitSignup();

    await expectHtml5Invalid(loginPage.signupEmailInput);
    await expect(page).toHaveURL(/\/login$/);
  });

  test("CAD-06 - deve impedir cadastro com senha vazia (campo obrigatório)", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);

    await loginPage.startSignup(validAccount.name, accounts.newEmail("cadastro"));

    await accountInfoPage.selectTitle("Mr");
    await accountInfoPage.selectBirthDate(validAccount.day, validAccount.month, validAccount.year);
    await accountInfoPage.fillAddressInfo(validAccount);
    await accountInfoPage.submitAccountCreation();

    await expectHtml5Invalid(accountInfoPage.passwordInput);
    await expect(page).toHaveURL(/\/signup$/);
  });

  test("CAD-07 - deve impedir cadastro com campos de endereço obrigatórios em branco", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);

    await loginPage.startSignup(validAccount.name, accounts.newEmail("cadastro"));

    await accountInfoPage.selectTitle("Mr");
    await accountInfoPage.fillPassword(validAccount.password);
    await accountInfoPage.selectBirthDate(validAccount.day, validAccount.month, validAccount.year);
    await accountInfoPage.submitAccountCreation();

    await expectHtml5Invalid(accountInfoPage.firstNameInput);
    await expect(page).toHaveURL(/\/signup$/);
  });

  test("CAD-08 - deve permitir cadastro com telefone 'inválido' (site não valida formato)", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);
    const email = accounts.newEmail("cadastro");

    await loginPage.startSignup(validAccount.name, email);
    await accountInfoPage.completeRegistration(validAccount, { mobileNumber: "abc" });

    await expect(accountInfoPage.getAccountCreatedMessage()).toBeVisible();
    await accountInfoPage.clickContinue();
    await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();
  });
});
