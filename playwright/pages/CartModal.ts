import { Page, Locator } from "@playwright/test";

export class CartModal {
  readonly page: Page;
  readonly modal: Locator;
  readonly title: Locator;
  readonly viewCartLink: Locator;
  readonly continueShoppingButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.modal = page.locator("#cartModal");
    this.title = page.locator("#cartModal .modal-title");
    this.viewCartLink = page.locator("#cartModal a[href='/view_cart']");
    this.continueShoppingButton = page.locator("#cartModal button.close-modal");
  }

  async clickViewCart() {
    await this.viewCartLink.click();
  }

  async clickContinueShopping() {
    await this.continueShoppingButton.click();
    await this.modal.waitFor({ state: "hidden" });
  }
}
