import { Page, Locator } from "@playwright/test";

export class OrderPlacedPage {
  readonly page: Page;
  readonly title: Locator;
  readonly confirmationMessage: Locator;
  readonly downloadInvoiceLink: Locator;
  readonly continueButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.locator("[data-qa='order-placed']");
    this.confirmationMessage = page.getByText("Congratulations! Your order has been confirmed!");
    this.downloadInvoiceLink = page.locator("a[href^='/download_invoice/']");
    this.continueButton = page.locator("[data-qa='continue-button']");
  }

  async visit(total: number) {
    await this.page.goto(`/payment_done/${total}`);
  }

  async clickContinue() {
    await this.continueButton.click();
  }
}
