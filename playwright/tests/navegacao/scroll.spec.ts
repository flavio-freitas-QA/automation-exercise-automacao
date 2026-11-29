import { test, expect } from "../../support/fixtures";
import { HomePage } from "../../pages/HomePage";
import { scrollY } from "../../support/navegacao";
import nav from "../../fixtures/navegacao.json";

const { home } = nav;

async function scrollToFooter(homePage: HomePage) {
  await homePage.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(() => scrollY(homePage.page)).toBeGreaterThan(0);
  await expect(homePage.subscriptionHeading).toHaveText(home.subscriptionHeading);
  await expect(homePage.subscriptionHeading).toBeInViewport({ ratio: 1 });
  await expect(homePage.activeSlideHeading).not.toBeInViewport();
}

test.describe("Navegação: Scroll da Home | AutomationExercise", () => {
  test.beforeEach(async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.visit();
    await expect(homePage.activeSlideHeading).toHaveText(home.heroText);
  });

  test("NAV-34 - deve rolar até o rodapé e voltar ao topo pela seta scrollUp (TC25)", async ({ page }) => {
    const homePage = new HomePage(page);
    await scrollToFooter(homePage);

    await expect(homePage.scrollUpArrow).toBeVisible();
    await homePage.scrollUpArrow.click();

    await expect.poll(() => scrollY(page)).toBe(0);
    await expect(homePage.activeSlideHeading).toBeInViewport({ ratio: 1 });
  });

  test("NAV-35 - deve rolar até o rodapé e voltar ao topo manualmente, sem a seta (TC26)", async ({ page }) => {
    const homePage = new HomePage(page);
    await scrollToFooter(homePage);

    await page.mouse.move(200, 200);
    await expect(async () => {
      await page.mouse.wheel(0, -5000);
      expect(await scrollY(page)).toBe(0);
    }).toPass();

    await expect(homePage.activeSlideHeading).toBeInViewport({ ratio: 1 });
  });

  test("NAV-36 - deve manter a seta scrollUp oculta no topo e escondê-la ao voltar ao topo", async ({ page }) => {
    const homePage = new HomePage(page);

    await expect(homePage.scrollUpArrow).toHaveCount(1);
    await expect(homePage.scrollUpArrow).toBeHidden();

    await scrollToFooter(homePage);
    await expect(homePage.scrollUpArrow).toBeVisible();

    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(homePage.scrollUpArrow).toBeHidden();
  });
});
