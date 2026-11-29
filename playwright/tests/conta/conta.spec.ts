import { test, expect } from "../../support/fixtures";
import { updateAccountViaApi, getUserByEmail } from "../../support/api";
import { LoginSignupPage } from "../../pages/LoginSignupPage";
import { AccountInfoPage } from "../../pages/AccountInfoPage";
import account from "../../fixtures/account.json";
import { monthNumber } from "../../support/helpers";

const { validAccount, updatedAccount } = account;

test.describe("Conta - Gerenciamento via API + UI | AutomationExercise", () => {
  test("CONTA-01 - deve atualizar dados da conta via API e refletir a mudança no login via UI", async ({ page, request, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const email = await accounts.createViaApi("conta");

    await updateAccountViaApi(request, email, updatedAccount);

    const user = await getUserByEmail(request, email);
    expect(user.name).toBe(updatedAccount.name);
    expect(user.address1).toBe(updatedAccount.address);
    expect(user.city).toBe(updatedAccount.city);
    expect(user.state).toBe(updatedAccount.state);
    expect(user.zipcode).toBe(updatedAccount.zipcode);

    await loginPage.login(email, updatedAccount.password);
    await expect(loginPage.getLoggedInUser(updatedAccount.name)).toBeVisible();
  });

  test("CONTA-02 - deve persistir no banco exatamente os dados preenchidos no formulário da UI", async ({ page, request, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);
    const email = accounts.newEmail("conta");

    await loginPage.startSignup(validAccount.name, email);
    await accountInfoPage.completeRegistration(validAccount);
    await expect(accountInfoPage.getAccountCreatedMessage()).toBeVisible();

    const user = await getUserByEmail(request, email);
    expect(user.name).toBe(validAccount.name);
    expect(user.email).toBe(email);
    expect(user.title).toBe("Mr");
    expect(user.birth_day).toBe(validAccount.day);
    expect(user.birth_month).toBe(monthNumber(validAccount.month));
    expect(user.birth_year).toBe(validAccount.year);
    expect(user.first_name).toBe(validAccount.firstName);
    expect(user.last_name).toBe(validAccount.lastName);
    expect(user.address1).toBe(validAccount.address);
    expect(user.country).toBe(validAccount.country);
    expect(user.state).toBe(validAccount.state);
    expect(user.city).toBe(validAccount.city);
    expect(user.zipcode).toBe(validAccount.zipcode);
  });

  test("CONTA-03 - deve redirecionar /account para a home sem expor sessão quando deslogado", async ({ page }) => {
    const loginPage = new LoginSignupPage(page);

    await page.goto("/account");

    await expect(page).toHaveURL(/automationexercise\.com\/$/);
    await expect(loginPage.signupLoginLink).toBeVisible();
    await expect(loginPage.logoutLink).toHaveCount(0);
  });
});
