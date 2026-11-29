class CartPage {
  visit() {
    cy.visit("/view_cart", { failOnStatusCode: false });
  }

  getCartTable() {
    return cy.get("#cart_info_table");
  }

  getRows() {
    return cy.get("#cart_info_table tbody tr[id^='product-']");
  }

  getRow(productId: number) {
    return cy.get(`#cart_info_table tbody tr#product-${productId}`);
  }

  getRowName(productId: number) {
    return this.getRow(productId).find("td.cart_description h4 a");
  }

  getRowPrice(productId: number) {
    return this.getRow(productId).find("td.cart_price p");
  }

  getRowQuantity(productId: number) {
    return this.getRow(productId).find("td.cart_quantity button");
  }

  getRowTotal(productId: number) {
    return this.getRow(productId).find("p.cart_total_price");
  }

  removeItem(productId: number) {
    cy.get(`a.cart_quantity_delete[data-product-id='${productId}']`).click();
  }

  getEmptyCartMessage() {
    return cy.get("span#empty_cart");
  }

  getEmptyCartLink() {
    return cy.get("span#empty_cart a[href='/products']");
  }

  getProceedToCheckoutButton() {
    return cy.get(".check_out");
  }

  getCheckoutModal() {
    return cy.get("#checkoutModal");
  }

  clickContinueOnCart() {
    cy.get("#checkoutModal button.close-checkout-modal").click();
  }

  getCheckoutModalLoginLink() {
    return cy.get("#checkoutModal a[href='/login']");
  }
}

export default new CartPage();
