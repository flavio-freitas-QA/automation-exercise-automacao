import { Page, expect } from "@playwright/test";

export async function seedCart(page: Page, productIds: number[]) {
  for (const id of productIds) {
    const response = await page.request.get(`/add_to_cart/${id}`);
    expect(response.status(), `semeadura do produto ${id} no carrinho`).toBe(200);
  }
}
