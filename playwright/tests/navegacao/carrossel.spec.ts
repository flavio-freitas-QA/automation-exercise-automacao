import { test, expect } from "../../support/fixtures";
import { getProductsApi } from "../../support/api";
import { normalizeName } from "../../support/helpers";
import { HomePage } from "../../pages/HomePage";
import { autoplayTimerActive, expectSlide, recordSlideDirections, waitSettledSlide } from "../../support/navegacao";
import nav from "../../fixtures/navegacao.json";

const { home, recommended } = nav;
const next = (index: number, total: number) => (index + 1) % total;
const prev = (index: number, total: number) => (index - 1 + total) % total;

test.describe("Navegação: Carrosséis da Home | AutomationExercise", () => {
  test.beforeEach(async ({ page }) => {
    await new HomePage(page).visit();
  });

  test("NAV-08 - deve avançar o slider principal automaticamente", async ({ page }) => {
    const homePage = new HomePage(page);

    const start = await waitSettledSlide(homePage.slides);
    await expectSlide(homePage.slides, next(start, home.slides), 10_000);
  });

  test("NAV-09 - deve exibir o slide escolhido ao clicar nos indicadores do slider", async ({ page }) => {
    const homePage = new HomePage(page);
    const last = home.slides - 1;

    await homePage.clickIndicator(last);
    await expectSlide(homePage.slides, last);
    await expect(homePage.indicators.and(page.locator(".active"))).toHaveAttribute("data-slide-to", String(last));

    await homePage.clickIndicator(1);
    await expectSlide(homePage.slides, 1);
    await expect(homePage.indicators.and(page.locator(".active"))).toHaveAttribute("data-slide-to", "1");
  });

  test("NAV-10 - deve avançar e voltar o slider pelas setas com retorno circular", async ({ page }) => {
    const homePage = new HomePage(page);
    const last = home.slides - 1;

    await homePage.clickIndicator(last);
    await expectSlide(homePage.slides, last);

    await expect(homePage.nextArrow).toBeVisible();
    await homePage.nextArrow.click();
    await expectSlide(homePage.slides, next(last, home.slides));

    await expect(homePage.prevArrow).toBeVisible();
    await homePage.prevArrow.click();
    await expectSlide(homePage.slides, last);

    await homePage.prevArrow.click();
    await expectSlide(homePage.slides, prev(last, home.slides));
  });

  test("NAV-11 - deve alternar os produtos do carrossel recommended items pelas setas", async ({ page }) => {
    const homePage = new HomePage(page);
    const total = recommended.slides.length;
    const carousel = "#recommended-item-carousel";
    const activeProductIds = () =>
      homePage.recommendedSlides
        .and(page.locator(".active"))
        .locator("a.add-to-cart")
        .evaluateAll((els) => els.map((a) => Number(a.getAttribute("data-product-id"))));

    await homePage.recommendedSection.scrollIntoViewIfNeeded();
    await homePage.recommendedNextArrow.hover();
    await expect.poll(() => autoplayTimerActive(page, carousel), { message: "auto-play pausado" }).toBe(false);
    const start = await waitSettledSlide(homePage.recommendedSlides);
    const target = next(start, total);
    const directions = await recordSlideDirections(page, carousel);

    await homePage.recommendedNextArrow.click();
    await expectSlide(homePage.recommendedSlides, target);
    expect(await activeProductIds()).toEqual(recommended.slides[target]);
    await expect.poll(directions, { message: "direções do slide.bs.carousel" }).toEqual(["left"]);

    await homePage.recommendedPrevArrow.click();
    await expectSlide(homePage.recommendedSlides, start);
    expect(await activeProductIds()).toEqual(recommended.slides[start]);
    await expect.poll(directions, { message: "direções do slide.bs.carousel" }).toEqual(["left", "right"]);
  });

  test("NAV-12 - [BUG CONHECIDO] card do produto 3 em recommended items exibe o preço no lugar do nome", async ({ page, request }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "No carrossel recommended items da home, o card do produto 3 exibe o preço (Rs. 1000) no <p> do nome em vez de 'Sleeveless Dress'.",
    });

    const homePage = new HomePage(page);
    const productId = recommended.buggyProductId;
    const apiProduct = (await getProductsApi(request)).find((p) => p.id === productId);
    expect(apiProduct, `produto ${productId} existe na API`).toBeDefined();

    const card = homePage.recommendedCard(productId);
    const price = ((await card.locator("h2").textContent()) ?? "").trim();
    const shownName = ((await card.locator("p").textContent()) ?? "").trim();

    expect(price, "preço do card bate com a API").toBe(apiProduct!.price);
    expect(shownName, "nome exibido é o preço (bug)").toBe(price);
    expect(normalizeName(shownName)).not.toBe(normalizeName(apiProduct!.name));
  });

  test("NAV-44 - deve pausar o slider principal com o ponteiro sobre ele e retomar o auto-play ao sair", async ({ page }) => {
    const homePage = new HomePage(page);
    const carousel = "#slider-carousel";

    expect(await autoplayTimerActive(page, carousel), "auto-play ligado no carregamento").toBe(true);
    await homePage.slider.hover();
    await expect.poll(() => autoplayTimerActive(page, carousel), { message: "auto-play pausado" }).toBe(false);

    const start = await waitSettledSlide(homePage.slides);
    const directions = await recordSlideDirections(page, carousel);
    await page.mouse.move(0, 0);
    await expect.poll(() => autoplayTimerActive(page, carousel), { message: "auto-play retomado" }).toBe(true);

    await expectSlide(homePage.slides, next(start, home.slides), 10_000);
    await expect.poll(directions).toEqual(["left"]);
  });
});
