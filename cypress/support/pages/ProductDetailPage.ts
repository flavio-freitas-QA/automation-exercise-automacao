class ProductDetailPage {
  visit(id: number) {
    cy.visit(`/product_details/${id}`, { failOnStatusCode: false });
  }

  getName() {
    return cy.get(".product-information h2");
  }

  getCategory() {
    return cy.contains(".product-information p", "Category:");
  }

  getPrice() {
    return cy.get(".product-information span span");
  }

  getAvailability() {
    return cy.contains(".product-information p", "Availability:");
  }

  getCondition() {
    return cy.contains(".product-information p", "Condition:");
  }

  getBrand() {
    return cy.contains(".product-information p", "Brand:");
  }

  getQuantityInput() {
    return cy.get("#quantity");
  }

  setQuantity(quantity: number) {
    cy.get("#quantity").clear().type(String(quantity));
  }

  addToCart() {
    cy.get("button.cart").click();
  }

  visitRaw(idSegment: string) {
    cy.visit(`/product_details/${idSegment}`, { failOnStatusCode: false });
  }

  getImage() {
    return cy.get(".view-product img");
  }

  getProductIdInput() {
    return cy.get("#product_id");
  }

  getAddToCartButton() {
    return cy.get("button.cart");
  }

  getReviewTab() {
    return cy.get("a[href='#reviews']");
  }

  getReviewForm() {
    return cy.get("#review-form");
  }

  getReviewName() {
    return cy.get("#review-form #name");
  }

  getReviewEmail() {
    return cy.get("#review-form #email");
  }

  getReviewText() {
    return cy.get("#review-form #review");
  }

  getReviewSuccess() {
    return cy.get("#review-section .alert-success");
  }

  getReviewSection() {
    return cy.get("#review-section");
  }

  fillReview(name: string, email: string, review: string) {
    const fill = (field: Cypress.Chainable<JQuery<HTMLElement>>, value: string) => {
      const cleared = field.clear();
      if (value) cleared.type(value, { delay: 0 });
    };
    fill(this.getReviewName(), name);
    fill(this.getReviewEmail(), email);
    fill(this.getReviewText(), review);
  }

  submitReview() {
    cy.get("#button-review").click();
  }
}

export default new ProductDetailPage();
