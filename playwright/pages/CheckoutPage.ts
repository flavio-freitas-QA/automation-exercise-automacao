import { Page, Locator } from "@playwright/test";
import { normalizeText } from "../support/checkout";

export class CheckoutPage {
  readonly page: Page;
  readonly deliveryAddress: Locator;
  readonly billingAddress: Locator;
  readonly reviewTable: Locator;
  readonly reviewRows: Locator;
  readonly totalAmount: Locator;
  readonly commentInput: Locator;
  readonly placeOrderButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.deliveryAddress = page.locator("#address_delivery");
    this.billingAddress = page.locator("#address_invoice");
    this.reviewTable = page.locator("#cart_info");
    this.reviewRows = page.locator("#cart_info tbody tr[id^='product-']");
    this.totalAmount = page.locator("#cart_info tbody tr:not([id^='product-']) p.cart_total_price");
    this.commentInput = page.locator("#ordermsg textarea[name='message']");
    this.placeOrderButton = page.locator("a.check_out[href='/payment']");
  }

  async visit() {
    await this.page.goto("/checkout");
  }

  async addressLines(block: Locator): Promise<string[]> {
    const texts = await block.locator("li:not(.address_title)").allTextContents();
    return texts.map(normalizeText);
  }

  addressName(block: Locator): Locator {
    return block.locator("li.address_firstname");
  }

  row(productId: number): Locator {
    return this.page.locator(`#cart_info tr#product-${productId}`);
  }

  rowName(productId: number): Locator {
    return this.row(productId).locator("td.cart_description h4 a");
  }

  rowCategory(productId: number): Locator {
    return this.row(productId).locator("td.cart_description p");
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

  async fillComment(comment: string) {
    await this.commentInput.fill(comment);
  }

  async placeOrder() {
    await this.placeOrderButton.click();
    await this.page.waitForURL(/\/payment$/);
  }
}
