import type { AccountData } from "./types";

/**
 * Registro de contas criadas durante o teste + limpeza automática via API.
 *
 * O AutomationExercise persiste contas de verdade no banco do site. A limpeza
 * antiga ficava no fim do corpo de cada teste — se uma asserção anterior
 * falhasse, a conta vazava. Aqui o e2e.ts chama `deleteTrackedAccounts()` num
 * afterEach global, que roda mesmo quando o teste falha.
 *
 * A API responde 200 (excluída) ou 404 (já excluída pelo próprio teste, ex:
 * fluxo de exclusão via UI) — ambos significam base limpa.
 */
type TrackedAccount = { email: string; password: string };

let tracked: TrackedAccount[] = [];

export function resetTrackedAccounts() {
  tracked = [];
}

/**
 * Gera um e-mail único e já o registra para limpeza pós-teste.
 * O sufixo aleatório evita colisão de `Date.now()` entre execuções paralelas.
 */
export function uniqueEmail(prefix: string, password: string): string {
  const email = `flavio.portfolio.${prefix}.${Date.now()}.${Cypress._.random(1e6)}@example.com`;
  tracked.push({ email, password });
  return email;
}

export function deleteTrackedAccounts() {
  tracked.forEach(({ email, password }) => {
    cy.request({
      method: "DELETE",
      url: "/api/deleteAccount",
      form: true,
      body: { email, password },
    })
      .its("body")
      .then((body) => {
        const { responseCode } = JSON.parse(body);
        expect(responseCode, `limpeza da conta ${email}`).to.be.oneOf([200, 404]);
      });
  });
}

/** Payload da API no formato esperado pelo /api/createAccount e /api/updateAccount. */
export function toApiPayload(account: AccountData, email: string) {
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
