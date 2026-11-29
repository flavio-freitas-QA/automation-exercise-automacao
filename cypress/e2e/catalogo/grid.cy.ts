import ProductsPage from "../../support/pages/ProductsPage";
import catalogo from "../../fixtures/catalogo.json";

describe("Catálogo: Integridade do Grid | AutomationExercise", () => {
  it("CAT-30 - deve exibir em cada card do grid o mesmo preço do produto na API", () => {
    cy.getProductsApi().then((apiProducts) => {
      const expected = apiProducts.map(({ id, price }) => ({ id, price }));

      ProductsPage.visit();
      ProductsPage.getProductCards().should("have.length", apiProducts.length);
      ProductsPage.getGridPrices().should("deep.eq", expected);
    });
  });

  it("CAT-31 - deve carregar a imagem de todos os cards do grid", () => {
    cy.getProductsApi().then((apiProducts) => {
      ProductsPage.visit();

      ProductsPage.getGridImages()
        .should("have.length", apiProducts.length)
        .should(($imgs) => {
          $imgs.toArray().forEach((el, i) => {
            const img = el as HTMLImageElement;
            const { id } = apiProducts[i];
            expect(img.getAttribute("src"), `src do card ${id}`).to.eq(`/get_product_picture/${id}`);
            expect(img.complete && img.naturalWidth, `imagem do produto ${id} carregada`).to.be.greaterThan(0);
          });
        });
    });
  });

  it("CAT-32 - deve exibir na aba do browser o título de cada listagem (todos, categoria e marca)", () => {
    const { name, id } = catalogo.categoryNavigation.from;
    const brand = catalogo.brandNavigation.from;

    ProductsPage.visit();
    cy.title().should("eq", "Automation Exercise - All Products");

    ProductsPage.visitCategory(id);
    cy.title().should("eq", `Automation Exercise - ${name} Products`);

    ProductsPage.visitBrand(brand);
    cy.title().should("eq", `Automation Exercise - ${brand} Products`);
  });
});
