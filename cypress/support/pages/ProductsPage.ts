// Page Object do catálogo (/products): grid de produtos, busca e navegação
// por categoria/marca. O grid não tem data-qa — a âncora estável é a
// estrutura .features_items / .productinfo (nome duplicado no overlay do
// card, por isso os seletores miram só o .productinfo).
class ProductsPage {
  visit() {
    cy.visit("/products", { failOnStatusCode: false });
  }

  getProductCards() {
    return cy.get(".features_items .product-image-wrapper");
  }

  getProductNames() {
    return cy.get(".features_items .productinfo p");
  }


  /**
   * Nomes dos produtos do grid, lidos da cópia do OVERLAY de hover
   * (.product-overlay p). Os auto-ads do Google reescrevem o <p> visível do
   * card de forma não determinística — transformam palavras do nome em links
   * de tópicos, ora truncando ("Men Tshirt" vira "Men" + link), ora anexando
   * lixo ("...PinkT-Shirts"). A cópia do overlay fica oculta até o hover e o
   * script de anúncios não a toca.
   */
  getProductNamesText() {
    return cy.get(".features_items .product-overlay p").then(($els) =>
      $els.toArray().map((el) => (el.textContent ?? "").trim().replace(/\s+/g, " "))
    );
  }

  getFirstCardPrice() {
    return cy.get(".features_items .productinfo h2").first();
  }

  getFirstCardImage() {
    return cy.get(".features_items .productinfo img").first();
  }

  getTitle() {
    return cy.get("h2.title.text-center").first();
  }

  // --- Busca ---
  search(term: string) {
    if (term) {
      cy.get("#search_product").clear().type(term);
    } else {
      cy.get("#search_product").clear();
    }
    cy.get("#submit_search").click();
  }

  // --- Sidebar de categorias (accordion Women/Men/Kids) ---
  openCategory(user: string, category: string) {
    cy.get(".category-products").contains("a", user).click();
    cy.get(`#${user}`).contains("a", category).click();
  }

  // --- Sidebar de marcas ---
  openBrand(brand: string) {
    cy.get(".brands_products").contains("a", brand).click();
  }

  /** Lê o contador "(n)" exibido na sidebar ao lado da marca. */
  getBrandSidebarCount(brand: string) {
    return cy
      .get(".brands_products a")
      .contains(brand)
      .find("span")
      .invoke("text")
      .then((text) => Number(text.replace(/[()]/g, "")));
  }
}

export default new ProductsPage();
