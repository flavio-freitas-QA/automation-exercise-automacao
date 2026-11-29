import { callApi, getAllProducts, ApiProduct } from "../../support/api-endpoints";
import apiFixture from "../../fixtures/api.json";

const { messages, userTypes } = apiFixture;
type Brand = { id: number; brand: string };

describe("API - Produtos e marcas | AutomationExercise", () => {
  it("API-01 - deve listar todos os produtos com responseCode 200 no GET productsList", () => {
    callApi("GET", "/api/productsList").then(({ status, body }) => {
      expect(status).to.eq(200);
      expect(body.responseCode).to.eq(200);
      expect(body.products).to.be.an("array").that.is.not.empty;
    });
  });

  it("API-02 - deve devolver cada produto com o esquema esperado (campos e tipos)", () => {
    getAllProducts().each((product: ApiProduct) => {
      const label = `produto ${JSON.stringify(product)}`;
      expect(Object.keys(product).sort(), label).to.deep.eq(["brand", "category", "id", "name", "price"]);
      expect(Number.isInteger(product.id), label).to.be.true;
      expect(product.name, label).to.be.a("string").and.match(/\S/);
      expect(product.price, label).to.match(/^Rs\. \d+$/);
      expect(product.brand, label).to.be.a("string").and.match(/\S/);
      expect(userTypes, label).to.include(product.category.usertype.usertype);
      expect(product.category.category, label).to.be.a("string").and.match(/\S/);
    });
  });

  it("API-03 - deve identificar cada produto por um id inteiro positivo e único", () => {
    getAllProducts().then((products) => {
      const ids = products.map((p) => p.id);
      expect(ids.every((id) => id > 0)).to.be.true;
      expect(new Set(ids).size).to.eq(ids.length);
    });
  });

  it("API-04 - deve recusar POST no productsList com responseCode 405", () => {
    callApi("POST", "/api/productsList").then(({ status, body }) => {
      expect(status).to.eq(200);
      expect(body).to.deep.eq({ responseCode: 405, message: messages.methodNotSupported });
    });
  });

  it("API-05 - deve listar as marcas com responseCode 200 e o esquema esperado no GET brandsList", () => {
    callApi("GET", "/api/brandsList").then(({ status, body }) => {
      expect(status).to.eq(200);
      expect(body.responseCode).to.eq(200);
      expect(body.brands).to.be.an("array").that.is.not.empty;
      (body.brands as Brand[]).forEach((brand) => {
        const label = `marca ${JSON.stringify(brand)}`;
        expect(Object.keys(brand).sort(), label).to.deep.eq(["brand", "id"]);
        expect(Number.isInteger(brand.id), label).to.be.true;
        expect(brand.brand, label).to.match(/\S/);
      });
    });
  });

  it("API-06 - deve recusar PUT no brandsList com responseCode 405", () => {
    callApi("PUT", "/api/brandsList").then(({ status, body }) => {
      expect(status).to.eq(200);
      expect(body).to.deep.eq({ responseCode: 405, message: messages.methodNotSupported });
    });
  });

  it("API-07 - deve ter exatamente as mesmas marcas em productsList e brandsList", () => {
    getAllProducts().then((products) => {
      callApi("GET", "/api/brandsList").then(({ body }) => {
        const productBrands = [...new Set(products.map((p) => p.brand))].sort();
        const listedBrands = [...new Set((body.brands as Brand[]).map((b) => b.brand))].sort();
        expect(productBrands).to.deep.eq(listedBrands);
      });
    });
  });

  it("API-08 - [BUG CONHECIDO] brandsList repete marcas: um registro por produto em vez de um por marca", () => {
    getAllProducts().then((products) => {
      callApi("GET", "/api/brandsList").then(({ body }) => {
        const brands = body.brands as Brand[];
        const names = brands.map((b) => b.brand);
        expect(new Set(names).size).to.be.lessThan(names.length);

        const brandOfProduct = new Map(products.map((p) => [p.id, p.brand]));
        expect(brands.map((b) => b.id)).to.deep.eq(products.map((p) => p.id));
        brands.forEach(({ id, brand }) => expect(brand, `marca do id ${id}`).to.eq(brandOfProduct.get(id)));
      });
    });
  });
});
