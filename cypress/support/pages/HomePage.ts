class HomePage {
  visit() {
    cy.visit("/", { failOnStatusCode: false });
  }

  getSlider() {
    return cy.get("#slider-carousel");
  }

  getSlides() {
    return cy.get("#slider-carousel .carousel-inner > .item");
  }

  getActiveSlideHeading() {
    return cy.get("#slider-carousel .carousel-inner > .item.active h2");
  }

  getIndicators() {
    return cy.get("#slider-carousel .carousel-indicators li");
  }

  clickIndicator(index: number) {
    cy.get(`#slider-carousel .carousel-indicators li[data-slide-to='${index}']`).click();
  }

  getNextArrow() {
    return cy.get("#slider-carousel a.right.control-carousel");
  }

  getPrevArrow() {
    return cy.get("#slider-carousel a.left.control-carousel");
  }

  clickSliderTestCases() {
    cy.get("#slider-carousel .item.active a.test_cases_list").click();
  }

  clickSliderApisList() {
    cy.get("#slider-carousel .item.active a.apis_list").click();
  }

  getLeftSidebar() {
    return cy.get(".left-sidebar");
  }

  getCategoryHeading() {
    return cy.get(".left-sidebar > h2");
  }

  getCategoryToggle(name: string) {
    return cy.get(`.category-products a[href='#${name}']`);
  }

  getCategoryPanel(name: string) {
    return cy.get(`.category-products #${name}`);
  }

  getSubcategoryLinks(name: string) {
    return cy.get(`.category-products #${name} li a`);
  }

  getBrandsHeading() {
    return cy.get(".brands_products > h2");
  }

  getBrandLinks() {
    return cy.get(".brands_products .brands-name li a");
  }

  getBrandNamesText() {
    return this.getBrandLinks().then(($links) =>
      $links.toArray().map((link) => {
        const clone = link.cloneNode(true) as HTMLElement;
        clone.querySelector("span")?.remove();
        return (clone.textContent ?? "").trim();
      })
    );
  }

  getFeaturesItems() {
    return cy.get(".features_items");
  }

  getFeaturesTitle() {
    return cy.get(".features_items h2.title");
  }

  getFeaturesCards() {
    return cy.get(".features_items .product-image-wrapper");
  }

  getFeaturesNamesText() {
    return cy.get(".features_items .product-overlay p").then(($els) =>
      $els.toArray().map((el) => (el.textContent ?? "").trim().replace(/\s+/g, " "))
    );
  }

  clickViewProduct(productId: number) {
    cy.get(`.features_items a[href='/product_details/${productId}']`).click();
  }

  getRecommendedSection() {
    return cy.get(".recommended_items");
  }

  getRecommendedTitle() {
    return cy.get(".recommended_items h2.title");
  }

  getRecommendedSlides() {
    return cy.get("#recommended-item-carousel .carousel-inner > .item");
  }

  getRecommendedNextArrow() {
    return cy.get("#recommended-item-carousel a.right.recommended-item-control");
  }

  getRecommendedPrevArrow() {
    return cy.get("#recommended-item-carousel a.left.recommended-item-control");
  }

  getRecommendedCard(productId: number) {
    return cy
      .get(`#recommended-item-carousel a.add-to-cart[data-product-id='${productId}']`)
      .closest(".productinfo");
  }

  getFooter() {
    return cy.get("#footer");
  }

  getSubscriptionHeading() {
    return cy.get("#footer .single-widget h2");
  }

  getCopyright() {
    return cy.get("#footer .footer-bottom p");
  }

  getScrollUpArrow() {
    return cy.get("#scrollUp");
  }
}

export default new HomePage();
