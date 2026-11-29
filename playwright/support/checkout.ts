import { Page, expect } from "@playwright/test";
import { seedCart } from "./cart";
import type { AccountData } from "./api";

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

export async function seedOrder(page: Page, items: OrderItem[]) {
  await seedCart(
    page,
    items.flatMap((item) => Array<number>(item.quantity).fill(item.id))
  );
}

export async function deleteAccountViaNavbar(page: Page) {
  await page.locator("a[href='/delete_account']").click();
  await expect(page).toHaveURL(/\/delete_account$/);
  await expect(page.locator("[data-qa='account-deleted']")).toHaveText("Account Deleted!");
  await page.locator("[data-qa='continue-button']").click();
  await expect(page).toHaveURL(/automationexercise\.com\/$/);
  await expect(page.locator("a[href='/login']")).toContainText("Signup / Login");
}
