import HomePage from "../../support/pages/HomePage";
import { shouldBeInViewport, shouldBeOutOfViewport } from "../../support/navegacao";
import nav from "../../fixtures/navegacao.json";

const { home } = nav;

function scrollToFooter() {
  cy.scrollTo("bottom");
  cy.window().its("scrollY").should("be.greaterThan", 0);
  HomePage.getSubscriptionHeading().should("have.text", home.subscriptionHeading);
  shouldBeInViewport(HomePage.getSubscriptionHeading());
  shouldBeOutOfViewport(HomePage.getActiveSlideHeading());
}

describe("Navegação: Scroll da Home | AutomationExercise", () => {
  beforeEach(() => {
    HomePage.visit();
    HomePage.getActiveSlideHeading().should("have.text", home.heroText);
  });

  it("NAV-34 - deve rolar até o rodapé e voltar ao topo pela seta scrollUp (TC25)", () => {
    scrollToFooter();

    HomePage.getScrollUpArrow().should("be.visible").click();

    cy.window().its("scrollY").should("eq", 0);
    shouldBeInViewport(HomePage.getActiveSlideHeading());
  });

  it("NAV-35 - deve rolar até o rodapé e voltar ao topo manualmente, sem a seta (TC26)", () => {
    scrollToFooter();

    cy.scrollTo("top");

    cy.window().its("scrollY").should("eq", 0);
    shouldBeInViewport(HomePage.getActiveSlideHeading());
  });

  it("NAV-36 - deve manter a seta scrollUp oculta no topo e escondê-la ao voltar ao topo", () => {
    HomePage.getScrollUpArrow().should("exist").and("not.be.visible");

    scrollToFooter();
    HomePage.getScrollUpArrow().should("be.visible");

    cy.scrollTo("top");
    HomePage.getScrollUpArrow().should("not.be.visible");
  });
});
