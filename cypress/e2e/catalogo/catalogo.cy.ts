import ProductsPage from "../../support/pages/ProductsPage";
import products from "../../fixtures/products.json";
import { normalizeName } from "../../support/helpers";

describe("Catálogo de Produtos | AutomationExercise", () => {
  it("CAT-01 - deve exibir o grid de produtos com nome, preço e imagem", () => {
    ProductsPage.visit();

    ProductsPage.getTitle().should("contain.text", "All Products");
    ProductsPage.getProductCards().should("have.length.greaterThan", 0);

    ProductsPage.getProductNames().first().invoke("text").should("not.be.empty");
    ProductsPage.getFirstCardPrice().invoke("text").should("match", /^Rs\. \d+/);
    ProductsPage.getFirstCardImage().should("be.visible");
  });

  it("CAT-02 - deve exibir no grid os mesmos produtos retornados pela API", () => {
    cy.getProductsApi().then((apiProducts) => {
      ProductsPage.visit();

      ProductsPage.getProductCards().should("have.length", apiProducts.length);

      ProductsPage.getProductNamesText().then((uiNames) => {
        const apiNames = apiProducts.map((p) => normalizeName(p.name));
        expect(uiNames.slice(0, 5)).to.deep.eq(apiNames.slice(0, 5));
      });
    });
  });

  it("CAT-03 - deve filtrar por categoria e exibir os mesmos produtos do filtro na API", () => {
    const { user, name, id, pageTitle } = products.category;

    ProductsPage.visit();
    ProductsPage.openCategory(user, name);

    cy.url().should("include", `/category_products/${id}`);
    ProductsPage.getTitle().should("contain.text", pageTitle);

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

  it("CAT-04 - deve filtrar por marca com contador da sidebar, grid e API consistentes", () => {
    const { name } = products.brand;

    ProductsPage.visit();

    ProductsPage.getBrandSidebarCount(name).then((sidebarCount) => {
      ProductsPage.openBrand(name);
      cy.url().should("include", "/brand_products/");

      ProductsPage.getProductCards().should("have.length", sidebarCount);

      cy.getProductsApi().then((apiProducts) => {
        const apiCount = apiProducts.filter((p) => p.brand === name).length;
        expect(sidebarCount, `produtos da marca ${name}`).to.eq(apiCount);
      });
    });
  });
});
