import LoginSignupPage from "../../support/pages/LoginSignupPage";
import AccountInfoPage from "../../support/pages/AccountInfoPage";
import { uniqueEmail } from "../../support/accounts";
import { shouldBeHtml5Invalid } from "../../support/helpers";
import { trackExtraAccount, deleteExtraAccounts, textOfLength } from "../../support/autenticacao";
import account from "../../fixtures/account.json";
import auth from "../../fixtures/autenticacao.json";

const { validAccount } = account;
const newEmail = (password = validAccount.password) => uniqueEmail("cad.fronteira", password);

describe("Cadastro: Fronteiras e Bugs | AutomationExercise", () => {
  afterEach(() => {
    deleteExtraAccounts();
  });

  it("CAD-19 - deve cadastrar e logar com senha de caracteres especiais e unicode", () => {
    const password = auth.specialPassword;
    const email = newEmail(password);

    LoginSignupPage.startSignup(validAccount.name, email);
    AccountInfoPage.selectTitle("Mr");
    AccountInfoPage.fillFieldLiteral("password", password);
    AccountInfoPage.selectBirthDate(validAccount.day, validAccount.month, validAccount.year);
    AccountInfoPage.fillAddressInfo(validAccount);
    AccountInfoPage.submitAccountCreation();
    AccountInfoPage.getAccountCreatedMessage().should("be.visible");

    AccountInfoPage.clickContinue();
    cy.url().should("eq", Cypress.config("baseUrl") + "/");
    LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");
    LoginSignupPage.logout();
    LoginSignupPage.checkOnLoginPage();
    LoginSignupPage.loginWithLiteralText(email, password);
    LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");
  });

  it("CAD-20 - deve aceitar e persistir textos de 1000 caracteres e nome de 300 (sem limite de tamanho)", () => {
    const email = newEmail();
    const longText = textOfLength(auth.longFieldLength);
    const longName = textOfLength(auth.longNameLength, "N");

    LoginSignupPage.startSignupWithLiteralName(longName, email);
    AccountInfoPage.fillPassword(validAccount.password);
    AccountInfoPage.fillAddressInfo(validAccount);
    ["first_name", "company", "address", "city"].forEach((field) => {
      AccountInfoPage.fillFieldLiteral(field, longText);
    });
    AccountInfoPage.submitAccountCreation();
    AccountInfoPage.getAccountCreatedMessage().should("be.visible");

    cy.getUserByEmail(email).then((user) => {
      expect(user.name).to.eq(longName);
      expect(user.first_name).to.eq(longText);
      expect(user.company).to.eq(longText);
      expect(user.address1).to.eq(longText);
      expect(user.city).to.eq(longText);
    });
  });

  it("CAD-21 - deve escapar HTML do nome exibido em Logged in as, sem executar script injetado", () => {
    const email = newEmail();
    const injected = auth.htmlInjectionName;

    LoginSignupPage.startSignupWithLiteralName(injected, email);
    AccountInfoPage.completeRegistration(validAccount);
    AccountInfoPage.getAccountCreatedMessage().should("be.visible");
    AccountInfoPage.clickContinue();

    LoginSignupPage.getNavbarLoggedInAs().should("contain.text", `Logged in as ${injected}`);
    cy.get("#xss-probe").should("not.exist");
    cy.window().then((win) => {
      expect((win as unknown as Record<string, unknown>).__xssProbe, "script injetado não executou").to.be.undefined;
    });
    cy.getUserByEmail(email).its("name").should("eq", injected);
  });

  it("CAD-22 - [BUG CONHECIDO] deve aceitar senha de 1 caractere (sem política de senha)", () => {
    const email = newEmail(auth.weakPassword);

    LoginSignupPage.startSignup(validAccount.name, email);
    AccountInfoPage.completeRegistration(validAccount, { password: auth.weakPassword });

    AccountInfoPage.getAccountCreatedMessage().should("be.visible");
    cy.getUserByEmail(email).its("email").should("eq", email);
  });

  it("CAD-23 - [BUG CONHECIDO] deve aceitar campos obrigatórios preenchidos só com espaços", () => {
    const email = newEmail();

    LoginSignupPage.startSignup(validAccount.name, email);
    AccountInfoPage.completeRegistration(validAccount, { firstName: auth.blankValue, address: auth.blankValue });

    AccountInfoPage.getAccountCreatedMessage().should("be.visible");
    cy.getUserByEmail(email).then((user) => {
      expect(user.first_name).to.eq(auth.blankValue);
      expect(user.address1).to.eq(auth.blankValue);
    });
  });

  it("CAD-24 - [BUG CONHECIDO] deve permitir conta duplicada com o mesmo e-mail em maiúsculas", () => {
    const email = newEmail();
    const upperEmail = trackExtraAccount(email.toUpperCase(), validAccount.password);
    cy.createAccountViaApi(email, validAccount);

    LoginSignupPage.startSignup(validAccount.name, upperEmail);
    AccountInfoPage.getAccountInfoTitle().should("be.visible");
    LoginSignupPage.getSignupError().should("not.exist");
    AccountInfoPage.completeRegistration(validAccount);
    AccountInfoPage.getAccountCreatedMessage().should("be.visible");

    cy.getUserByEmail(email).then((original) => {
      cy.getUserByEmail(upperEmail).then((duplicate) => {
        expect(duplicate.email).to.eq(upperEmail);
        expect(duplicate.id, "a variante em maiúsculas é outra conta").not.to.eq(original.id);
      });
    });
  });

  it("CAD-25 - deve barrar e-mail existente no bloco de signup sem abrir a etapa 2 nem alterar a conta original", () => {
    const email = newEmail();
    cy.createAccountViaApi(email, validAccount);

    LoginSignupPage.startSignup(auth.secondAccountName, email);

    LoginSignupPage.getSignupForm().should("contain.text", "Email Address already exist!");
    LoginSignupPage.getLoginForm().should("not.contain.text", "Email Address already exist!");
    cy.url().should("include", "/signup");
    AccountInfoPage.getPasswordField().should("not.exist");
    cy.getUserByEmail(email).its("name").should("eq", validAccount.name);
  });

  it("CAD-26 - deve exibir a tela de login/signup ao acessar /signup direto, sem o formulário de informações", () => {
    cy.visit("/signup");

    cy.url().should("include", "/signup");
    LoginSignupPage.getSignupFormTitle().should("have.text", "New User Signup!");
    LoginSignupPage.getLoginFormTitle().should("have.text", "Login to your account");
    AccountInfoPage.getPasswordField().should("not.exist");
    cy.contains("h2.title", /enter account information/i).should("not.exist");
  });

  it("CAD-27 - deve bloquear o cadastro quando qualquer campo obrigatório isolado está vazio", () => {
    LoginSignupPage.startSignup(validAccount.name, newEmail());
    AccountInfoPage.selectTitle("Mr");
    AccountInfoPage.fillPassword(validAccount.password);
    AccountInfoPage.selectBirthDate(validAccount.day, validAccount.month, validAccount.year);
    AccountInfoPage.fillAddressInfo(validAccount);

    auth.requiredAccountFields.forEach((field) => {
      AccountInfoPage.getField(field)
        .invoke("val")
        .then((original) => {
          AccountInfoPage.getField(field).clear();
          AccountInfoPage.submitAccountCreation();

          shouldBeHtml5Invalid(AccountInfoPage.getField(field));
          AccountInfoPage.checkOnSignupPage();

          AccountInfoPage.getField(field).type(String(original));
        });
    });
  });
});
