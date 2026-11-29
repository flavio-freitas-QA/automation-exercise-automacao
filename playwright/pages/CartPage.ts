import { Page, Locator } from "@playwright/test";

export class CartPage {
  readonly page: Page;
  readonly cartTable: Locator;
  readonly rows: Locator;
  readonly emptyCartMessage: Locator;
  readonly emptyCartLink: Locator;
  readonly proceedToCheckoutButton: Locator;
  readonly checkoutModal: Locator;
  readonly continueOnCartButton: Locator;
  readonly checkoutModalLoginLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.cartTable = page.locator("#cart_info_table");
    this.rows = page.locator("#cart_info_table tbody tr[id^='product-']");
    this.emptyCartMessage = page.locator("span#empty_cart");
    this.emptyCartLink = page.locator("#empty_cart a[href='/products']");
    this.proceedToCheckoutButton = page.locator(".check_out");
    this.checkoutModal = page.locator("#checkoutModal");
    this.continueOnCartButton = page.locator(".close-checkout-modal");
    this.checkoutModalLoginLink = page.locator("#checkoutModal a[href='/login']");
  }

  async visit() {
    await this.page.goto("/view_cart");
  }

  row(productId: number): Locator {
    return this.page.locator(`tr#product-${productId}`);
  }

  rowName(productId: number): Locator {
    return this.row(productId).locator("td.cart_description h4 a");
  }

  rowPrice(productId: number): Locator {
    return this.row(productId).locator("td.cart_price p");
  }

  rowQuantity(productId: number): Locator {
    return this.row(productId).locator("td.cart_quantity button");
  }

  rowTotal(productId: number): Locator {
    return this.row(productId).locator("p.cart_total_price");
  }

  async removeItem(productId: number) {
    await this.row(productId)
      .locator(`a.cart_quantity_delete[data-product-id='${productId}']`)
      .click();
  }
}
