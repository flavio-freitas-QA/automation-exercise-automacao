import { APIRequestContext, expect } from "@playwright/test";
import accountFixture from "../fixtures/account.json";

/**
 * Tipo derivado direto do fixture (resolveJsonModule): um typo em qualquer
 * campo quebra o `npm run typecheck`.
 */
export type AccountData = typeof accountFixture.validAccount;

// A API do AutomationExercise responde sempre status HTTP 200 — o código real
// vem no campo `responseCode` do corpo (descoberta do dia 001). Por isso as
// funções abaixo validam o corpo, nunca o status.

/** Payload no formato esperado pelo /api/createAccount e /api/updateAccount. */
function toApiPayload(account: AccountData, email: string) {
  return {
    name: account.name,
    email,
    password: account.password,
    title: "Mr",
    birth_date: account.day,
    birth_month: account.month,
    birth_year: account.year,
    firstname: account.firstName,
    lastname: account.lastName,
    company: "",
    address1: account.address,
    address2: "",
    country: account.country,
    zipcode: account.zipcode,
    state: account.state,
    city: account.city,
    mobile_number: account.mobileNumber,
  };
}

/**
 * Cria uma conta via API — setup programático para testes em que o cadastro é
 * só pré-condição, não o objeto do teste.
 */
export async function createAccountViaApi(
  request: APIRequestContext,
  email: string,
  account: AccountData
) {
  const response = await request.post("/api/createAccount", {
    form: toApiPayload(account, email),
  });
  const body = JSON.parse(await response.text());
  expect(body.responseCode, `criação da conta ${email} via API`).toBe(201);
}

/** Atualiza a conta via API (PUT /api/updateAccount). */
export async function updateAccountViaApi(
  request: APIRequestContext,
  email: string,
  account: AccountData
) {
  const response = await request.put("/api/updateAccount", {
    form: toApiPayload(account, email),
  });
  const body = JSON.parse(await response.text());
  expect(body.responseCode, `atualização da conta ${email} via API`).toBe(200);
}

/** Busca os dados persistidos da conta (GET /api/getUserDetailByEmail). */
export async function getUserByEmail(request: APIRequestContext, email: string) {
  const response = await request.get("/api/getUserDetailByEmail", {
    params: { email },
  });
  const body = JSON.parse(await response.text());
  expect(body.responseCode, `consulta da conta ${email} via API`).toBe(200);
  return body.user as Record<string, string | number>;
}

/**
 * Exclui a conta via API. Aceita 200 (excluída) ou 404 (já excluída pelo
 * próprio teste, ex: fluxo de exclusão via UI) — ambos significam base limpa.
 */
export async function deleteAccountViaApi(
  request: APIRequestContext,
  email: string,
  password: string
) {
  const response = await request.delete("/api/deleteAccount", {
    form: { email, password },
  });
  const body = JSON.parse(await response.text());
  expect([200, 404], `limpeza da conta ${email}`).toContain(body.responseCode);
}

/** Produto como retornado pela API do site (campos usados nos testes). */
export type ApiProduct = {
  id: number;
  name: string;
  price: string;
  brand: string;
  category: { usertype: { usertype: string }; category: string };
};

/** Lista completa de produtos (GET /api/productsList). */
export async function getProductsApi(request: APIRequestContext) {
  const response = await request.get("/api/productsList");
  const body = JSON.parse(await response.text());
  expect(body.responseCode, "productsList via API").toBe(200);
  return body.products as ApiProduct[];
}

/** Busca de produtos (POST /api/searchProduct). */
export async function searchProductsApi(request: APIRequestContext, term: string) {
  const response = await request.post("/api/searchProduct", {
    form: { search_product: term },
  });
  const body = JSON.parse(await response.text());
  expect(body.responseCode, `searchProduct "${term}" via API`).toBe(200);
  return body.products as ApiProduct[];
}
