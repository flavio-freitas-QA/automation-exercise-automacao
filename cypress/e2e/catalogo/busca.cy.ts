import ProductsPage from "../../support/pages/ProductsPage";
import products from "../../fixtures/products.json";
import { normalizeName } from "../../support/helpers";

describe("Busca de Produtos | AutomationExercise", () => {
  it("BUS-01 - deve buscar por termo válido e exibir os mesmos resultados da API", () => {
    const { term } = products.search;

    ProductsPage.visit();
    ProductsPage.search(term);

    cy.url().should("include", `/products?search=${term}`);
    ProductsPage.getTitle().should("contain.text", "Searched Products");

    cy.searchProductsApi(term).then((apiProducts) => {
      ProductsPage.getProductCards().should("have.length", apiProducts.length);

      ProductsPage.getProductNamesText().then((uiNames) => {
        const apiNames = apiProducts.map((p) => normalizeName(p.name)).sort();
        expect([...uiNames].sort()).to.deep.eq(apiNames);
      });
    });
  });

  it("BUS-02 - deve exibir lista vazia sem erro ao buscar termo inexistente", () => {
    ProductsPage.visit();
    ProductsPage.search(products.search.noResultsTerm);

    ProductsPage.getTitle().should("contain.text", "Searched Products");
    ProductsPage.getProductCards().should("have.length", 0);
  });

  it("BUS-03 - deve recarregar o catálogo completo ao buscar com o campo vazio", () => {
    ProductsPage.visit();
    ProductsPage.search("");

    ProductsPage.getTitle().should("contain.text", "All Products");
    cy.getProductsApi().then((apiProducts) => {
      ProductsPage.getProductCards().should("have.length", apiProducts.length);
    });
  });
});
