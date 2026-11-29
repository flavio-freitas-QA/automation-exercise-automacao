import { Page, Locator } from "@playwright/test";

export class ProductsPage {
  readonly page: Page;
  readonly productCards: Locator;
  readonly productNames: Locator;
  readonly title: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.productCards = page.locator(".features_items .product-image-wrapper");
    this.productNames = page.locator(".features_items .productinfo p");
    this.title = page.locator("h2.title.text-center").first();
    this.searchInput = page.locator("#search_product");
    this.searchButton = page.locator("#submit_search");
  }

  async visit() {
    await this.page.goto("/products");
  }

  async productNamesText(): Promise<string[]> {
    return this.page
      .locator(".features_items .product-overlay p")
      .evaluateAll((els) => els.map((el) => (el.textContent ?? "").trim().replace(/\s+/g, " ")));
  }

  getFirstCardPrice(): Locator {
    return this.page.locator(".features_items .productinfo h2").first();
  }

  getFirstCardImage(): Locator {
    return this.page.locator(".features_items .productinfo img").first();
  }

  async addToCartFromGrid(productId: number) {
    await this.page
      .locator(`.features_items .productinfo a.add-to-cart[data-product-id='${productId}']`)
      .click();
  }

  async search(term: string) {
    await this.searchInput.fill(term);
    await this.searchButton.click();
  }

  async openCategory(user: string, category: string) {
    await this.page.locator(`.category-products a[href='#${user}']`).click();
    await this.page.locator(`#${user}`).getByRole("link", { name: category }).click();
  }

  async openBrand(brand: string) {
    await this.page.locator(".brands_products a", { hasText: brand }).click();
  }

  async getBrandSidebarCount(brand: string): Promise<number> {
    const text = await this.page
      .locator(".brands_products a", { hasText: brand })
      .locator("span")
      .textContent();
    return Number((text ?? "").replace(/[()]/g, ""));
  }

  get gridImages(): Locator {
    return this.page.locator(".features_items .productinfo img");
  }

  get viewProductLinks(): Locator {
    return this.page.locator(".features_items .choose a");
  }

  get brandsSidebar(): Locator {
    return this.page.locator(".brands_products");
  }

  async visitCategory(id: number) {
    return this.page.goto(`/category_products/${id}`);
  }

  async visitBrand(brand: string) {
    return this.page.goto(`/brand_products/${brand}`);
  }

  async visitSearch(term: string) {
    return this.page.goto(`/products?search=${encodeURIComponent(term)}`);
  }

  async gridProductIds(): Promise<number[]> {
    return this.page
      .locator(".features_items .productinfo a.add-to-cart")
      .evaluateAll((els) => els.map((el) => Number(el.getAttribute("data-product-id"))));
  }

  async gridProductIdsSorted(): Promise<number[]> {
    return (await this.gridProductIds()).sort((a, b) => a - b);
  }

  async gridPrices(): Promise<{ id: number; price: string }[]> {
    return this.page.locator(".features_items .productinfo").evaluateAll((cards) =>
      cards.map((card) => ({
        id: Number(card.querySelector("a.add-to-cart")?.getAttribute("data-product-id")),
        price: (card.querySelector("h2")?.textContent ?? "").trim(),
      }))
    );
  }

  async openViewProduct(productId: number) {
    await this.page.locator(`.features_items .choose a[href='/product_details/${productId}']`).click();
  }

  categoryToggle(user: string): Locator {
    return this.page.locator(`.category-products a[href='#${user}']`);
  }

  categoryPanel(user: string): Locator {
    return this.page.locator(`.category-products #${user}`);
  }

  async categoryUserTypes(): Promise<string[]> {
    return this.page
      .locator(".category-products .panel-title a")
      .evaluateAll((els) => els.map((el) => (el.textContent ?? "").trim()));
  }

  async subcategoryNames(user: string): Promise<string[]> {
    return this.categoryPanel(user)
      .locator("li a")
      .evaluateAll((els) => els.map((el) => (el.textContent ?? "").trim()));
  }

  async sidebarBrands(): Promise<{ name: string; count: number }[]> {
    return this.page.locator(".brands_products li a").evaluateAll((els) =>
      els.map((el) => {
        const countText = el.querySelector("span")?.textContent ?? "";
        return {
          name: (el.textContent ?? "").replace(countText, "").trim(),
          count: Number(countText.replace(/[()]/g, "")),
        };
      })
    );
  }
}
