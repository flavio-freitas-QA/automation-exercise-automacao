import {
  callApi,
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

const { messages, requiredCreateFields, optionalCreateFields, updatedFields, nonDomainValues } = apiFixture;
const newEmail = (password = defaultPassword) => uniqueEmail("api", password);
const createAccount = (form: Record<string, string>) => callApi("POST", "/api/createAccount", { form });

describe("API - Cadastro de conta | AutomationExercise", () => {
  afterEach(() => {
    deleteExtraAccounts();
  });

  it("API-26 - deve criar conta com todos os campos (responseCode 201) e persistir cada um deles", () => {
    const payload = fullAccountPayload(newEmail());

    createAccount(payload).then(({ status, body }) => {
      expect(status).to.eq(200);
      expect(body).to.deep.eq({ responseCode: 201, message: messages.userCreated });
    });
    getUserDetail(payload.email).then(({ body }) => {
      expect(body.responseCode).to.eq(200);
      expect(body.user).to.deep.include(expectedUserDetail(payload));
    });
  });

  it("API-27 - deve criar conta só com os campos obrigatórios, gravando os opcionais vazios", () => {
    const full = fullAccountPayload(newEmail());
    const requiredOnly = Object.fromEntries(
      Object.entries(full).filter(([field]) => requiredCreateFields.includes(field))
    );

    createAccount(requiredOnly).its("body").should("deep.equal", { responseCode: 201, message: messages.userCreated });
    getUserDetail(full.email).then(({ body }) => {
      const expected = expectedUserDetail({
        ...requiredOnly,
        ...Object.fromEntries(optionalCreateFields.map((field) => [field, ""])),
      });
      expect(body.user).to.deep.include(expected);
    });
  });

  it("API-28 - deve rejeitar com responseCode 400 o cadastro sem cada campo obrigatório", () => {
    const actual: Record<string, unknown> = {};
    const expected: Record<string, unknown> = {};

    requiredCreateFields.forEach((field) => {
      const payload: Record<string, string> = fullAccountPayload(newEmail());
      delete payload[field];
      if (field === "password") trackExtraAccount(payload.email, "");

      expected[field] = { responseCode: 400, message: missingParamMessage(field, "POST") };
      createAccount(payload).then(({ body }) => {
        actual[field] = body;
      });
    });

    cy.wrap(actual).should("deep.equal", expected);
  });

  it("API-29 - deve retornar responseCode 400 ao cadastrar e-mail já existente sem alterar a conta original", () => {
    const original = fullAccountPayload(newEmail());
    createAccount(original).its("body.responseCode").should("eq", 201);

    createAccount({ ...original, ...updatedFields })
      .its("body")
      .should("deep.equal", { responseCode: 400, message: messages.emailAlreadyExists });
    getUserDetail(original.email).its("body.user").should("deep.include", expectedUserDetail(original));
  });

  it("API-30 - [BUG CONHECIDO] createAccount aceita e-mail em formato inválido", () => {
    const invalidEmail = newEmail().split("@")[0];
    trackExtraAccount(invalidEmail, defaultPassword);

    createAccount(fullAccountPayload(invalidEmail))
      .its("body")
      .should("deep.equal", { responseCode: 201, message: messages.userCreated });
    getUserDetail(invalidEmail).its("body.user.email").should("eq", invalidEmail);
  });

  it("API-31 - [BUG CONHECIDO] createAccount aceita nome e senha vazios e o login com senha vazia é válido", () => {
    const email = newEmail("");

    createAccount({ ...fullAccountPayload(email, ""), name: "" })
      .its("body")
      .should("deep.equal", { responseCode: 201, message: messages.userCreated });
    callApi("POST", "/api/verifyLogin", { form: { email, password: "" } })
      .its("body")
      .should("deep.equal", { responseCode: 200, message: messages.userExists });
    getUserDetail(email).its("body.user.name").should("eq", "");
  });

  it("API-32 - [BUG CONHECIDO] createAccount permite duplicar a conta variando maiúsculas no e-mail", () => {
    const email = newEmail();
    const upperEmail = email.toUpperCase();
    trackExtraAccount(upperEmail, defaultPassword);
    cy.createAccountViaApi(email, account.validAccount);

    createAccount(fullAccountPayload(upperEmail))
      .its("body")
      .should("deep.equal", { responseCode: 201, message: messages.userCreated });

    getUserDetail(email).then((lower) => {
      getUserDetail(upperEmail).then((upper) => {
        expect(upper.body.user.email).to.eq(upperEmail);
        expect(upper.body.user.id).to.not.eq(lower.body.user.id);
      });
    });
  });
  it("API-50 - [BUG CONHECIDO] createAccount aceita valores fora do domínio em título, data de nascimento, país e telefone", () => {
    const payload = { ...fullAccountPayload(newEmail()), ...nonDomainValues };

    createAccount(payload).its("body").should("deep.equal", { responseCode: 201, message: messages.userCreated });
    getUserDetail(payload.email).its("body.user").should("deep.include", expectedUserDetail(payload));
  });
});
