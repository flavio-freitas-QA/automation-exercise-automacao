import { test, expect } from "../../support/fixtures";
import { SubscriptionFooter } from "../../pages/SubscriptionFooter";
import { ContactUsPage } from "../../pages/ContactUsPage";
import {
  emailValidity,
  fitsHorizontally,
  isSameDocument,
  markDocument,
  recordSubscriptionTimeline,
  subscriptionTimeline,
  trackBackendRequests,
  trackDialogs,
  trackSubmits,
} from "../../support/contato";
import contato from "../../fixtures/contato.json";

test.describe("Contato: Inscrição (Newsletter) | AutomationExercise", () => {
  const { messages, subscriptionEmail } = contato;

  test("SUB-01 - deve inscrever pelo rodapé da home exibindo SUBSCRIPTION e a mensagem de sucesso", async ({ page }) => {
    const footer = new SubscriptionFooter(page);

    await page.goto("/");
    await expect(page.locator("#slider-carousel")).toBeVisible();

    await footer.scrollIntoView();
    await expect(footer.title).toBeInViewport();
    await expect(footer.title).toHaveText(messages.subscriptionTitle, { useInnerText: true });

    await footer.subscribe(subscriptionEmail);

    await expect(footer.successMessage).toBeVisible();
    await expect(footer.successMessage).toHaveText(messages.subscriptionSuccess);
  });

  test("SUB-02 - deve inscrever pelo rodapé do carrinho acessado pela navbar", async ({ page }) => {
    const footer = new SubscriptionFooter(page);

    await page.goto("/");
    await page.locator(".navbar-nav a[href='/view_cart']").click();
    await expect(page).toHaveURL(/\/view_cart$/);

    await footer.scrollIntoView();
    await expect(footer.title).toBeInViewport();
    await expect(footer.title).toHaveText(messages.subscriptionTitle, { useInnerText: true });

    await footer.subscribe(subscriptionEmail);

    await expect(footer.successMessage).toBeVisible();
    await expect(footer.successMessage).toHaveText(messages.subscriptionSuccess);
  });

  for (const { id, path, label } of contato.subscriptionPages) {
    test(`${id} - deve inscrever pelo rodapé da página ${label}`, async ({ page }) => {
      const footer = new SubscriptionFooter(page);

      await page.goto(path);
      await footer.scrollIntoView();
      await markDocument(page);
      await footer.subscribe(subscriptionEmail);

      await expect(footer.successMessage).toBeVisible();
      await expect(footer.successMessage).toHaveText(messages.subscriptionSuccess);
      expect(await isSameDocument(page), "mesmo documento, sem reload").toBe(true);
      expect(new URL(page.url()).pathname + new URL(page.url()).search).toBe(path);
    });
  }

  test("SUB-09 - deve bloquear a inscrição com e-mail vazio", async ({ page }) => {
    const footer = new SubscriptionFooter(page);

    await page.goto("/");
    await footer.scrollIntoView();
    const submits = await trackSubmits(footer.form);
    await footer.subscribe("");

    expect(await emailValidity(footer.emailInput)).toMatchObject({ valid: false, valueMissing: true });
    expect(await submits(), "eventos submit").toBe(0);
    expect(await footer.successMessage.isVisible(), "mensagem logo após o clique").toBe(false);
  });

  test("SUB-10 - deve bloquear a inscrição com e-mail em formato inválido", async ({ page }) => {
    const footer = new SubscriptionFooter(page);

    await page.goto("/");
    await footer.scrollIntoView();
    const submits = await trackSubmits(footer.form);

    for (const invalidEmail of contato.invalidEmails) {
      await footer.subscribe(invalidEmail);

      expect(await emailValidity(footer.emailInput), `e-mail "${invalidEmail}"`).toMatchObject({
        valid: false,
        typeMismatch: true,
      });
      expect(await submits(), `eventos submit com "${invalidEmail}"`).toBe(0);
      expect(await footer.successMessage.isVisible(), `mensagem com "${invalidEmail}"`).toBe(false);
    }
  });

  test("SUB-11 - deve aceitar e-mail sem TLD, que é válido pela regra HTML5", async ({ page }) => {
    const footer = new SubscriptionFooter(page);

    await page.goto("/");
    await footer.scrollIntoView();
    await footer.emailInput.fill(contato.emailWithoutTld);
    expect(await emailValidity(footer.emailInput)).toMatchObject({ valid: true });

    await footer.submitButton.click();

    await expect(footer.successMessage).toBeVisible();
  });

  test("SUB-12 - deve aceitar e-mail com espaços nas pontas removendo-os do valor", async ({ page }) => {
    const footer = new SubscriptionFooter(page);

    await page.goto("/");
    await footer.scrollIntoView();
    await footer.emailInput.fill(contato.emailWithSurroundingSpaces);
    expect(await emailValidity(footer.emailInput)).toMatchObject({
      valid: true,
      value: contato.emailWithSurroundingSpaces.trim(),
    });

    await footer.submitButton.click();

    await expect(footer.successMessage).toBeVisible();
  });

  test("SUB-13 - deve inscrever ao pressionar Enter no campo de e-mail", async ({ page }) => {
    const footer = new SubscriptionFooter(page);

    await page.goto("/");
    await footer.scrollIntoView();
    await footer.emailInput.fill(subscriptionEmail);
    await markDocument(page);
    await footer.emailInput.press("Enter");

    await expect(footer.successMessage).toBeVisible();
    expect(await isSameDocument(page), "mesmo documento, sem reload").toBe(true);
    await expect(page).toHaveURL(/automationexercise\.com\/$/);
  });

  test("SUB-14 - deve esconder a mensagem de sucesso e limpar o campo cerca de 1,5 s após a inscrição", async ({ page }) => {
    const footer = new SubscriptionFooter(page);

    await page.goto("/");
    await footer.scrollIntoView();
    await footer.emailInput.fill(subscriptionEmail);

    const clickedAt = Date.now();
    await footer.submitButton.click();
    await expect(footer.successMessage).toBeVisible();
    await expect(footer.emailInput).toHaveValue(subscriptionEmail);

    await expect(footer.successMessage).toBeHidden({ timeout: 5000 });
    const elapsed = Date.now() - clickedAt;
    expect(elapsed, "tempo até a mensagem sumir (ms)").toBeGreaterThanOrEqual(1000);
    expect(elapsed, "tempo até a mensagem sumir (ms)").toBeLessThan(5000);
    await expect(footer.emailInput).toHaveValue("");
  });

  test("SUB-15 - [BUG CONHECIDO] não envia a inscrição ao servidor apesar da mensagem de sucesso", async ({ page }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "A newsletter é client-side pura (subscription.js): exibe 'You have been successfully subscribed!' sem nenhuma requisição ao backend.",
    });

    const footer = new SubscriptionFooter(page);

    await page.goto("/");
    await footer.scrollIntoView();
    await footer.emailInput.fill(subscriptionEmail);

    const backendRequests = trackBackendRequests(page);
    await footer.submitButton.click();
    await expect(footer.successMessage).toBeVisible();
    await expect(footer.successMessage).toBeHidden();

    expect(backendRequests).toEqual([]);
  });

  test("SUB-16 - [BUG CONHECIDO] exibe a mensagem do Contact Us ao inscrever após enviar o formulário de contato", async ({ page }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "Em /contact_us, o envio do formulário sobrescreve o texto de #success-subscribe (seletor genérico .alert-success); a inscrição seguinte exibe 'Success! Your details have been submitted successfully.'",
    });

    const contactPage = new ContactUsPage(page);
    const footer = new SubscriptionFooter(page);
    trackDialogs(page, "accept");

    await contactPage.visit();
    await expect(footer.successMessage).toHaveText(messages.subscriptionSuccess);

    await contactPage.fillForm(contato.contactForm);
    await contactPage.submit();
    await expect(contactPage.successMessage).toBeVisible();

    await footer.scrollIntoView();
    await footer.subscribe(subscriptionEmail);

    await expect(footer.successMessage).toBeVisible();
    await expect(footer.successMessage).toHaveText(messages.contactSuccess);
    await expect(footer.successMessage).not.toHaveText(messages.subscriptionSuccess);
  });
  test("SUB-19 - [BUG CONHECIDO] apaga o e-mail digitado logo após uma inscrição, pelo timer da inscrição anterior", async ({ page }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "O setTimeout de 1500 ms do subscription.js limpa #susbscribe_email sem olhar o conteúdo: um novo e-mail digitado logo após uma inscrição é apagado.",
    });

    const footer = new SubscriptionFooter(page);

    await page.goto("/");
    await footer.scrollIntoView();
    await footer.subscribe(subscriptionEmail);
    await expect(footer.successMessage).toBeVisible();

    const submits = await trackSubmits(footer.form);
    await footer.emailInput.fill(contato.secondSubscriptionEmail);
    await expect(footer.emailInput).toHaveValue(contato.secondSubscriptionEmail);

    await expect(footer.emailInput).toHaveValue("");
    await expect(footer.successMessage).toBeHidden();
    expect(await submits(), "o segundo e-mail nunca foi enviado").toBe(0);
  });

  test("SUB-20 - [BUG CONHECIDO] esconde antes de 1,5 s a mensagem de uma segunda inscrição feita logo após a primeira", async ({ page }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "subscription.js não cancela o setTimeout anterior: numa segunda inscrição em menos de 1,5 s, a mensagem some no prazo da primeira.",
    });

    const footer = new SubscriptionFooter(page);

    await page.goto("/");
    await footer.scrollIntoView();
    await recordSubscriptionTimeline(page);

    await footer.subscribe(subscriptionEmail);
    await expect(footer.successMessage).toBeVisible();
    await footer.emailInput.clear();
    await footer.emailInput.pressSequentially(contato.secondSubscriptionEmail);
    await footer.submitButton.click();

    await expect(footer.successMessage).toBeHidden();
    await expect(footer.emailInput).toHaveValue("");
    const { submits, hiddenAt } = await subscriptionTimeline(page);
    expect(submits, "dois envios registrados").toHaveLength(2);
    expect(hiddenAt.length, "a mensagem voltou a ser escondida").toBeGreaterThanOrEqual(1);
    const [firstSubmit, secondSubmit] = submits;
    expect(hiddenAt[0] - firstSubmit, "some no prazo do PRIMEIRO envio (ms)").toBeGreaterThanOrEqual(1500);
    expect(hiddenAt[0] - secondSubmit, "tempo visível após o SEGUNDO envio (ms)").toBeLessThan(1500);
  });

  test.describe("viewport mobile", () => {
    test.use({ viewport: contato.mobileViewport });

    test("SUB-21 - deve inscrever pelo rodapé em viewport mobile de 375 px", async ({ page }) => {
      const footer = new SubscriptionFooter(page);

      await page.goto("/");
      await footer.scrollIntoView();
      await expect(footer.title).toBeInViewport();
      for (const element of [footer.emailInput, footer.submitButton]) {
        await expect(element).toBeVisible();
        expect(await fitsHorizontally(element)).toEqual({ noHorizontalScroll: true, fits: true });
      }

      await footer.subscribe(subscriptionEmail);

      await expect(footer.successMessage).toBeVisible();
      await expect(footer.successMessage).toHaveText(messages.subscriptionSuccess);
    });
  });
});
