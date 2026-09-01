// Page Object do detalhe de produto (/product_details/:id).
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
}

export default new ProductDetailPage();
