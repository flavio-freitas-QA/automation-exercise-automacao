import ProductsPage from "../../support/pages/ProductsPage";
import ProductDetailPage from "../../support/pages/ProductDetailPage";
import CartPage from "../../support/pages/CartPage";
import CartModal from "../../support/pages/CartModal";
import products from "../../fixtures/products.json";

const { productA, productB } = products.cart;

const rs = (value: number) => `Rs. ${value}`;

function assertRow(product: { id: number; name: string; price: number }, qty: number) {
  CartPage.getRow(product.id).should("be.visible");
  CartPage.getRowName(product.id).should("have.text", product.name);
  CartPage.getRowPrice(product.id).should("have.text", rs(product.price));
  CartPage.getRowQuantity(product.id).should("have.text", String(qty));
  CartPage.getRowTotal(product.id).should("have.text", rs(product.price * qty));
}

describe("Carrinho | AutomationExercise", () => {
  it("CART-01 - deve adicionar dois produtos pelo grid e exibi-los no carrinho com nome, preço, quantidade e total", () => {
    ProductsPage.visit();

    ProductsPage.addToCartFromGrid(productA.id);
    CartModal.getModal().should("be.visible");
    CartModal.getTitle().should("have.text", "Added!");
    CartModal.clickContinueShopping();
    CartModal.getModal().should("not.be.visible");

    ProductsPage.addToCartFromGrid(productB.id);
    CartModal.getModal().should("be.visible");
    CartModal.clickViewCart();

    cy.url().should("include", "/view_cart");
    assertRow(productA, 1);
    assertRow(productB, 1);
  });

  it("CART-02 - deve acumular quantidade ao adicionar o mesmo produto duas vezes pelo grid", () => {
    ProductsPage.visit();

    ProductsPage.addToCartFromGrid(productA.id);
    CartModal.getModal().should("be.visible");
    CartModal.clickContinueShopping();
    CartModal.getModal().should("not.be.visible");

    ProductsPage.addToCartFromGrid(productA.id);
    CartModal.getModal().should("be.visible");
    CartModal.clickViewCart();

    CartPage.getRows().should("have.length", 1);
    assertRow(productA, 2);
  });

  it("CART-03 - deve adicionar produtos com quantidades independentes a partir da página de detalhe", () => {
    ProductDetailPage.visit(productA.id);
    ProductDetailPage.setQuantity(3);
    ProductDetailPage.addToCart();
    CartModal.getModal().should("be.visible");
    CartModal.clickContinueShopping();
    CartModal.getModal().should("not.be.visible");

    ProductDetailPage.visit(productB.id);
    ProductDetailPage.setQuantity(2);
    ProductDetailPage.addToCart();
    CartModal.getModal().should("be.visible");
    CartModal.clickViewCart();

    assertRow(productA, 3);
    assertRow(productB, 2);
  });

  it("CART-04 - deve somar a quantidade ao re-adicionar um produto que já está no carrinho", () => {
    ProductDetailPage.visit(productA.id);
    ProductDetailPage.setQuantity(3);
    ProductDetailPage.addToCart();
    CartModal.getModal().should("be.visible");
    CartModal.clickContinueShopping();
    CartModal.getModal().should("not.be.visible");

    ProductDetailPage.visit(productA.id);
    ProductDetailPage.setQuantity(2);
    ProductDetailPage.addToCart();
    CartModal.getModal().should("be.visible");
    CartModal.clickViewCart();

    CartPage.getRows().should("have.length", 1);
    assertRow(productA, 5);
  });

  it("CART-05 - deve remover um item via AJAX mantendo os demais intactos", () => {
    cy.seedCart([productA.id, productB.id]);
    CartPage.visit();
    CartPage.getRow(productA.id).should("be.visible");
    CartPage.getRow(productB.id).should("be.visible");

    CartPage.removeItem(productA.id);
    CartPage.getRow(productA.id).should("not.exist");

    cy.url().should("include", "/view_cart");
    assertRow(productB, 1);
  });

  it("CART-06 - deve exibir o estado de carrinho vazio após remover o último item", () => {
    cy.seedCart([productA.id]);
    CartPage.visit();
    CartPage.getRow(productA.id).should("be.visible");

    CartPage.removeItem(productA.id);
    CartPage.getRow(productA.id).should("not.exist");

    CartPage.getEmptyCartMessage()
      .should("be.visible")
      .invoke("text")
      .then((text) => {
        expect(text.trim().replace(/\s+/g, " ")).to.eq("Cart is empty! Click here to buy products.");
      });

    CartPage.getCartTable().should("not.be.visible");
    CartPage.getProceedToCheckoutButton().should("not.be.visible");

    CartPage.getEmptyCartLink().should("have.text", "here").click();
    cy.url().should("include", "/products");
  });
});
