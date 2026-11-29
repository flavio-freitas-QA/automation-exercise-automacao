class SubscriptionFooter {
  getTitle() {
    return cy.get("#footer .single-widget h2");
  }

  getForm() {
    return cy.get("#footer form.searchform");
  }

  getEmailInput() {
    return cy.get("#susbscribe_email");
  }

  getSubmitButton() {
    return cy.get("#subscribe");
  }

  getSuccessMessage() {
    return cy.get("#success-subscribe");
  }

  getSuccessText() {
    return cy.get("#success-subscribe .alert-success");
  }

  scrollIntoView() {
    this.getTitle().scrollIntoView();
  }

  fillEmail(email: string) {
    this.getEmailInput().clear();
    if (email !== "") this.getEmailInput().type(email);
  }

  subscribe(email: string) {
    this.fillEmail(email);
    this.getSubmitButton().click();
  }
}

export default new SubscriptionFooter();
