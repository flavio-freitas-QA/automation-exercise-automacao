import ProductDetailPage from "../../support/pages/ProductDetailPage";
import catalogo from "../../fixtures/catalogo.json";
import { shouldHaveValidity } from "../../support/catalogo";

const { review } = catalogo;

function expectSubmitBlocked() {
  ProductDetailPage.getReviewSection().then(($section) => {
    expect($section, "mensagem de sucesso continua oculta").to.have.class("hide");
  });
}

function expectSuccessMessage() {
  ProductDetailPage.getReviewSuccess()
    .should("be.visible")
    .and(($alert) => expect($alert.text().trim()).to.eq(review.successMessage));
}

describe("Reviews de Produto | AutomationExercise", () => {
  beforeEach(() => {
    ProductDetailPage.visit(review.productId);
  });

  it('REV-01 - deve exibir a aba "Write Your Review" com o formulário no detalhe do produto', () => {
    ProductDetailPage.getReviewTab().should("be.visible").and("have.text", "Write Your Review");
    ProductDetailPage.getReviewName().should("be.visible").and("have.attr", "placeholder", "Your Name");
    ProductDetailPage.getReviewEmail().should("be.visible").and("have.attr", "type", "email");
    ProductDetailPage.getReviewText().should("be.visible").and("have.attr", "placeholder", "Add Review Here!");
    ProductDetailPage.getReviewSuccess().should("not.be.visible");
  });

  it('REV-02 - deve enviar a review com nome, e-mail e texto e exibir "Thank you for your review."', () => {
    ProductDetailPage.fillReview(review.name, review.email, review.text);
    ProductDetailPage.submitReview();

    expectSuccessMessage();
  });

  it("REV-03 - deve ocultar a mensagem de sucesso e limpar o formulário após o envio", () => {
    ProductDetailPage.fillReview(review.name, review.email, review.text);
    ProductDetailPage.submitReview();
    ProductDetailPage.getReviewSuccess().should("be.visible");

    ProductDetailPage.getReviewSuccess().should("not.be.visible");
    ProductDetailPage.getReviewName().should("have.value", "");
    ProductDetailPage.getReviewEmail().should("have.value", "");
    ProductDetailPage.getReviewText().should("have.value", "");
  });

  it("REV-04 - deve bloquear o envio com o nome vazio", () => {
    ProductDetailPage.fillReview("", review.email, review.text);
    ProductDetailPage.submitReview();

    expectSubmitBlocked();
    shouldHaveValidity(ProductDetailPage.getReviewName(), "valueMissing");
  });

  it("REV-05 - deve bloquear o envio com o e-mail vazio", () => {
    ProductDetailPage.fillReview(review.name, "", review.text);
    ProductDetailPage.submitReview();

    expectSubmitBlocked();
    shouldHaveValidity(ProductDetailPage.getReviewEmail(), "valueMissing");
  });

  it("REV-06 - deve bloquear o envio com o texto da review vazio", () => {
    ProductDetailPage.fillReview(review.name, review.email, "");
    ProductDetailPage.submitReview();

    expectSubmitBlocked();
    shouldHaveValidity(ProductDetailPage.getReviewText(), "valueMissing");
  });

  it("REV-07 - deve bloquear o envio com e-mail em formato inválido", () => {
    review.invalidEmails.forEach((email) => {
      ProductDetailPage.fillReview(review.name, email, review.text);
      ProductDetailPage.submitReview();

      expectSubmitBlocked();
      shouldHaveValidity(ProductDetailPage.getReviewEmail(), "typeMismatch");
    });
  });

  it("REV-08 - deve aceitar review longa, sem limite de tamanho no campo", () => {
    const longText = "a".repeat(review.longTextLength);

    ProductDetailPage.getReviewText().should("have.prop", "maxLength", -1);
    ProductDetailPage.fillReview(review.name, review.email, "");
    ProductDetailPage.getReviewText().invoke("val", longText);
    ProductDetailPage.getReviewText().invoke("val").its("length").should("eq", review.longTextLength);
    ProductDetailPage.submitReview();

    ProductDetailPage.getReviewSuccess().should("be.visible");
  });

  it("REV-09 - [BUG CONHECIDO] aceita nome e review preenchidos só com espaços", () => {
    ProductDetailPage.fillReview(review.whitespace, review.email, review.whitespace);
    ProductDetailPage.submitReview();

    expectSuccessMessage();
  });

  it("REV-10 - [BUG CONHECIDO] review não é enviada ao servidor, a confirmação é só visual", () => {
    const sent: string[] = [];
    cy.intercept({ url: /automationexercise\.com/ }, (req) => {
      const isAsset = req.method === "GET" && /\/(static|get_product_picture)\//.test(req.url);
      if (!isAsset && !req.url.includes("/cdn-cgi/")) sent.push(`${req.method} ${req.url}`);
    });

    ProductDetailPage.fillReview(review.name, review.email, review.text);
    ProductDetailPage.submitReview();
    ProductDetailPage.getReviewSuccess().should("be.visible");

    ProductDetailPage.getReviewSuccess().should("not.be.visible");
    ProductDetailPage.getReviewText().should("have.value", "");
    cy.wrap(sent).should("be.empty");
    cy.location("pathname").should("eq", `/product_details/${review.productId}`);
  });
});
