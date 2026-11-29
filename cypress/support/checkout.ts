import type { AccountData } from "./types";

export type OrderItem = {
  id: number;
  name: string;
  category: string;
  price: number;
  quantity: number;
};

export type CheckoutAccount = AccountData & { company?: string; address2?: string };

export const rs = (value: number) => `Rs. ${value}`;

export const lineTotal = (item: OrderItem) => item.price * item.quantity;

export const orderTotal = (items: OrderItem[]) =>
  items.reduce((sum, item) => sum + lineTotal(item), 0);

export const normalizeText = (text: string) => text.replace(/\s+/g, " ").trim();

export function addressLinesFromAccount(account: CheckoutAccount, title: string): string[] {
  return [
    `${title}. ${account.firstName} ${account.lastName}`,
    account.company ?? "",
    account.address,
    account.address2 ?? "",
    `${account.city} ${account.state} ${account.zipcode}`,
    account.country,
    account.mobileNumber,
  ].map(normalizeText);
}

export function addressLinesFromApiUser(user: Record<string, string | number>): string[] {
  return [
    `${user.title}. ${user.first_name} ${user.last_name}`,
    String(user.company),
    String(user.address1),
    String(user.address2),
    `${user.city} ${user.state} ${user.zipcode}`,
    String(user.country),
  ].map(normalizeText);
}

export const invoiceText = (fullName: string, total: number) =>
  `Hi ${fullName}, Your total purchase amount is ${total}. Thank you`;

export function seedOrder(items: OrderItem[]) {
  cy.seedCart(items.flatMap((item) => Array<number>(item.quantity).fill(item.id)));
}

export function deleteAccountViaNavbar() {
  cy.get("a[href='/delete_account']").click();
  cy.location("pathname").should("eq", "/delete_account");
  cy.get("[data-qa='account-deleted']").should("have.text", "Account Deleted!");
  cy.get("[data-qa='continue-button']").click();
  cy.location("pathname").should("eq", "/");
  cy.get("a[href='/login']").should("contain.text", "Signup / Login");
}
