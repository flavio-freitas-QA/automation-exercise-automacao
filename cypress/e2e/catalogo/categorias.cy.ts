import ProductsPage from "../../support/pages/ProductsPage";
import catalogo from "../../fixtures/catalogo.json";
import { productsOfCategory, sortedIds } from "../../support/catalogo";

const categoryTitle = (user: string, name: string) => `${user} - ${name} Products`;

describe("Catálogo: Categorias | AutomationExercise", () => {
  it("CAT-05 - deve exibir na home as categorias e subcategorias que existem no catálogo da API", () => {
    cy.visit("/");

    cy.getProductsApi().then((apiProducts) => {
      const userTypes = [...new Set(apiProducts.map((p) => p.category.usertype.usertype))].sort();

      ProductsPage.getCategoryUserTypes().then((uiUserTypes) => {
        expect([...uiUserTypes].sort(), "tipos de usuário da sidebar").to.deep.eq(userTypes);
      });

      userTypes.forEach((user) => {
        const expected = [
          ...new Set(
            apiProducts.filter((p) => p.category.usertype.usertype === user).map((p) => p.category.category)
          ),
        ].sort();

        ProductsPage.getCategoryToggle(user).click();
        ProductsPage.getCategoryPanel(user).should("be.visible");
        ProductsPage.getSubcategoryNames(user).then((names) => {
          expect([...names].sort(), `subcategorias de ${user}`).to.deep.eq(expected);
        });
      });
    });
  });

  it("CAT-06 - deve manter apenas um painel de categoria aberto por vez no accordion", () => {
    ProductsPage.visit();

    ProductsPage.getCategoryToggle("Women").click();
    ProductsPage.getCategoryPanel("Women").should("have.class", "in").and("be.visible");

    ProductsPage.getCategoryToggle("Men").click();
    ProductsPage.getCategoryPanel("Men").should("have.class", "in").and("be.visible");
    ProductsPage.getCategoryPanel("Women").should("not.have.class", "in").and("not.be.visible");
  });

  catalogo.subcategories.forEach(({ testId, user, name, id }) => {
    it(`${testId} - deve filtrar ${user} > ${name} com o título e os mesmos produtos da API`, () => {
      ProductsPage.visit();
      ProductsPage.openCategory(user, name);

      cy.location("pathname").should("eq", `/category_products/${id}`);
      ProductsPage.getTitle().should("have.text", categoryTitle(user, name));

      cy.getProductsApi().then((apiProducts) => {
        const expected = sortedIds(productsOfCategory(apiProducts, user, name));
        expect(expected, `a API tem produtos em ${user} > ${name}`).to.not.be.empty;

        ProductsPage.getProductCards().should("have.length", expected.length);
        ProductsPage.getGridProductIdsSorted().should("deep.eq", expected);
      });
    });
  });

  it("CAT-14 - deve exibir o título da categoria em caixa alta como na especificação (WOMEN - DRESS PRODUCTS)", () => {
    const { user, name, id } = catalogo.categoryNavigation.from;

    ProductsPage.visitCategory(id);

    ProductsPage.getTitle().should("have.css", "text-transform", "uppercase");
    ProductsPage.getTitle()
      .invoke("prop", "innerText")
      .should("eq", categoryTitle(user, name).toUpperCase());
  });

  it("CAT-15 - deve navegar de uma categoria Women para uma Men pela sidebar da página de categoria", () => {
    const { from, to } = catalogo.categoryNavigation;

    ProductsPage.visit();
    ProductsPage.openCategory(from.user, from.name);
    cy.location("pathname").should("eq", `/category_products/${from.id}`);
    ProductsPage.getTitle().should("have.text", categoryTitle(from.user, from.name));

    ProductsPage.openCategory(to.user, to.name);
    cy.location("pathname").should("eq", `/category_products/${to.id}`);
    ProductsPage.getTitle().should("have.text", categoryTitle(to.user, to.name));

    cy.getProductsApi().then((apiProducts) => {
      ProductsPage.getGridProductIdsSorted().should(
        "deep.eq",
        sortedIds(productsOfCategory(apiProducts, to.user, to.name))
      );
    });
  });

  it("CAT-16 - [BUG CONHECIDO] categoria inexistente responde 200 com título vazio em vez de 404", () => {
    const id = catalogo.inexistentCategoryId;

    cy.request({ url: `/category_products/${id}`, failOnStatusCode: false })
      .its("status")
      .should("eq", 200);

    ProductsPage.visitCategory(id);
    ProductsPage.getTitle()
      .invoke("text")
      .then((text) => text.replace(/\s+/g, " ").trim())
      .should("eq", "- Products");
    ProductsPage.getProductCards().should("have.length", 0);
  });
});
