import { test, expect } from "../../support/fixtures";
import { APIRequestContext } from "@playwright/test";
import { getProductsApi, searchProductsApi } from "../../support/api";
import { productsOfBrand, productsOfCategory, searchOracle, sortedIds } from "../../support/catalogo";
import { ProductsPage } from "../../pages/ProductsPage";
import catalogo from "../../fixtures/catalogo.json";

const { search } = catalogo;

async function searchAndWait(productsPage: ProductsPage, term: string) {
  await productsPage.visit();
  await expect(productsPage.title).toHaveText("All Products");
  await productsPage.search(term);
  await expect(productsPage.title).toHaveText("Searched Products");
}

async function expectGridToMatchOracle(productsPage: ProductsPage, request: APIRequestContext, term: string) {
  const expected = searchOracle(await getProductsApi(request), term);
  expect(sortedIds(await searchProductsApi(request, term)), `API = oráculo para "${term}"`).toEqual(expected);
  await expect(productsPage.productCards).toHaveCount(expected.length);
  expect(await productsPage.gridProductIdsSorted()).toEqual(expected);
}

test.describe("Busca Avançada | AutomationExercise", () => {
  test("BUS-04 - deve ignorar maiúsculas e minúsculas no termo buscado", async ({ page, request }) => {
    const productsPage = new ProductsPage(page);
    const expected = searchOracle(await getProductsApi(request), search.base);
    expect(expected, `"${search.base}" tem resultados`).not.toHaveLength(0);

    for (const variant of search.caseVariants) {
      await searchAndWait(productsPage, variant);
      await expect(productsPage.productCards).toHaveCount(expected.length);
      expect(await productsPage.gridProductIdsSorted(), `busca por "${variant}"`).toEqual(expected);
    }
  });

  test("BUS-05 - deve encontrar produtos por termo parcial", async ({ page, request }) => {
    const productsPage = new ProductsPage(page);

    await searchAndWait(productsPage, search.partial);
    await expectGridToMatchOracle(productsPage, request, search.partial);

    const apiProducts = await getProductsApi(request);
    expect(searchOracle(apiProducts, search.partial)).toEqual(searchOracle(apiProducts, search.base));
  });

  test("BUS-06 - deve retornar apenas produtos cujo nome ou subcategoria contém o termo", async ({ page, request }) => {
    const productsPage = new ProductsPage(page);

    await searchAndWait(productsPage, search.relevance);
    await expectGridToMatchOracle(productsPage, request, search.relevance);

    const byId = new Map((await getProductsApi(request)).map((p) => [p.id, p]));
    for (const id of await productsPage.gridProductIds()) {
      const product = byId.get(id)!;
      const haystack = `${product.name} | ${product.category.category}`.toLowerCase();
      expect(haystack, `nome | subcategoria do produto ${id}`).toContain(search.relevance);
    }
  });

  test("BUS-07 - deve encontrar produtos pelo nome da subcategoria", async ({ page, request }) => {
    const productsPage = new ProductsPage(page);
    const { term, user, name } = search.category;

    const ofCategory = productsOfCategory(await getProductsApi(request), user, name);
    const withoutTermInName = ofCategory.filter((p) => !p.name.toLowerCase().includes(term.toLowerCase()));
    expect(withoutTermInName, "produtos da subcategoria sem o termo no nome").not.toHaveLength(0);

    await searchAndWait(productsPage, term);
    await expect(productsPage.productCards).toHaveCount(ofCategory.length);
    expect(await productsPage.gridProductIdsSorted()).toEqual(sortedIds(ofCategory));
  });

  test("BUS-08 - deve ignorar a marca como critério de busca", async ({ page, request }) => {
    const productsPage = new ProductsPage(page);
    expect(productsOfBrand(await getProductsApi(request), search.brandOnly), "a marca tem produtos").not.toHaveLength(0);

    await searchAndWait(productsPage, search.brandOnly);

    await expect(productsPage.productCards).toHaveCount(0);
    await expectGridToMatchOracle(productsPage, request, search.brandOnly);
  });

  test("BUS-09 - deve manter o termo no campo e na URL após a busca", async ({ page }) => {
    const productsPage = new ProductsPage(page);

    await searchAndWait(productsPage, search.base);

    expect(new URL(page.url()).search).toBe(`?search=${search.base}`);
    await expect(productsPage.searchInput).toHaveValue(search.base);
  });

  test("BUS-10 - deve abrir a busca pela URL direta com os mesmos resultados da API", async ({ page, request }) => {
    const productsPage = new ProductsPage(page);

    await productsPage.visitSearch(search.deepLink);

    await expect(productsPage.title).toHaveText("Searched Products");
    await expect(productsPage.searchInput).toHaveValue(search.deepLink);
    await expectGridToMatchOracle(productsPage, request, search.deepLink);
  });

  test("BUS-11 - [BUG CONHECIDO] busca não remove os espaços das extremidades do termo", async ({ page, request }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "A busca não faz trim: '  dress  ' chega ao servidor como '  dress' (o browser corta só o fim da URL) e retorna zero produtos.",
    });
    const productsPage = new ProductsPage(page);
    const { typed, received } = search.paddedSpaces;

    expect(searchOracle(await getProductsApi(request), typed.trim()), "o termo sem espaços tem resultados").not.toHaveLength(0);

    await searchAndWait(productsPage, typed);

    await expect(productsPage.searchInput).toHaveValue(received);
    await expect(productsPage.productCards).toHaveCount(0);
  });

  test("BUS-12 - [BUG CONHECIDO] termo com & ou # é truncado porque a busca não codifica a URL", async ({ page, request }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "O botão de busca monta a URL sem encodeURIComponent: 'Fit & Flare' vira busca por 'Fit ' e 'a#b' vira busca por 'a'.",
    });
    const productsPage = new ProductsPage(page);
    const apiProducts = await getProductsApi(request);

    for (const { typed, received } of search.reservedChars) {
      await searchAndWait(productsPage, typed);

      await expect(productsPage.searchInput).toHaveValue(received);
      const truncated = searchOracle(apiProducts, received);
      await expect(productsPage.productCards).toHaveCount(truncated.length);
      expect(await productsPage.gridProductIdsSorted(), `grid da busca por "${typed}"`).toEqual(truncated);

      expect(sortedIds(await searchProductsApi(request, typed))).not.toEqual(truncated);
    }
  });

  test("BUS-13 - [BUG CONHECIDO] Enter no campo de busca não dispara a busca", async ({ page }) => {
    test.info().annotations.push({
      type: "known-bug",
      description: "O input de busca não está em um <form> e não tem handler de teclado: Enter não dispara a busca.",
    });
    const productsPage = new ProductsPage(page);

    await productsPage.visit();
    await expect(productsPage.title).toHaveText("All Products");

    const insideForm = await productsPage.searchInput.evaluate((el) => (el as HTMLInputElement).form !== null);
    expect(insideForm, "input de busca dentro de um <form>").toBe(false);

    await productsPage.searchInput.fill(search.base);
    await productsPage.searchInput.press("Enter");

    expect(new URL(page.url()).search).toBe("");
    await expect(productsPage.title).toHaveText("All Products");
    await expect(productsPage.searchInput).toHaveValue(search.base);
  });

  test("BUS-14 - deve tratar tentativa de SQL injection como texto literal, sem erro e sem vazar o catálogo", async ({ page, request }) => {
    const productsPage = new ProductsPage(page);

    await searchAndWait(productsPage, search.sqlInjection);

    await expect(productsPage.searchInput).toHaveValue(search.sqlInjection);
    await expect(productsPage.productCards).toHaveCount(0);
    await expectGridToMatchOracle(productsPage, request, search.sqlInjection);
  });

  test("BUS-15 - deve exibir termo com script como texto, sem executar (XSS refletido)", async ({ page }) => {
    const productsPage = new ProductsPage(page);
    const dialogs: string[] = [];
    page.on("dialog", async (dialog) => {
      dialogs.push(dialog.message());
      await dialog.dismiss();
    });

    await searchAndWait(productsPage, search.xss);

    await expect(productsPage.searchInput).toHaveValue(search.xss);
    const injected = await page.evaluate(() =>
      Array.from(document.scripts).some((s) => s.textContent?.includes("alert(1)"))
    );
    expect(injected, "script do payload injetado no DOM").toBe(false);
    expect(dialogs, "dialogs abertos pelo payload").toEqual([]);
    await expect(productsPage.productCards).toHaveCount(0);
  });

  test("BUS-16 - deve tratar os curingas SQL % e _ como texto literal", async ({ page, request }) => {
    const productsPage = new ProductsPage(page);

    for (const wildcard of search.wildcards) {
      await searchAndWait(productsPage, wildcard);
      await expect(productsPage.searchInput).toHaveValue(wildcard);
      await expectGridToMatchOracle(productsPage, request, wildcard);
    }
  });
});
