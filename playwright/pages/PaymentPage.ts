import { Page, Locator } from "@playwright/test";

export type CardData = {
  nameOnCard: string;
  cardNumber: string;
  cvc: string;
  expiryMonth: string;
  expiryYear: string;
};

export type CardField = keyof CardData;

export class PaymentPage {
  readonly page: Page;
  readonly form: Locator;
  readonly nameOnCardInput: Locator;
  readonly cardNumberInput: Locator;
  readonly cvcInput: Locator;
  readonly expiryMonthInput: Locator;
  readonly expiryYearInput: Locator;
  readonly payButton: Locator;
  readonly successMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.form = page.locator("#payment-form");
    this.nameOnCardInput = page.locator("[data-qa='name-on-card']");
    this.cardNumberInput = page.locator("[data-qa='card-number']");
    this.cvcInput = page.locator("[data-qa='cvc']");
    this.expiryMonthInput = page.locator("[data-qa='expiry-month']");
    this.expiryYearInput = page.locator("[data-qa='expiry-year']");
    this.payButton = page.locator("[data-qa='pay-button']");
    this.successMessage = page.locator("#success_message");
  }

  async visit() {
    await this.page.goto("/payment");
  }

  field(name: CardField): Locator {
    const map: Record<CardField, Locator> = {
      nameOnCard: this.nameOnCardInput,
      cardNumber: this.cardNumberInput,
      cvc: this.cvcInput,
      expiryMonth: this.expiryMonthInput,
      expiryYear: this.expiryYearInput,
    };
    return map[name];
  }

  async fillCard(card: CardData, skip: CardField[] = []) {
    for (const name of Object.keys(card) as CardField[]) {
      if (!skip.includes(name)) await this.field(name).fill(card[name]);
    }
  }

  async pay() {
    await this.payButton.click();
  }

  async payWith(card: CardData) {
    await this.fillCard(card);
    await this.pay();
    await this.page.waitForURL(/\/payment_done\/-?\d+$/);
  }

  async holdSubmitOnPage() {
    await this.form.evaluate((form) =>
      form.addEventListener("submit", (event) => event.preventDefault())
    );
  }
}
