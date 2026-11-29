class HeaderNav {
  getMenu() {
    return cy.get("#header .shop-menu ul.navbar-nav");
  }

  getLinks() {
    return cy.get("#header .shop-menu ul.navbar-nav > li > a");
  }

  getLink(href: string) {
    return cy.get(`#header .shop-menu a[href='${href}']`);
  }

  clickLink(href: string) {
    this.getLink(href).click();
  }

  getActiveLinks(activeColor: string) {
    return this.getLinks().filter((_, el) => getComputedStyle(el).color === activeColor);
  }

  getLogo() {
    return cy.get("#header .logo a[href='/'] img");
  }

  clickLogo() {
    this.getLogo().click();
  }

  getLoggedInItem() {
    return cy.get("#header .shop-menu li a").filter(":has(i.fa-user)");
  }

  getLoggedInName() {
    return this.getLoggedInItem().find("b");
  }

  getHamburgerToggle() {
    return cy.get("#header .navbar-toggle");
  }
}

export default new HeaderNav();
