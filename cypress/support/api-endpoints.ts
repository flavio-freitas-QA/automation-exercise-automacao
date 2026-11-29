import account from "../fixtures/account.json";
import apiFixture from "../fixtures/api.json";

export type HttpMethod = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";

export type ApiResult = {
  status: number;
  body: any;
  contentType: string;
  durationMs: number;
};

type CallOptions = { form?: Record<string, string>; params?: Record<string, string> };

export const parseBody = (body: unknown) => (typeof body === "string" ? JSON.parse(body) : body);

export function callApi(method: HttpMethod, path: string, options: CallOptions = {}): Cypress.Chainable<ApiResult> {
  return cy
    .request({
      method,
      url: path,
      form: true,
      body: options.form,
      qs: options.params,
      failOnStatusCode: false,
    })
    .then((response) => ({
      status: response.status,
      body: parseBody(response.body),
      contentType: String(response.headers["content-type"] ?? ""),
      durationMs: response.duration,
    }));
}

export const missingParamMessage = (param: string, method: HttpMethod) =>
  `Bad request, ${param} parameter is missing in ${method} request.`;

export const defaultPassword = account.validAccount.password;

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

export const productIds = (products: ApiProduct[]) => products.map((p) => p.id);

export function getAllProducts(): Cypress.Chainable<ApiProduct[]> {
  return callApi("GET", "/api/productsList").then(({ body }) => {
    expect(body.responseCode, "productsList via API").to.eq(200);
    return body.products as ApiProduct[];
  });
}

export function searchProducts(term: string): Cypress.Chainable<ApiProduct[]> {
  return callApi("POST", "/api/searchProduct", { form: { search_product: term } }).then(({ body }) => {
    expect(body.responseCode, `searchProduct "${term}"`).to.eq(200);
    return body.products as ApiProduct[];
  });
}

export const getUserDetail = (email: string) => callApi("GET", "/api/getUserDetailByEmail", { params: { email } });

export function createFullAccount(email: string): Cypress.Chainable<AccountPayload> {
  const payload = fullAccountPayload(email);
  return callApi("POST", "/api/createAccount", { form: payload }).then(({ body }) => {
    expect(body.responseCode, `setup: criação da conta ${email}`).to.eq(201);
    return payload;
  });
}

let extraAccounts: { email: string; password: string }[] = [];

export function trackExtraAccount(email: string, password: string) {
  extraAccounts.push({ email, password });
}

export function deleteExtraAccounts() {
  const pending = extraAccounts;
  extraAccounts = [];
  pending.forEach(({ email, password }) => {
    callApi("DELETE", "/api/deleteAccount", { form: { email, password } }).then(({ body }) => {
      expect(body.responseCode, `limpeza da conta extra ${email}`).to.be.oneOf([200, 404]);
    });
  });
}
