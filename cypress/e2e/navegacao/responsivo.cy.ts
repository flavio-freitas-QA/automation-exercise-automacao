import HeaderNav from "../../support/pages/HeaderNav";
import HomePage from "../../support/pages/HomePage";
import { boundingRects } from "../../support/navegacao";
import nav from "../../fixtures/navegacao.json";

const { mobile, navbar, home } = nav;

describe("Navegação: Layout Responsivo (mobile) | AutomationExercise", () => {
  beforeEach(() => {
    cy.viewport(mobile.width, mobile.height);
    HomePage.visit();
  });

  it("NAV-41 - deve exibir todos os itens da navbar, sem menu hamburger, em viewport mobile", () => {
    HeaderNav.getHamburgerToggle().should("not.exist");

    HeaderNav.getLinks()
      .should("have.length", navbar.guestLinks.length)
      .each(($link) => cy.wrap($link).should("be.visible"))
      .then(($links) => {
        const rects = boundingRects($links);
        rects.forEach((rect) => expect(rect.right, "item cabe na largura").to.be.at.most(mobile.width));
        const rows = new Set(rects.map((rect) => Math.round(rect.top)));
        expect(rows.size, "itens quebram em mais de uma linha").to.be.greaterThan(1);
      });

    HeaderNav.clickLink("/products");
    cy.location("pathname").should("eq", "/products");
  });

  it("NAV-42 - deve ocultar as setas do slider em viewport mobile mantendo os indicadores", () => {
    HomePage.getActiveSlideHeading().should("be.visible").and("have.text", home.heroText);
    HomePage.getNextArrow().should("exist").and("not.be.visible");
    HomePage.getPrevArrow().should("exist").and("not.be.visible");
    HomePage.getIndicators().should("have.length", home.slides).first().should("be.visible");
  });

  it("NAV-43 - deve empilhar a sidebar acima dos produtos sem rolagem horizontal em viewport mobile", () => {
    cy.document().should((doc) => {
      expect(doc.documentElement.scrollWidth, "sem rolagem horizontal").to.be.at.most(mobile.width);
    });

    HomePage.getLeftSidebar().then(($sidebar) => {
      HomePage.getFeaturesItems().should(($features) => {
        const [sidebar] = boundingRects($sidebar);
        const [features] = boundingRects($features);
        expect(sidebar.bottom, "sidebar termina antes do grid começar").to.be.at.most(features.top);
        expect(sidebar.width, "sidebar em largura cheia").to.be.greaterThan(mobile.width * 0.8);
        expect(features.width, "grid em largura cheia").to.be.greaterThan(mobile.width * 0.8);
      });
    });
  });
});
