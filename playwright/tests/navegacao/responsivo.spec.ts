import { test, expect } from "../../support/fixtures";
import { HeaderNav } from "../../pages/HeaderNav";
import { HomePage } from "../../pages/HomePage";
import nav from "../../fixtures/navegacao.json";

const { mobile, navbar, home } = nav;

test.describe("Navegação: Layout Responsivo (mobile) | AutomationExercise", () => {
  test.use({ viewport: { width: mobile.width, height: mobile.height } });

  test.beforeEach(async ({ page }) => {
    await new HomePage(page).visit();
  });

  test("NAV-41 - deve exibir todos os itens da navbar, sem menu hamburger, em viewport mobile", async ({ page }) => {
    const headerNav = new HeaderNav(page);

    await expect(headerNav.hamburgerToggle).toHaveCount(0);
    await expect(headerNav.links).toHaveCount(navbar.guestLinks.length);
    for (const link of await headerNav.links.all()) {
      await expect(link).toBeVisible();
    }

    const rects = await headerNav.links.evaluateAll((els) =>
      els.map((el) => {
        const { top, right } = el.getBoundingClientRect();
        return { top: Math.round(top), right };
      })
    );
    for (const rect of rects) {
      expect(rect.right, "item cabe na largura").toBeLessThanOrEqual(mobile.width);
    }
    expect(new Set(rects.map((r) => r.top)).size, "itens quebram em mais de uma linha").toBeGreaterThan(1);

    await headerNav.clickLink("/products");
    await expect(page).toHaveURL(/\/products$/);
  });

  test("NAV-42 - deve ocultar as setas do slider em viewport mobile mantendo os indicadores", async ({ page }) => {
    const homePage = new HomePage(page);

    await expect(homePage.activeSlideHeading).toBeVisible();
    await expect(homePage.activeSlideHeading).toHaveText(home.heroText);
    await expect(homePage.nextArrow).toHaveCount(1);
    await expect(homePage.nextArrow).toBeHidden();
    await expect(homePage.prevArrow).toHaveCount(1);
    await expect(homePage.prevArrow).toBeHidden();
    await expect(homePage.indicators).toHaveCount(home.slides);
    await expect(homePage.indicators.first()).toBeVisible();
  });

  test("NAV-43 - deve empilhar a sidebar acima dos produtos sem rolagem horizontal em viewport mobile", async ({ page }) => {
    const homePage = new HomePage(page);

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth, "sem rolagem horizontal").toBeLessThanOrEqual(mobile.width);

    const sidebar = (await homePage.leftSidebar.boundingBox())!;
    const features = (await homePage.featuresItems.boundingBox())!;
    expect(sidebar.y + sidebar.height, "sidebar termina antes do grid começar").toBeLessThanOrEqual(features.y);
    expect(sidebar.width, "sidebar em largura cheia").toBeGreaterThan(mobile.width * 0.8);
    expect(features.width, "grid em largura cheia").toBeGreaterThan(mobile.width * 0.8);
  });
});
