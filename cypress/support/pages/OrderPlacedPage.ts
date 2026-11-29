class OrderPlacedPage {
  visit(total: number) {
    cy.visit(`/payment_done/${total}`, { failOnStatusCode: false });
  }

  getTitle() {
    return cy.get("[data-qa='order-placed']");
  }

  getConfirmationMessage() {
    return cy.contains("p", "Congratulations! Your order has been confirmed!");
  }

  getDownloadInvoiceLink() {
    return cy.get("a[href^='/download_invoice/']");
  }

  clickDownloadInvoice() {
    this.getDownloadInvoiceLink().click();
  }

  clickContinue() {
    cy.get("[data-qa='continue-button']").click();
  }
}

export default new OrderPlacedPage();
