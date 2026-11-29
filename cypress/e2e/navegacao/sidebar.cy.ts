import HomePage from "../../support/pages/HomePage";
import { texts } from "../../support/navegacao";
import nav from "../../fixtures/navegacao.json";

const { categories } = nav;

function shouldBeExpanded(name: string) {
  HomePage.getCategoryPanel(name)
    .should("have.class", "in")
    .and("not.have.class", "collapsing")
    .and("be.visible");
}

function shouldBeCollapsed(name: string) {
  HomePage.getCategoryPanel(name)
    .should("have.class", "collapse")
    .and("not.have.class", "in")
    .and("not.be.visible");
}

describe("Navegação: Sidebar da Home | AutomationExercise", () => {
  beforeEach(() => {
    HomePage.visit();
  });

  it("NAV-13 - deve iniciar o accordion da home recolhido e apontar cada subcategoria para /category_products/<id>", () => {
    categories.forEach(({ name, subcategories }) => {
      shouldBeCollapsed(name);
      HomePage.getCategoryToggle(name).click();
      shouldBeExpanded(name);

      HomePage.getSubcategoryLinks(name).should(($links) => {
        expect(texts($links), `subcategorias de ${name}`).to.deep.eq(subcategories.map((s) => s.name));
        expect(
          $links.toArray().map((a) => a.getAttribute("href")),
          `rotas das subcategorias de ${name}`
        ).to.deep.eq(subcategories.map((s) => `/category_products/${s.id}`));
      });
    });
  });

  it("NAV-14 - deve recolher e reabrir o painel de categoria ao clicar de novo no seu cabeçalho", () => {
    const [, second] = categories;

    HomePage.getCategoryToggle(second.name).click();
    shouldBeExpanded(second.name);

    HomePage.getCategoryToggle(second.name).click();
    shouldBeCollapsed(second.name);
    HomePage.getCategoryToggle(second.name).should("have.class", "collapsed");

    HomePage.getCategoryToggle(second.name).click();
    shouldBeExpanded(second.name);
    HomePage.getCategoryToggle(second.name).should("not.have.class", "collapsed");
  });

  it("NAV-15 - deve apontar cada marca da sidebar da home para /brand_products/<marca> na ordem da API", () => {
    cy.request("GET", "/api/brandsList")
      .its("body")
      .then((body) => {
        const parsed = JSON.parse(body);
        expect(parsed.responseCode, "brandsList via API").to.eq(200);
        const distinct = [...new Set((parsed.brands as { brand: string }[]).map((b) => b.brand))];

        HomePage.getBrandNamesText().should("deep.eq", distinct);
        HomePage.getBrandLinks().should(($links) => {
          expect($links.toArray().map((a) => decodeURIComponent(a.getAttribute("href") ?? ""))).to.deep.eq(
            distinct.map((brand) => `/brand_products/${brand}`)
          );
        });
      });
  });
});
