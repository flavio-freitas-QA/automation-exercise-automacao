import { Page, Locator } from "@playwright/test";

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

  async addToCart() {
    await this.page.locator("button.cart").click();
  }

  get image(): Locator {
    return this.page.locator(".view-product img");
  }

  get productIdInput(): Locator {
    return this.page.locator("#product_id");
  }

  get addToCartButton(): Locator {
    return this.page.locator("button.cart");
  }

  get reviewTab(): Locator {
    return this.page.locator("a[href='#reviews']");
  }

  get reviewForm(): Locator {
    return this.page.locator("#review-form");
  }

  get reviewName(): Locator {
    return this.page.locator("#review-form #name");
  }

  get reviewEmail(): Locator {
    return this.page.locator("#review-form #email");
  }

  get reviewText(): Locator {
    return this.page.locator("#review-form #review");
  }

  get reviewSuccess(): Locator {
    return this.page.locator("#review-section .alert-success");
  }

  get reviewSection(): Locator {
    return this.page.locator("#review-section");
  }

  async visitRaw(idSegment: string) {
    return this.page.goto(`/product_details/${idSegment}`);
  }

  async fillReview(name: string, email: string, review: string) {
    await this.reviewName.fill(name);
    await this.reviewEmail.fill(email);
    await this.reviewText.fill(review);
  }

  async submitReview() {
    await this.page.locator("#button-review").click();
  }
}
