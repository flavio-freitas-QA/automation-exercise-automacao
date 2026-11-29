import SubscriptionFooter from "../../support/pages/SubscriptionFooter";
import ContactUsPage from "../../support/pages/ContactUsPage";
import {
  getSubscriptionTimeline,
  markDocument,
  recordSubscriptionTimeline,
  shouldBeInViewport,
  shouldBeSameDocument,
  shouldFitHorizontally,
  shouldHaveEmailValidity,
  spyBackendRequests,
  spySubmits,
  stubConfirm,
} from "../../support/contato";
import contato from "../../fixtures/contato.json";

const { messages, subscriptionEmail } = contato;

function shouldShowSubscriptionTitle() {
  SubscriptionFooter.scrollIntoView();
  shouldBeInViewport(SubscriptionFooter.getTitle());
  SubscriptionFooter.getTitle().should(($h2) => {
    expect($h2[0].innerText.trim()).to.eq(messages.subscriptionTitle);
  });
}

function shouldNotShowSuccessRightNow(context = "") {
  SubscriptionFooter.getSuccessMessage().then(($el) => {
    expect($el.is(":visible"), `mensagem logo após o clique ${context}`.trim()).to.eq(false);
  });
}

function shouldShowSubscriptionSuccess() {
  SubscriptionFooter.getSuccessMessage().should("be.visible");
  SubscriptionFooter.getSuccessText().should("have.text", messages.subscriptionSuccess);
}

