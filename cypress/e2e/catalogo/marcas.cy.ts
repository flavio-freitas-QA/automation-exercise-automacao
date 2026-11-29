import ProductsPage from "../../support/pages/ProductsPage";
import catalogo from "../../fixtures/catalogo.json";
import { countByBrand, getBrandsApi, productsOfBrand, sortedIds } from "../../support/catalogo";

const brandTitle = (brand: string) => `Brand - ${brand} Products`;

const expectBrandPath = (brand: string) =>
  cy
    .location("pathname")
    .should((pathname) => expect(decodeURIComponent(pathname)).to.eq(`/brand_products/${brand}`));

describe("Catálogo: Marcas | AutomationExercise", () => {
  it("CAT-17 - deve listar na sidebar as marcas da API com contadores que somam o catálogo inteiro", () => {
    ProductsPage.visit();

    getBrandsApi().then((apiBrands) => {
      const expectedCounts = countByBrand(apiBrands);

      ProductsPage.getSidebarBrands().then((sidebar) => {
        const sidebarCounts = Object.fromEntries(sidebar.map(({ name, count }) => [name, count]));
        expect(sidebarCounts, "marca → contador da sidebar = ocorrências em brandsList").to.deep.eq(
          expectedCounts
        );

        const total = sidebar.reduce((sum, { count }) => sum + count, 0);
        cy.getProductsApi().its("length").should("eq", total);
      });
    });
  });

  catalogo.brands.forEach(({ testId, name }) => {
    it(`${testId} - deve filtrar a marca ${name} com título, contador da sidebar e grid iguais à API`, () => {
      ProductsPage.visit();

      ProductsPage.getBrandSidebarCount(name).then((sidebarCount) => {
        ProductsPage.openBrand(name);
        expectBrandPath(name);
        ProductsPage.getTitle().should("have.text", brandTitle(name));

        ProductsPage.getProductCards().should("have.length", sidebarCount);

        cy.getProductsApi().then((apiProducts) => {
          const expected = sortedIds(productsOfBrand(apiProducts, name));
          expect(expected, `contador da sidebar para ${name}`).to.have.length(sidebarCount);
          ProductsPage.getGridProductIdsSorted().should("deep.eq", expected);
        });
      });
    });
  });

  it("CAT-26 - deve navegar entre marcas pela sidebar da página de marca", () => {
    const { from, to } = catalogo.brandNavigation;

    ProductsPage.visit();
    ProductsPage.openBrand(from);
    expectBrandPath(from);
    ProductsPage.getTitle().should("have.text", brandTitle(from));

    ProductsPage.getBrandsSidebar().should("be.visible");
    ProductsPage.openBrand(to);
    expectBrandPath(to);
    ProductsPage.getTitle().should("have.text", brandTitle(to));

    cy.getProductsApi().then((apiProducts) => {
      ProductsPage.getGridProductIdsSorted().should("deep.eq", sortedIds(productsOfBrand(apiProducts, to)));
    });
  });

  it("CAT-27 - [BUG CONHECIDO] marca inexistente responde 200 com o nome refletido no título em vez de 404", () => {
    const brand = catalogo.inexistentBrand;

    cy.request({ url: `/brand_products/${brand}`, failOnStatusCode: false })
      .its("status")
      .should("eq", 200);

    ProductsPage.visitBrand(brand);
    ProductsPage.getTitle().should("have.text", brandTitle(brand));
    ProductsPage.getProductCards().should("have.length", 0);
  });

  it("CAT-28 - deve tratar o nome da marca na URL com diferença entre maiúsculas e minúsculas", () => {
    const { typed, real } = catalogo.brandWrongCase;

    cy.getProductsApi().then((apiProducts) => {
      expect(productsOfBrand(apiProducts, real), `a marca ${real} tem produtos`).to.not.be.empty;
    });

    ProductsPage.visitBrand(typed);
    ProductsPage.getTitle().should("have.text", brandTitle(typed));
    ProductsPage.getProductCards().should("have.length", 0);
  });

  it("CAT-29 - deve escapar o HTML do nome de marca refletido no título", () => {
    const injected = catalogo.brandHtmlInjection;

    ProductsPage.visitBrand(encodeURIComponent(injected));

    ProductsPage.getTitle().should("have.text", brandTitle(injected));
    ProductsPage.getTitle().find("b").should("not.exist");
    ProductsPage.getProductCards().should("have.length", 0);
  });
});
