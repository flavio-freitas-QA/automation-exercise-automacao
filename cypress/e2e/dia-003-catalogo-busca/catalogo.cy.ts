import ProductsPage from "../../support/pages/ProductsPage";
import products from "../../fixtures/products.json";
import { normalizeName } from "../../support/helpers";

// Dia 003 — Catálogo com validação cruzada UI ↔ API: a vitrine deve refletir
// exatamente o que o banco expõe via /api/productsList.
describe("Day 003 - Catálogo de Produtos | AutomationExercise", () => {
  // ==========================================================================
  // SCENARIO 19: Grid do catálogo visível e bem formado
  // ==========================================================================
  it("19 - deve exibir o grid de produtos com nome, preço e imagem", () => {
    ProductsPage.visit();

    ProductsPage.getTitle().should("contain.text", "All Products");
    ProductsPage.getProductCards().should("have.length.greaterThan", 0);

    // Primeiro card bem formado: nome não vazio, preço no formato Rs. N, imagem
    ProductsPage.getProductNames().first().invoke("text").should("not.be.empty");
    ProductsPage.getFirstCardPrice().invoke("text").should("match", /^Rs\. \d+/);
    ProductsPage.getFirstCardImage().should("be.visible");
  });

  // ==========================================================================
  // SCENARIO 20: Contagem e nomes da UI batem com GET /api/productsList
  // ==========================================================================
  it("20 - deve exibir no grid os mesmos produtos retornados pela API", () => {
    cy.getProductsApi().then((apiProducts) => {
      ProductsPage.visit();

      // Contagem exata: cada produto do banco tem um card na vitrine
      ProductsPage.getProductCards().should("have.length", apiProducts.length);

      // Amostra ordenada: os 5 primeiros nomes, na mesma ordem da API
      ProductsPage.getProductNamesText().then((uiNames) => {
        const apiNames = apiProducts.map((p) => normalizeName(p.name));
        expect(uiNames.slice(0, 5)).to.deep.eq(apiNames.slice(0, 5));
      });
    });
  });

  // ==========================================================================
  // SCENARIO 21: Navegação por categoria filtra o grid
  // ==========================================================================
  it("21 - deve filtrar por categoria e exibir os mesmos produtos do filtro na API", () => {
    const { user, name, id, pageTitle } = products.category;

    ProductsPage.visit();
    ProductsPage.openCategory(user, name);

    cy.url().should("include", `/category_products/${id}`);
    ProductsPage.getTitle().should("contain.text", pageTitle);

    // O grid filtrado deve conter exatamente os produtos da categoria na API
    cy.getProductsApi().then((apiProducts) => {
      const expected = apiProducts
        .filter((p) => p.category.usertype.usertype === user && p.category.category === name)
        .map((p) => normalizeName(p.name))
        .sort();

      ProductsPage.getProductNamesText().then((uiNames) => {
        expect([...uiNames].sort()).to.deep.eq(expected);
      });
    });
  });

  // ==========================================================================
  // SCENARIO 22: Navegação por marca — sidebar, página e API concordam
  // ==========================================================================
  it("22 - deve filtrar por marca com contador da sidebar, grid e API consistentes", () => {
    const { name } = products.brand;

    ProductsPage.visit();

    ProductsPage.getBrandSidebarCount(name).then((sidebarCount) => {
      ProductsPage.openBrand(name);
      cy.url().should("include", "/brand_products/");

      // Sidebar e grid concordam
      ProductsPage.getProductCards().should("have.length", sidebarCount);

      // E ambos concordam com o banco via API
      cy.getProductsApi().then((apiProducts) => {
        const apiCount = apiProducts.filter((p) => p.brand === name).length;
        expect(sidebarCount, `produtos da marca ${name}`).to.eq(apiCount);
      });
    });
  });
});
