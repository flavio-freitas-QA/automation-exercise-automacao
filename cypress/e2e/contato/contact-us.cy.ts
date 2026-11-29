import ContactUsPage from "../../support/pages/ContactUsPage";
import {
  extractCsrfToken,
  markDocument,
  shouldBeSameDocument,
  shouldFitHorizontally,
  shouldHaveEmailValidity,
  shouldStaySilent,
  spyBackendRequests,
  stubConfirm,
} from "../../support/contato";
import contato from "../../fixtures/contato.json";

const { contactForm, messages, upload } = contato;
const attachmentPath = `cypress/fixtures/${upload.fileName}`;
const binaryFile = {
  contents: Cypress.Buffer.from(contato.binaryAttachment.bytes),
  fileName: contato.binaryAttachment.fileName,
  mimeType: contato.binaryAttachment.mimeType,
};

describe("Contato: Contact Us | AutomationExercise", () => {
  it("CTT-01 - deve enviar o formulário completo com anexo, confirmar o dialog e voltar à home pelo botão Home", () => {
    stubConfirm(true);
    ContactUsPage.visit();
    ContactUsPage.getHeading().should("have.text", messages.getInTouch);

    ContactUsPage.fillForm(contactForm);
    ContactUsPage.attachFile(attachmentPath);
    ContactUsPage.getAttachedFileName().should("eq", upload.fileName);

    ContactUsPage.submit();

    ContactUsPage.getSuccessMessage().should("be.visible").and("have.text", messages.contactSuccess);
    cy.get("@confirm").should("have.been.calledOnceWithExactly", messages.confirm);
    ContactUsPage.getForm().should("not.exist");

    ContactUsPage.clickHome();
    cy.location("pathname").should("eq", "/");
    cy.get("#slider-carousel").should("be.visible");
  });

  it("CTT-02 - deve abrir o Contact Us pela navbar com o link destacado e o formulário visível", () => {
    cy.visit("/");
    cy.get(".navbar-nav a[href='/contact_us']").should(($a) => {
      expect($a.attr("style") ?? "", "estilo do link na home").not.to.match(/orange/);
    });

    cy.get(".navbar-nav a[href='/contact_us']").click();

    cy.location("pathname").should("eq", "/contact_us");
    cy.title().should("eq", messages.pageTitle);
    cy.get(".navbar-nav a[href='/contact_us']").should("have.attr", "style").and("match", /color: orange/);
    ContactUsPage.getHeading().should("have.text", messages.getInTouch);
    ContactUsPage.getNote().should("contain.text", messages.note);
    [
      ContactUsPage.getNameInput,
      ContactUsPage.getEmailInput,
      ContactUsPage.getSubjectInput,
      ContactUsPage.getMessageInput,
      ContactUsPage.getUploadInput,
      ContactUsPage.getSubmitButton,
    ].forEach((getField) => getField.call(ContactUsPage).should("be.visible"));
    ContactUsPage.getSuccessMessage().should("not.be.visible");
  });

  it("CTT-03 - deve exibir o bloco Feedback For Us com o e-mail de contato decodificado", () => {
    ContactUsPage.visit();

    ContactUsPage.getFeedbackTitle().should("have.text", messages.feedbackTitle);
    ContactUsPage.getFeedbackEmailLink()
      .should("have.text", messages.feedbackEmail)
      .and("have.attr", "href", `mailto:${messages.feedbackEmail}`);
  });

  it("CTT-04 - deve enviar o formulário sem anexo", () => {
    stubConfirm(true);
    ContactUsPage.visit();
    ContactUsPage.fillForm(contactForm);
    ContactUsPage.getAttachedFileName().should("eq", "");

    ContactUsPage.submit();

    ContactUsPage.getSuccessMessage().should("be.visible").and("have.text", messages.contactSuccess);
    cy.get("@confirm").should("have.been.calledOnce");
  });

  it("CTT-05 - [BUG CONHECIDO] aceita o envio só com e-mail, sem nome, assunto nem mensagem", () => {
    stubConfirm(true);
    ContactUsPage.visit();
    ContactUsPage.getForm()
      .find("input, textarea")
      .then(($fields) =>
        $fields
          .toArray()
          .filter((el) => (el as HTMLInputElement).required)
          .map((el) => el.getAttribute("name"))
      )
      .should("deep.equal", ["email"]);

    ContactUsPage.fillForm({ email: contactForm.email });
    ContactUsPage.submit();

    ContactUsPage.getSuccessMessage().should("be.visible").and("have.text", messages.contactSuccess);
    cy.get("@confirm").should("have.been.calledOnce");
  });

  it("CTT-06 - deve bloquear o envio com e-mail vazio sem exibir o dialog de confirmação", () => {
    stubConfirm(true);
    ContactUsPage.visit();
    ContactUsPage.fillForm({ ...contactForm, email: "" });
    ContactUsPage.submit();

    shouldHaveEmailValidity(ContactUsPage.getEmailInput(), { valid: false, valueMissing: true });
    cy.get("@confirm").should("not.have.been.called");
    ContactUsPage.getForm().should("be.visible");
    ContactUsPage.getSuccessMessage().should("not.be.visible");
    ContactUsPage.getNameInput().should("have.value", contactForm.name);
  });

  it("CTT-07 - deve bloquear o envio com e-mail em formato inválido sem exibir o dialog de confirmação", () => {
    stubConfirm(true);
    ContactUsPage.visit();
    ContactUsPage.fillForm(contactForm);

    contato.invalidEmails.forEach((invalidEmail) => {
      ContactUsPage.fillForm({ email: invalidEmail });
      ContactUsPage.submit();

      shouldHaveEmailValidity(
        ContactUsPage.getEmailInput(),
        { valid: false, typeMismatch: true },
        `"${invalidEmail}"`
      );
      ContactUsPage.getForm().should("be.visible");
    });

    cy.get("@confirm").should("not.have.been.called");
    ContactUsPage.getSuccessMessage().should("not.be.visible");
  });

  it("CTT-08 - deve aceitar e-mail sem TLD, que é válido pela regra HTML5", () => {
    stubConfirm(true);
    ContactUsPage.visit();
    ContactUsPage.fillForm({ ...contactForm, email: contato.emailWithoutTld });
    shouldHaveEmailValidity(ContactUsPage.getEmailInput(), { valid: true });

    ContactUsPage.submit();

    ContactUsPage.getSuccessMessage().should("be.visible").and("have.text", messages.contactSuccess);
    cy.get("@confirm").should("have.been.calledOnce");
  });

  it("CTT-09 - deve manter o formulário e os dados preenchidos ao cancelar o dialog de confirmação", () => {
    stubConfirm(false);
    ContactUsPage.visit();
    ContactUsPage.fillForm(contactForm);
    ContactUsPage.attachFile(attachmentPath);

    ContactUsPage.submit();

    cy.get("@confirm").should("have.been.calledOnceWithExactly", messages.confirm);
    cy.location("pathname").should("eq", "/contact_us");
    ContactUsPage.getSuccessMessage().should("not.be.visible");
    cy.get("#form-section a.btn-success").should("not.exist");
    ContactUsPage.getNameInput().should("have.value", contactForm.name);
    ContactUsPage.getEmailInput().should("have.value", contactForm.email);
    ContactUsPage.getSubjectInput().should("have.value", contactForm.subject);
    ContactUsPage.getMessageInput().should("have.value", contactForm.message);
    ContactUsPage.getAttachedFileName().should("eq", upload.fileName);
  });

  it("CTT-10 - deve disparar o envio ao pressionar Enter em um campo de texto", () => {
    stubConfirm(true);
    ContactUsPage.visit();
    ContactUsPage.fillForm(contactForm);
    ContactUsPage.getSubjectInput().type("{enter}");

    ContactUsPage.getSuccessMessage().should("be.visible").and("have.text", messages.contactSuccess);
    cy.get("@confirm").should("have.been.calledOnceWithExactly", messages.confirm);
  });

  it("CTT-11 - [BUG CONHECIDO] não envia os dados nem o anexo ao servidor apesar da mensagem de sucesso", () => {
    stubConfirm(true);
    ContactUsPage.visit();
    ContactUsPage.fillForm(contactForm);
    ContactUsPage.attachFile(attachmentPath);

    spyBackendRequests("backendRequest");
    markDocument();
    ContactUsPage.submit();

    ContactUsPage.getSuccessMessage().should("be.visible");
    shouldBeSameDocument();
    shouldStaySilent("backendRequest");
  });

  it("CTT-12 - deve voltar ao formulário sem mensagem de sucesso ao recarregar após o envio, sem guardar os dados", () => {
    stubConfirm(true);
    ContactUsPage.visit();
    ContactUsPage.fillForm(contactForm);
    ContactUsPage.attachFile(attachmentPath);
    ContactUsPage.submit();
    ContactUsPage.getSuccessMessage().should("be.visible");
    ContactUsPage.getForm().should("not.exist");

    cy.reload();

    ContactUsPage.getForm().should("be.visible");
    ContactUsPage.getSuccessMessage().should("not.be.visible");
    ContactUsPage.getHomeButton().should("not.exist");

    ContactUsPage.visit();
    ContactUsPage.getSuccessMessage().should("not.be.visible");
    [
      ContactUsPage.getNameInput,
      ContactUsPage.getEmailInput,
      ContactUsPage.getSubjectInput,
      ContactUsPage.getMessageInput,
    ].forEach((getField) => getField.call(ContactUsPage).should("have.value", ""));
    ContactUsPage.getAttachedFileName().should("eq", "");
  });

  it("CTT-13 - deve bloquear o envio com e-mail só de espaços sem exibir o dialog de confirmação", () => {
    const expectedReason =
      Cypress.browser.family === "firefox"
        ? { valueMissing: false, typeMismatch: true }
        : { valueMissing: true, typeMismatch: false };
    stubConfirm(true);
    ContactUsPage.visit();
    ContactUsPage.fillForm({ ...contactForm, email: contato.whitespaceOnlyEmail });
    ContactUsPage.submit();

    shouldHaveEmailValidity(ContactUsPage.getEmailInput(), { valid: false, value: "", ...expectedReason });
    cy.get("@confirm").should("not.have.been.called");
    ContactUsPage.getForm().should("be.visible");
    ContactUsPage.getSuccessMessage().should("not.be.visible");
  });

  it("CTT-14 - deve aceitar anexo binário com extensão incomum, já que o campo não restringe tipo", () => {
    stubConfirm(true);
    ContactUsPage.visit();
    ContactUsPage.getUploadInput().should("not.have.attr", "accept");

    ContactUsPage.fillForm(contactForm);
    ContactUsPage.attachFile(binaryFile);
    ContactUsPage.getAttachedFileName().should("eq", contato.binaryAttachment.fileName);
    ContactUsPage.getAttachedFileSize().should("eq", contato.binaryAttachment.bytes.length);

    ContactUsPage.submit();

    ContactUsPage.getSuccessMessage().should("be.visible").and("have.text", messages.contactSuccess);
    cy.get("@confirm").should("have.been.calledOnce");
  });

  it("CTT-15 - deve permitir trocar e remover o anexo antes de enviar", () => {
    stubConfirm(true);
    ContactUsPage.visit();
    ContactUsPage.fillForm(contactForm);
    ContactUsPage.attachFile(attachmentPath);
    ContactUsPage.getAttachedFileName().should("eq", upload.fileName);

    ContactUsPage.attachFile(binaryFile);
    ContactUsPage.getAttachedFileName().should("eq", contato.binaryAttachment.fileName);
    ContactUsPage.getUploadInput().should(($input) => {
      expect(($input[0] as HTMLInputElement).files?.length, "arquivos selecionados").to.eq(1);
    });

    ContactUsPage.clearAttachment();
    ContactUsPage.getAttachedFileName().should("eq", "");

    ContactUsPage.submit();

    ContactUsPage.getSuccessMessage().should("be.visible").and("have.text", messages.contactSuccess);
    cy.get("@confirm").should("have.been.calledOnce");
  });

  it("CTT-16 - deve rejeitar com 403 o POST direto ao /contact_us sem o token CSRF", () => {
    cy.request({
      method: "POST",
      url: "/contact_us",
      form: true,
      body: { ...contactForm, submit: "Submit" },
      headers: { Referer: `${Cypress.config("baseUrl")}/contact_us` },
      failOnStatusCode: false,
    }).then((response) => {
      expect(response.status).to.eq(403);
      expect(response.body).to.contain("403 Forbidden");
    });
  });

  it("CTT-17 - [BUG CONHECIDO] responde ao POST direto válido só re-renderizando o formulário, sem confirmar o recebimento", () => {
    cy.request("/contact_us")
      .then((response) => extractCsrfToken(response.body))
      .then((csrfToken) =>
        cy.request({
          method: "POST",
          url: "/contact_us",
          form: true,
          body: { csrfmiddlewaretoken: csrfToken, ...contactForm, submit: "Submit" },
          headers: { Referer: `${Cypress.config("baseUrl")}/contact_us` },
        })
      )
      .then((response) => {
        const html: string = response.body;
        expect(response.status).to.eq(200);
        expect(html).to.contain('id="contact-us-form"');
        expect(html).to.contain('class="status alert alert-success" style="display: none"');
        expect(html, "nenhum dado enviado volta na resposta").not.to.contain(contactForm.name);
        expect(html).not.to.contain(contactForm.message);
      });
  });

  it("CTT-18 - deve enviar sem interpretar HTML e script digitados nos campos", () => {
    const { htmlInjection } = contato;
    stubConfirm(true);
    ContactUsPage.visit();
    ContactUsPage.fillForm({ ...htmlInjection, email: contactForm.email });
    ContactUsPage.getNameInput().should("have.value", htmlInjection.name);
    ContactUsPage.submit();

    ContactUsPage.getSuccessMessage().should("be.visible").and("have.text", messages.contactSuccess);
    cy.get("@confirm").should("have.been.calledOnce");
    cy.get("#injetado-nome, #injetado-assunto, #injetado-mensagem").should("not.exist");
    cy.window().then((win) => {
      expect((win as unknown as { __xss?: string }).__xss, "script injetado").to.be.undefined;
    });
  });

  it("CTT-19 - deve exibir e enviar o formulário em viewport mobile de 375 px", () => {
    cy.viewport(contato.mobileViewport.width, contato.mobileViewport.height);
    stubConfirm(true);
    ContactUsPage.visit();
    [
      ContactUsPage.getNameInput,
      ContactUsPage.getEmailInput,
      ContactUsPage.getSubjectInput,
      ContactUsPage.getMessageInput,
      ContactUsPage.getUploadInput,
      ContactUsPage.getSubmitButton,
    ].forEach((getField) => {
      getField.call(ContactUsPage).should("be.visible");
      shouldFitHorizontally(getField.call(ContactUsPage));
    });

    ContactUsPage.fillForm(contactForm);
    ContactUsPage.submit();

    ContactUsPage.getSuccessMessage().should("be.visible").and("have.text", messages.contactSuccess);
    cy.get("@confirm").should("have.been.calledOnce");
  });
});
