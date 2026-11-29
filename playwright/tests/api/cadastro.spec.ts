import {
  test,
  expect,
  callApi,
  defaultPassword,
  expectedUserDetail,
  fullAccountPayload,
  getUserDetail,
  missingParamMessage,
} from "../../support/api-endpoints";
import apiFixture from "../../fixtures/api.json";

const { messages, requiredCreateFields, optionalCreateFields, updatedFields, nonDomainValues } = apiFixture;

test.describe("API - Cadastro de conta | AutomationExercise", () => {
  test("API-26 - deve criar conta com todos os campos (responseCode 201) e persistir cada um deles", async ({ request, accounts }) => {
    const payload = fullAccountPayload(accounts.newEmail("api"));

    const { status, body } = await callApi(request, "POST", "/api/createAccount", { form: payload });

    expect(status).toBe(200);
    expect(body).toEqual({ responseCode: 201, message: messages.userCreated });

    const detail = await getUserDetail(request, payload.email);
    expect(detail.body.responseCode).toBe(200);
    expect(detail.body.user).toMatchObject(expectedUserDetail(payload));
  });

  test("API-27 - deve criar conta só com os campos obrigatórios, gravando os opcionais vazios", async ({ request, accounts }) => {
    const full = fullAccountPayload(accounts.newEmail("api"));
    const requiredOnly = Object.fromEntries(
      Object.entries(full).filter(([field]) => requiredCreateFields.includes(field))
    );

    const { body } = await callApi(request, "POST", "/api/createAccount", { form: requiredOnly });
    expect(body).toEqual({ responseCode: 201, message: messages.userCreated });

    const { user } = (await getUserDetail(request, full.email)).body;
    const expected = expectedUserDetail({
      ...requiredOnly,
      ...Object.fromEntries(optionalCreateFields.map((field) => [field, ""])),
    });
    expect(user).toMatchObject(expected);
  });

  test("API-28 - deve rejeitar com responseCode 400 o cadastro sem cada campo obrigatório", async ({ request, accounts, extraAccounts }) => {
    for (const field of requiredCreateFields) {
      const payload: Record<string, string> = fullAccountPayload(accounts.newEmail("api"));
      delete payload[field];
      if (field === "password") extraAccounts.track(payload.email, "");

      const { body } = await callApi(request, "POST", "/api/createAccount", { form: payload });
      expect.soft(body, `cadastro sem "${field}"`).toEqual({
        responseCode: 400,
        message: missingParamMessage(field, "POST"),
      });
    }
  });

  test("API-29 - deve retornar responseCode 400 ao cadastrar e-mail já existente sem alterar a conta original", async ({ request, accounts }) => {
    const original = fullAccountPayload(accounts.newEmail("api"));
    expect((await callApi(request, "POST", "/api/createAccount", { form: original })).body.responseCode).toBe(201);

    const duplicate = { ...original, ...updatedFields };
    const { body } = await callApi(request, "POST", "/api/createAccount", { form: duplicate });

    expect(body).toEqual({ responseCode: 400, message: messages.emailAlreadyExists });
    expect((await getUserDetail(request, original.email)).body.user).toMatchObject(expectedUserDetail(original));
  });

  test("API-30 - [BUG CONHECIDO] createAccount aceita e-mail em formato inválido", async ({ request, accounts, extraAccounts }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "POST /api/createAccount não valida o formato do e-mail: um valor sem '@' cria a conta (201). A UI bloqueia pelo HTML5, mas a API aceita.",
    });

    const invalidEmail = accounts.newEmail("api").split("@")[0];
    extraAccounts.track(invalidEmail, defaultPassword);

    const { body } = await callApi(request, "POST", "/api/createAccount", {
      form: fullAccountPayload(invalidEmail),
    });

    expect(body).toEqual({ responseCode: 201, message: messages.userCreated });
    expect((await getUserDetail(request, invalidEmail)).body.user.email).toBe(invalidEmail);
  });

  test("API-31 - [BUG CONHECIDO] createAccount aceita nome e senha vazios e o login com senha vazia é válido", async ({ request, accounts, extraAccounts }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "POST /api/createAccount só checa a PRESENÇA dos campos: name='' e password='' criam a conta, e verifyLogin com senha vazia responde 'User exists!'.",
    });

    const email = accounts.newEmail("api");
    extraAccounts.track(email, "");

    const { body } = await callApi(request, "POST", "/api/createAccount", {
      form: { ...fullAccountPayload(email, ""), name: "" },
    });
    expect(body).toEqual({ responseCode: 201, message: messages.userCreated });

    const login = await callApi(request, "POST", "/api/verifyLogin", { form: { email, password: "" } });
    expect(login.body).toEqual({ responseCode: 200, message: messages.userExists });
    expect((await getUserDetail(request, email)).body.user.name).toBe("");
  });

  test("API-32 - [BUG CONHECIDO] createAccount permite duplicar a conta variando maiúsculas no e-mail", async ({ request, accounts, extraAccounts }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "A checagem de e-mail duplicado é case-sensitive: FULANO@EXAMPLE.COM cria uma segunda conta, distinta de fulano@example.com.",
    });

    const email = await accounts.createViaApi("api");
    const upperEmail = email.toUpperCase();
    extraAccounts.track(upperEmail, defaultPassword);

    const { body } = await callApi(request, "POST", "/api/createAccount", {
      form: fullAccountPayload(upperEmail),
    });
    expect(body).toEqual({ responseCode: 201, message: messages.userCreated });

    const lower = (await getUserDetail(request, email)).body.user;
    const upper = (await getUserDetail(request, upperEmail)).body.user;
    expect(upper.email).toBe(upperEmail);
    expect(upper.id).not.toBe(lower.id);
  });
  test("API-50 - [BUG CONHECIDO] createAccount aceita valores fora do domínio em título, data de nascimento, país e telefone", async ({ request, accounts }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "POST /api/createAccount grava sem validar title='Banana', birth_date='99', birth_month='Foo', birth_year='abc', country='Narnia' e mobile_number='abc'. A UI só oferece valores válidos (radio Mr/Mrs, selects de data e país), mas a API aceita qualquer texto.",
    });

    const payload = { ...fullAccountPayload(accounts.newEmail("api")), ...nonDomainValues };

    const { body } = await callApi(request, "POST", "/api/createAccount", { form: payload });

    expect(body).toEqual({ responseCode: 201, message: messages.userCreated });
    expect((await getUserDetail(request, payload.email)).body.user).toMatchObject(expectedUserDetail(payload));
  });
});
