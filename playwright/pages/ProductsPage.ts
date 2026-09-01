import { Page, Locator } from "@playwright/test";

// Page Object do catálogo (/products): grid de produtos, busca e navegação
// por categoria/marca. O grid não tem data-qa — a âncora estável é a
// estrutura .features_items / .productinfo (nome duplicado no overlay do
// card, por isso os seletores miram só o .productinfo).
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


  /**
   * Nomes dos produtos do grid, lidos da cópia do OVERLAY de hover
   * (.product-overlay p). Os auto-ads do Google reescrevem o <p> visível do
   * card de forma não determinística — transformam palavras do nome em links
   * de tópicos, ora truncando ("Men Tshirt" vira "Men" + link), ora anexando
   * lixo ("...PinkT-Shirts"). A cópia do overlay fica oculta até o hover e o
   * script de anúncios não a toca.
   */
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

  // --- Busca ---
  async search(term: string) {
    await this.searchInput.fill(term);
    await this.searchButton.click();
  }

  // --- Sidebar de categorias (accordion Women/Men/Kids) ---
  async openCategory(user: string, category: string) {
    await this.page.locator(".category-products").getByRole("link", { name: user }).click();
    await this.page.locator(`#${user}`).getByRole("link", { name: category }).click();
  }

  // --- Sidebar de marcas ---
  async openBrand(brand: string) {
    await this.page.locator(".brands_products a", { hasText: brand }).click();
  }

  /** Lê o contador "(n)" exibido na sidebar ao lado da marca. */
  async getBrandSidebarCount(brand: string): Promise<number> {
    const text = await this.page
      .locator(".brands_products a", { hasText: brand })
      .locator("span")
      .textContent();
    return Number((text ?? "").replace(/[()]/g, ""));
  }
}
