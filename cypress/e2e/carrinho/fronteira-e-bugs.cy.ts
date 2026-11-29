import ProductsPage from "../../support/pages/ProductsPage";
import ProductDetailPage from "../../support/pages/ProductDetailPage";
import CartPage from "../../support/pages/CartPage";
import CartModal from "../../support/pages/CartModal";
import { normalizeName } from "../../support/helpers";
import products from "../../fixtures/products.json";

const { productA } = products.cart;

const rs = (value: number) => `Rs. ${value}`;

function forceQuantity(value: string) {
  ProductDetailPage.getQuantityInput().clear().type(value);
  ProductDetailPage.getQuantityInput().then(($input) => {
    if ($input.val() !== value) {
      cy.wrap($input).invoke("val", value);
    }
  });
  ProductDetailPage.getQuantityInput().should("have.value", value);
}

describe("Carrinho: Fronteiras e Bugs | AutomationExercise", () => {
  it("CART-10 - deve exigir login no checkout de visitante mantendo o carrinho intacto", () => {
    cy.seedCart([productA.id]);
    CartPage.visit();

    cy.url().should("include", "/view_cart");
    CartPage.getRow(productA.id).should("be.visible");

    CartPage.getProceedToCheckoutButton().click();
    CartPage.getCheckoutModal()
      .should("be.visible")
      .and("contain.text", "Register / Login account to proceed on checkout.");

    CartPage.clickContinueOnCart();
    CartPage.getCheckoutModal().should("not.be.visible");
    cy.url().should("include", "/view_cart");
    CartPage.getRow(productA.id).should("be.visible");
    CartPage.getRowQuantity(productA.id).should("have.text", "1");

    CartPage.getProceedToCheckoutButton().click();
    CartPage.getCheckoutModal().should("be.visible");
    CartPage.getCheckoutModalLoginLink().click();
    cy.url().should("include", "/login");
  });

  it("CART-11 - [BUG CONHECIDO] servidor aceita quantidade zero e negativa no carrinho", () => {
    ProductDetailPage.visit(productA.id);
    forceQuantity("0");
    ProductDetailPage.addToCart();
    CartModal.getModal().should("be.visible");
    CartModal.clickViewCart();

    CartPage.getRowQuantity(productA.id).should("have.text", "0");
    CartPage.getRowTotal(productA.id).should("have.text", rs(0));

    CartPage.removeItem(productA.id);
    CartPage.getRow(productA.id).should("not.exist");

    ProductDetailPage.visit(productA.id);
    forceQuantity("-2");
    ProductDetailPage.addToCart();
    CartModal.getModal().should("be.visible");
    CartModal.clickViewCart();

    CartPage.getRowQuantity(productA.id).should("have.text", "-2");
    CartPage.getRowTotal(productA.id).should("have.text", rs(productA.price * -2));
  });

  it("CART-12 - deve adicionar o produto correto a partir do carrossel recommended items", () => {
    cy.getProductsApi().then((apiProducts) => {
      cy.visit("/", { failOnStatusCode: false });
      ProductsPage.getRecommendedSection().scrollIntoView().should("be.visible");

      ProductsPage.getRecommendedActiveAddToCartButtons()
        .first()
        .then(($btn) => {
          const pid = Number($btn.attr("data-product-id"));
          expect(pid, "data-product-id do slide ativo").to.be.greaterThan(0);
          $btn[0].click();

          CartModal.getModal().should("be.visible");
          CartModal.clickViewCart();

          const apiProduct = apiProducts.find((p) => p.id === pid);
          expect(apiProduct, `produto ${pid} existe na API`).to.exist;

          CartPage.getRow(pid).should("be.visible");
          CartPage.getRowName(pid)
            .invoke("text")
            .then((uiName) => {
              expect(normalizeName(uiName)).to.eq(normalizeName(apiProduct!.name));
            });
        });
    });
  });
});
