import { test, expect } from "../../support/fixtures";
import { HeaderNav } from "../../pages/HeaderNav";
import { HomePage } from "../../pages/HomePage";
import { LoginSignupPage } from "../../pages/LoginSignupPage";
import account from "../../fixtures/account.json";
import nav from "../../fixtures/navegacao.json";

const { navbar, pages, home } = nav;
const { validAccount } = account;
const guestHrefs = navbar.guestLinks.map((l) => l.href);
const pathname = (url: string) => new URL(url).pathname;

test.describe("Navegação: Navbar | AutomationExercise", () => {
  for (const target of pages) {
    test(`${target.id} - deve abrir '${target.label}' pela navbar na rota ${target.href} e marcá-lo como ativo`, async ({ page }) => {
      const headerNav = new HeaderNav(page);

      await page.goto(target.from);
      await headerNav.clickLink(target.href);

      await expect.poll(() => pathname(page.url())).toBe(target.href);
      const heading = page.locator(target.headingSelector).first();
      await expect(heading).toBeVisible();
      await expect(heading).toContainText(target.heading);
      if (target.title) {
        await expect(page).toHaveTitle(target.title);
      }

      expect(await headerNav.activeHrefs(navbar.activeColor)).toEqual([target.href]);
    });
  }

  test("NAV-23 - deve exibir a mesma navbar e o mesmo rodapé em todas as páginas principais", async ({ page }) => {
    const headerNav = new HeaderNav(page);
    const homePage = new HomePage(page);

    for (const { href } of pages) {
      await page.goto(href);
      expect(pathname(page.url())).toBe(href);

      expect(await headerNav.hrefs(), `navbar em ${href}`).toEqual(guestHrefs);
      await expect(headerNav.logo).toBeVisible();
      await expect(homePage.copyright).toHaveText(home.copyright);
    }
  });

  test("NAV-24 - deve voltar à home ao clicar no logo a partir de outra página", async ({ page }) => {
    const headerNav = new HeaderNav(page);
    const homePage = new HomePage(page);

    await page.goto("/contact_us");
    await headerNav.clickLogo();

    await expect.poll(() => pathname(page.url())).toBe("/");
    await expect(homePage.featuresTitle).toBeVisible();
    expect(await headerNav.activeHrefs(navbar.activeColor)).toEqual(["/"]);
  });

  test("NAV-25 - deve apontar Video Tutorials para o canal externo do YouTube", async ({ page }) => {
    const headerNav = new HeaderNav(page);
    await new HomePage(page).visit();

    const link = headerNav.link(navbar.videoTutorials.href);
    await expect(link).toBeVisible();
    await expect(link).toContainText("Video Tutorials");
    const href = await link.getAttribute("href");
    expect(new URL(href!).host).toBe(navbar.videoTutorials.host);
    await expect(headerNav.menu.locator("a[href='/video_tutorials']")).toHaveCount(0);
  });

  test("NAV-26 - deve preservar rota e item ativo ao voltar e avançar no histórico do browser", async ({ page }) => {
    const headerNav = new HeaderNav(page);
    const homePage = new HomePage(page);

    await homePage.visit();
    await headerNav.clickLink("/products");
    await expect.poll(() => pathname(page.url())).toBe("/products");

    await page.goBack();
    await expect.poll(() => pathname(page.url())).toBe("/");
    await expect(homePage.featuresTitle).toHaveText("Features Items");
    expect(await headerNav.activeHrefs(navbar.activeColor)).toEqual(["/"]);

    await page.goForward();
    await expect.poll(() => pathname(page.url())).toBe("/products");
    expect(await headerNav.activeHrefs(navbar.activeColor)).toEqual(["/products"]);
  });

  test("NAV-27 - deve exibir 'Logged in as <nome>', Logout e Delete Account na navbar quando logado", async ({ page, accounts }) => {
    const headerNav = new HeaderNav(page);
    const loginPage = new LoginSignupPage(page);
    const email = await accounts.createViaApi("nav");

    await loginPage.login(email, validAccount.password);
    await expect.poll(() => pathname(page.url())).toBe("/");

    await expect(headerNav.loggedInItem).toBeVisible();
    await expect(headerNav.loggedInItem).toContainText(`Logged in as ${validAccount.name}`);
    await expect(headerNav.loggedInName).toHaveText(validAccount.name);
    for (const { label, href } of navbar.loggedOnlyLinks) {
      await expect(headerNav.link(href)).toBeVisible();
      await expect(headerNav.link(href)).toContainText(label);
    }
    await expect(headerNav.menu.locator("a[href='/login']")).toHaveCount(0);
  });

  test("NAV-28 - deve manter o estado logado na navbar ao navegar entre páginas", async ({ page, accounts }) => {
    const headerNav = new HeaderNav(page);
    const loginPage = new LoginSignupPage(page);
    const email = await accounts.createViaApi("nav");

    await loginPage.login(email, validAccount.password);
    await expect(headerNav.loggedInName).toHaveText(validAccount.name);

    await headerNav.clickLink("/test_cases");
    await expect.poll(() => pathname(page.url())).toBe("/test_cases");
    await expect(headerNav.loggedInName).toHaveText(validAccount.name);
    await expect(headerNav.link("/logout")).toBeVisible();
    expect(await headerNav.activeHrefs(navbar.activeColor)).toEqual(["/test_cases"]);

    await headerNav.clickLink("/products");
    await expect.poll(() => pathname(page.url())).toBe("/products");
    await expect(headerNav.loggedInName).toHaveText(validAccount.name);
  });
});
