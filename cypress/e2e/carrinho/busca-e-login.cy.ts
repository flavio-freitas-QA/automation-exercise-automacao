import LoginSignupPage from "../../support/pages/LoginSignupPage";
import ProductsPage from "../../support/pages/ProductsPage";
import CartPage from "../../support/pages/CartPage";
import CartModal from "../../support/pages/CartModal";
import { uniqueEmail } from "../../support/accounts";
import { normalizeName } from "../../support/helpers";
import type { ApiProduct } from "../../support/commands";
import account from "../../fixtures/account.json";
import checkout from "../../fixtures/checkout.json";

const { validAccount } = account;
const { term } = checkout.cartSearch;

function cartShouldHaveSearchResults(expected: ApiProduct[]) {
  const expectedIds = expected.map((p) => p.id).sort((a, b) => a - b);
  CartPage.visit();
  CartPage.getRows()
    .should("have.length", expected.length)
    .then(($rows) => {
      const ids = $rows.toArray().map((row) => Number(row.id.replace("product-", "")));
      expect(ids.sort((a, b) => a - b)).to.deep.equal(expectedIds);
    });
  expected.forEach((product) => {
    CartPage.getRowName(product.id)
      .invoke("text")
      .then((name) => expect(normalizeName(name)).to.eq(normalizeName(product.name)));
    CartPage.getRowQuantity(product.id).should("have.text", "1");
  });
}

describe("Carrinho: Busca e Login | AutomationExercise", () => {
  it("CART-13 - deve buscar produtos, adicionar todos ao carrinho e mantê-los após o login", () => {
    cy.searchProductsApi(term).then((expected) => {
      expect(expected.length, `a busca "${term}" precisa ter resultados`).to.be.greaterThan(1);

      ProductsPage.visit();
      ProductsPage.search(term);
      ProductsPage.getTitle().should("contain.text", "Searched Products");
      ProductsPage.getProductCards().should("have.length", expected.length);

      expected.forEach((product) => {
        ProductsPage.addToCartFromGrid(product.id);
        CartModal.getModal().should("be.visible");
        CartModal.clickContinueShopping();
        CartModal.getModal().should("not.be.visible");
      });

      cartShouldHaveSearchResults(expected);

      const email = uniqueEmail("carrinho.busca", validAccount.password);
      cy.createAccountViaApi(email, validAccount);
      LoginSignupPage.login(email, validAccount.password);
      LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");

      cartShouldHaveSearchResults(expected);
    });
  });
});
