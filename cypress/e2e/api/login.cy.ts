import { callApi, defaultPassword } from "../../support/api-endpoints";
import { uniqueEmail } from "../../support/accounts";
import account from "../../fixtures/account.json";
import apiFixture from "../../fixtures/api.json";

const { messages, injectionPayload } = apiFixture;
const { validAccount, invalidLogin } = account;

function createAccount() {
  const email = uniqueEmail("api", defaultPassword);
  cy.createAccountViaApi(email, validAccount);
  return email;
}

const verifyLogin = (form: Record<string, string>) => callApi("POST", "/api/verifyLogin", { form });

describe("API - Verificação de login | AutomationExercise", () => {
  it("API-19 - deve validar credenciais existentes com responseCode 200 no POST verifyLogin", () => {
    const email = createAccount();

    verifyLogin({ email, password: defaultPassword }).then(({ status, body }) => {
      expect(status).to.eq(200);
      expect(body).to.deep.eq({ responseCode: 200, message: messages.userExists });
    });
  });

  it("API-20 - deve retornar responseCode 400 no verifyLogin sem o parâmetro email", () => {
    verifyLogin({ password: invalidLogin.password })
      .its("body")
      .should("deep.equal", { responseCode: 400, message: messages.loginParamsMissing });
  });

  it("API-21 - deve retornar responseCode 400 no verifyLogin sem o parâmetro password", () => {
    verifyLogin({ email: invalidLogin.email })
      .its("body")
      .should("deep.equal", { responseCode: 400, message: messages.loginParamsMissing });
  });

  it("API-22 - deve recusar DELETE no verifyLogin com responseCode 405", () => {
    callApi("DELETE", "/api/verifyLogin").then(({ status, body }) => {
      expect(status).to.eq(200);
      expect(body).to.deep.eq({ responseCode: 405, message: messages.methodNotSupported });
    });
  });

  it("API-23 - deve retornar responseCode 404 no verifyLogin com credenciais inexistentes", () => {
    verifyLogin(invalidLogin).its("body").should("deep.equal", { responseCode: 404, message: messages.userNotFound });
  });

  it("API-24 - deve retornar responseCode 404 no verifyLogin com senha errada de conta existente", () => {
    const email = createAccount();

    verifyLogin({ email, password: `${defaultPassword}-errada` })
      .its("body")
      .should("deep.equal", { responseCode: 404, message: messages.userNotFound });
  });

  it("API-25 - deve diferenciar maiúsculas de minúsculas no e-mail e na senha do verifyLogin", () => {
    const email = createAccount();

    verifyLogin({ email: email.toUpperCase(), password: defaultPassword })
      .its("body")
      .should("deep.equal", { responseCode: 404, message: messages.userNotFound });
    verifyLogin({ email, password: defaultPassword.toUpperCase() })
      .its("body")
      .should("deep.equal", { responseCode: 404, message: messages.userNotFound });
  });
  it("API-51 - deve recusar payload de injeção de SQL no verifyLogin com responseCode 404", () => {
    const email = createAccount();
    const notFound = { responseCode: 404, message: messages.userNotFound };

    verifyLogin({ email: injectionPayload, password: injectionPayload }).its("body").should("deep.equal", notFound);
    verifyLogin({ email, password: injectionPayload }).its("body").should("deep.equal", notFound);
  });
});
