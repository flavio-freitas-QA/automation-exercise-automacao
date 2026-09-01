import ProductsPage from "../../support/pages/ProductsPage";
import products from "../../fixtures/products.json";
import { normalizeName } from "../../support/helpers";

// Dia 003 — Busca de produtos: o resultado da UI deve ser o mesmo da API
// (POST /api/searchProduct) para o mesmo termo.
describe("Day 003 - Busca de Produtos | AutomationExercise", () => {
  // ==========================================================================
  // SCENARIO 23: Busca válida — UI e API retornam o mesmo conjunto
  // ==========================================================================
  it("23 - deve buscar por termo válido e exibir os mesmos resultados da API", () => {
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

  // ==========================================================================
  // SCENARIO 24: Busca sem resultados
  // ==========================================================================
  it("24 - deve exibir lista vazia sem erro ao buscar termo inexistente", () => {
    ProductsPage.visit();
    ProductsPage.search(products.search.noResultsTerm);

    ProductsPage.getTitle().should("contain.text", "Searched Products");
    ProductsPage.getProductCards().should("have.length", 0);
  });

  // ==========================================================================
  // SCENARIO 25: Busca vazia recarrega o catálogo completo
  // ==========================================================================
  it("25 - deve recarregar o catálogo completo ao buscar com o campo vazio", () => {
    // Comportamento do site (documentado na sondagem do dia 003): busca vazia
    // não é bloqueada — volta para "All Products" com a lista inteira.
    ProductsPage.visit();
    ProductsPage.search("");

    ProductsPage.getTitle().should("contain.text", "All Products");
    cy.getProductsApi().then((apiProducts) => {
      ProductsPage.getProductCards().should("have.length", apiProducts.length);
    });
  });
});
