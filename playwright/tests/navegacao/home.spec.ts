import { test, expect } from "../../support/fixtures";
import { getProductsApi } from "../../support/api";
import { normalizeName } from "../../support/helpers";
import { HomePage } from "../../pages/HomePage";
import { HeaderNav } from "../../pages/HeaderNav";
import { TestCasesPage } from "../../pages/TestCasesPage";
import { ApiListPage } from "../../pages/ApiListPage";
import { ProductDetailPage } from "../../pages/ProductDetailPage";
import nav from "../../fixtures/navegacao.json";

const { home, navbar } = nav;

test.describe("Navegação: Home | AutomationExercise", () => {
  test("NAV-01 - deve carregar a home com o título da aba, o logo e o item Home ativo na navbar", async ({ page }) => {
    const homePage = new HomePage(page);
    const headerNav = new HeaderNav(page);

    await homePage.visit();

    await expect(page).toHaveTitle(home.title);
    expect(new URL(page.url()).pathname).toBe("/");
    await expect(headerNav.logo).toBeVisible();
    await expect(homePage.activeSlideHeading).toBeVisible();
    await expect(homePage.activeSlideHeading).toHaveText(home.heroText);
    expect(await headerNav.activeHrefs(navbar.activeColor)).toEqual(["/"]);
  });

  test("NAV-02 - deve exibir as seções principais da home: slider, Category, Brands, Features Items e recommended items", async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.visit();

    await expect(homePage.slider).toBeVisible();
    await expect(homePage.slides).toHaveCount(home.slides);
    await expect(homePage.indicators).toHaveCount(home.slides);

    await expect(homePage.categoryHeading).toHaveText(home.sections[0]);
    await expect(homePage.brandsHeading).toHaveText(home.sections[1]);
    await expect(homePage.featuresTitle).toHaveText(home.sections[2]);
    expect(await homePage.featuresCards.count()).toBeGreaterThan(0);

    await homePage.recommendedSection.scrollIntoViewIfNeeded();
    await expect(homePage.recommendedTitle).toBeVisible();
    await expect(homePage.recommendedTitle).toHaveText(home.sections[3]);
  });

  test("NAV-03 - deve exibir em Features Items da home os mesmos produtos retornados pela API", async ({ page, request }) => {
    const homePage = new HomePage(page);
    const apiProducts = await getProductsApi(request);

    await homePage.visit();

    await expect(homePage.featuresCards).toHaveCount(apiProducts.length);
    expect(await homePage.featuresNamesText()).toEqual(apiProducts.map((p) => normalizeName(p.name)));
  });

  test("NAV-04 - deve abrir a página Test Cases pelo botão do slider", async ({ page }) => {
    const homePage = new HomePage(page);
    const testCasesPage = new TestCasesPage(page);

    await homePage.visit();
    await homePage.clickSliderTestCases();

    await expect(page).toHaveURL(/\/test_cases$/);
    await expect(testCasesPage.title).toBeVisible();
    await expect(testCasesPage.title).toHaveText("Test Cases");
  });

  test("NAV-05 - deve abrir a página API Testing pelo botão 'APIs list for practice' do slider", async ({ page }) => {
    const homePage = new HomePage(page);
    const apiListPage = new ApiListPage(page);

    await homePage.visit();
    await homePage.clickSliderApisList();

    await expect(page).toHaveURL(/\/api_list$/);
    await expect(apiListPage.title).toBeVisible();
    await expect(apiListPage.title).toHaveText("APIs List for practice");
  });

  test("NAV-06 - deve abrir o detalhe do produto pelo link View Product de um card da home", async ({ page, request }) => {
    const homePage = new HomePage(page);
    const detailPage = new ProductDetailPage(page);
    const productId = home.viewProductId;

    const apiProduct = (await getProductsApi(request)).find((p) => p.id === productId);
    expect(apiProduct, `produto ${productId} existe na API`).toBeDefined();

    await homePage.visit();
    await homePage.clickViewProduct(productId);

    await expect(page).toHaveURL(new RegExp(`/product_details/${productId}$`));
    await expect(detailPage.name).toBeVisible();
    expect(normalizeName((await detailPage.name.textContent()) ?? "")).toBe(normalizeName(apiProduct!.name));
  });

  test("NAV-07 - deve exibir o rodapé com Subscription e o copyright", async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.visit();
    await homePage.footer.scrollIntoViewIfNeeded();

    await expect(homePage.subscriptionHeading).toBeVisible();
    await expect(homePage.subscriptionHeading).toHaveText(home.subscriptionHeading);
    await expect(homePage.copyright).toBeVisible();
    await expect(homePage.copyright).toHaveText(home.copyright);
  });
});
