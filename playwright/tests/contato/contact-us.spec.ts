import { test, expect } from "../../support/fixtures";
import { ContactUsPage } from "../../pages/ContactUsPage";
import {
  contactAttachmentPath,
  emailValidity,
  expectNoRequestsDuring,
  extractCsrfToken,
  fitsHorizontally,
  isSameDocument,
  markDocument,
  trackBackendRequests,
  trackDialogs,
} from "../../support/contato";
import contato from "../../fixtures/contato.json";

test.describe("Contato: Contact Us | AutomationExercise", () => {
  const { contactForm, messages, upload } = contato;

  test("CTT-01 - deve enviar o formulário completo com anexo, confirmar o dialog e voltar à home pelo botão Home", async ({ page }) => {
    const contactPage = new ContactUsPage(page);
    const dialogs = trackDialogs(page, "accept");

    await contactPage.visit();
    await expect(contactPage.heading).toHaveText(messages.getInTouch);

    await contactPage.fillForm(contactForm);
    await contactPage.attachFile(contactAttachmentPath);
    expect(await contactPage.attachedFileName()).toBe(upload.fileName);

    await contactPage.submit();

    await expect(contactPage.successMessage).toBeVisible();
    await expect(contactPage.successMessage).toHaveText(messages.contactSuccess);
    expect(dialogs).toEqual([{ type: "confirm", message: messages.confirm }]);
    await expect(contactPage.form).toHaveCount(0);

    await contactPage.clickHome();
    await expect(page).toHaveURL(/automationexercise\.com\/$/);
    await expect(page.locator("#slider-carousel")).toBeVisible();
  });

  test("CTT-02 - deve abrir o Contact Us pela navbar com o link destacado e o formulário visível", async ({ page }) => {
    const contactPage = new ContactUsPage(page);
    const navbarContactLink = page.locator(".navbar-nav a[href='/contact_us']");

    await page.goto("/");
    await expect(navbarContactLink).not.toHaveAttribute("style", /orange/);

    await navbarContactLink.click();

    await expect(page).toHaveURL(/\/contact_us$/);
    await expect(page).toHaveTitle(messages.pageTitle);
    await expect(navbarContactLink).toHaveAttribute("style", /color: orange/);
    await expect(contactPage.heading).toHaveText(messages.getInTouch);
    await expect(contactPage.note).toContainText(messages.note);
    for (const field of [
      contactPage.nameInput,
      contactPage.emailInput,
      contactPage.subjectInput,
      contactPage.messageInput,
      contactPage.uploadInput,
      contactPage.submitButton,
    ]) {
      await expect(field).toBeVisible();
    }
    await expect(contactPage.successMessage).toBeHidden();
  });

  test("CTT-03 - deve exibir o bloco Feedback For Us com o e-mail de contato decodificado", async ({ page }) => {
    const contactPage = new ContactUsPage(page);

    await contactPage.visit();

    await expect(contactPage.feedbackTitle).toHaveText(messages.feedbackTitle);
    await expect(contactPage.feedbackEmailLink).toHaveText(messages.feedbackEmail);
    await expect(contactPage.feedbackEmailLink).toHaveAttribute("href", `mailto:${messages.feedbackEmail}`);
  });

  test("CTT-04 - deve enviar o formulário sem anexo", async ({ page }) => {
    const contactPage = new ContactUsPage(page);
    const dialogs = trackDialogs(page, "accept");

    await contactPage.visit();
    await contactPage.fillForm(contactForm);
    expect(await contactPage.attachedFileName()).toBe("");

    await contactPage.submit();

    await expect(contactPage.successMessage).toHaveText(messages.contactSuccess);
    await expect(contactPage.successMessage).toBeVisible();
    expect(dialogs).toHaveLength(1);
  });

  test("CTT-05 - [BUG CONHECIDO] aceita o envio só com e-mail, sem nome, assunto nem mensagem", async ({ page }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "Contact Us só exige o e-mail: nome, assunto e mensagem vazios são aceitos e o site exibe 'Success! Your details have been submitted successfully.'",
    });

    const contactPage = new ContactUsPage(page);
    const dialogs = trackDialogs(page, "accept");

    await contactPage.visit();
    const requiredFields = await contactPage.form
      .locator("input, textarea")
      .evaluateAll((els) => els.filter((el) => (el as HTMLInputElement).required).map((el) => el.getAttribute("name")));
    expect(requiredFields, "único campo obrigatório no HTML").toEqual(["email"]);

    await contactPage.fillForm({ email: contactForm.email });
    await contactPage.submit();

    await expect(contactPage.successMessage).toBeVisible();
    await expect(contactPage.successMessage).toHaveText(messages.contactSuccess);
    expect(dialogs).toHaveLength(1);
  });

  test("CTT-06 - deve bloquear o envio com e-mail vazio sem exibir o dialog de confirmação", async ({ page }) => {
    const contactPage = new ContactUsPage(page);
    const dialogs = trackDialogs(page, "accept");

    await contactPage.visit();
    await contactPage.fillForm({ ...contactForm, email: "" });
    await contactPage.submit();

    expect(await emailValidity(contactPage.emailInput)).toMatchObject({ valid: false, valueMissing: true });
    expect(dialogs).toHaveLength(0);
    await expect(contactPage.form).toBeVisible();
    await expect(contactPage.successMessage).toBeHidden();
    await expect(contactPage.nameInput).toHaveValue(contactForm.name);
  });

  test("CTT-07 - deve bloquear o envio com e-mail em formato inválido sem exibir o dialog de confirmação", async ({ page }) => {
    const contactPage = new ContactUsPage(page);
    const dialogs = trackDialogs(page, "accept");

    await contactPage.visit();
    await contactPage.fillForm(contactForm);

    for (const invalidEmail of contato.invalidEmails) {
      await contactPage.emailInput.fill(invalidEmail);
      await contactPage.submit();

      expect(await emailValidity(contactPage.emailInput), `e-mail "${invalidEmail}"`).toMatchObject({
        valid: false,
        typeMismatch: true,
      });
      await expect(contactPage.form).toBeVisible();
    }

    expect(dialogs).toHaveLength(0);
    await expect(contactPage.successMessage).toBeHidden();
  });

  test("CTT-08 - deve aceitar e-mail sem TLD, que é válido pela regra HTML5", async ({ page }) => {
    const contactPage = new ContactUsPage(page);
    const dialogs = trackDialogs(page, "accept");

    await contactPage.visit();
    await contactPage.fillForm({ ...contactForm, email: contato.emailWithoutTld });
    expect(await emailValidity(contactPage.emailInput)).toMatchObject({ valid: true });

    await contactPage.submit();

    await expect(contactPage.successMessage).toHaveText(messages.contactSuccess);
    await expect(contactPage.successMessage).toBeVisible();
    expect(dialogs).toHaveLength(1);
  });

  test("CTT-09 - deve manter o formulário e os dados preenchidos ao cancelar o dialog de confirmação", async ({ page }) => {
    const contactPage = new ContactUsPage(page);
    const dialogs = trackDialogs(page, "dismiss");

    await contactPage.visit();
    await contactPage.fillForm(contactForm);
    await contactPage.attachFile(contactAttachmentPath);

    await contactPage.submit();

    await expect.poll(() => dialogs.length).toBe(1);
    expect(dialogs[0]).toEqual({ type: "confirm", message: messages.confirm });
    await expect(page).toHaveURL(/\/contact_us$/);
    await expect(contactPage.successMessage).toBeHidden();
    await expect(contactPage.homeButton).toHaveCount(0);
    await expect(contactPage.nameInput).toHaveValue(contactForm.name);
    await expect(contactPage.emailInput).toHaveValue(contactForm.email);
    await expect(contactPage.subjectInput).toHaveValue(contactForm.subject);
    await expect(contactPage.messageInput).toHaveValue(contactForm.message);
    expect(await contactPage.attachedFileName()).toBe(upload.fileName);
  });

  test("CTT-10 - deve disparar o envio ao pressionar Enter em um campo de texto", async ({ page }) => {
    const contactPage = new ContactUsPage(page);
    const dialogs = trackDialogs(page, "accept");

    await contactPage.visit();
    await contactPage.fillForm(contactForm);
    await contactPage.subjectInput.press("Enter");

    await expect(contactPage.successMessage).toBeVisible();
    await expect(contactPage.successMessage).toHaveText(messages.contactSuccess);
    expect(dialogs).toEqual([{ type: "confirm", message: messages.confirm }]);
  });

  test("CTT-11 - [BUG CONHECIDO] não envia os dados nem o anexo ao servidor apesar da mensagem de sucesso", async ({ page }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "Contact Us não submete nada ao backend: o handler do submit retorna false após o confirm e o 'sucesso' é só troca de DOM. Nenhum POST para /contact_us é feito.",
    });

    const contactPage = new ContactUsPage(page);
    trackDialogs(page, "accept");

    await contactPage.visit();
    await contactPage.fillForm(contactForm);
    await contactPage.attachFile(contactAttachmentPath);

    const backendRequests = trackBackendRequests(page);
    await markDocument(page);
    await contactPage.submit();

    await expect(contactPage.successMessage).toBeVisible();
    expect(await isSameDocument(page), "mesmo documento, sem submit nativo").toBe(true);
    await expectNoRequestsDuring(backendRequests);
  });

  test("CTT-12 - deve voltar ao formulário sem mensagem de sucesso ao recarregar após o envio, sem guardar os dados", async ({ page }) => {
    const contactPage = new ContactUsPage(page);
    trackDialogs(page, "accept");

    await contactPage.visit();
    await contactPage.fillForm(contactForm);
    await contactPage.attachFile(contactAttachmentPath);
    await contactPage.submit();
    await expect(contactPage.successMessage).toBeVisible();
    await expect(contactPage.form).toHaveCount(0);

    await page.reload();

    await expect(contactPage.form).toBeVisible();
    await expect(contactPage.successMessage).toBeHidden();
    await expect(contactPage.homeButton).toHaveCount(0);

    await contactPage.visit();
    await expect(contactPage.successMessage).toBeHidden();
    for (const field of [contactPage.nameInput, contactPage.emailInput, contactPage.subjectInput, contactPage.messageInput]) {
      await expect(field).toHaveValue("");
    }
    expect(await contactPage.attachedFileName()).toBe("");
  });

  test("CTT-13 - deve bloquear o envio com e-mail só de espaços sem exibir o dialog de confirmação", async ({ page, browserName }) => {
    const contactPage = new ContactUsPage(page);
    const dialogs = trackDialogs(page, "accept");
    const expectedReason =
      browserName === "firefox" ? { valueMissing: false, typeMismatch: true } : { valueMissing: true, typeMismatch: false };

    await contactPage.visit();
    await contactPage.fillForm({ ...contactForm, email: contato.whitespaceOnlyEmail });
    await contactPage.submit();

    expect(await emailValidity(contactPage.emailInput)).toEqual({ valid: false, value: "", ...expectedReason });
    expect(dialogs).toHaveLength(0);
    await expect(contactPage.form).toBeVisible();
    await expect(contactPage.successMessage).toBeHidden();
  });

  test("CTT-14 - deve aceitar anexo binário com extensão incomum, já que o campo não restringe tipo", async ({ page }) => {
    const contactPage = new ContactUsPage(page);
    const dialogs = trackDialogs(page, "accept");
    const { binaryAttachment } = contato;

    await contactPage.visit();
    await expect(contactPage.uploadInput).not.toHaveAttribute("accept");

    await contactPage.fillForm(contactForm);
    await contactPage.attachFile({
      name: binaryAttachment.fileName,
      mimeType: binaryAttachment.mimeType,
      buffer: Buffer.from(binaryAttachment.bytes),
    });
    expect(await contactPage.attachedFileName()).toBe(binaryAttachment.fileName);
    expect(await contactPage.attachedFileSize()).toBe(binaryAttachment.bytes.length);

    await contactPage.submit();

    await expect(contactPage.successMessage).toBeVisible();
    await expect(contactPage.successMessage).toHaveText(messages.contactSuccess);
    expect(dialogs).toHaveLength(1);
  });

  test("CTT-15 - deve permitir trocar e remover o anexo antes de enviar", async ({ page }) => {
    const contactPage = new ContactUsPage(page);
    const dialogs = trackDialogs(page, "accept");
    const { binaryAttachment } = contato;

    await contactPage.visit();
    await contactPage.fillForm(contactForm);
    await contactPage.attachFile(contactAttachmentPath);
    expect(await contactPage.attachedFileName()).toBe(upload.fileName);

    await contactPage.attachFile({
      name: binaryAttachment.fileName,
      mimeType: binaryAttachment.mimeType,
      buffer: Buffer.from(binaryAttachment.bytes),
    });
    expect(await contactPage.attachedFileName()).toBe(binaryAttachment.fileName);
    expect(await contactPage.uploadInput.evaluate((el) => (el as HTMLInputElement).files?.length)).toBe(1);

    await contactPage.clearAttachment();
    expect(await contactPage.attachedFileName()).toBe("");

    await contactPage.submit();

    await expect(contactPage.successMessage).toBeVisible();
    await expect(contactPage.successMessage).toHaveText(messages.contactSuccess);
    expect(dialogs).toHaveLength(1);
  });

  test("CTT-16 - deve rejeitar com 403 o POST direto ao /contact_us sem o token CSRF", async ({ request, baseURL }) => {
    const response = await request.post("/contact_us", {
      form: { ...contactForm, submit: "Submit" },
      headers: { Referer: `${baseURL}/contact_us` },
    });

    expect(response.status()).toBe(403);
    expect(await response.text()).toContain("403 Forbidden");
  });

  test("CTT-17 - [BUG CONHECIDO] responde ao POST direto válido só re-renderizando o formulário, sem confirmar o recebimento", async ({ request, baseURL }) => {
    test.info().annotations.push({
      type: "known-bug",
      description:
        "POST /contact_us com csrfmiddlewaretoken válido retorna 200 com o formulário vazio e o alerta de sucesso em display: none — o backend não confirma nem ecoa o contato.",
    });

    const contactPageResponse = await request.get("/contact_us");
    const csrfToken = extractCsrfToken(await contactPageResponse.text());

    const response = await request.post("/contact_us", {
      form: { csrfmiddlewaretoken: csrfToken, ...contactForm, submit: "Submit" },
      headers: { Referer: `${baseURL}/contact_us` },
    });
    const html = await response.text();

    expect(response.status()).toBe(200);
    expect(html).toContain('id="contact-us-form"');
    expect(html).toContain('class="status alert alert-success" style="display: none"');
    expect(html, "nenhum dado enviado volta na resposta").not.toContain(contactForm.name);
    expect(html).not.toContain(contactForm.message);
  });

  test("CTT-18 - deve enviar sem interpretar HTML e script digitados nos campos", async ({ page }) => {
    const contactPage = new ContactUsPage(page);
    const dialogs = trackDialogs(page, "accept");
    const { htmlInjection } = contato;

    await contactPage.visit();
    await contactPage.fillForm({ ...htmlInjection, email: contactForm.email });
    await expect(contactPage.nameInput).toHaveValue(htmlInjection.name);
    await contactPage.submit();

    await expect(contactPage.successMessage).toBeVisible();
    await expect(contactPage.successMessage).toHaveText(messages.contactSuccess);
    expect(dialogs).toHaveLength(1);
    await expect(page.locator("#injetado-nome, #injetado-assunto, #injetado-mensagem")).toHaveCount(0);
    expect(await page.evaluate(() => (window as unknown as { __xss?: string }).__xss)).toBeUndefined();
  });

  test.describe("viewport mobile", () => {
    test.use({ viewport: contato.mobileViewport });

    test("CTT-19 - deve exibir e enviar o formulário em viewport mobile de 375 px", async ({ page }) => {
      const contactPage = new ContactUsPage(page);
      const dialogs = trackDialogs(page, "accept");

      await contactPage.visit();
      for (const field of [
        contactPage.nameInput,
        contactPage.emailInput,
        contactPage.subjectInput,
        contactPage.messageInput,
        contactPage.uploadInput,
        contactPage.submitButton,
      ]) {
        await expect(field).toBeVisible();
        expect(await fitsHorizontally(field)).toEqual({ noHorizontalScroll: true, fits: true });
      }

      await contactPage.fillForm(contactForm);
      await contactPage.submit();

      await expect(contactPage.successMessage).toBeVisible();
      await expect(contactPage.successMessage).toHaveText(messages.contactSuccess);
      expect(dialogs).toHaveLength(1);
    });
  });
});
