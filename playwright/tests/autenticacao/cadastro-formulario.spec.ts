import { test, expect } from "../../support/fixtures";
import { getUserByEmail } from "../../support/api";
import { monthNumber } from "../../support/helpers";
import { LoginSignupPage } from "../../pages/LoginSignupPage";
import { AccountInfoPage } from "../../pages/AccountInfoPage";
import account from "../../fixtures/account.json";
import auth from "../../fixtures/autenticacao.json";

const { validAccount } = account;

const ACCOUNT_CREATED = /account created!/i;
const ACCOUNT_DELETED = /account deleted!/i;

const range = (start: number, end: number, step = 1) =>
  Array.from({ length: Math.floor((end - start) / step) + 1 }, (_, i) => String(start + i * step));

test.describe("Cadastro: Formulário de Informações | AutomationExercise", () => {
  test("CAD-09 - deve completar o Test Case 1 oficial ponta a ponta pela UI, excluindo pelo link Delete Account", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);
    const email = accounts.newEmail("cad.form");

    await page.goto("/");
    await expect(page).toHaveTitle("Automation Exercise");
    await expect(page.locator("#slider")).toBeVisible();

    await loginPage.navbarSignupLoginLink.click();
    await expect(loginPage.signupFormTitle).toHaveText("New User Signup!");
    await loginPage.fillSignupName(validAccount.name);
    await loginPage.fillSignupEmail(email);
    await loginPage.submitSignup();

    await expect(accountInfoPage.accountInfoTitle).toBeVisible();
    await accountInfoPage.selectTitle("Mr");
    await accountInfoPage.fillPassword(validAccount.password);
    await accountInfoPage.selectBirthDate(validAccount.day, validAccount.month, validAccount.year);
    await accountInfoPage.newsletterCheckbox.check();
    await accountInfoPage.specialOffersCheckbox.check();
    await accountInfoPage.fillAddressInfo({ ...validAccount, ...auth.optionalFields });
    await accountInfoPage.submitAccountCreation();

    await expect(accountInfoPage.getAccountCreatedMessage()).toHaveText(ACCOUNT_CREATED);
    await accountInfoPage.clickContinue();
    await expect(page).toHaveURL(/automationexercise\.com\/$/);
    await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();

    await loginPage.clickDeleteAccount();
    await expect(accountInfoPage.getAccountDeletedMessage()).toHaveText(ACCOUNT_DELETED);
    await accountInfoPage.clickContinue();
    await expect(page).toHaveURL(/automationexercise\.com\/$/);
    await expect(loginPage.navbarSignupLoginLink).toBeVisible();
  });

  test("CAD-10 - deve pré-preencher nome e e-mail da etapa 1 no formulário, com o e-mail desabilitado", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);
    const email = accounts.newEmail("cad.form");

    await loginPage.startSignup(validAccount.name, email);
    await accountInfoPage.waitForForm();

    await expect(accountInfoPage.accountInfoTitle).toBeVisible();
    await expect(accountInfoPage.nameInput).toHaveValue(validAccount.name);
    await expect(accountInfoPage.nameInput).toBeEnabled();
    await expect(accountInfoPage.emailInput).toHaveValue(email);
    await expect(accountInfoPage.emailInput).toBeDisabled();
    await expect(page.locator("input[type='hidden'][name='email_address']")).toHaveValue(email);
  });

  test("CAD-11 - deve persistir o nome editado na etapa 2 no lugar do nome digitado na etapa 1", async ({ page, request, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);
    const email = accounts.newEmail("cad.form");

    await loginPage.startSignup(validAccount.name, email);
    await accountInfoPage.fillName(auth.editedName);
    await accountInfoPage.completeRegistration(validAccount);
    await expect(accountInfoPage.getAccountCreatedMessage()).toBeVisible();

    await accountInfoPage.clickContinue();
    await expect(loginPage.getLoggedInUser(auth.editedName)).toBeVisible();
    const user = await getUserByEmail(request, email);
    expect(user.name).toBe(auth.editedName);
  });

  test("CAD-12 - deve persistir o title Mrs selecionado no formulário", async ({ page, request, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);
    const email = accounts.newEmail("cad.form");

    await loginPage.startSignup(validAccount.name, email);
    await accountInfoPage.selectTitle("Mrs");
    await expect(accountInfoPage.titleRadio("Mrs")).toBeChecked();
    await expect(accountInfoPage.titleRadio("Mr")).not.toBeChecked();
    await accountInfoPage.fillPassword(validAccount.password);
    await accountInfoPage.selectBirthDate(validAccount.day, validAccount.month, validAccount.year);
    await accountInfoPage.fillAddressInfo(validAccount);
    await accountInfoPage.submitAccountCreation();
    await expect(accountInfoPage.getAccountCreatedMessage()).toBeVisible();

    const user = await getUserByEmail(request, email);
    expect(user.title).toBe("Mrs");
  });

  test("CAD-13 - deve permitir cadastro sem title e sem data de nascimento (opcionais persistidos vazios)", async ({ page, request, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);
    const email = accounts.newEmail("cad.form");

    await loginPage.startSignup(validAccount.name, email);
    await accountInfoPage.waitForForm();
    await accountInfoPage.fillPassword(validAccount.password);
    await accountInfoPage.fillAddressInfo(validAccount);
    await accountInfoPage.submitAccountCreation();
    await expect(accountInfoPage.getAccountCreatedMessage()).toBeVisible();

    const user = await getUserByEmail(request, email);
    expect(user.title).toBe("");
    expect(user.birth_day).toBe("");
    expect(user.birth_month).toBe("");
    expect(user.birth_year).toBe("");
  });

  test("CAD-14 - deve oferecer exatamente os países suportados no select de country, com India como padrão", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);

    await loginPage.startSignup(validAccount.name, accounts.newEmail("cad.form"));
    await accountInfoPage.waitForForm();

    const options = accountInfoPage.countrySelect.locator("option");
    await expect(options).toHaveText(auth.countries);
    expect(await options.evaluateAll((els) => els.map((el) => (el as HTMLOptionElement).value))).toEqual(auth.countries);
    await expect(accountInfoPage.countrySelect).toHaveValue(auth.defaultCountry);
  });

  test("CAD-15 - deve persistir os campos opcionais (company, address2) e um país diferente do padrão", async ({ page, request, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);
    const email = accounts.newEmail("cad.form");
    const { optionalFields } = auth;
    expect(optionalFields.country, "o cenário precisa de um país fora do padrão").not.toBe(auth.defaultCountry);

    await loginPage.startSignup(validAccount.name, email);
    await accountInfoPage.waitForForm();
    await accountInfoPage.fillPassword(validAccount.password);
    await accountInfoPage.fillAddressInfo({ ...validAccount, ...optionalFields });
    await accountInfoPage.submitAccountCreation();
    await expect(accountInfoPage.getAccountCreatedMessage()).toBeVisible();

    const user = await getUserByEmail(request, email);
    expect(user.company).toBe(optionalFields.company);
    expect(user.address2).toBe(optionalFields.address2);
    expect(user.country).toBe(optionalFields.country);
  });

  test("CAD-16 - deve oferecer dias 1 a 31, os 12 meses e anos de 2021 a 1900 na data de nascimento", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);
    const { daysInMonth, newestYear, oldestYear } = auth.birthDateSelect;
    const values = (select: import("@playwright/test").Locator) =>
      select.locator("option").evaluateAll((els) => els.map((el) => (el as HTMLOptionElement).value));

    await loginPage.startSignup(validAccount.name, accounts.newEmail("cad.form"));
    await accountInfoPage.waitForForm();

    expect(await values(accountInfoPage.daysSelect)).toEqual(["", ...range(1, daysInMonth)]);
    expect(await values(accountInfoPage.monthsSelect)).toEqual(["", ...range(1, auth.months.length)]);
    await expect(accountInfoPage.monthsSelect.locator("option")).toHaveText(["Month", ...auth.months]);
    expect(await values(accountInfoPage.yearsSelect)).toEqual(["", ...range(newestYear, oldestYear, -1)]);
  });

  test("CAD-17 - deve persistir a data de nascimento nos limites do select (31 de dezembro de 1900)", async ({ page, request, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);
    const email = accounts.newEmail("cad.form");
    const { day, month, year } = auth.boundaryBirthDate;

    await loginPage.startSignup(validAccount.name, email);
    await accountInfoPage.completeRegistration(validAccount, { day, month, year });
    await expect(accountInfoPage.getAccountCreatedMessage()).toBeVisible();

    const user = await getUserByEmail(request, email);
    expect(user.birth_day).toBe(day);
    expect(user.birth_month).toBe(monthNumber(month));
    expect(user.birth_year).toBe(year);
  });

  test("CAD-18 - deve enviar newsletter e ofertas marcadas no POST de criação da conta", async ({ page, request, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);
    const email = accounts.newEmail("cad.form");

    await loginPage.startSignup(validAccount.name, email);
    await accountInfoPage.waitForForm();
    const createRequest = page.waitForRequest(
      (req) => req.method() === "POST" && req.url().endsWith("/signup") && !!req.postData()?.includes("form_type=create_account")
    );

    await accountInfoPage.newsletterCheckbox.check();
    await accountInfoPage.specialOffersCheckbox.check();
    await accountInfoPage.completeRegistration(validAccount);

    const params = new URLSearchParams((await createRequest).postData() ?? "");
    expect(params.get("newsletter")).toBe("1");
    expect(params.get("optin")).toBe("1");
    await expect(accountInfoPage.getAccountCreatedMessage()).toBeVisible();

    const user = await getUserByEmail(request, email);
    expect(user).not.toHaveProperty("newsletter");
    expect(user).not.toHaveProperty("optin");
  });
});
