export function shouldHaveEmailValidity(
  chainable: Cypress.Chainable<JQuery<HTMLElement>>,
  expected: Partial<{ valid: boolean; valueMissing: boolean; typeMismatch: boolean; value: string }>,
  context = ""
) {
  chainable.should(($el) => {
    const input = $el[0] as HTMLInputElement;
    const actual = {
      valid: input.checkValidity(),
      valueMissing: input.validity.valueMissing,
      typeMismatch: input.validity.typeMismatch,
      value: input.value,
    };
    expect(Cypress._.pick(actual, Object.keys(expected)), `validade do e-mail ${context}`.trim()).to.deep.eq(expected);
  });
}

export function shouldBeInViewport(chainable: Cypress.Chainable<JQuery<HTMLElement>>) {
  chainable.should(($el) => {
    const rect = $el[0].getBoundingClientRect();
    const win = $el[0].ownerDocument.defaultView!;
    expect(rect.top, "topo dentro da viewport").to.be.at.least(0);
    expect(rect.bottom, "base dentro da viewport").to.be.at.most(win.innerHeight);
  });
}

export const BACKEND_REQUEST = /^https:\/\/(www\.)?automationexercise\.com\/(?!static\/|cdn-cgi\/)/;

export function spyBackendRequests(alias: string) {
  cy.intercept({ url: BACKEND_REQUEST }, cy.spy().as(alias));
}

export function stubConfirm(answer: boolean, alias = "confirm") {
  const stub = cy.stub().as(alias).returns(answer);
  cy.on("window:confirm", stub);
}

export function spySubmits(form: Cypress.Chainable<JQuery<HTMLElement>>, alias: string) {
  form.then(($form) => {
    $form[0].addEventListener("submit", cy.spy().as(alias));
  });
}

export function markDocument() {
  cy.window().then((win) => {
    (win as unknown as { __mesmoDocumento: boolean }).__mesmoDocumento = true;
  });
}

export function shouldBeSameDocument() {
  cy.window().should((win) => {
    expect((win as unknown as { __mesmoDocumento?: boolean }).__mesmoDocumento, "mesmo documento, sem reload").to.eq(true);
  });
}

export const QUIET_WINDOW_MS = 2000;

export function shouldStaySilent(alias: string, windowMs = QUIET_WINDOW_MS) {
  let startedAt = 0;
  cy.then(() => {
    startedAt = Date.now();
  });
  cy.get<sinon.SinonSpy>(`@${alias}`, { timeout: windowMs + 5000 }).should((spy) => {
    expect(spy, "requisições ao backend").not.to.have.been.called;
    expect(Date.now() - startedAt, "janela de silêncio (ms)").to.be.at.least(windowMs);
  });
}

type SubscriptionTimeline = { submits: number[]; hiddenAt: number[] };

export function recordSubscriptionTimeline() {
  cy.window().then((win) => {
    const timeline: SubscriptionTimeline = { submits: [], hiddenAt: [] };
    (win as unknown as { __timeline: SubscriptionTimeline }).__timeline = timeline;
    const doc = win.document;
    const alert = doc.getElementById("success-subscribe")!;
    doc.addEventListener(
      "submit",
      (event) => {
        if ((event.target as Element).matches(".searchform")) timeline.submits.push(win.performance.now());
      },
      true
    );
    new win.MutationObserver(() => {
      if (alert.classList.contains("hide")) timeline.hiddenAt.push(win.performance.now());
    }).observe(alert, { attributes: true, attributeFilter: ["class"] });
  });
}

export function getSubscriptionTimeline() {
  return cy.window().then((win) => (win as unknown as { __timeline: SubscriptionTimeline }).__timeline);
}

export function shouldFitHorizontally(chainable: Cypress.Chainable<JQuery<HTMLElement>>) {
  chainable.should(($el) => {
    const rect = $el[0].getBoundingClientRect();
    const win = $el[0].ownerDocument.defaultView!;
    const root = $el[0].ownerDocument.documentElement;
    expect(root.scrollWidth, "sem rolagem horizontal").to.be.at.most(root.clientWidth);
    expect(rect.left, "borda esquerda dentro da janela").to.be.at.least(0);
    expect(rect.right, "borda direita dentro da janela").to.be.at.most(win.innerWidth);
  });
}

export function extractCsrfToken(html: string): string {
  const match = /name="csrfmiddlewaretoken" value="([^"]+)"/.exec(html);
  if (!match) throw new Error("csrfmiddlewaretoken não encontrado no HTML do Contact Us");
  return match[1];
}
