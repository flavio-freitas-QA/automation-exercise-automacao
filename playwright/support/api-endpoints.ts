import { APIRequestContext } from "@playwright/test";
import { test as base, expect } from "./fixtures";
import accountFixture from "../fixtures/account.json";
import apiFixture from "../fixtures/api.json";

type ExtraAccountsFixture = {
  extraAccounts: { track(email: string, password: string): void };
};

export const test = base.extend<ExtraAccountsFixture>({
  adBlock: async ({}, use) => {
    await use();
  },

  extraAccounts: async ({ request }, use) => {
    const tracked: { email: string; password: string }[] = [];
    await use({ track: (email, password) => tracked.push({ email, password }) });

    for (const { email, password } of tracked) {
      const { body } = await callApi(request, "DELETE", "/api/deleteAccount", {
        form: { email, password },
      });
      expect([200, 404], `limpeza da conta extra ${email}`).toContain(body.responseCode);
    }
  },
});

export { expect };

export type HttpMethod = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";

export type ApiResult = {
  status: number;
  body: any;
  contentType: string;
  durationMs: number;
};

export async function callApi(
  request: APIRequestContext,
  method: HttpMethod,
  path: string,
  options: { form?: Record<string, string>; params?: Record<string, string> } = {}
): Promise<ApiResult> {
  const started = Date.now();
  const response = await request.fetch(path, { method, form: options.form, params: options.params });
  const text = await response.text();
  const durationMs = Date.now() - started;
  return {
    status: response.status(),
    body: JSON.parse(text),
    contentType: response.headers()["content-type"] ?? "",
    durationMs,
  };
}

export const missingParamMessage = (param: string, method: HttpMethod) =>
  `Bad request, ${param} parameter is missing in ${method} request.`;

export const defaultPassword = accountFixture.validAccount.password;

export type AccountPayload = typeof apiFixture.fullAccount & { email: string; password: string };

export function fullAccountPayload(email: string, password = defaultPassword): AccountPayload {
  return { ...apiFixture.fullAccount, email, password };
}

export function expectedUserDetail(payload: Partial<AccountPayload>) {
  return {
    name: payload.name,
    email: payload.email,
    title: payload.title,
    birth_day: payload.birth_date,
    birth_month: payload.birth_month,
    birth_year: payload.birth_year,
    first_name: payload.firstname,
    last_name: payload.lastname,
    company: payload.company,
    address1: payload.address1,
    address2: payload.address2,
    country: payload.country,
    state: payload.state,
    city: payload.city,
    zipcode: payload.zipcode,
  };
}

export type ApiProduct = {
  id: number;
  name: string;
  price: string;
  brand: string;
  category: { usertype: { usertype: string }; category: string };
};

export function searchOracle(products: ApiProduct[], term: string) {
  const needle = term.toLowerCase();
  return products.filter(
    (p) => p.name.toLowerCase().includes(needle) || p.category.category.toLowerCase().includes(needle)
  );
}

export async function getAllProducts(request: APIRequestContext) {
  const { body } = await callApi(request, "GET", "/api/productsList");
  expect(body.responseCode, "productsList via API").toBe(200);
  return body.products as ApiProduct[];
}

export async function searchProducts(request: APIRequestContext, term: string) {
  const { body } = await callApi(request, "POST", "/api/searchProduct", { form: { search_product: term } });
  expect(body.responseCode, `searchProduct "${term}"`).toBe(200);
  return body.products as ApiProduct[];
}

export async function getUserDetail(request: APIRequestContext, email: string) {
  return callApi(request, "GET", "/api/getUserDetailByEmail", { params: { email } });
}
