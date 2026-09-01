/// <reference types="cypress" />
import type { AccountData } from "./types";
import { toApiPayload } from "./accounts";

// A API do AutomationExercise responde sempre status HTTP 200 — o código real
// vem no campo `responseCode` do corpo (descoberta do dia 001). Por isso os
// comandos abaixo validam o corpo, nunca o status.

/**
 * Cria uma conta via API (POST /api/createAccount) — setup programático para
 * testes em que o cadastro é só pré-condição, não o objeto do teste.
 * Equivalente ao login programático do dia 007 do sauce-demo.
 */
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

/** Atualiza a conta via API (PUT /api/updateAccount). */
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

/** Busca os dados persistidos da conta (GET /api/getUserDetailByEmail). */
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


/** Produto como retornado pela API do site (campos usados nos testes). */
export type ApiProduct = {
  id: number;
  name: string;
  price: string;
  brand: string;
  category: { usertype: { usertype: string }; category: string };
};

/** Lista completa de produtos (GET /api/productsList). */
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

/** Busca de produtos (POST /api/searchProduct). */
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

declare global {
  namespace Cypress {
    interface Chainable {
      /** Cria uma conta via API — setup rápido quando o cadastro não é o objeto do teste. */
      createAccountViaApi(email: string, account: AccountData): Chainable<void>;
      /** Atualiza os dados da conta via API. */
      updateAccountViaApi(email: string, account: AccountData): Chainable<void>;
      /** Retorna os dados persistidos da conta, validando responseCode 200. */
      getUserByEmail(email: string): Chainable<Record<string, string | number>>;
      /** Lista completa de produtos via API. */
      getProductsApi(): Chainable<ApiProduct[]>;
      /** Busca de produtos via API. */
      searchProductsApi(term: string): Chainable<ApiProduct[]>;
    }
  }
}

export {};
