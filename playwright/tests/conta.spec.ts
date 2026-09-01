import { test, expect } from "../support/fixtures";
import { updateAccountViaApi, getUserByEmail } from "../support/api";
import { LoginSignupPage } from "../pages/LoginSignupPage";
import { AccountInfoPage } from "../pages/AccountInfoPage";
import account from "../fixtures/account.json";
import { monthNumber } from "../support/helpers";

// O AutomationExercise não tem páginas de visualização/edição de conta na UI —
// o gerenciamento de conta existe apenas na API (/api/updateAccount,
// /api/getUserDetailByEmail). Estes cenários exercitam exatamente essa
// integração UI+API, o diferencial deste projeto sobre o Sauce Demo.
const { validAccount, updatedAccount } = account;

test.describe("Conta - Gerenciamento via API + UI | AutomationExercise", () => {
  // ==========================================================================
  // SCENARIO 16: Atualizar dados da conta via API e validar persistência na UI
  // ==========================================================================
  test("16 - deve atualizar dados da conta via API e refletir a mudança no login via UI", async ({ page, request, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const email = await accounts.createViaApi("conta");

    // Atualiza nome e endereço via PUT /api/updateAccount
    await updateAccountViaApi(request, email, updatedAccount);

    // Persistência validada em duas frentes:
    // 1. API — os campos retornados refletem a atualização
    const user = await getUserByEmail(request, email);
    expect(user.name).toBe(updatedAccount.name);
    expect(user.address1).toBe(updatedAccount.address);
    expect(user.city).toBe(updatedAccount.city);
    expect(user.state).toBe(updatedAccount.state);
    expect(user.zipcode).toBe(updatedAccount.zipcode);

    // 2. UI — o login passa a exibir o novo nome na navbar
    await loginPage.login(email, updatedAccount.password);
    await expect(loginPage.getLoggedInUser(updatedAccount.name)).toBeVisible();
  });

  // ==========================================================================
  // SCENARIO 17: Cadastro via UI persistido corretamente (validação via API)
  // ==========================================================================
  test("17 - deve persistir no banco exatamente os dados preenchidos no formulário da UI", async ({ page, request, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfoPage = new AccountInfoPage(page);
    const email = accounts.newEmail("conta");

    // Cadastro completo pela UI (aqui o formulário é o objeto do teste)
    await loginPage.startSignup(validAccount.name, email);
    await accountInfoPage.completeRegistration(validAccount);
    await expect(accountInfoPage.getAccountCreatedMessage()).toBeVisible();

    // Validação campo a campo do que foi persistido, via API
    const user = await getUserByEmail(request, email);
    expect(user.name).toBe(validAccount.name);
    expect(user.email).toBe(email);
    expect(user.title).toBe("Mr");
    expect(user.birth_day).toBe(validAccount.day);
    // O <select> de mês da UI submete o value numérico ("6"), não o label
    // ("June") — e a API armazena o que recebe, sem normalizar (conta criada
    // via API guarda "June"). Para conta criada pela UI, o persistido é o número.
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

  // ==========================================================================
  // SCENARIO 18: Rota de conta sem autenticação
  // ==========================================================================
  test("18 - deve redirecionar /account para a home sem expor sessão quando deslogado", async ({ page }) => {
    const loginPage = new LoginSignupPage(page);

    // /account existe como rota, mas deslogado o site redireciona (302) para a
    // home — sem página de login intermediária e sem vazar estado autenticado.
    await page.goto("/account");

    await expect(page).toHaveURL(/automationexercise\.com\/$/);
    await expect(loginPage.signupLoginLink).toBeVisible();
    await expect(loginPage.logoutLink).toHaveCount(0);
  });
});
