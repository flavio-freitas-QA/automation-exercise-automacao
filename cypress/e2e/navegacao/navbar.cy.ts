import HeaderNav from "../../support/pages/HeaderNav";
import HomePage from "../../support/pages/HomePage";
import LoginSignupPage from "../../support/pages/LoginSignupPage";
import { uniqueEmail } from "../../support/accounts";
import account from "../../fixtures/account.json";
import nav from "../../fixtures/navegacao.json";

const { navbar, pages, home } = nav;
const { validAccount } = account;
const guestHrefs = navbar.guestLinks.map((l) => l.href);

describe("Navegação: Navbar | AutomationExercise", () => {
  pages.forEach((target) => {
    it(`${target.id} - deve abrir '${target.label}' pela navbar na rota ${target.href} e marcá-lo como ativo`, () => {
      cy.visit(target.from, { failOnStatusCode: false });
      HeaderNav.clickLink(target.href);

      cy.location("pathname").should("eq", target.href);
      cy.get(target.headingSelector).first().should("be.visible").and("contain.text", target.heading);
      if (target.title) {
        cy.title().should("eq", target.title);
      }

      HeaderNav.getActiveLinks(navbar.activeColor)
        .should("have.length", 1)
        .and("have.attr", "href", target.href);
    });
  });

  it("NAV-23 - deve exibir a mesma navbar e o mesmo rodapé em todas as páginas principais", () => {
    pages.forEach(({ href }) => {
      cy.visit(href, { failOnStatusCode: false });
      cy.location("pathname").should("eq", href);

      HeaderNav.getLinks().should(($links) => {
        expect($links.toArray().map((a) => a.getAttribute("href")), `navbar em ${href}`).to.deep.eq(guestHrefs);
      });
      HeaderNav.getLogo().should("be.visible");
      HomePage.getCopyright().should("have.text", home.copyright);
    });
  });

  it("NAV-24 - deve voltar à home ao clicar no logo a partir de outra página", () => {
    cy.visit("/contact_us", { failOnStatusCode: false });
    HeaderNav.clickLogo();

    cy.location("pathname").should("eq", "/");
    HomePage.getFeaturesTitle().should("be.visible");
    HeaderNav.getActiveLinks(navbar.activeColor).should("have.attr", "href", "/");
  });

  it("NAV-25 - deve apontar Video Tutorials para o canal externo do YouTube", () => {
    HomePage.visit();

    HeaderNav.getLink(navbar.videoTutorials.href)
      .should("be.visible")
      .and("contain.text", "Video Tutorials")
      .invoke("attr", "href")
      .then((href) => {
        expect(new URL(href as string).host).to.eq(navbar.videoTutorials.host);
      });
    HeaderNav.getMenu().find("a[href='/video_tutorials']").should("not.exist");
  });

  it("NAV-26 - deve preservar rota e item ativo ao voltar e avançar no histórico do browser", () => {
    HomePage.visit();
    HeaderNav.clickLink("/products");
    cy.location("pathname").should("eq", "/products");

    cy.go("back");
    cy.location("pathname").should("eq", "/");
    HomePage.getFeaturesTitle().should("have.text", "Features Items");
    HeaderNav.getActiveLinks(navbar.activeColor).should("have.attr", "href", "/");

    cy.go("forward");
    cy.location("pathname").should("eq", "/products");
    HeaderNav.getActiveLinks(navbar.activeColor).should("have.attr", "href", "/products");
  });

  it("NAV-27 - deve exibir 'Logged in as <nome>', Logout e Delete Account na navbar quando logado", () => {
    const email = uniqueEmail("nav", validAccount.password);
    cy.createAccountViaApi(email, validAccount);

    LoginSignupPage.login(email, validAccount.password);
    cy.location("pathname").should("eq", "/");

    HeaderNav.getLoggedInItem().should("be.visible").and("contain.text", `Logged in as ${validAccount.name}`);
    HeaderNav.getLoggedInName().should("have.text", validAccount.name);
    navbar.loggedOnlyLinks.forEach(({ label, href }) => {
      HeaderNav.getLink(href).should("be.visible").and("contain.text", label);
    });
    HeaderNav.getMenu().find("a[href='/login']").should("not.exist");
  });

  it("NAV-28 - deve manter o estado logado na navbar ao navegar entre páginas", () => {
    const email = uniqueEmail("nav", validAccount.password);
    cy.createAccountViaApi(email, validAccount);
    LoginSignupPage.login(email, validAccount.password);
    HeaderNav.getLoggedInName().should("have.text", validAccount.name);

    HeaderNav.clickLink("/test_cases");
    cy.location("pathname").should("eq", "/test_cases");
    HeaderNav.getLoggedInName().should("have.text", validAccount.name);
    HeaderNav.getLink("/logout").should("be.visible");
    HeaderNav.getActiveLinks(navbar.activeColor)
      .should("have.length", 1)
      .and("have.attr", "href", "/test_cases");

    HeaderNav.clickLink("/products");
    cy.location("pathname").should("eq", "/products");
    HeaderNav.getLoggedInName().should("have.text", validAccount.name);
  });
});
