import {
  callApi,
  createFullAccount,
  defaultPassword,
  expectedUserDetail,
  fullAccountPayload,
  getUserDetail,
  missingParamMessage,
  trackExtraAccount,
  deleteExtraAccounts,
} from "../../support/api-endpoints";
import { uniqueEmail } from "../../support/accounts";
import account from "../../fixtures/account.json";
import apiFixture from "../../fixtures/api.json";

const { messages, updatedFields, partialUpdate } = apiFixture;
const { validAccount, invalidLogin } = account;
const newEmail = () => uniqueEmail("api", defaultPassword);
const verifyLogin = (email: string, password: string) =>
  callApi("POST", "/api/verifyLogin", { form: { email, password } });

describe("API - Consulta, atualização e exclusão de conta | AutomationExercise", () => {
  afterEach(() => {
    deleteExtraAccounts();
  });

  it("API-33 - deve devolver os detalhes do usuário por e-mail com esquema completo e sem expor credenciais", () => {
    createFullAccount(newEmail()).then((payload) => {
      getUserDetail(payload.email).then(({ status, body }) => {
        expect(status).to.eq(200);
        expect(body.responseCode).to.eq(200);
        const expected = expectedUserDetail(payload);
        expect(Object.keys(body.user).sort()).to.deep.eq(["id", ...Object.keys(expected)].sort());
        expect(Number.isInteger(body.user.id)).to.be.true;
        expect(body.user).to.deep.include(expected);
        expect(body.user).to.not.have.property("password");
        expect(body.user).to.not.have.property("mobile_number");
      });
    });
  });

  it("API-34 - deve retornar responseCode 404 no getUserDetailByEmail para e-mail não cadastrado", () => {
    getUserDetail(invalidLogin.email)
      .its("body")
      .should("deep.equal", { responseCode: 404, message: messages.userDetailNotFound });
  });

  it("API-35 - deve retornar responseCode 400 no getUserDetailByEmail sem o parâmetro email", () => {
    callApi("GET", "/api/getUserDetailByEmail")
      .its("body")
      .should("deep.equal", { responseCode: 400, message: missingParamMessage("email", "GET") });
  });

  it("API-36 - [BUG CONHECIDO] getUserDetailByEmail com e-mail vazio não valida o parâmetro e expõe a conta cadastrada com e-mail vazio", () => {
    getUserDetail("").then(({ body }) => {
      if (body.responseCode === 200) return;
      const password = `${defaultPassword}-vazio-${Date.now()}-${Cypress._.random(1e6)}`;
      trackExtraAccount("", password);
      callApi("POST", "/api/createAccount", { form: fullAccountPayload("", password) })
        .its("body.responseCode")
        .should("be.oneOf", [201, 400]);
    });

    getUserDetail("").then(({ body }) => {
      expect(body.responseCode).to.eq(200);
      expect(body.user.email).to.eq("");
      expect(Object.keys(body.user).sort()).to.deep.eq(["id", ...Object.keys(expectedUserDetail({}))].sort());
    });
  });

  it("API-37 - deve atualizar todos os campos da conta com responseCode 200 no PUT updateAccount", () => {
    createFullAccount(newEmail()).then((original) => {
      const updated = { ...original, ...updatedFields };

      callApi("PUT", "/api/updateAccount", { form: updated }).then(({ status, body }) => {
        expect(status).to.eq(200);
        expect(body).to.deep.eq({ responseCode: 200, message: messages.userUpdated });
      });
      getUserDetail(original.email).its("body.user").should("deep.include", expectedUserDetail(updated));
      verifyLogin(original.email, original.password).its("body.responseCode").should("eq", 200);
    });
  });

  it("API-38 - deve aplicar atualização parcial preservando os campos não enviados", () => {
    createFullAccount(newEmail()).then((original) => {
      callApi("PUT", "/api/updateAccount", {
        form: { email: original.email, password: original.password, ...partialUpdate },
      })
        .its("body")
        .should("deep.equal", { responseCode: 200, message: messages.userUpdated });
      getUserDetail(original.email)
        .its("body.user")
        .should("deep.include", expectedUserDetail({ ...original, ...partialUpdate }));
    });
  });

  it("API-39 - deve retornar responseCode 404 ao atualizar conta inexistente", () => {
    callApi("PUT", "/api/updateAccount", {
      form: { ...fullAccountPayload(invalidLogin.email, invalidLogin.password), ...updatedFields },
    })
      .its("body")
      .should("deep.equal", { responseCode: 404, message: messages.accountNotFound });
  });

  it("API-40 - deve retornar responseCode 404 ao atualizar com senha errada sem alterar os dados", () => {
    createFullAccount(newEmail()).then((original) => {
      callApi("PUT", "/api/updateAccount", {
        form: { ...original, ...updatedFields, password: `${defaultPassword}-errada` },
      })
        .its("body")
        .should("deep.equal", { responseCode: 404, message: messages.accountNotFound });
      getUserDetail(original.email).its("body.user").should("deep.include", expectedUserDetail(original));
    });
  });

  it("API-41 - deve retornar responseCode 400 ao atualizar sem e-mail ou sem senha", () => {
    callApi("PUT", "/api/updateAccount", { form: { password: invalidLogin.password, ...updatedFields } })
      .its("body")
      .should("deep.equal", { responseCode: 400, message: missingParamMessage("email", "PUT") });
    callApi("PUT", "/api/updateAccount", { form: { email: invalidLogin.email, ...updatedFields } })
      .its("body")
      .should("deep.equal", { responseCode: 400, message: missingParamMessage("password", "PUT") });
  });

  it("API-42 - deve excluir a conta com responseCode 200 e invalidar login e consulta", () => {
    const email = newEmail();
    cy.createAccountViaApi(email, validAccount);

    callApi("DELETE", "/api/deleteAccount", { form: { email, password: defaultPassword } }).then(({ status, body }) => {
      expect(status).to.eq(200);
      expect(body).to.deep.eq({ responseCode: 200, message: messages.accountDeleted });
    });
    verifyLogin(email, defaultPassword)
      .its("body")
      .should("deep.equal", { responseCode: 404, message: messages.userNotFound });
    getUserDetail(email)
      .its("body")
      .should("deep.equal", { responseCode: 404, message: messages.userDetailNotFound });
  });

  it("API-43 - deve retornar responseCode 404 ao excluir com senha errada mantendo a conta intacta", () => {
    const email = newEmail();
    cy.createAccountViaApi(email, validAccount);

    callApi("DELETE", "/api/deleteAccount", { form: { email, password: `${defaultPassword}-errada` } })
      .its("body")
      .should("deep.equal", { responseCode: 404, message: messages.accountNotFound });
    verifyLogin(email, defaultPassword).its("body.responseCode").should("eq", 200);
  });

  it("API-44 - deve retornar responseCode 404 ao excluir conta inexistente", () => {
    callApi("DELETE", "/api/deleteAccount", { form: invalidLogin })
      .its("body")
      .should("deep.equal", { responseCode: 404, message: messages.accountNotFound });
  });

  it("API-45 - deve retornar responseCode 400 ao excluir sem e-mail ou sem senha", () => {
    callApi("DELETE", "/api/deleteAccount", { form: { password: invalidLogin.password } })
      .its("body")
      .should("deep.equal", { responseCode: 400, message: missingParamMessage("email", "DELETE") });
    callApi("DELETE", "/api/deleteAccount", { form: { email: invalidLogin.email } })
      .its("body")
      .should("deep.equal", { responseCode: 400, message: missingParamMessage("password", "DELETE") });
  });
  it("API-52 - deve diferenciar maiúsculas de minúsculas na consulta do getUserDetailByEmail", () => {
    const email = newEmail();
    cy.createAccountViaApi(email, validAccount);

    getUserDetail(email.toUpperCase())
      .its("body")
      .should("deep.equal", { responseCode: 404, message: messages.userDetailNotFound });
    getUserDetail(email).then(({ body }) => {
      expect(body.responseCode).to.eq(200);
      expect(body.user.email).to.eq(email);
    });
  });

  it("API-53 - deve retornar responseCode 404 ao atualizar ou excluir com o e-mail em outra caixa, mantendo a conta intacta", () => {
    createFullAccount(newEmail()).then((original) => {
      const upperEmail = original.email.toUpperCase();

      callApi("PUT", "/api/updateAccount", { form: { ...original, ...updatedFields, email: upperEmail } })
        .its("body")
        .should("deep.equal", { responseCode: 404, message: messages.accountNotFound });
      callApi("DELETE", "/api/deleteAccount", { form: { email: upperEmail, password: original.password } })
        .its("body")
        .should("deep.equal", { responseCode: 404, message: messages.accountNotFound });
      getUserDetail(original.email).its("body.user").should("deep.include", expectedUserDetail(original));
      verifyLogin(original.email, original.password).its("body.responseCode").should("eq", 200);
    });
  });
});
