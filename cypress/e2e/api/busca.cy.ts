import {
  callApi,
  getAllProducts,
  searchProducts,
  searchOracle,
  missingParamMessage,
  parseBody,
  productIds as ids,
} from "../../support/api-endpoints";
import apiFixture from "../../fixtures/api.json";

const { search } = apiFixture;

describe("API - Busca de produtos | AutomationExercise", () => {
  it("API-09 - deve buscar produtos por termo com responseCode 200 no POST searchProduct", () => {
    getAllProducts().then((catalog) => {
      callApi("POST", "/api/searchProduct", { form: { search_product: search.term } }).then(({ status, body }) => {
        expect(status).to.eq(200);
        expect(body.responseCode).to.eq(200);
        expect(body.products).to.not.be.empty;
        expect(ids(body.products)).to.deep.eq(ids(searchOracle(catalog, search.term)));
      });
    });
  });

  it("API-10 - deve retornar responseCode 400 no searchProduct sem o parâmetro search_product", () => {
    callApi("POST", "/api/searchProduct").then(({ status, body }) => {
      expect(status).to.eq(200);
      expect(body).to.deep.eq({ responseCode: 400, message: missingParamMessage("search_product", "POST") });
    });
  });

  it("API-11 - deve devolver resultados contidos em productsList com os mesmos dados de cada produto", () => {
    getAllProducts().then((catalog) => {
      const byId = new Map(catalog.map((p) => [p.id, p]));
      search.oracleTerms.forEach((term) => {
        searchProducts(term).each((product: (typeof catalog)[number]) => {
          expect(byId.get(product.id), `"${term}" -> produto ${product.id}`).to.deep.eq(product);
        });
      });
    });
  });

  it("API-12 - deve buscar sem diferenciar maiúsculas de minúsculas", () => {
    searchProducts(search.term).then((baseline) => {
      expect(baseline).to.not.be.empty;
      search.caseVariants.forEach((variant) => {
        searchProducts(variant).then((results) => {
          expect(ids(results), `termo "${variant}"`).to.deep.eq(ids(baseline));
        });
      });
    });
  });

  it("API-13 - deve casar o termo no nome ou na categoria, nunca na marca nem no tipo de usuário", () => {
    getAllProducts().then((catalog) => {
      search.oracleTerms.forEach((term) => {
        searchProducts(term).then((results) => {
          expect(ids(results), `termo "${term}"`).to.deep.eq(ids(searchOracle(catalog, term)));
        });
      });

      const poloBrandOnly = catalog.filter(
        (p) => p.brand.toLowerCase() === search.brandOnlyTerm && searchOracle([p], search.brandOnlyTerm).length === 0
      );
      expect(poloBrandOnly).to.not.be.empty;
      searchProducts(search.brandOnlyTerm).then((polo) => {
        ids(poloBrandOnly).forEach((id) => expect(ids(polo), `produto ${id} da marca Polo`).to.not.include(id));
      });

      const womenTypeOnly = catalog.filter(
        (p) =>
          p.category.usertype.usertype.toLowerCase() === search.userTypeOnlyTerm &&
          searchOracle([p], search.userTypeOnlyTerm).length === 0
      );
      expect(womenTypeOnly).to.not.be.empty;
      searchProducts(search.userTypeOnlyTerm).then((women) => {
        ids(womenTypeOnly).forEach((id) => expect(ids(women), `produto ${id} do público Women`).to.not.include(id));
      });
    });
  });

  it("API-14 - deve retornar lista vazia com responseCode 200 para termo sem resultados", () => {
    callApi("POST", "/api/searchProduct", { form: { search_product: search.noResultsTerm } }).then(({ body }) => {
      expect(body).to.deep.eq({ responseCode: 200, products: [] });
    });
  });

  it("API-15 - deve devolver o catálogo completo quando search_product é enviado vazio", () => {
    getAllProducts().then((catalog) => {
      searchProducts("").should("deep.equal", catalog);
    });
  });

  it("API-16 - deve tratar curingas e caracteres especiais como texto literal, sem erro", () => {
    getAllProducts().then((catalog) => {
      search.literalTerms.forEach((term) => {
        searchProducts(term).then((results) => {
          expect(ids(results), `termo ${JSON.stringify(term)}`).to.deep.eq(ids(searchOracle(catalog, term)));
          expect(results, `termo ${JSON.stringify(term)}`).to.deep.eq([]);
        });
      });
    });
  });

  it("API-17 - deve usar o termo literalmente, sem remover espaços das bordas", () => {
    getAllProducts().then((catalog) => {
      searchProducts(search.paddedTerm).then((paddedResults) => {
        searchProducts(search.paddedTerm.trim()).then((trimmedResults) => {
          const padded = ids(paddedResults);
          const trimmed = ids(trimmedResults);
          expect(padded).to.deep.eq(ids(searchOracle(catalog, search.paddedTerm)));
          expect(trimmed).to.include.members(padded);
          expect(padded.length).to.be.lessThan(trimmed.length);
        });
      });
    });
  });

  it("API-18 - deve aceitar só form-urlencoded: corpo JSON é tratado como parâmetro ausente", () => {
    cy.request({ method: "POST", url: "/api/searchProduct", body: { search_product: search.term } })
      .its("body")
      .then((body) => {
        expect(parseBody(body)).to.deep.eq({
          responseCode: 400,
          message: missingParamMessage("search_product", "POST"),
        });
      });
  });
});
