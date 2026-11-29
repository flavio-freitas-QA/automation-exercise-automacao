import type { AccountData } from "./types";
import { toApiPayload } from "./accounts";

type ApiBody = { responseCode: number; message?: string; user?: Record<string, string | number> };

export function getUserDetailRaw(email: string) {
  return cy
    .request({ method: "GET", url: "/api/getUserDetailByEmail", qs: { email } })
    .its("body")
    .then((body) => JSON.parse(body) as ApiBody);
}

export function updateAccountRaw(email: string, account: AccountData) {
  return cy
    .request({ method: "PUT", url: "/api/updateAccount", form: true, body: toApiPayload(account, email) })
    .its("body")
    .then((body) => JSON.parse(body) as ApiBody);
}

export function deleteAccountRaw(email: string, password: string) {
  return cy
    .request({ method: "DELETE", url: "/api/deleteAccount", form: true, body: { email, password } })
    .its("body")
    .then((body) => JSON.parse(body) as ApiBody);
}

let extraAccounts: { email: string; password: string }[] = [];

export function trackExtraAccount(email: string, password: string) {
  extraAccounts.push({ email, password });
  return email;
}

export function deleteExtraAccounts() {
  const pending = extraAccounts;
  extraAccounts = [];
  pending.forEach(({ email, password }) => {
    deleteAccountRaw(email, password).then(({ responseCode }) => {
      expect(responseCode, `limpeza da conta extra ${email}`).to.be.oneOf([200, 404]);
    });
  });
}

export const textOfLength = (length: number, char = "A") => char.repeat(length);
