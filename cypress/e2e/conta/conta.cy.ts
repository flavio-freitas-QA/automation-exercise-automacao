import LoginSignupPage from "../../support/pages/LoginSignupPage";
import AccountInfoPage from "../../support/pages/AccountInfoPage";
import { uniqueEmail } from "../../support/accounts";
import account from "../../fixtures/account.json";
import { monthNumber } from "../../support/helpers";

// O AutomationExercise não tem páginas de visualização/edição de conta na UI —
// o gerenciamento de conta existe apenas na API (/api/updateAccount,
// /api/getUserDetailByEmail). Estes cenários exercitam exatamente essa
// integração UI+API, o diferencial deste projeto sobre o Sauce Demo.
const { validAccount, updatedAccount } = account;
const newEmail = () => uniqueEmail("conta", validAccount.password);

describe("Conta - Gerenciamento via API + UI | AutomationExercise", () => {
  // ==========================================================================
  // SCENARIO 16: Atualizar dados da conta via API e validar persistência na UI
  // ==========================================================================
  it("16 - deve atualizar dados da conta via API e refletir a mudança no login via UI", () => {
    const email = newEmail();
    cy.createAccountViaApi(email, validAccount);

    // Atualiza nome e endereço via PUT /api/updateAccount
    cy.updateAccountViaApi(email, updatedAccount);

    // Persistência validada em duas frentes:
    // 1. API — os campos retornados refletem a atualização
    cy.getUserByEmail(email).then((user) => {
      expect(user.name).to.eq(updatedAccount.name);
      expect(user.address1).to.eq(updatedAccount.address);
      expect(user.city).to.eq(updatedAccount.city);
      expect(user.state).to.eq(updatedAccount.state);
      expect(user.zipcode).to.eq(updatedAccount.zipcode);
    });

    // 2. UI — o login passa a exibir o novo nome na navbar
    LoginSignupPage.login(email, updatedAccount.password);
    LoginSignupPage.getLoggedInUser(updatedAccount.name).should("be.visible");
  });

  // ==========================================================================
  // SCENARIO 17: Cadastro via UI persistido corretamente (validação via API)
  // ==========================================================================
  it("17 - deve persistir no banco exatamente os dados preenchidos no formulário da UI", () => {
    const email = newEmail();

    // Cadastro completo pela UI (aqui o formulário é o objeto do teste)
    LoginSignupPage.startSignup(validAccount.name, email);
    AccountInfoPage.completeRegistration(validAccount);
    AccountInfoPage.getAccountCreatedMessage().should("be.visible");

    // Validação campo a campo do que foi persistido, via API
    cy.getUserByEmail(email).then((user) => {
      expect(user.name).to.eq(validAccount.name);
      expect(user.email).to.eq(email);
      expect(user.title).to.eq("Mr");
      expect(user.birth_day).to.eq(validAccount.day);
      // O <select> de mês da UI submete o value numérico ("6"), não o label
      // ("June") — e a API armazena o que recebe, sem normalizar (conta criada
      // via API guarda "June"). Para conta criada pela UI, o persistido é o número.
      expect(user.birth_month).to.eq(monthNumber(validAccount.month));
      expect(user.birth_year).to.eq(validAccount.year);
      expect(user.first_name).to.eq(validAccount.firstName);
      expect(user.last_name).to.eq(validAccount.lastName);
      expect(user.address1).to.eq(validAccount.address);
      expect(user.country).to.eq(validAccount.country);
      expect(user.state).to.eq(validAccount.state);
      expect(user.city).to.eq(validAccount.city);
      expect(user.zipcode).to.eq(validAccount.zipcode);
    });
  });

  // ==========================================================================
  // SCENARIO 18: Rota de conta sem autenticação
  // ==========================================================================
  it("18 - deve redirecionar /account para a home sem expor sessão quando deslogado", () => {
    // /account existe como rota, mas deslogado o site redireciona (302) para a
    // home — sem página de login intermediária e sem vazar estado autenticado.
    cy.visit("/account", { failOnStatusCode: false });

    cy.url().should("eq", Cypress.config("baseUrl") + "/");
    LoginSignupPage.getSignupLoginLink().should("be.visible");
    LoginSignupPage.getLogoutLink().should("not.exist");
  });
});
