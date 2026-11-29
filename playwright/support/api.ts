import { APIRequestContext, expect } from "@playwright/test";
import accountFixture from "../fixtures/account.json";

export type AccountData = typeof accountFixture.validAccount;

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

export async function getUserByEmail(request: APIRequestContext, email: string) {
  const response = await request.get("/api/getUserDetailByEmail", {
    params: { email },
  });
  const body = JSON.parse(await response.text());
  expect(body.responseCode, `consulta da conta ${email} via API`).toBe(200);
  return body.user as Record<string, string | number>;
}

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

export type ApiProduct = {
  id: number;
  name: string;
  price: string;
  brand: string;
  category: { usertype: { usertype: string }; category: string };
};

export async function getProductsApi(request: APIRequestContext) {
  const response = await request.get("/api/productsList");
  const body = JSON.parse(await response.text());
  expect(body.responseCode, "productsList via API").toBe(200);
  return body.products as ApiProduct[];
}

export async function searchProductsApi(request: APIRequestContext, term: string) {
  const response = await request.post("/api/searchProduct", {
    form: { search_product: term },
  });
  const body = JSON.parse(await response.text());
  expect(body.responseCode, `searchProduct "${term}" via API`).toBe(200);
  return body.products as ApiProduct[];
}
