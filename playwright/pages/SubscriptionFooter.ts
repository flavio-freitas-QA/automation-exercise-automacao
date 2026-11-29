import { Page, Locator } from "@playwright/test";

export class SubscriptionFooter {
  readonly page: Page;
  readonly footer: Locator;
  readonly title: Locator;
  readonly form: Locator;
  readonly emailInput: Locator;
  readonly submitButton: Locator;
  readonly successMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.footer = page.locator("#footer");
    this.title = page.locator("#footer .single-widget h2");
    this.form = page.locator("#footer form.searchform");
    this.emailInput = page.locator("#susbscribe_email");
    this.submitButton = page.locator("#subscribe");
    this.successMessage = page.locator("#success-subscribe");
  }

  async scrollIntoView() {
    await this.title.scrollIntoViewIfNeeded();
  }

  async subscribe(email: string) {
    await this.emailInput.fill(email);
    await this.submitButton.click();
  }
}
