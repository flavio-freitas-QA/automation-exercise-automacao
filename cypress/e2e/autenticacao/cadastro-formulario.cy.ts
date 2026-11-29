import LoginSignupPage from "../../support/pages/LoginSignupPage";
import AccountInfoPage from "../../support/pages/AccountInfoPage";
import { uniqueEmail } from "../../support/accounts";
import { monthNumber } from "../../support/helpers";
import account from "../../fixtures/account.json";
import auth from "../../fixtures/autenticacao.json";

const { validAccount } = account;
const newEmail = () => uniqueEmail("cad.form", validAccount.password);

const ACCOUNT_CREATED = /account created!/i;
const ACCOUNT_DELETED = /account deleted!/i;

const optionValues = (select: Cypress.Chainable<JQuery<HTMLElement>>) =>
  select.find("option").then(($options) => Cypress._.map($options, (o) => (o as HTMLOptionElement).value));

const optionLabels = (select: Cypress.Chainable<JQuery<HTMLElement>>) =>
  select.find("option").then(($options) => Cypress._.map($options, (o) => o.textContent?.trim()));

describe("Cadastro: Formulário de Informações | AutomationExercise", () => {
  it("CAD-09 - deve completar o Test Case 1 oficial ponta a ponta pela UI, excluindo pelo link Delete Account", () => {
    const email = newEmail();

    cy.visit("/");
    cy.title().should("eq", "Automation Exercise");
    cy.get("#slider").should("be.visible");

    LoginSignupPage.clickSignupLoginLink();
    LoginSignupPage.getSignupFormTitle().should("be.visible").and("have.text", "New User Signup!");
    LoginSignupPage.fillSignupName(validAccount.name);
    LoginSignupPage.fillSignupEmail(email);
    LoginSignupPage.submitSignup();

    AccountInfoPage.getAccountInfoTitle().should("be.visible");
    AccountInfoPage.selectTitle("Mr");
    AccountInfoPage.fillPassword(validAccount.password);
    AccountInfoPage.selectBirthDate(validAccount.day, validAccount.month, validAccount.year);
    AccountInfoPage.checkNewsletter();
    AccountInfoPage.checkSpecialOffers();
    AccountInfoPage.fillAddressInfo({ ...validAccount, ...auth.optionalFields });
    AccountInfoPage.submitAccountCreation();

    AccountInfoPage.getAccountCreatedMessage().should("be.visible").invoke("text").should("match", ACCOUNT_CREATED);
    AccountInfoPage.clickContinue();
    cy.url().should("eq", Cypress.config("baseUrl") + "/");
    LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");

    LoginSignupPage.clickDeleteAccount();
    AccountInfoPage.getAccountDeletedMessage().should("be.visible").invoke("text").should("match", ACCOUNT_DELETED);
    AccountInfoPage.clickContinue();
    cy.url().should("eq", Cypress.config("baseUrl") + "/");
    LoginSignupPage.getNavbarSignupLoginLink().should("be.visible");
  });

  it("CAD-10 - deve pré-preencher nome e e-mail da etapa 1 no formulário, com o e-mail desabilitado", () => {
    const email = newEmail();

    LoginSignupPage.startSignup(validAccount.name, email);

    AccountInfoPage.getAccountInfoTitle().should("be.visible");
    AccountInfoPage.getNameField().should("have.value", validAccount.name).and("be.enabled");
    AccountInfoPage.getEmailField().should("have.value", email).and("be.disabled");
    cy.get("input[type='hidden'][name='email_address']").should("have.value", email);
  });

  it("CAD-11 - deve persistir o nome editado na etapa 2 no lugar do nome digitado na etapa 1", () => {
    const email = newEmail();

    LoginSignupPage.startSignup(validAccount.name, email);
    AccountInfoPage.fillName(auth.editedName);
    AccountInfoPage.completeRegistration(validAccount);
    AccountInfoPage.getAccountCreatedMessage().should("be.visible");

    AccountInfoPage.clickContinue();
    LoginSignupPage.getLoggedInUser(auth.editedName).should("be.visible");
    cy.getUserByEmail(email).its("name").should("eq", auth.editedName);
  });

  it("CAD-12 - deve persistir o title Mrs selecionado no formulário", () => {
    const email = newEmail();

    LoginSignupPage.startSignup(validAccount.name, email);
    AccountInfoPage.selectTitle("Mrs");
    AccountInfoPage.getTitleRadio("Mrs").should("be.checked");
    AccountInfoPage.getTitleRadio("Mr").should("not.be.checked");
    AccountInfoPage.fillPassword(validAccount.password);
    AccountInfoPage.selectBirthDate(validAccount.day, validAccount.month, validAccount.year);
    AccountInfoPage.fillAddressInfo(validAccount);
    AccountInfoPage.submitAccountCreation();
    AccountInfoPage.getAccountCreatedMessage().should("be.visible");

    cy.getUserByEmail(email).its("title").should("eq", "Mrs");
  });

  it("CAD-13 - deve permitir cadastro sem title e sem data de nascimento (opcionais persistidos vazios)", () => {
    const email = newEmail();

    LoginSignupPage.startSignup(validAccount.name, email);
    AccountInfoPage.fillPassword(validAccount.password);
    AccountInfoPage.fillAddressInfo(validAccount);
    AccountInfoPage.submitAccountCreation();
    AccountInfoPage.getAccountCreatedMessage().should("be.visible");

    cy.getUserByEmail(email).then((user) => {
      expect(user.title).to.eq("");
      expect(user.birth_day).to.eq("");
      expect(user.birth_month).to.eq("");
      expect(user.birth_year).to.eq("");
    });
  });

  it("CAD-14 - deve oferecer exatamente os países suportados no select de country, com India como padrão", () => {
    LoginSignupPage.startSignup(validAccount.name, newEmail());

    optionValues(AccountInfoPage.getCountrySelect()).should("deep.equal", auth.countries);
    optionLabels(AccountInfoPage.getCountrySelect()).should("deep.equal", auth.countries);
    AccountInfoPage.getCountrySelect().should("have.value", auth.defaultCountry);
  });

  it("CAD-15 - deve persistir os campos opcionais (company, address2) e um país diferente do padrão", () => {
    const email = newEmail();
    const { optionalFields } = auth;
    expect(optionalFields.country, "o cenário precisa de um país fora do padrão").not.to.eq(auth.defaultCountry);

    LoginSignupPage.startSignup(validAccount.name, email);
    AccountInfoPage.fillPassword(validAccount.password);
    AccountInfoPage.fillAddressInfo({ ...validAccount, ...optionalFields });
    AccountInfoPage.submitAccountCreation();
    AccountInfoPage.getAccountCreatedMessage().should("be.visible");

    cy.getUserByEmail(email).then((user) => {
      expect(user.company).to.eq(optionalFields.company);
      expect(user.address2).to.eq(optionalFields.address2);
      expect(user.country).to.eq(optionalFields.country);
    });
  });

  it("CAD-16 - deve oferecer dias 1 a 31, os 12 meses e anos de 2021 a 1900 na data de nascimento", () => {
    const { daysInMonth, newestYear, oldestYear } = auth.birthDateSelect;
    const days = ["", ...Cypress._.range(1, daysInMonth + 1).map(String)];
    const monthValues = ["", ...auth.months.map((_, i) => String(i + 1))];
    const years = ["", ...Cypress._.range(newestYear, oldestYear - 1, -1).map(String)];

    LoginSignupPage.startSignup(validAccount.name, newEmail());

    optionValues(AccountInfoPage.getDaysSelect()).should("deep.equal", days);
    optionValues(AccountInfoPage.getMonthsSelect()).should("deep.equal", monthValues);
    optionLabels(AccountInfoPage.getMonthsSelect()).should("deep.equal", ["Month", ...auth.months]);
    optionValues(AccountInfoPage.getYearsSelect()).should("deep.equal", years);
  });

  it("CAD-17 - deve persistir a data de nascimento nos limites do select (31 de dezembro de 1900)", () => {
    const email = newEmail();
    const { day, month, year } = auth.boundaryBirthDate;

    LoginSignupPage.startSignup(validAccount.name, email);
    AccountInfoPage.completeRegistration(validAccount, { day, month, year });
    AccountInfoPage.getAccountCreatedMessage().should("be.visible");

    cy.getUserByEmail(email).then((user) => {
      expect(user.birth_day).to.eq(day);
      expect(user.birth_month).to.eq(monthNumber(month));
      expect(user.birth_year).to.eq(year);
    });
  });

  it("CAD-18 - deve enviar newsletter e ofertas marcadas no POST de criação da conta", () => {
    const email = newEmail();

    LoginSignupPage.startSignup(validAccount.name, email);
    AccountInfoPage.getAccountInfoTitle().should("be.visible");
    cy.intercept("POST", "/signup").as("createAccount");

    AccountInfoPage.checkNewsletter();
    AccountInfoPage.checkSpecialOffers();
    AccountInfoPage.completeRegistration(validAccount);

    cy.wait("@createAccount")
      .its("request.body")
      .then((body) => {
        const params = new URLSearchParams(String(body));
        expect(params.get("form_type")).to.eq("create_account");
        expect(params.get("newsletter")).to.eq("1");
        expect(params.get("optin")).to.eq("1");
      });
    AccountInfoPage.getAccountCreatedMessage().should("be.visible");

    cy.getUserByEmail(email).then((user) => {
      expect(user).not.to.have.property("newsletter");
      expect(user).not.to.have.property("optin");
    });
  });
});
