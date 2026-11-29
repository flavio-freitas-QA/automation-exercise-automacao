import { Page, Locator } from "@playwright/test";

export class HeaderNav {
  readonly page: Page;
  readonly menu: Locator;
  readonly links: Locator;
  readonly logo: Locator;
  readonly loggedInItem: Locator;
  readonly loggedInName: Locator;
  readonly hamburgerToggle: Locator;

  constructor(page: Page) {
    this.page = page;
    this.menu = page.locator("#header .shop-menu ul.navbar-nav");
    this.links = page.locator("#header .shop-menu ul.navbar-nav > li > a");
    this.logo = page.locator("#header .logo a[href='/'] img");
    this.loggedInItem = page.locator("#header .shop-menu li a", { has: page.locator("i.fa-user") });
    this.loggedInName = this.loggedInItem.locator("b");
    this.hamburgerToggle = page.locator("#header .navbar-toggle");
  }

  link(href: string): Locator {
    return this.page.locator(`#header .shop-menu a[href='${href}']`);
  }

  async clickLink(href: string) {
    await this.link(href).click();
  }

  async clickLogo() {
    await this.logo.click();
  }

  async hrefs(): Promise<(string | null)[]> {
    return this.links.evaluateAll((els) => els.map((el) => el.getAttribute("href")));
  }

  async activeHrefs(activeColor: string): Promise<(string | null)[]> {
    return this.links.evaluateAll(
      (els, color) => els.filter((el) => getComputedStyle(el).color === color).map((el) => el.getAttribute("href")),
      activeColor
    );
  }
}
