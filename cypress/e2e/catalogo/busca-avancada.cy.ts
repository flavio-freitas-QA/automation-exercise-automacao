import ProductsPage from "../../support/pages/ProductsPage";
import catalogo from "../../fixtures/catalogo.json";
import { productsOfBrand, productsOfCategory, searchIdsApi, searchOracle, sortedIds } from "../../support/catalogo";

const { search } = catalogo;

function searchAndWait(term: string) {
  ProductsPage.visit();
  ProductsPage.getTitle().should("have.text", "All Products");
  ProductsPage.search(term);
  ProductsPage.getTitle().should("have.text", "Searched Products");
}

function expectGridToMatchOracle(term: string) {
  cy.getProductsApi().then((apiProducts) => {
    const expected = searchOracle(apiProducts, term);
    searchIdsApi(term).should("deep.eq", expected);
    ProductsPage.getProductCards().should("have.length", expected.length);
    if (expected.length) {
      ProductsPage.getGridProductIdsSorted().should("deep.eq", expected);
    }
  });
}

describe("Busca Avançada | AutomationExercise", () => {
  it("BUS-04 - deve ignorar maiúsculas e minúsculas no termo buscado", () => {
    cy.getProductsApi().then((apiProducts) => {
      const expected = searchOracle(apiProducts, search.base);
      expect(expected, `"${search.base}" tem resultados`).to.not.be.empty;

      search.caseVariants.forEach((variant) => {
        searchAndWait(variant);
        ProductsPage.getGridProductIdsSorted().should("deep.eq", expected);
      });
    });
  });

  it("BUS-05 - deve encontrar produtos por termo parcial", () => {
    searchAndWait(search.partial);
    expectGridToMatchOracle(search.partial);

    cy.getProductsApi().then((apiProducts) => {
      expect(searchOracle(apiProducts, search.partial)).to.deep.eq(searchOracle(apiProducts, search.base));
    });
  });

  it("BUS-06 - deve retornar apenas produtos cujo nome ou subcategoria contém o termo", () => {
    searchAndWait(search.relevance);
    expectGridToMatchOracle(search.relevance);

    cy.getProductsApi().then((apiProducts) => {
      const byId = new Map(apiProducts.map((p) => [p.id, p]));
      ProductsPage.getGridProductIds().then((ids) => {
        ids.forEach((id) => {
          const product = byId.get(id)!;
          const haystack = `${product.name} | ${product.category.category}`.toLowerCase();
          expect(haystack, `nome | subcategoria do produto ${id}`).to.include(search.relevance);
        });
      });
    });
  });

  it("BUS-07 - deve encontrar produtos pelo nome da subcategoria", () => {
    const { term, user, name } = search.category;

    searchAndWait(term);
    cy.getProductsApi().then((apiProducts) => {
      const ofCategory = productsOfCategory(apiProducts, user, name);
      const withoutTermInName = ofCategory.filter((p) => !p.name.toLowerCase().includes(term.toLowerCase()));
      expect(withoutTermInName, "produtos da subcategoria sem o termo no nome").to.not.be.empty;

      ProductsPage.getGridProductIdsSorted().should("deep.eq", sortedIds(ofCategory));
    });
  });

  it("BUS-08 - deve ignorar a marca como critério de busca", () => {
    searchAndWait(search.brandOnly);

    cy.getProductsApi().then((apiProducts) => {
      expect(productsOfBrand(apiProducts, search.brandOnly), "a marca tem produtos").to.not.be.empty;
    });
    ProductsPage.getProductCards().should("have.length", 0);
    expectGridToMatchOracle(search.brandOnly);
  });

  it("BUS-09 - deve manter o termo no campo e na URL após a busca", () => {
    searchAndWait(search.base);

    cy.location("search").should("eq", `?search=${search.base}`);
    ProductsPage.getSearchInput().should("have.value", search.base);
  });

  it("BUS-10 - deve abrir a busca pela URL direta com os mesmos resultados da API", () => {
    ProductsPage.visitSearch(search.deepLink);

    ProductsPage.getTitle().should("have.text", "Searched Products");
    ProductsPage.getSearchInput().should("have.value", search.deepLink);
    expectGridToMatchOracle(search.deepLink);
  });

  it("BUS-11 - [BUG CONHECIDO] busca não remove os espaços das extremidades do termo", () => {
    const { typed, received } = search.paddedSpaces;

    searchAndWait(typed);

    ProductsPage.getSearchInput().should("have.value", received);
    ProductsPage.getProductCards().should("have.length", 0);
    cy.getProductsApi().then((apiProducts) => {
      expect(searchOracle(apiProducts, typed.trim()), "o termo sem espaços tem resultados").to.not.be.empty;
    });
  });

  it("BUS-12 - [BUG CONHECIDO] termo com & ou # é truncado porque a busca não codifica a URL", () => {
    search.reservedChars.forEach(({ typed, received }) => {
      searchAndWait(typed);

      ProductsPage.getSearchInput().should("have.value", received);
      cy.getProductsApi().then((apiProducts) => {
        const truncated = searchOracle(apiProducts, received);
        ProductsPage.getGridProductIdsSorted().should("deep.eq", truncated);

        searchIdsApi(typed).should("not.deep.eq", truncated);
      });
    });
  });

  it("BUS-13 - [BUG CONHECIDO] Enter no campo de busca não dispara a busca", () => {
    ProductsPage.visit();
    ProductsPage.getTitle().should("have.text", "All Products");

    ProductsPage.getSearchInput().should(($input) => {
      expect(($input[0] as HTMLInputElement).form, "input de busca dentro de um <form>").to.be.null;
    });

    ProductsPage.getSearchInput().type(`${search.base}{enter}`);
    cy.location("search").should("eq", "");
    ProductsPage.getTitle().should("have.text", "All Products");
    ProductsPage.getSearchInput().should("have.value", search.base);
  });

  it("BUS-14 - deve tratar tentativa de SQL injection como texto literal, sem erro e sem vazar o catálogo", () => {
    searchAndWait(search.sqlInjection);

    ProductsPage.getSearchInput().should("have.value", search.sqlInjection);
    ProductsPage.getProductCards().should("have.length", 0);
    expectGridToMatchOracle(search.sqlInjection);
  });

  it("BUS-15 - deve exibir termo com script como texto, sem executar (XSS refletido)", () => {
    const alert = cy.stub().as("alert");
    cy.on("window:alert", alert);

    searchAndWait(search.xss);

    ProductsPage.getSearchInput().should("have.value", search.xss);
    cy.document().then((doc) => {
      const injected = Array.from(doc.scripts).some((s) => s.textContent?.includes("alert(1)"));
      expect(injected, "script do payload injetado no DOM").to.be.false;
    });
    cy.get("@alert").should("not.have.been.called");
    ProductsPage.getProductCards().should("have.length", 0);
  });

  it("BUS-16 - deve tratar os curingas SQL % e _ como texto literal", () => {
    search.wildcards.forEach((wildcard) => {
      searchAndWait(wildcard);
      ProductsPage.getSearchInput().should("have.value", wildcard);
      expectGridToMatchOracle(wildcard);
    });
  });
});
