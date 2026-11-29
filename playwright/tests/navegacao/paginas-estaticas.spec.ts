import { test, expect } from "../../support/fixtures";
import { HeaderNav } from "../../pages/HeaderNav";
import { HomePage } from "../../pages/HomePage";
import { TestCasesPage } from "../../pages/TestCasesPage";
import { ApiListPage } from "../../pages/ApiListPage";
import { CartPage } from "../../pages/CartPage";
import { texts } from "../../support/navegacao";
import nav from "../../fixtures/navegacao.json";

const { testCases, apiList, cartTab } = nav;

test.describe("Navegação: Páginas Estáticas | AutomationExercise", () => {
  test("NAV-29 - deve abrir a página Test Cases pela navbar e listar os 26 casos de teste oficiais (TC7)", async ({ page }) => {
    const testCasesPage = new TestCasesPage(page);

    await new HomePage(page).visit();
    await new HeaderNav(page).clickLink("/test_cases");

    await expect(page).toHaveURL(/\/test_cases$/);
    await expect(testCasesPage.title).toBeVisible();
    await expect(testCasesPage.title).toHaveText("Test Cases");
    await expect(testCasesPage.caseToggles).toHaveCount(testCases.titles.length);
    expect(await testCasesPage.caseTitlesText()).toEqual(testCases.titles);
  });

  test("NAV-30 - deve expandir um caso de teste no accordion e exibir seus passos", async ({ page }) => {
    const testCasesPage = new TestCasesPage(page);
    const index = testCases.expandIndex;
    await testCasesPage.visit();

    await expect(testCasesPage.casePanel(index)).toBeHidden();
    await testCasesPage.expandCase(index);
    await expect(testCasesPage.casePanel(index)).toBeVisible();
    expect(await texts(testCasesPage.caseSteps(index))).toEqual(testCases.expandSteps);
  });

  test("NAV-31 - deve listar na página API Testing os 14 endpoints com URL, método e código documentados", async ({ page }) => {
    const apiListPage = new ApiListPage(page);

    await new HomePage(page).visit();
    await new HeaderNav(page).clickLink("/api_list");

    await expect(page).toHaveURL(/\/api_list$/);
    await expect(apiListPage.title).toBeVisible();
    await expect(apiListPage.title).toHaveText("APIs List for practice");
    await expect(apiListPage.apiToggles).toHaveCount(apiList.apis.length);
    expect(await apiListPage.apisText()).toEqual(apiList.apis);
  });

  test("NAV-32 - deve expandir um endpoint em API Testing e exibir seus detalhes", async ({ page }) => {
    const apiListPage = new ApiListPage(page);
    const index = apiList.expandIndex;
    const api = apiList.apis[index - 1];
    await apiListPage.visit();

    const panel = apiListPage.apiPanel(index);
    await expect(panel).toBeHidden();
    await apiListPage.expandApi(index);
    await expect(panel).toBeVisible();
    await expect(panel).toContainText(api.url);
    await expect(panel).toContainText(api.method);
    await expect(panel).toContainText(String(api.responseCode));
    await expect(panel).toContainText(apiList.expandMessage);
  });

  test("NAV-33 - [BUG CONHECIDO] aba do carrinho exibe o título 'Checkout'", async ({ page }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "A página do carrinho (/view_cart) usa o <title> 'Automation Exercise - Checkout', idêntico ao da página /checkout.",
    });

    await new CartPage(page).visit();

    await expect(page).toHaveURL(new RegExp(`${cartTab.href}$`));
    await expect(page.locator(".breadcrumb li.active")).toHaveText("Shopping Cart");
    await expect(page).toHaveTitle(cartTab.currentTitle);

    const checkout = await page.request.get(cartTab.checkoutHref);
    expect(await checkout.text()).toContain(`<title>${cartTab.currentTitle}</title>`);
  });
});
