import { test, expect, callApi, getAllProducts, ApiProduct } from "../../support/api-endpoints";
import apiFixture from "../../fixtures/api.json";

const { messages, userTypes } = apiFixture;

test.describe("API - Produtos e marcas | AutomationExercise", () => {
  test("API-01 - deve listar todos os produtos com responseCode 200 no GET productsList", async ({ request }) => {
    const { status, body } = await callApi(request, "GET", "/api/productsList");

    expect(status).toBe(200);
    expect(body.responseCode).toBe(200);
    expect(Array.isArray(body.products)).toBe(true);
    expect(body.products.length).toBeGreaterThan(0);
  });

  test("API-02 - deve devolver cada produto com o esquema esperado (campos e tipos)", async ({ request }) => {
    const products = await getAllProducts(request);

    for (const product of products) {
      const label = `produto ${JSON.stringify(product)}`;
      expect(Object.keys(product).sort(), label).toEqual(["brand", "category", "id", "name", "price"]);
      expect(Number.isInteger(product.id), label).toBe(true);
      expect(typeof product.name, label).toBe("string");
      expect(product.name.trim(), label).not.toBe("");
      expect(product.price, label).toMatch(/^Rs\. \d+$/);
      expect(typeof product.brand, label).toBe("string");
      expect(product.brand.trim(), label).not.toBe("");
      expect(userTypes, label).toContain(product.category.usertype.usertype);
      expect(typeof product.category.category, label).toBe("string");
      expect(product.category.category.trim(), label).not.toBe("");
    }
  });

  test("API-03 - deve identificar cada produto por um id inteiro positivo e único", async ({ request }) => {
    const ids = (await getAllProducts(request)).map((p) => p.id);

    expect(ids.every((id) => id > 0)).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test("API-04 - deve recusar POST no productsList com responseCode 405", async ({ request }) => {
    const { status, body } = await callApi(request, "POST", "/api/productsList");

    expect(status).toBe(200);
    expect(body).toEqual({ responseCode: 405, message: messages.methodNotSupported });
  });

  test("API-05 - deve listar as marcas com responseCode 200 e o esquema esperado no GET brandsList", async ({ request }) => {
    const { status, body } = await callApi(request, "GET", "/api/brandsList");

    expect(status).toBe(200);
    expect(body.responseCode).toBe(200);
    expect(body.brands.length).toBeGreaterThan(0);
    for (const brand of body.brands as { id: number; brand: string }[]) {
      const label = `marca ${JSON.stringify(brand)}`;
      expect(Object.keys(brand).sort(), label).toEqual(["brand", "id"]);
      expect(Number.isInteger(brand.id), label).toBe(true);
      expect(brand.brand.trim(), label).not.toBe("");
    }
  });

  test("API-06 - deve recusar PUT no brandsList com responseCode 405", async ({ request }) => {
    const { status, body } = await callApi(request, "PUT", "/api/brandsList");

    expect(status).toBe(200);
    expect(body).toEqual({ responseCode: 405, message: messages.methodNotSupported });
  });

  test("API-07 - deve ter exatamente as mesmas marcas em productsList e brandsList", async ({ request }) => {
    const products = await getAllProducts(request);
    const { body } = await callApi(request, "GET", "/api/brandsList");

    const productBrands = new Set(products.map((p) => p.brand));
    const listedBrands = new Set((body.brands as { brand: string }[]).map((b) => b.brand));

    expect([...productBrands].sort()).toEqual([...listedBrands].sort());
  });

  test("API-08 - [BUG CONHECIDO] brandsList repete marcas: um registro por produto em vez de um por marca", async ({ request }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "GET /api/brandsList devolve um registro por produto (id = id do produto) e repete o nome da marca; uma lista de marcas deveria ter nomes únicos.",
    });

    const products = await getAllProducts(request);
    const { body } = await callApi(request, "GET", "/api/brandsList");
    const brands = body.brands as { id: number; brand: string }[];

    const names = brands.map((b) => b.brand);
    expect(new Set(names).size).toBeLessThan(names.length);

    const brandOfProduct = new Map(products.map((p: ApiProduct) => [p.id, p.brand]));
    expect(brands.map((b) => b.id)).toEqual(products.map((p) => p.id));
    for (const { id, brand } of brands) {
      expect(brand, `marca do id ${id}`).toBe(brandOfProduct.get(id));
    }
  });
});
