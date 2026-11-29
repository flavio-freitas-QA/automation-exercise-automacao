export type CardData = {
  nameOnCard: string;
  cardNumber: string;
  cvc: string;
  expiryMonth: string;
  expiryYear: string;
};

export type CardField = keyof CardData;

const FIELD_QA: Record<CardField, string> = {
  nameOnCard: "name-on-card",
  cardNumber: "card-number",
  cvc: "cvc",
  expiryMonth: "expiry-month",
  expiryYear: "expiry-year",
};

class PaymentPage {
  visit() {
    cy.visit("/payment", { failOnStatusCode: false });
  }

  getForm() {
    return cy.get("#payment-form");
  }

  getField(name: CardField) {
    return cy.get(`[data-qa='${FIELD_QA[name]}']`);
  }

  fillCard(card: CardData, skip: CardField[] = []) {
    (Object.keys(card) as CardField[]).forEach((name) => {
      if (!skip.includes(name)) this.getField(name).clear().type(card[name]);
    });
  }

  pay() {
    cy.get("[data-qa='pay-button']").click();
  }

  payWith(card: CardData) {
    this.fillCard(card);
    this.pay();
    cy.location("pathname").should("match", /^\/payment_done\/-?\d+$/);
  }

  getSuccessMessage() {
    return cy.get("#success_message");
  }

  holdSubmitOnPage() {
    this.getForm().then(($form) => {
      $form[0].addEventListener("submit", (event) => event.preventDefault());
    });
  }
}

export default new PaymentPage();
