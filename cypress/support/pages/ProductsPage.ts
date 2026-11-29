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

  addToCartFromGrid(productId: number) {
    cy.get(`.features_items .productinfo a.add-to-cart[data-product-id='${productId}']`).click();
  }

  getRecommendedActiveAddToCartButtons() {
    return cy.get(".recommended_items .item.active a.add-to-cart");
  }

  getRecommendedSection() {
    return cy.get(".recommended_items");
  }

  search(term: string) {
    if (term) {
      cy.get("#search_product").clear().type(term);
    } else {
      cy.get("#search_product").clear();
    }
    cy.get("#submit_search").click();
  }

  openCategory(user: string, category: string) {
    cy.get(".category-products").contains("a", user).click();
    cy.get(`#${user}`).contains("a", category).click();
  }

  openBrand(brand: string) {
    cy.get(".brands_products").contains("a", brand).click();
  }

  getBrandSidebarCount(brand: string) {
    return cy
      .get(".brands_products a")
      .contains(brand)
      .find("span")
      .invoke("text")
      .then((text) => Number(text.replace(/[()]/g, "")));
  }

  visitCategory(id: number) {
    cy.visit(`/category_products/${id}`, { failOnStatusCode: false });
  }

  visitBrand(brand: string) {
    cy.visit(`/brand_products/${brand}`, { failOnStatusCode: false });
  }

  visitSearch(term: string) {
    cy.visit(`/products?search=${encodeURIComponent(term)}`, { failOnStatusCode: false });
  }

  getSearchInput() {
    return cy.get("#search_product");
  }

  getSearchButton() {
    return cy.get("#submit_search");
  }

  getGridProductIds() {
    return cy
      .get(".features_items .productinfo a.add-to-cart")
      .then(($els) => $els.toArray().map((el) => Number(el.getAttribute("data-product-id"))));
  }

  getGridProductIdsSorted() {
    return this.getGridProductIds().then((ids) => [...ids].sort((a, b) => a - b));
  }

  getGridPrices() {
    return cy.get(".features_items .productinfo").then(($cards) =>
      $cards.toArray().map((card) => ({
        id: Number(card.querySelector("a.add-to-cart")?.getAttribute("data-product-id")),
        price: (card.querySelector("h2")?.textContent ?? "").trim(),
      }))
    );
  }

  getGridImages() {
    return cy.get(".features_items .productinfo img");
  }

  getViewProductLinks() {
    return cy.get(".features_items .choose a");
  }

  openViewProduct(productId: number) {
    cy.get(`.features_items .choose a[href='/product_details/${productId}']`).click();
  }

  getCategoryToggle(user: string) {
    return cy.get(`.category-products a[href='#${user}']`);
  }

  getCategoryPanel(user: string) {
    return cy.get(`.category-products #${user}`);
  }

  getCategoryUserTypes() {
    return cy
      .get(".category-products .panel-title a")
      .then(($els) => $els.toArray().map((el) => (el.textContent ?? "").trim()));
  }

  getSubcategoryNames(user: string) {
    return cy
      .get(`.category-products #${user} li a`)
      .then(($els) => $els.toArray().map((el) => (el.textContent ?? "").trim()));
  }

  getSidebarBrands() {
    return cy.get(".brands_products li a").then(($els) =>
      $els.toArray().map((el) => {
        const countText = el.querySelector("span")?.textContent ?? "";
        return {
          name: (el.textContent ?? "").replace(countText, "").trim(),
          count: Number(countText.replace(/[()]/g, "")),
        };
      })
    );
  }

  getBrandsSidebar() {
    return cy.get(".brands_products");
  }
}

export default new ProductsPage();
