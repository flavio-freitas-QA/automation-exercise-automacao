class CartModal {
  getModal() {
    return cy.get("#cartModal");
  }

  getTitle() {
    return cy.get("#cartModal .modal-title");
  }

  clickViewCart() {
    cy.get("#cartModal a[href='/view_cart']").click();
  }

  clickContinueShopping() {
    cy.get("#cartModal button.close-modal").click();
  }
}

export default new CartModal();
