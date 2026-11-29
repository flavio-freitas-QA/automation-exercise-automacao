import HeaderNav from "../../support/pages/HeaderNav";
import HomePage from "../../support/pages/HomePage";
import nav from "../../fixtures/navegacao.json";

const { routes } = nav;

describe("Navegação: Rotas e Páginas de Erro | AutomationExercise", () => {
  it("NAV-37 - deve redirecionar rota inexistente de um segmento para a home", () => {
    cy.request({ url: routes.unknownSingleSegment, followRedirect: false }).then((response) => {
      expect(response.status, "redirect do catch-all").to.eq(302);
      expect(new URL(response.headers.location as string, Cypress.config("baseUrl")!).pathname).to.eq("/");
    });

    cy.visit(routes.unknownSingleSegment, { failOnStatusCode: false });
    cy.location("pathname").should("eq", "/");
    HomePage.getFeaturesTitle().should("be.visible").and("have.text", "Features Items");
  });

  it("NAV-38 - [BUG CONHECIDO] rota inexistente com subcaminho expõe a página de debug do Django com as rotas internas", () => {
    cy.request({ url: routes.unknownNested, failOnStatusCode: false }).then((response) => {
      expect(response.status).to.eq(404);
      routes.debugMarkers.forEach((marker) => {
        expect(response.body, `página de erro expõe "${marker}"`).to.include(marker);
      });
    });

    cy.visit(routes.unknownNested, { failOnStatusCode: false });
    cy.title().should("eq", `Page not found at ${routes.unknownNested}`);
    cy.get("#header").should("not.exist");
  });

  it("NAV-39 - deve responder 404 para rotas conhecidas acessadas com barra final", () => {
    routes.trailingSlash.forEach((path) => {
      cy.request({ url: path, failOnStatusCode: false, followRedirect: false })
        .its("status")
        .should("eq", 404);
      cy.request(path.replace(/\/$/, "")).its("status").should("eq", 200);
    });
  });

  it("NAV-40 - [BUG CONHECIDO] /home exibe a página 'Coming Soon' da hospedagem em vez da home da loja", () => {
    const { parked } = routes;

    cy.visit(parked.path, { failOnStatusCode: false });
    cy.location("pathname").should("eq", parked.path);
    cy.title().should("eq", parked.title);
    cy.contains("h1", parked.text).should("be.visible");
    cy.get("#header").should("not.exist");

    cy.visit(parked.caseVariant, { failOnStatusCode: false });
    cy.location("pathname").should("eq", "/");
    HeaderNav.getLogo().should("be.visible");
  });
});
