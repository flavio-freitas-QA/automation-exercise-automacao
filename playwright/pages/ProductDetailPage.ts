import { Page, Locator } from "@playwright/test";

// Page Object do detalhe de produto (/product_details/:id).
export class ProductDetailPage {
  readonly page: Page;
  readonly name: Locator;
  readonly category: Locator;
  readonly price: Locator;
  readonly availability: Locator;
  readonly condition: Locator;
  readonly brand: Locator;
  readonly quantityInput: Locator;

  constructor(page: Page) {
    this.page = page;
    this.name = page.locator(".product-information h2");
    this.category = page.locator(".product-information p", { hasText: "Category:" });
    this.price = page.locator(".product-information span span");
    this.availability = page.locator(".product-information p", { hasText: "Availability:" });
    this.condition = page.locator(".product-information p", { hasText: "Condition:" });
    this.brand = page.locator(".product-information p", { hasText: "Brand:" });
    this.quantityInput = page.locator("#quantity");
  }

  async visit(id: number) {
    await this.page.goto(`/product_details/${id}`);
  }

  async setQuantity(quantity: number) {
    await this.quantityInput.fill(String(quantity));
  }
}
