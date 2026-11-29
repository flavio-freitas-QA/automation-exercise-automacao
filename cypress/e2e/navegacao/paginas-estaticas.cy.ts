import HeaderNav from "../../support/pages/HeaderNav";
import HomePage from "../../support/pages/HomePage";
import TestCasesPage from "../../support/pages/TestCasesPage";
import ApiListPage from "../../support/pages/ApiListPage";
import CartPage from "../../support/pages/CartPage";
import { texts } from "../../support/navegacao";
import nav from "../../fixtures/navegacao.json";

const { testCases, apiList, cartTab } = nav;

describe("Navegação: Páginas Estáticas | AutomationExercise", () => {
  it("NAV-29 - deve abrir a página Test Cases pela navbar e listar os 26 casos de teste oficiais (TC7)", () => {
    HomePage.visit();
    HeaderNav.clickLink("/test_cases");

    cy.location("pathname").should("eq", "/test_cases");
    TestCasesPage.getTitle().should("be.visible").and("have.text", "Test Cases");
    TestCasesPage.getCaseToggles().should("have.length", testCases.titles.length);
    TestCasesPage.getCaseTitlesText().should("deep.eq", testCases.titles);
  });

  it("NAV-30 - deve expandir um caso de teste no accordion e exibir seus passos", () => {
    const index = testCases.expandIndex;
    TestCasesPage.visit();

    TestCasesPage.getCasePanel(index).should("not.be.visible");
    TestCasesPage.expandCase(index);
    TestCasesPage.getCasePanel(index).should("be.visible");
    TestCasesPage.getCaseSteps(index).should(($steps) => {
      expect(texts($steps)).to.deep.eq(testCases.expandSteps);
    });
  });

  it("NAV-31 - deve listar na página API Testing os 14 endpoints com URL, método e código documentados", () => {
    HomePage.visit();
    HeaderNav.clickLink("/api_list");

    cy.location("pathname").should("eq", "/api_list");
    ApiListPage.getTitle().should("be.visible").and("have.text", "APIs List for practice");
    ApiListPage.getApiToggles().should("have.length", apiList.apis.length);
    ApiListPage.getApisText().should("deep.eq", apiList.apis);
  });

  it("NAV-32 - deve expandir um endpoint em API Testing e exibir seus detalhes", () => {
    const index = apiList.expandIndex;
    const api = apiList.apis[index - 1];
    ApiListPage.visit();

    ApiListPage.getApiPanel(index).should("not.be.visible");
    ApiListPage.expandApi(index);
    ApiListPage.getApiPanel(index)
      .should("be.visible")
      .and("contain.text", api.url)
      .and("contain.text", api.method)
      .and("contain.text", String(api.responseCode))
      .and("contain.text", apiList.expandMessage);
  });

  it("NAV-33 - [BUG CONHECIDO] aba do carrinho exibe o título 'Checkout'", () => {
    CartPage.visit();

    cy.location("pathname").should("eq", cartTab.href);
    cy.get(".breadcrumb li.active").should("have.text", "Shopping Cart");
    cy.title().should("eq", cartTab.currentTitle);

    cy.request(cartTab.checkoutHref)
      .its("body")
      .should("include", `<title>${cartTab.currentTitle}</title>`);
  });
});
