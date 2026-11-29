import { test, expect } from "../../support/fixtures";
import { getProductsApi } from "../../support/api";
import { productsOfCategory, sortedIds } from "../../support/catalogo";
import { ProductsPage } from "../../pages/ProductsPage";
import catalogo from "../../fixtures/catalogo.json";

const categoryTitle = (user: string, name: string) => `${user} - ${name} Products`;

test.describe("Catálogo: Categorias | AutomationExercise", () => {
  test("CAT-05 - deve exibir na home as categorias e subcategorias que existem no catálogo da API", async ({ page, request }) => {
    const productsPage = new ProductsPage(page);
    const apiProducts = await getProductsApi(request);
    const userTypes = [...new Set(apiProducts.map((p) => p.category.usertype.usertype))].sort();

    await page.goto("/");

    expect((await productsPage.categoryUserTypes()).sort(), "tipos de usuário da sidebar").toEqual(userTypes);

    for (const user of userTypes) {
      const expected = [
        ...new Set(apiProducts.filter((p) => p.category.usertype.usertype === user).map((p) => p.category.category)),
      ].sort();

      await productsPage.categoryToggle(user).click();
      await expect(productsPage.categoryPanel(user)).toBeVisible();
      expect((await productsPage.subcategoryNames(user)).sort(), `subcategorias de ${user}`).toEqual(expected);
    }
  });

  test("CAT-06 - deve manter apenas um painel de categoria aberto por vez no accordion", async ({ page }) => {
    const productsPage = new ProductsPage(page);
    await productsPage.visit();

    await productsPage.categoryToggle("Women").click();
    await expect(productsPage.categoryPanel("Women")).toHaveClass(/\bin\b/);
    await expect(productsPage.categoryPanel("Women")).toBeVisible();

    await productsPage.categoryToggle("Men").click();
    await expect(productsPage.categoryPanel("Men")).toHaveClass(/\bin\b/);
    await expect(productsPage.categoryPanel("Men")).toBeVisible();
    await expect(productsPage.categoryPanel("Women")).not.toHaveClass(/\bin\b/);
    await expect(productsPage.categoryPanel("Women")).toBeHidden();
  });

  for (const { testId, user, name, id } of catalogo.subcategories) {
    test(`${testId} - deve filtrar ${user} > ${name} com o título e os mesmos produtos da API`, async ({ page, request }) => {
      const productsPage = new ProductsPage(page);

      await productsPage.visit();
      await productsPage.openCategory(user, name);

      await expect(page).toHaveURL(new RegExp(`/category_products/${id}$`));
      await expect(productsPage.title).toHaveText(categoryTitle(user, name));

      const expected = sortedIds(productsOfCategory(await getProductsApi(request), user, name));
      expect(expected, `a API tem produtos em ${user} > ${name}`).not.toHaveLength(0);

      await expect(productsPage.productCards).toHaveCount(expected.length);
      expect(await productsPage.gridProductIdsSorted()).toEqual(expected);
    });
  }

  test("CAT-14 - deve exibir o título da categoria em caixa alta como na especificação (WOMEN - DRESS PRODUCTS)", async ({ page }) => {
    const productsPage = new ProductsPage(page);
    const { user, name, id } = catalogo.categoryNavigation.from;

    await productsPage.visitCategory(id);

    await expect(productsPage.title).toHaveCSS("text-transform", "uppercase");
    await expect(productsPage.title).toHaveText(categoryTitle(user, name).toUpperCase(), { useInnerText: true });
  });

  test("CAT-15 - deve navegar de uma categoria Women para uma Men pela sidebar da página de categoria", async ({ page, request }) => {
    const productsPage = new ProductsPage(page);
    const { from, to } = catalogo.categoryNavigation;

    await productsPage.visit();
    await productsPage.openCategory(from.user, from.name);
    await expect(page).toHaveURL(new RegExp(`/category_products/${from.id}$`));
    await expect(productsPage.title).toHaveText(categoryTitle(from.user, from.name));

    await productsPage.openCategory(to.user, to.name);
    await expect(page).toHaveURL(new RegExp(`/category_products/${to.id}$`));
    await expect(productsPage.title).toHaveText(categoryTitle(to.user, to.name));

    const expected = sortedIds(productsOfCategory(await getProductsApi(request), to.user, to.name));
    await expect(productsPage.productCards).toHaveCount(expected.length);
    expect(await productsPage.gridProductIdsSorted()).toEqual(expected);
  });

  test("CAT-16 - [BUG CONHECIDO] categoria inexistente responde 200 com título vazio em vez de 404", async ({ page }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "/category_products/<id inexistente> responde HTTP 200 com grid vazio e título ' -  Products' (soft 404) em vez de 404.",
    });
    const productsPage = new ProductsPage(page);

    const response = await productsPage.visitCategory(catalogo.inexistentCategoryId);

    expect(response?.status()).toBe(200);
    await expect(productsPage.title).toHaveText("- Products");
    await expect(productsPage.productCards).toHaveCount(0);
  });
});
