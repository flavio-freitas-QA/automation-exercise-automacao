/// <reference types="cypress" />
import type { AccountData } from "./types";
import { toApiPayload } from "./accounts";

Cypress.Commands.add("createAccountViaApi", (email: string, account: AccountData) => {
  cy.request({
    method: "POST",
    url: "/api/createAccount",
    form: true,
    body: toApiPayload(account, email),
  })
    .its("body")
    .then((body) => {
      expect(JSON.parse(body).responseCode, `criação da conta ${email} via API`).to.eq(201);
    });
});

Cypress.Commands.add("updateAccountViaApi", (email: string, account: AccountData) => {
  cy.request({
    method: "PUT",
    url: "/api/updateAccount",
    form: true,
    body: toApiPayload(account, email),
  })
    .its("body")
    .then((body) => {
      expect(JSON.parse(body).responseCode, `atualização da conta ${email} via API`).to.eq(200);
    });
});

Cypress.Commands.add("getUserByEmail", (email: string) => {
  return cy
    .request({
      method: "GET",
      url: "/api/getUserDetailByEmail",
      qs: { email },
    })
    .its("body")
    .then((body) => {
      const parsed = JSON.parse(body);
      expect(parsed.responseCode, `consulta da conta ${email} via API`).to.eq(200);
      return parsed.user;
    });
});

export type ApiProduct = {
  id: number;
  name: string;
  price: string;
  brand: string;
  category: { usertype: { usertype: string }; category: string };
};

Cypress.Commands.add("getProductsApi", () => {
  return cy
    .request("GET", "/api/productsList")
    .its("body")
    .then((body) => {
      const parsed = JSON.parse(body);
      expect(parsed.responseCode, "productsList via API").to.eq(200);
      return parsed.products as ApiProduct[];
    });
});

Cypress.Commands.add("searchProductsApi", (term: string) => {
  return cy
    .request({
      method: "POST",
      url: "/api/searchProduct",
      form: true,
      body: { search_product: term },
    })
    .its("body")
    .then((body) => {
      const parsed = JSON.parse(body);
      expect(parsed.responseCode, `searchProduct "${term}" via API`).to.eq(200);
      return parsed.products as ApiProduct[];
    });
});

Cypress.Commands.add("seedCart", (productIds: number[]) => {
  productIds.forEach((id) => {
    cy.request("GET", `/add_to_cart/${id}`).its("status").should("eq", 200);
  });
});

declare global {
  namespace Cypress {
    interface Chainable {
      createAccountViaApi(email: string, account: AccountData): Chainable<void>;
      updateAccountViaApi(email: string, account: AccountData): Chainable<void>;
      getUserByEmail(email: string): Chainable<Record<string, string | number>>;
      getProductsApi(): Chainable<ApiProduct[]>;
      searchProductsApi(term: string): Chainable<ApiProduct[]>;
      seedCart(productIds: number[]): Chainable<void>;
    }
  }
}

export {};
