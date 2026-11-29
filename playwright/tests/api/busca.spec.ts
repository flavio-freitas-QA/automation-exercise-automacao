import {
  test,
  expect,
  callApi,
  getAllProducts,
  searchProducts,
  searchOracle,
  missingParamMessage,
  ApiProduct,
} from "../../support/api-endpoints";
import apiFixture from "../../fixtures/api.json";

const { search } = apiFixture;
const ids = (products: ApiProduct[]) => products.map((p) => p.id);

test.describe("API - Busca de produtos | AutomationExercise", () => {
  test("API-09 - deve buscar produtos por termo com responseCode 200 no POST searchProduct", async ({ request }) => {
    const catalog = await getAllProducts(request);
    const { status, body } = await callApi(request, "POST", "/api/searchProduct", {
      form: { search_product: search.term },
    });

    expect(status).toBe(200);
    expect(body.responseCode).toBe(200);
    expect(body.products.length).toBeGreaterThan(0);
    expect(ids(body.products)).toEqual(ids(searchOracle(catalog, search.term)));
  });

  test("API-10 - deve retornar responseCode 400 no searchProduct sem o parâmetro search_product", async ({ request }) => {
    const { status, body } = await callApi(request, "POST", "/api/searchProduct");

    expect(status).toBe(200);
    expect(body).toEqual({ responseCode: 400, message: missingParamMessage("search_product", "POST") });
  });

  test("API-11 - deve devolver resultados contidos em productsList com os mesmos dados de cada produto", async ({ request }) => {
    const catalog = await getAllProducts(request);
    const byId = new Map(catalog.map((p) => [p.id, p]));

    for (const term of search.oracleTerms) {
      const results = await searchProducts(request, term);
      for (const product of results) {
        expect(byId.get(product.id), `"${term}" -> produto ${product.id}`).toEqual(product);
      }
    }
  });

  test("API-12 - deve buscar sem diferenciar maiúsculas de minúsculas", async ({ request }) => {
    const expected = ids(await searchProducts(request, search.term));
    expect(expected.length).toBeGreaterThan(0);

    for (const variant of search.caseVariants) {
      expect(ids(await searchProducts(request, variant)), `termo "${variant}"`).toEqual(expected);
    }
  });

  test("API-13 - deve casar o termo no nome ou na categoria, nunca na marca nem no tipo de usuário", async ({ request }) => {
    const catalog = await getAllProducts(request);

    for (const term of search.oracleTerms) {
      expect(ids(await searchProducts(request, term)), `termo "${term}"`).toEqual(ids(searchOracle(catalog, term)));
    }

    const polo = await searchProducts(request, search.brandOnlyTerm);
    const poloBrandOnly = catalog.filter(
      (p) => p.brand.toLowerCase() === search.brandOnlyTerm && searchOracle([p], search.brandOnlyTerm).length === 0
    );
    expect(poloBrandOnly.length).toBeGreaterThan(0);
    for (const id of ids(poloBrandOnly)) expect(ids(polo), `produto ${id} da marca Polo`).not.toContain(id);

    const women = await searchProducts(request, search.userTypeOnlyTerm);
    const womenTypeOnly = catalog.filter(
      (p) =>
        p.category.usertype.usertype.toLowerCase() === search.userTypeOnlyTerm &&
        searchOracle([p], search.userTypeOnlyTerm).length === 0
    );
    expect(womenTypeOnly.length).toBeGreaterThan(0);
    for (const id of ids(womenTypeOnly)) expect(ids(women), `produto ${id} do público Women`).not.toContain(id);
  });

  test("API-14 - deve retornar lista vazia com responseCode 200 para termo sem resultados", async ({ request }) => {
    const { body } = await callApi(request, "POST", "/api/searchProduct", {
      form: { search_product: search.noResultsTerm },
    });

    expect(body).toEqual({ responseCode: 200, products: [] });
  });

  test("API-15 - deve devolver o catálogo completo quando search_product é enviado vazio", async ({ request }) => {
    const catalog = await getAllProducts(request);

    expect(await searchProducts(request, "")).toEqual(catalog);
  });

  test("API-16 - deve tratar curingas e caracteres especiais como texto literal, sem erro", async ({ request }) => {
    const catalog = await getAllProducts(request);

    for (const term of search.literalTerms) {
      const results = await searchProducts(request, term);
      expect(ids(results), `termo ${JSON.stringify(term)}`).toEqual(ids(searchOracle(catalog, term)));
      expect(results, `termo ${JSON.stringify(term)}`).toEqual([]);
    }
  });

  test("API-17 - deve usar o termo literalmente, sem remover espaços das bordas", async ({ request }) => {
    const catalog = await getAllProducts(request);
    const padded = ids(await searchProducts(request, search.paddedTerm));
    const trimmed = ids(await searchProducts(request, search.paddedTerm.trim()));

    expect(padded).toEqual(ids(searchOracle(catalog, search.paddedTerm)));
    expect(trimmed).toEqual(expect.arrayContaining(padded));
    expect(padded.length).toBeLessThan(trimmed.length);
  });

  test("API-18 - deve aceitar só form-urlencoded: corpo JSON é tratado como parâmetro ausente", async ({ request }) => {
    const response = await request.post("/api/searchProduct", { data: { search_product: search.term } });
    const body = JSON.parse(await response.text());

    expect(body).toEqual({ responseCode: 400, message: missingParamMessage("search_product", "POST") });
  });
});
