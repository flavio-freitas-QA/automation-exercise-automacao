import { callApi, defaultPassword, fullAccountPayload, HttpMethod, ApiResult } from "../../support/api-endpoints";
import { uniqueEmail } from "../../support/accounts";
import apiFixture from "../../fixtures/api.json";

const { messages, unsupportedMethods, jsonEndpoints, responseTime, partialUpdate } = apiFixture;
type Params = Record<string, string | undefined>;
type Endpoint = { method: string; path: string; form?: Params; params?: Params };
const defined = (p?: Params) =>
  p && (Object.fromEntries(Object.entries(p).filter(([, v]) => v !== undefined)) as Record<string, string>);
const label = (e: Endpoint) => `${e.method} ${e.path}`;

function collect<T>(endpoints: Endpoint[], pick: (result: ApiResult) => T) {
  const results: Record<string, T> = {};
  endpoints.forEach((e) => {
    callApi(e.method as HttpMethod, e.path, { form: defined(e.form), params: defined(e.params) }).then((result) => {
      results[label(e)] = pick(result);
    });
  });
  return cy.wrap(results);
}

describe("API - Contrato e não funcionais | AutomationExercise", () => {
  it("API-46 - deve recusar métodos não suportados com responseCode 405 no corpo e HTTP 200", () => {
    const expected = Object.fromEntries(
      unsupportedMethods.inContract.map((e) => [
        label(e),
        { status: 200, body: { responseCode: 405, message: messages.methodNotSupported } },
      ])
    );

    collect(unsupportedMethods.inContract, ({ status, body }) => ({ status, body })).should("deep.equal", expected);
  });

  it("API-47 - [BUG CONHECIDO] endpoints de conta respondem método não suportado fora do contrato, com HTTP 405 e corpo do framework", () => {
    const expected = Object.fromEntries(
      unsupportedMethods.outOfContract.map((e) => [
        label(e),
        { status: 405, body: { detail: `Method "${e.method}" not allowed.` } },
      ])
    );

    collect(unsupportedMethods.outOfContract, ({ status, body }) => ({ status, body })).should("deep.equal", expected);
  });

  it("API-48 - [BUG CONHECIDO] respostas JSON da API são anunciadas como Content-Type text/html", () => {
    collect(jsonEndpoints, ({ contentType, body }) => ({ contentType, responseCode: body.responseCode })).should(
      (results) => {
        jsonEndpoints.forEach((e) => {
          expect(results[label(e)].contentType, label(e)).to.contain("text/html");
          expect(results[label(e)].responseCode, `${label(e)}: o corpo é JSON apesar do cabeçalho`).to.eq(200);
        });
      }
    );
  });

  it("API-49 - deve responder às consultas dentro do limite de tempo aceitável", () => {
    collect(responseTime.endpoints, ({ durationMs, body }) => ({ durationMs, responseCode: body.responseCode })).should(
      (results) => {
        responseTime.endpoints.forEach((e) => {
          const { durationMs, responseCode } = results[label(e)];
          expect(responseCode, label(e)).to.eq(e.expectedCode);
          expect(durationMs, `${label(e)} em ${durationMs}ms`).to.be.lessThan(responseTime.maxMs);
        });
      }
    );
  });
  it("API-54 - deve executar criação, atualização e exclusão de conta dentro do limite de tempo aceitável", () => {
    const payload = fullAccountPayload(uniqueEmail("api", defaultPassword));
    const steps: [HttpMethod, string, Record<string, string>, number][] = [
      ["POST", "/api/createAccount", payload, 201],
      ["PUT", "/api/updateAccount", { ...payload, ...partialUpdate }, 200],
      ["DELETE", "/api/deleteAccount", { email: payload.email, password: payload.password }, 200],
    ];
    const results: Record<string, { responseCode: number; withinLimit: boolean; durationMs: number }> = {};

    steps.forEach(([method, path, form]) => {
      callApi(method, path, { form }).then(({ body, durationMs }) => {
        results[`${method} ${path}`] = { responseCode: body.responseCode, withinLimit: durationMs < responseTime.maxMs, durationMs };
      });
    });

    cy.wrap(results).should((r) => {
      steps.forEach(([method, path, , expectedCode]) => {
        const { responseCode, withinLimit, durationMs } = r[`${method} ${path}`];
        expect(responseCode, `${method} ${path}`).to.eq(expectedCode);
        expect(withinLimit, `${method} ${path} em ${durationMs}ms (limite ${responseTime.maxMs}ms)`).to.be.true;
      });
    });
  });
});
