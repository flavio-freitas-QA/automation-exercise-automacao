import { test, expect, callApi, defaultPassword } from "../../support/api-endpoints";
import account from "../../fixtures/account.json";
import apiFixture from "../../fixtures/api.json";

const { messages, injectionPayload } = apiFixture;
const { invalidLogin } = account;

test.describe("API - Verificação de login | AutomationExercise", () => {
  test("API-19 - deve validar credenciais existentes com responseCode 200 no POST verifyLogin", async ({ request, accounts }) => {
    const email = await accounts.createViaApi("api");

    const { status, body } = await callApi(request, "POST", "/api/verifyLogin", {
      form: { email, password: defaultPassword },
    });

    expect(status).toBe(200);
    expect(body).toEqual({ responseCode: 200, message: messages.userExists });
  });

  test("API-20 - deve retornar responseCode 400 no verifyLogin sem o parâmetro email", async ({ request }) => {
    const { body } = await callApi(request, "POST", "/api/verifyLogin", {
      form: { password: invalidLogin.password },
    });

    expect(body).toEqual({ responseCode: 400, message: messages.loginParamsMissing });
  });

  test("API-21 - deve retornar responseCode 400 no verifyLogin sem o parâmetro password", async ({ request }) => {
    const { body } = await callApi(request, "POST", "/api/verifyLogin", {
      form: { email: invalidLogin.email },
    });

    expect(body).toEqual({ responseCode: 400, message: messages.loginParamsMissing });
  });

  test("API-22 - deve recusar DELETE no verifyLogin com responseCode 405", async ({ request }) => {
    const { status, body } = await callApi(request, "DELETE", "/api/verifyLogin");

    expect(status).toBe(200);
    expect(body).toEqual({ responseCode: 405, message: messages.methodNotSupported });
  });

  test("API-23 - deve retornar responseCode 404 no verifyLogin com credenciais inexistentes", async ({ request }) => {
    const { body } = await callApi(request, "POST", "/api/verifyLogin", { form: invalidLogin });

    expect(body).toEqual({ responseCode: 404, message: messages.userNotFound });
  });

  test("API-24 - deve retornar responseCode 404 no verifyLogin com senha errada de conta existente", async ({ request, accounts }) => {
    const email = await accounts.createViaApi("api");

    const { body } = await callApi(request, "POST", "/api/verifyLogin", {
      form: { email, password: `${defaultPassword}-errada` },
    });

    expect(body).toEqual({ responseCode: 404, message: messages.userNotFound });
  });

  test("API-25 - deve diferenciar maiúsculas de minúsculas no e-mail e na senha do verifyLogin", async ({ request, accounts }) => {
    const email = await accounts.createViaApi("api");

    const upperEmail = await callApi(request, "POST", "/api/verifyLogin", {
      form: { email: email.toUpperCase(), password: defaultPassword },
    });
    const upperPassword = await callApi(request, "POST", "/api/verifyLogin", {
      form: { email, password: defaultPassword.toUpperCase() },
    });

    expect(upperEmail.body).toEqual({ responseCode: 404, message: messages.userNotFound });
    expect(upperPassword.body).toEqual({ responseCode: 404, message: messages.userNotFound });
  });
  test("API-51 - deve recusar payload de injeção de SQL no verifyLogin com responseCode 404", async ({ request, accounts }) => {
    const email = await accounts.createViaApi("api");
    const notFound = { responseCode: 404, message: messages.userNotFound };

    const bothFields = await callApi(request, "POST", "/api/verifyLogin", {
      form: { email: injectionPayload, password: injectionPayload },
    });
    const passwordOnly = await callApi(request, "POST", "/api/verifyLogin", {
      form: { email, password: injectionPayload },
    });

    expect(bothFields.body).toEqual(notFound);
    expect(passwordOnly.body).toEqual(notFound);
  });
});
