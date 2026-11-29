import { normalizeText } from "../checkout";

type AddressBlock = "delivery" | "billing";
const BLOCK_ID: Record<AddressBlock, string> = {
  delivery: "#address_delivery",
  billing: "#address_invoice",
};

class CheckoutPage {
  visit() {
    cy.visit("/checkout", { failOnStatusCode: false });
  }

  getAddressBlock(block: AddressBlock) {
    return cy.get(BLOCK_ID[block]);
  }

  getAddressLines(block: AddressBlock) {
    return cy
      .get(`${BLOCK_ID[block]} li:not(.address_title)`)
      .then(($lis) => $lis.toArray().map((li) => normalizeText(li.textContent ?? "")));
  }

  getAddressName(block: AddressBlock) {
    return cy.get(`${BLOCK_ID[block]} li.address_firstname`);
  }

  getReviewRows() {
    return cy.get("#cart_info tbody tr[id^='product-']");
  }

  getRow(productId: number) {
    return cy.get(`#cart_info tr#product-${productId}`);
  }

  getRowName(productId: number) {
    return this.getRow(productId).find("td.cart_description h4 a");
  }

  getRowCategory(productId: number) {
    return this.getRow(productId).find("td.cart_description p");
  }

  getRowPrice(productId: number) {
    return this.getRow(productId).find("td.cart_price p");
  }

  getRowQuantity(productId: number) {
    return this.getRow(productId).find("td.cart_quantity button");
  }

  getRowTotal(productId: number) {
    return this.getRow(productId).find("p.cart_total_price");
  }

  getTotalAmount() {
    return cy.get("#cart_info tbody tr:not([id^='product-']) p.cart_total_price");
  }

  getCommentInput() {
    return cy.get("#ordermsg textarea[name='message']");
  }

  fillComment(comment: string) {
    this.getCommentInput().clear().type(comment);
  }

  getPlaceOrderButton() {
    return cy.get("a.check_out[href='/payment']");
  }

  placeOrder() {
    this.getPlaceOrderButton().click();
    cy.location("pathname").should("eq", "/payment");
  }
}

export default new CheckoutPage();