describe("Contato: Inscrição (Newsletter) | AutomationExercise", () => {
  it("SUB-01 - deve inscrever pelo rodapé da home exibindo SUBSCRIPTION e a mensagem de sucesso", () => {
    cy.visit("/");
    cy.get("#slider-carousel").should("be.visible");

    shouldShowSubscriptionTitle();
    SubscriptionFooter.subscribe(subscriptionEmail);

    shouldShowSubscriptionSuccess();
  });

  it("SUB-02 - deve inscrever pelo rodapé do carrinho acessado pela navbar", () => {
    cy.visit("/");
    cy.get(".navbar-nav a[href='/view_cart']").click();
    cy.location("pathname").should("eq", "/view_cart");

    shouldShowSubscriptionTitle();
    SubscriptionFooter.subscribe(subscriptionEmail);

    shouldShowSubscriptionSuccess();
  });

  contato.subscriptionPages.forEach(({ id, path, label }) => {
    it(`${id} - deve inscrever pelo rodapé da página ${label}`, () => {
      cy.visit(path);
      SubscriptionFooter.scrollIntoView();
      markDocument();
      SubscriptionFooter.subscribe(subscriptionEmail);

      shouldShowSubscriptionSuccess();
      shouldBeSameDocument();
      cy.location().should((location) => {
        expect(location.pathname + location.search).to.eq(path);
      });
    });
  });

  it("SUB-09 - deve bloquear a inscrição com e-mail vazio", () => {
    cy.visit("/");
    SubscriptionFooter.scrollIntoView();
    spySubmits(SubscriptionFooter.getForm(), "subscribeSubmit");
    SubscriptionFooter.subscribe("");

    shouldHaveEmailValidity(SubscriptionFooter.getEmailInput(), { valid: false, valueMissing: true });
    cy.get("@subscribeSubmit").should("not.have.been.called");
    shouldNotShowSuccessRightNow();
  });

  it("SUB-10 - deve bloquear a inscrição com e-mail em formato inválido", () => {
    cy.visit("/");
    SubscriptionFooter.scrollIntoView();
    spySubmits(SubscriptionFooter.getForm(), "subscribeSubmit");

    contato.invalidEmails.forEach((invalidEmail) => {
      SubscriptionFooter.subscribe(invalidEmail);

      shouldHaveEmailValidity(
        SubscriptionFooter.getEmailInput(),
        { valid: false, typeMismatch: true },
        `"${invalidEmail}"`
      );
      cy.get("@subscribeSubmit").should("not.have.been.called");
      shouldNotShowSuccessRightNow(`com "${invalidEmail}"`);
    });
  });

  it("SUB-11 - deve aceitar e-mail sem TLD, que é válido pela regra HTML5", () => {
    cy.visit("/");
    SubscriptionFooter.scrollIntoView();
    SubscriptionFooter.fillEmail(contato.emailWithoutTld);
    shouldHaveEmailValidity(SubscriptionFooter.getEmailInput(), { valid: true });

    SubscriptionFooter.getSubmitButton().click();

    SubscriptionFooter.getSuccessMessage().should("be.visible");
  });

  it("SUB-12 - deve aceitar e-mail com espaços nas pontas removendo-os do valor", () => {
    cy.visit("/");
    SubscriptionFooter.scrollIntoView();
    SubscriptionFooter.fillEmail(contato.emailWithSurroundingSpaces);
    shouldHaveEmailValidity(SubscriptionFooter.getEmailInput(), {
      valid: true,
      value: contato.emailWithSurroundingSpaces.trim(),
    });

    SubscriptionFooter.getSubmitButton().click();

    SubscriptionFooter.getSuccessMessage().should("be.visible");
  });

  it("SUB-13 - deve inscrever ao pressionar Enter no campo de e-mail", () => {
    cy.visit("/");
    SubscriptionFooter.scrollIntoView();
    SubscriptionFooter.fillEmail(subscriptionEmail);
    markDocument();
    SubscriptionFooter.getEmailInput().type("{enter}");

    SubscriptionFooter.getSuccessMessage().should("be.visible");
    shouldBeSameDocument();
    cy.location("pathname").should("eq", "/");
  });

  it("SUB-14 - deve esconder a mensagem de sucesso e limpar o campo cerca de 1,5 s após a inscrição", () => {
    let clickedAt = 0;
    cy.visit("/");
    SubscriptionFooter.scrollIntoView();
    SubscriptionFooter.fillEmail(subscriptionEmail);

    cy.then(() => {
      clickedAt = Date.now();
    });
    SubscriptionFooter.getSubmitButton().click();
    SubscriptionFooter.getSuccessMessage().should("be.visible");
    SubscriptionFooter.getEmailInput().should("have.value", subscriptionEmail);

    SubscriptionFooter.getSuccessMessage().should("not.be.visible");
    cy.then(() => {
      const elapsed = Date.now() - clickedAt;
      expect(elapsed, "tempo até a mensagem sumir (ms)").to.be.at.least(1000);
      expect(elapsed, "tempo até a mensagem sumir (ms)").to.be.below(5000);
    });
    SubscriptionFooter.getEmailInput().should("have.value", "");
  });

  it("SUB-15 - [BUG CONHECIDO] não envia a inscrição ao servidor apesar da mensagem de sucesso", () => {
    cy.visit("/");
    SubscriptionFooter.scrollIntoView();
    SubscriptionFooter.fillEmail(subscriptionEmail);

    spyBackendRequests("backendRequest");
    SubscriptionFooter.getSubmitButton().click();
    SubscriptionFooter.getSuccessMessage().should("be.visible");
    SubscriptionFooter.getSuccessMessage().should("not.be.visible");

    cy.get("@backendRequest").should("not.have.been.called");
  });

  it("SUB-16 - [BUG CONHECIDO] exibe a mensagem do Contact Us ao inscrever após enviar o formulário de contato", () => {
    stubConfirm(true);
    ContactUsPage.visit();
    SubscriptionFooter.getSuccessText().should("have.text", messages.subscriptionSuccess);

    ContactUsPage.fillForm(contato.contactForm);
    ContactUsPage.submit();
    ContactUsPage.getSuccessMessage().should("be.visible");

    SubscriptionFooter.scrollIntoView();
    SubscriptionFooter.subscribe(subscriptionEmail);

    SubscriptionFooter.getSuccessMessage().should("be.visible");
    SubscriptionFooter.getSuccessText()
      .should("have.text", messages.contactSuccess)
      .and("not.have.text", messages.subscriptionSuccess);
  });
  it("SUB-19 - [BUG CONHECIDO] apaga o e-mail digitado logo após uma inscrição, pelo timer da inscrição anterior", () => {
    cy.visit("/");
    SubscriptionFooter.scrollIntoView();
    SubscriptionFooter.subscribe(subscriptionEmail);
    SubscriptionFooter.getSuccessMessage().should("be.visible");

    spySubmits(SubscriptionFooter.getForm(), "subscribeSubmit");
    SubscriptionFooter.getEmailInput().clear().type(contato.secondSubscriptionEmail, { delay: 0 });
    SubscriptionFooter.getEmailInput().should("have.value", contato.secondSubscriptionEmail);

    SubscriptionFooter.getEmailInput().should("have.value", "");
    SubscriptionFooter.getSuccessMessage().should("not.be.visible");
    cy.get("@subscribeSubmit").should("not.have.been.called");
  });

  it("SUB-20 - [BUG CONHECIDO] esconde antes de 1,5 s a mensagem de uma segunda inscrição feita logo após a primeira", () => {
    cy.visit("/");
    SubscriptionFooter.scrollIntoView();
    recordSubscriptionTimeline();

    SubscriptionFooter.subscribe(subscriptionEmail);
    SubscriptionFooter.getSuccessMessage().should("be.visible");
    SubscriptionFooter.getEmailInput().clear().type(contato.secondSubscriptionEmail, { delay: 0 });
    SubscriptionFooter.getSubmitButton().click();

    SubscriptionFooter.getSuccessMessage().should("not.be.visible");
    SubscriptionFooter.getEmailInput().should("have.value", "");
    getSubscriptionTimeline().then(({ submits, hiddenAt }) => {
      expect(submits, "dois envios registrados").to.have.length(2);
      expect(hiddenAt.length, "a mensagem voltou a ser escondida").to.be.at.least(1);
      const [firstSubmit, secondSubmit] = submits;
      expect(hiddenAt[0] - firstSubmit, "some no prazo do PRIMEIRO envio (ms)").to.be.at.least(1500);
      expect(hiddenAt[0] - secondSubmit, "tempo visível após o SEGUNDO envio (ms)").to.be.below(1500);
    });
  });

  it("SUB-21 - deve inscrever pelo rodapé em viewport mobile de 375 px", () => {
    cy.viewport(contato.mobileViewport.width, contato.mobileViewport.height);
    cy.visit("/");
    SubscriptionFooter.scrollIntoView();
    shouldBeInViewport(SubscriptionFooter.getTitle());
    [SubscriptionFooter.getEmailInput, SubscriptionFooter.getSubmitButton].forEach((getElement) => {
      getElement.call(SubscriptionFooter).should("be.visible");
      shouldFitHorizontally(getElement.call(SubscriptionFooter));
    });

    SubscriptionFooter.subscribe(subscriptionEmail);

    shouldShowSubscriptionSuccess();
  });
});
