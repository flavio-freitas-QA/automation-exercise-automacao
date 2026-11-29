import {
  test,
  expect,
  callApi,
  defaultPassword,
  expectedUserDetail,
  fullAccountPayload,
  getUserDetail,
  missingParamMessage,
  AccountPayload,
} from "../../support/api-endpoints";
import { APIRequestContext } from "@playwright/test";
import account from "../../fixtures/account.json";
import apiFixture from "../../fixtures/api.json";

const { messages, updatedFields, partialUpdate } = apiFixture;
const { invalidLogin } = account;

async function createFullAccount(request: APIRequestContext, email: string): Promise<AccountPayload> {
  const payload = fullAccountPayload(email);
  const { body } = await callApi(request, "POST", "/api/createAccount", { form: payload });
  expect(body.responseCode, `setup: criação da conta ${email}`).toBe(201);
  return payload;
}

test.describe("API - Consulta, atualização e exclusão de conta | AutomationExercise", () => {
  test("API-33 - deve devolver os detalhes do usuário por e-mail com esquema completo e sem expor credenciais", async ({ request, accounts }) => {
    const payload = await createFullAccount(request, accounts.newEmail("api"));

    const { status, body } = await getUserDetail(request, payload.email);

    expect(status).toBe(200);
    expect(body.responseCode).toBe(200);
    const expected = expectedUserDetail(payload);
    expect(Object.keys(body.user).sort()).toEqual(["id", ...Object.keys(expected)].sort());
    expect(Number.isInteger(body.user.id)).toBe(true);
    expect(body.user).toMatchObject(expected);
    expect(body.user).not.toHaveProperty("password");
    expect(body.user).not.toHaveProperty("mobile_number");
  });

  test("API-34 - deve retornar responseCode 404 no getUserDetailByEmail para e-mail não cadastrado", async ({ request }) => {
    const { body } = await getUserDetail(request, invalidLogin.email);

    expect(body).toEqual({ responseCode: 404, message: messages.userDetailNotFound });
  });

  test("API-35 - deve retornar responseCode 400 no getUserDetailByEmail sem o parâmetro email", async ({ request }) => {
    const { body } = await callApi(request, "GET", "/api/getUserDetailByEmail");

    expect(body).toEqual({ responseCode: 400, message: missingParamMessage("email", "GET") });
  });

  test("API-36 - [BUG CONHECIDO] getUserDetailByEmail com e-mail vazio não valida o parâmetro e expõe a conta cadastrada com e-mail vazio", async ({ request, extraAccounts }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "GET /api/getUserDetailByEmail?email= não responde 400: busca pelo e-mail vazio e devolve os dados pessoais da conta cadastrada com e-mail '' (aceita pelo createAccount).",
    });

    if ((await getUserDetail(request, "")).body.responseCode !== 200) {
      const password = `${defaultPassword}-vazio-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      extraAccounts.track("", password);
      const { body } = await callApi(request, "POST", "/api/createAccount", { form: fullAccountPayload("", password) });
      expect([201, 400], "setup: conta com e-mail vazio").toContain(body.responseCode);
    }

    const { body } = await getUserDetail(request, "");

    expect(body.responseCode).toBe(200);
    expect(body.user.email).toBe("");
    expect(Object.keys(body.user).sort()).toEqual(["id", ...Object.keys(expectedUserDetail({}))].sort());
  });

  test("API-37 - deve atualizar todos os campos da conta com responseCode 200 no PUT updateAccount", async ({ request, accounts }) => {
    const original = await createFullAccount(request, accounts.newEmail("api"));
    const updated = { ...original, ...updatedFields };

    const { status, body } = await callApi(request, "PUT", "/api/updateAccount", { form: updated });

    expect(status).toBe(200);
    expect(body).toEqual({ responseCode: 200, message: messages.userUpdated });
    expect((await getUserDetail(request, original.email)).body.user).toMatchObject(expectedUserDetail(updated));
    const login = await callApi(request, "POST", "/api/verifyLogin", {
      form: { email: original.email, password: original.password },
    });
    expect(login.body.responseCode).toBe(200);
  });

  test("API-38 - deve aplicar atualização parcial preservando os campos não enviados", async ({ request, accounts }) => {
    const original = await createFullAccount(request, accounts.newEmail("api"));

    const { body } = await callApi(request, "PUT", "/api/updateAccount", {
      form: { email: original.email, password: original.password, ...partialUpdate },
    });

    expect(body).toEqual({ responseCode: 200, message: messages.userUpdated });
    expect((await getUserDetail(request, original.email)).body.user).toMatchObject(
      expectedUserDetail({ ...original, ...partialUpdate })
    );
  });

  test("API-39 - deve retornar responseCode 404 ao atualizar conta inexistente", async ({ request }) => {
    const { body } = await callApi(request, "PUT", "/api/updateAccount", {
      form: { ...fullAccountPayload(invalidLogin.email, invalidLogin.password), ...updatedFields },
    });

    expect(body).toEqual({ responseCode: 404, message: messages.accountNotFound });
  });

  test("API-40 - deve retornar responseCode 404 ao atualizar com senha errada sem alterar os dados", async ({ request, accounts }) => {
    const original = await createFullAccount(request, accounts.newEmail("api"));

    const { body } = await callApi(request, "PUT", "/api/updateAccount", {
      form: { ...original, ...updatedFields, password: `${defaultPassword}-errada` },
    });

    expect(body).toEqual({ responseCode: 404, message: messages.accountNotFound });
    expect((await getUserDetail(request, original.email)).body.user).toMatchObject(expectedUserDetail(original));
  });

  test("API-41 - deve retornar responseCode 400 ao atualizar sem e-mail ou sem senha", async ({ request }) => {
    const withoutEmail = await callApi(request, "PUT", "/api/updateAccount", {
      form: { password: invalidLogin.password, ...updatedFields },
    });
    const withoutPassword = await callApi(request, "PUT", "/api/updateAccount", {
      form: { email: invalidLogin.email, ...updatedFields },
    });

    expect(withoutEmail.body).toEqual({ responseCode: 400, message: missingParamMessage("email", "PUT") });
    expect(withoutPassword.body).toEqual({ responseCode: 400, message: missingParamMessage("password", "PUT") });
  });

  test("API-42 - deve excluir a conta com responseCode 200 e invalidar login e consulta", async ({ request, accounts }) => {
    const email = await accounts.createViaApi("api");

    const { status, body } = await callApi(request, "DELETE", "/api/deleteAccount", {
      form: { email, password: defaultPassword },
    });

    expect(status).toBe(200);
    expect(body).toEqual({ responseCode: 200, message: messages.accountDeleted });
    const login = await callApi(request, "POST", "/api/verifyLogin", { form: { email, password: defaultPassword } });
    expect(login.body).toEqual({ responseCode: 404, message: messages.userNotFound });
    expect((await getUserDetail(request, email)).body).toEqual({
      responseCode: 404,
      message: messages.userDetailNotFound,
    });
  });

  test("API-43 - deve retornar responseCode 404 ao excluir com senha errada mantendo a conta intacta", async ({ request, accounts }) => {
    const email = await accounts.createViaApi("api");

    const { body } = await callApi(request, "DELETE", "/api/deleteAccount", {
      form: { email, password: `${defaultPassword}-errada` },
    });

    expect(body).toEqual({ responseCode: 404, message: messages.accountNotFound });
    const login = await callApi(request, "POST", "/api/verifyLogin", { form: { email, password: defaultPassword } });
    expect(login.body.responseCode).toBe(200);
  });

  test("API-44 - deve retornar responseCode 404 ao excluir conta inexistente", async ({ request }) => {
    const { body } = await callApi(request, "DELETE", "/api/deleteAccount", { form: invalidLogin });

    expect(body).toEqual({ responseCode: 404, message: messages.accountNotFound });
  });

  test("API-45 - deve retornar responseCode 400 ao excluir sem e-mail ou sem senha", async ({ request }) => {
    const withoutEmail = await callApi(request, "DELETE", "/api/deleteAccount", {
      form: { password: invalidLogin.password },
    });
    const withoutPassword = await callApi(request, "DELETE", "/api/deleteAccount", {
      form: { email: invalidLogin.email },
    });

    expect(withoutEmail.body).toEqual({ responseCode: 400, message: missingParamMessage("email", "DELETE") });
    expect(withoutPassword.body).toEqual({ responseCode: 400, message: missingParamMessage("password", "DELETE") });
  });
  test("API-52 - deve diferenciar maiúsculas de minúsculas na consulta do getUserDetailByEmail", async ({ request, accounts }) => {
    const email = await accounts.createViaApi("api");

    const upper = await getUserDetail(request, email.toUpperCase());
    const exact = await getUserDetail(request, email);

    expect(upper.body).toEqual({ responseCode: 404, message: messages.userDetailNotFound });
    expect(exact.body.responseCode).toBe(200);
    expect(exact.body.user.email).toBe(email);
  });

  test("API-53 - deve retornar responseCode 404 ao atualizar ou excluir com o e-mail em outra caixa, mantendo a conta intacta", async ({ request, accounts }) => {
    const original = await createFullAccount(request, accounts.newEmail("api"));
    const upperEmail = original.email.toUpperCase();

    const update = await callApi(request, "PUT", "/api/updateAccount", {
      form: { ...original, ...updatedFields, email: upperEmail },
    });
    const remove = await callApi(request, "DELETE", "/api/deleteAccount", {
      form: { email: upperEmail, password: original.password },
    });

    expect(update.body).toEqual({ responseCode: 404, message: messages.accountNotFound });
    expect(remove.body).toEqual({ responseCode: 404, message: messages.accountNotFound });
    expect((await getUserDetail(request, original.email)).body.user).toMatchObject(expectedUserDetail(original));
    const login = await callApi(request, "POST", "/api/verifyLogin", {
      form: { email: original.email, password: original.password },
    });
    expect(login.body.responseCode).toBe(200);
  });
});
