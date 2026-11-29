type ContactFormData = { name?: string; email?: string; subject?: string; message?: string };

class ContactUsPage {
  visit() {
    cy.visit("/contact_us", { failOnStatusCode: false });
  }

  getHeading() {
    return cy.get("div.contact-form > h2.title");
  }

  getNote() {
    return cy.get("div.contact-form > div").first();
  }

  getForm() {
    return cy.get("#contact-us-form");
  }

  getNameInput() {
    return cy.get("[data-qa='name']");
  }

  getEmailInput() {
    return cy.get("[data-qa='email']");
  }

  getSubjectInput() {
    return cy.get("[data-qa='subject']");
  }

  getMessageInput() {
    return cy.get("[data-qa='message']");
  }

  getUploadInput() {
    return cy.get("#contact-us-form input[name='upload_file']");
  }

  getSubmitButton() {
    return cy.get("[data-qa='submit-button']");
  }

  getSuccessMessage() {
    return cy.get("div.contact-form > .status.alert-success");
  }

  getHomeButton() {
    return cy.get("#form-section a.btn-success");
  }

  getFeedbackTitle() {
    return cy.get(".contact-info h2.title");
  }

  getFeedbackEmailLink() {
    return cy.get(".contact-info address a[href^='mailto:']");
  }

  fillForm(data: ContactFormData) {
    const fields: [keyof ContactFormData, () => Cypress.Chainable<JQuery<HTMLElement>>][] = [
      ["name", () => this.getNameInput()],
      ["email", () => this.getEmailInput()],
      ["subject", () => this.getSubjectInput()],
      ["message", () => this.getMessageInput()],
    ];
    fields.forEach(([key, getField]) => {
      const value = data[key];
      if (value === undefined) return;
      getField().clear();
      if (value !== "") getField().type(value);
    });
  }

  attachFile(file: string | Cypress.FileReferenceObject) {
    this.getUploadInput().selectFile(file);
  }

  clearAttachment() {
    this.getUploadInput().selectFile([]);
  }

  getAttachedFileSize() {
    return this.getUploadInput().then(($input) => (($input[0] as HTMLInputElement).files?.[0]?.size ?? -1));
  }

  getAttachedFileName() {
    return this.getUploadInput().then(($input) => (($input[0] as HTMLInputElement).files?.[0]?.name ?? ""));
  }

  submit() {
    this.getSubmitButton().click();
  }

  clickHome() {
    this.getHomeButton().click();
  }
}

export default new ContactUsPage();
