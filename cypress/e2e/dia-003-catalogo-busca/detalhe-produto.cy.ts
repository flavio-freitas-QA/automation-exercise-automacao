import ProductDetailPage from "../../support/pages/ProductDetailPage";
import products from "../../fixtures/products.json";

// Dia 003 — Detalhe de produto: contrato com o fixture (26), consistência com
// a API (27) e interação de quantidade (28, preparação para o dia de carrinho).
describe("Day 003 - Detalhe de Produto | AutomationExercise", () => {
  const detail = products.productDetail;

  // ==========================================================================
  // SCENARIO 26: Página de detalhe exibe todas as informações do produto
  // ==========================================================================
  it("26 - deve exibir nome, categoria, preço, disponibilidade, condição e marca", () => {
    ProductDetailPage.visit(detail.id);

    ProductDetailPage.getName().should("have.text", detail.name);
    ProductDetailPage.getCategory().should("contain.text", detail.category);
    ProductDetailPage.getPrice().should("contain.text", detail.price);
    ProductDetailPage.getAvailability().should("contain.text", detail.availability);
    ProductDetailPage.getCondition().should("contain.text", detail.condition);
    ProductDetailPage.getBrand().should("contain.text", detail.brand);
  });

  // ==========================================================================
  // SCENARIO 27: Detalhe consistente com o registro do produto na API
  // ==========================================================================
  it("27 - deve exibir no detalhe os mesmos dados do produto na API", () => {
    cy.getProductsApi().then((apiProducts) => {
      const product = apiProducts.find((p) => p.id === detail.id);
      expect(product, `produto ${detail.id} existe na API`).to.exist;

      ProductDetailPage.visit(detail.id);

      ProductDetailPage.getName().should("have.text", product!.name);
      ProductDetailPage.getPrice().should("contain.text", product!.price);
      ProductDetailPage.getBrand().should("contain.text", product!.brand);
      ProductDetailPage.getCategory().should(
        "contain.text",
        `${product!.category.usertype.usertype} > ${product!.category.category}`
      );
    });
  });

  // ==========================================================================
  // SCENARIO 28: Quantidade editável no detalhe
  // ==========================================================================
  it("28 - deve permitir alterar a quantidade do produto no detalhe", () => {
    ProductDetailPage.visit(detail.id);

    ProductDetailPage.getQuantityInput().should("have.value", "1");
    ProductDetailPage.setQuantity(4);
    ProductDetailPage.getQuantityInput().should("have.value", "4");
  });
});
