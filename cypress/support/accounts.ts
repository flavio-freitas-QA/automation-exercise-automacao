import type { AccountData } from "./types";

type TrackedAccount = { email: string; password: string };

let tracked: TrackedAccount[] = [];

export function resetTrackedAccounts() {
  tracked = [];
}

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
