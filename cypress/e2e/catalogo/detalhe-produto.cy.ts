import ProductDetailPage from "../../support/pages/ProductDetailPage";
import products from "../../fixtures/products.json";

describe("Detalhe de Produto | AutomationExercise", () => {
  const detail = products.productDetail;

  it("PROD-01 - deve exibir nome, categoria, preço, disponibilidade, condição e marca", () => {
    ProductDetailPage.visit(detail.id);

    ProductDetailPage.getName().should("have.text", detail.name);
    ProductDetailPage.getCategory().should("contain.text", detail.category);
    ProductDetailPage.getPrice().should("contain.text", detail.price);
    ProductDetailPage.getAvailability().should("contain.text", detail.availability);
    ProductDetailPage.getCondition().should("contain.text", detail.condition);
    ProductDetailPage.getBrand().should("contain.text", detail.brand);
  });

  it("PROD-02 - deve exibir no detalhe os mesmos dados do produto na API", () => {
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

  it("PROD-03 - deve permitir alterar a quantidade do produto no detalhe", () => {
    ProductDetailPage.visit(detail.id);

    ProductDetailPage.getQuantityInput().should("have.value", "1");
    ProductDetailPage.setQuantity(4);
    ProductDetailPage.getQuantityInput().should("have.value", "4");
  });
});
