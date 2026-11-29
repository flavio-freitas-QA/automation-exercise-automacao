import { test, expect, callApi, fullAccountPayload, HttpMethod } from "../../support/api-endpoints";
import apiFixture from "../../fixtures/api.json";

const { messages, unsupportedMethods, jsonEndpoints, responseTime, partialUpdate } = apiFixture;
type Params = Record<string, string | undefined>;
type Endpoint = { method: string; path: string; form?: Params; params?: Params };
const defined = (p?: Params) =>
  p && (Object.fromEntries(Object.entries(p).filter(([, v]) => v !== undefined)) as Record<string, string>);
const call = (request: Parameters<typeof callApi>[0], e: Endpoint) =>
  callApi(request, e.method as HttpMethod, e.path, { form: defined(e.form), params: defined(e.params) });

test.describe("API - Contrato e não funcionais | AutomationExercise", () => {
  test("API-46 - deve recusar métodos não suportados com responseCode 405 no corpo e HTTP 200", async ({ request }) => {
    for (const endpoint of unsupportedMethods.inContract) {
      const { status, body } = await call(request, endpoint);
      const label = `${endpoint.method} ${endpoint.path}`;
      expect.soft(status, label).toBe(200);
      expect.soft(body, label).toEqual({ responseCode: 405, message: messages.methodNotSupported });
    }
  });

  test("API-47 - [BUG CONHECIDO] endpoints de conta respondem método não suportado fora do contrato, com HTTP 405 e corpo do framework", async ({ request }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "Método não suportado em createAccount/deleteAccount/updateAccount (e PATCH em productsList) responde HTTP 405 com {\"detail\": \"Method \\\"X\\\" not allowed.\"}, sem responseCode — diferente do resto da API (HTTP 200 + responseCode 405).",
    });

    for (const endpoint of unsupportedMethods.outOfContract) {
      const { status, body } = await call(request, endpoint);
      const label = `${endpoint.method} ${endpoint.path}`;
      expect.soft(status, label).toBe(405);
      expect.soft(body, label).toEqual({ detail: `Method "${endpoint.method}" not allowed.` });
    }
  });

  test("API-48 - [BUG CONHECIDO] respostas JSON da API são anunciadas como Content-Type text/html", async ({ request }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "Os endpoints da API devolvem JSON válido com Content-Type 'text/html; charset=utf-8'; clientes que confiam no cabeçalho (ex.: response.json() de libs HTTP) não parseiam o corpo.",
    });

    for (const endpoint of jsonEndpoints) {
      const { contentType, body } = await call(request, endpoint);
      const label = `${endpoint.method} ${endpoint.path}`;
      expect.soft(contentType, label).toContain("text/html");
      expect.soft(body.responseCode, `${label}: o corpo é JSON apesar do cabeçalho`).toBe(200);
    }
  });

  test("API-49 - deve responder às consultas dentro do limite de tempo aceitável", async ({ request }) => {
    for (const endpoint of responseTime.endpoints) {
      const { durationMs, body } = await call(request, endpoint);
      const label = `${endpoint.method} ${endpoint.path}`;
      expect(body.responseCode, label).toBe(endpoint.expectedCode);
      expect.soft(durationMs, `${label} em ${durationMs}ms`).toBeLessThan(responseTime.maxMs);
    }
  });
  test("API-54 - deve executar criação, atualização e exclusão de conta dentro do limite de tempo aceitável", async ({ request, accounts }) => {
    const payload = fullAccountPayload(accounts.newEmail("api"));
    const run = async (label: string, method: HttpMethod, path: string, form: Record<string, string>) => {
      const result = await callApi(request, method, path, { form });
      expect.soft(result.durationMs, `${label} em ${result.durationMs}ms`).toBeLessThan(responseTime.maxMs);
      return result.body.responseCode;
    };

    expect(await run("POST /api/createAccount", "POST", "/api/createAccount", payload)).toBe(201);
    expect(await run("PUT /api/updateAccount", "PUT", "/api/updateAccount", { ...payload, ...partialUpdate })).toBe(200);
    expect(
      await run("DELETE /api/deleteAccount", "DELETE", "/api/deleteAccount", { email: payload.email, password: payload.password })
    ).toBe(200);
  });
});
