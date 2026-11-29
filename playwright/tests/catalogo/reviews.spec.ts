import { test, expect } from "../../support/fixtures";
import { expectValidity } from "../../support/catalogo";
import { ProductDetailPage } from "../../pages/ProductDetailPage";
import catalogo from "../../fixtures/catalogo.json";

const { review } = catalogo;

async function expectSubmitBlocked(detailPage: ProductDetailPage) {
  const classes = (await detailPage.reviewSection.getAttribute("class")) ?? "";
  expect(classes.split(/\s+/), "mensagem de sucesso continua oculta").toContain("hide");
}

async function expectSuccessMessage(detailPage: ProductDetailPage) {
  await expect(detailPage.reviewSuccess).toBeVisible();
  await expect(detailPage.reviewSuccess).toHaveText(review.successMessage);
}

test.describe("Reviews de Produto | AutomationExercise", () => {
  let detailPage: ProductDetailPage;

  test.beforeEach(async ({ page }) => {
    detailPage = new ProductDetailPage(page);
    await detailPage.visit(review.productId);
  });

  test('REV-01 - deve exibir a aba "Write Your Review" com o formulário no detalhe do produto', async () => {
    await expect(detailPage.reviewTab).toBeVisible();
    await expect(detailPage.reviewTab).toHaveText("Write Your Review");
    await expect(detailPage.reviewName).toBeVisible();
    await expect(detailPage.reviewName).toHaveAttribute("placeholder", "Your Name");
    await expect(detailPage.reviewEmail).toBeVisible();
    await expect(detailPage.reviewEmail).toHaveAttribute("type", "email");
    await expect(detailPage.reviewText).toBeVisible();
    await expect(detailPage.reviewText).toHaveAttribute("placeholder", "Add Review Here!");
    await expect(detailPage.reviewSuccess).toBeHidden();
  });

  test('REV-02 - deve enviar a review com nome, e-mail e texto e exibir "Thank you for your review."', async () => {
    await detailPage.fillReview(review.name, review.email, review.text);
    await detailPage.submitReview();

    await expectSuccessMessage(detailPage);
  });

  test("REV-03 - deve ocultar a mensagem de sucesso e limpar o formulário após o envio", async () => {
    await detailPage.fillReview(review.name, review.email, review.text);
    await detailPage.submitReview();
    await expect(detailPage.reviewSuccess).toBeVisible();

    await expect(detailPage.reviewSuccess).toBeHidden();
    await expect(detailPage.reviewName).toHaveValue("");
    await expect(detailPage.reviewEmail).toHaveValue("");
    await expect(detailPage.reviewText).toHaveValue("");
  });

  test("REV-04 - deve bloquear o envio com o nome vazio", async () => {
    await detailPage.fillReview("", review.email, review.text);
    await detailPage.submitReview();

    await expectSubmitBlocked(detailPage);
    await expectValidity(detailPage.reviewName, "valueMissing");
  });

  test("REV-05 - deve bloquear o envio com o e-mail vazio", async () => {
    await detailPage.fillReview(review.name, "", review.text);
    await detailPage.submitReview();

    await expectSubmitBlocked(detailPage);
    await expectValidity(detailPage.reviewEmail, "valueMissing");
  });

  test("REV-06 - deve bloquear o envio com o texto da review vazio", async () => {
    await detailPage.fillReview(review.name, review.email, "");
    await detailPage.submitReview();

    await expectSubmitBlocked(detailPage);
    await expectValidity(detailPage.reviewText, "valueMissing");
  });

  test("REV-07 - deve bloquear o envio com e-mail em formato inválido", async () => {
    for (const email of review.invalidEmails) {
      await test.step(`e-mail "${email}"`, async () => {
        await detailPage.fillReview(review.name, email, review.text);
        await detailPage.submitReview();

        await expectSubmitBlocked(detailPage);
        await expectValidity(detailPage.reviewEmail, "typeMismatch");
      });
    }
  });

  test("REV-08 - deve aceitar review longa, sem limite de tamanho no campo", async () => {
    const longText = "a".repeat(review.longTextLength);

    expect(await detailPage.reviewText.evaluate((el) => (el as HTMLTextAreaElement).maxLength)).toBe(-1);
    await detailPage.fillReview(review.name, review.email, longText);
    expect((await detailPage.reviewText.inputValue()).length).toBe(review.longTextLength);
    await detailPage.submitReview();

    await expect(detailPage.reviewSuccess).toBeVisible();
  });

  test("REV-09 - [BUG CONHECIDO] aceita nome e review preenchidos só com espaços", async () => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "O formulário de review só tem 'required' do HTML5, que aceita espaços como valor: nome e review em branco exibem 'Thank you for your review.'",
    });

    await detailPage.fillReview(review.whitespace, review.email, review.whitespace);
    await detailPage.submitReview();

    await expectSuccessMessage(detailPage);
  });

  test("REV-10 - [BUG CONHECIDO] review não é enviada ao servidor, a confirmação é só visual", async ({ page }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "O submit da review não faz nenhuma requisição: o handler jQuery só exibe 'Thank you for your review.' e limpa o form 2s depois.",
    });
    const sent: string[] = [];
    page.on("request", (req) => {
      const url = req.url();
      if (!url.includes("automationexercise.com") || url.includes("/cdn-cgi/")) return;
      const isAsset = req.method() === "GET" && /\/(static|get_product_picture)\//.test(url);
      if (!isAsset) sent.push(`${req.method()} ${url}`);
    });

    await detailPage.fillReview(review.name, review.email, review.text);
    await detailPage.submitReview();
    await expect(detailPage.reviewSuccess).toBeVisible();

    await expect(detailPage.reviewSuccess).toBeHidden();
    await expect(detailPage.reviewText).toHaveValue("");
    expect(sent, "requisições disparadas pelo envio da review").toEqual([]);
    await expect(page).toHaveURL(new RegExp(`/product_details/${review.productId}$`));
  });
});
