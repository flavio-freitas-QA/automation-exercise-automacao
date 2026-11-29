import HomePage from "../../support/pages/HomePage";
import HeaderNav from "../../support/pages/HeaderNav";
import TestCasesPage from "../../support/pages/TestCasesPage";
import ApiListPage from "../../support/pages/ApiListPage";
import ProductDetailPage from "../../support/pages/ProductDetailPage";
import { normalizeName } from "../../support/helpers";
import nav from "../../fixtures/navegacao.json";

const { home, navbar } = nav;

describe("Navegação: Home | AutomationExercise", () => {
  it("NAV-01 - deve carregar a home com o título da aba, o logo e o item Home ativo na navbar", () => {
    HomePage.visit();

    cy.title().should("eq", home.title);
    cy.location("pathname").should("eq", "/");
    HeaderNav.getLogo().should("be.visible");
    HomePage.getActiveSlideHeading().should("be.visible").and("have.text", home.heroText);

    HeaderNav.getActiveLinks(navbar.activeColor)
      .should("have.length", 1)
      .and("have.attr", "href", "/");
  });

  it("NAV-02 - deve exibir as seções principais da home: slider, Category, Brands, Features Items e recommended items", () => {
    HomePage.visit();

    HomePage.getSlider().should("be.visible");
    HomePage.getSlides().should("have.length", home.slides);
    HomePage.getIndicators().should("have.length", home.slides);

    HomePage.getCategoryHeading().should("have.text", home.sections[0]);
    HomePage.getBrandsHeading().should("have.text", home.sections[1]);
    HomePage.getFeaturesTitle().should("have.text", home.sections[2]);
    HomePage.getFeaturesCards().should("have.length.greaterThan", 0);

    HomePage.getRecommendedSection().scrollIntoView();
    HomePage.getRecommendedTitle().should("be.visible").and("have.text", home.sections[3]);
  });

  it("NAV-03 - deve exibir em Features Items da home os mesmos produtos retornados pela API", () => {
    cy.getProductsApi().then((apiProducts) => {
      HomePage.visit();

      HomePage.getFeaturesCards().should("have.length", apiProducts.length);
      HomePage.getFeaturesNamesText().then((uiNames) => {
        expect(uiNames).to.deep.eq(apiProducts.map((p) => normalizeName(p.name)));
      });
    });
  });

  it("NAV-04 - deve abrir a página Test Cases pelo botão do slider", () => {
    HomePage.visit();
    HomePage.clickSliderTestCases();

    cy.location("pathname").should("eq", "/test_cases");
    TestCasesPage.getTitle().should("be.visible").and("have.text", "Test Cases");
  });

  it("NAV-05 - deve abrir a página API Testing pelo botão 'APIs list for practice' do slider", () => {
    HomePage.visit();
    HomePage.clickSliderApisList();

    cy.location("pathname").should("eq", "/api_list");
    ApiListPage.getTitle().should("be.visible").and("have.text", "APIs List for practice");
  });

  it("NAV-06 - deve abrir o detalhe do produto pelo link View Product de um card da home", () => {
    const productId = home.viewProductId;

    cy.getProductsApi().then((apiProducts) => {
      const apiProduct = apiProducts.find((p) => p.id === productId);
      expect(apiProduct, `produto ${productId} existe na API`).to.exist;

      HomePage.visit();
      HomePage.clickViewProduct(productId);

      cy.location("pathname").should("eq", `/product_details/${productId}`);
      ProductDetailPage.getName()
        .invoke("text")
        .then((name) => expect(normalizeName(name)).to.eq(normalizeName(apiProduct!.name)));
    });
  });

  it("NAV-07 - deve exibir o rodapé com Subscription e o copyright", () => {
    HomePage.visit();
    HomePage.getFooter().scrollIntoView();

    HomePage.getSubscriptionHeading().should("be.visible").and("have.text", home.subscriptionHeading);
    HomePage.getCopyright().should("be.visible").and("have.text", home.copyright);
  });
});
