import ProductsPage from "../../support/pages/ProductsPage";
import ProductDetailPage from "../../support/pages/ProductDetailPage";
import products from "../../fixtures/products.json";
import type { ApiProduct } from "../../support/commands";

const detail = products.productDetail;

function expectDetailMatchesApi(product: ApiProduct) {
  ProductDetailPage.getName().should("have.text", product.name);
  ProductDetailPage.getPrice().should("have.text", product.price);
  ProductDetailPage.getBrand().should("have.text", `Brand: ${product.brand}`);
  ProductDetailPage.getCategory().should(
    "have.text",
    `Category: ${product.category.usertype.usertype} > ${product.category.category}`
  );
}

describe("Detalhe de Produto: Navegação e Fronteiras | AutomationExercise", () => {
  it('PROD-04 - deve ter em cada card do grid um "View Product" apontando para o detalhe do próprio produto', () => {
    cy.getProductsApi().then((apiProducts) => {
      const apiIds = apiProducts.map((p) => p.id);

      ProductsPage.visit();
      ProductsPage.getViewProductLinks()
        .should("have.length", apiProducts.length)
        .each(($link) => expect($link.text().trim()).to.eq("View Product"));

      ProductsPage.getViewProductLinks()
        .then(($links) =>
          $links.toArray().map((a) => Number(a.getAttribute("href")!.replace("/product_details/", "")))
        )
        .should("deep.eq", apiIds);
      ProductsPage.getGridProductIds().should("deep.eq", apiIds);
    });
  });

  it('PROD-05 - deve abrir pelo "View Product" o detalhe do mesmo produto do card', () => {
    cy.getProductsApi().then((apiProducts) => {
      const sample = [0, Math.floor(apiProducts.length / 2), apiProducts.length - 1].map((i) => apiProducts[i]);

      sample.forEach((product) => {
        ProductsPage.visit();
        ProductsPage.openViewProduct(product.id);

        cy.location("pathname").should("eq", `/product_details/${product.id}`);
        expectDetailMatchesApi(product);
      });
    });
  });

  it("PROD-06 - deve carregar a imagem do produto no detalhe", () => {
    ProductDetailPage.visit(detail.id);

    ProductDetailPage.getImage()
      .should("have.attr", "src", `/get_product_picture/${detail.id}`)
      .and(($img) => {
        const img = $img[0] as HTMLImageElement;
        expect(img.complete && img.naturalWidth, "imagem decodificada (naturalWidth)").to.be.greaterThan(0);
      });
  });

  it("PROD-07 - deve exibir detalhe igual à API para um produto de cada subcategoria", () => {
    cy.getProductsApi().then((apiProducts) => {
      const bySubcategory = new Map<string, ApiProduct>();
      apiProducts.forEach((p) => {
        const key = `${p.category.usertype.usertype} > ${p.category.category}`;
        if (!bySubcategory.has(key)) bySubcategory.set(key, p);
      });

      bySubcategory.forEach((product) => {
        ProductDetailPage.visit(product.id);
        expectDetailMatchesApi(product);
      });
    });
  });

  it("PROD-08 - deve exibir o título da aba e a sidebar de categorias e marcas no detalhe", () => {
    ProductDetailPage.visit(detail.id);

    cy.title().should("eq", "Automation Exercise - Product Details");
    ProductsPage.getCategoryToggle("Women").should("be.visible");
    ProductsPage.getBrandsSidebar().should("be.visible");
    ProductsPage.getSidebarBrands().its("length").should("be.greaterThan", 0);
  });

  it("PROD-09 - [BUG CONHECIDO] produto inexistente responde 200 com a página de detalhe vazia em vez de 404", () => {
    cy.getProductsApi().then((apiProducts) => {
      const missingId = Math.max(...apiProducts.map((p) => p.id)) + 1000;

      cy.request({ url: `/product_details/${missingId}`, failOnStatusCode: false })
        .its("status")
        .should("eq", 200);

      ProductDetailPage.visit(missingId);

      ProductDetailPage.getName().should("have.text", "");
      ProductDetailPage.getPrice().should("have.text", "");
      ProductDetailPage.getProductIdInput().should("have.value", "");
      ProductDetailPage.getBrand().invoke("text").invoke("trim").should("eq", "Brand:");
      ProductDetailPage.getAvailability().should("contain.text", "In Stock");
      ProductDetailPage.getAddToCartButton().should("be.visible");
      ProductDetailPage.getImage().should(($img) => {
        const img = $img[0] as HTMLImageElement;
        expect(img.complete, "imagem terminou de carregar").to.be.true;
        expect(img.naturalWidth, "imagem quebrada").to.eq(0);
      });
    });
  });

  it("PROD-10 - [BUG CONHECIDO] id não numérico responde 404 com a página de debug do Django expondo as rotas", () => {
    cy.request({ url: "/product_details/abc", failOnStatusCode: false }).its("status").should("eq", 404);

    ProductDetailPage.visitRaw("abc");

    cy.title().should("eq", "Page not found at /product_details/abc");
    cy.contains("DEBUG = True").should("be.visible");
    cy.contains("Django tried these URL patterns").should("be.visible");
    cy.contains("li", "api/getUserDetailByEmail").should("exist");
    cy.contains("li", "admin/").should("exist");
  });
});
