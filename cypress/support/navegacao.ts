export function settledSlideIndex(items: HTMLElement[]): number {
  if (items.some((el) => el.classList.contains("next") || el.classList.contains("prev"))) {
    return -1;
  }
  const active = items.filter((el) => el.classList.contains("active"));
  return active.length === 1 ? items.indexOf(active[0]) : -1;
}

export function shouldShowSlide(items: Cypress.Chainable<JQuery<HTMLElement>>, index: number) {
  items.should(($items) => {
    expect(settledSlideIndex($items.toArray()), "slide ativo e assentado").to.eq(index);
  });
}

export function withSettledSlide(items: Cypress.Chainable<JQuery<HTMLElement>>, callback: (index: number) => void) {
  let index = -1;
  items
    .should(($items) => {
      index = settledSlideIndex($items.toArray());
      expect(index, "carousel assentado").to.be.at.least(0);
    })
    .then(() => callback(index));
}

type CarouselWindow = { jQuery: any; __slideDirections?: Record<string, string[]> };

export function recordSlideDirections(carouselSelector: string) {
  cy.window().then((win) => {
    const w = win as unknown as CarouselWindow;
    w.__slideDirections = w.__slideDirections ?? {};
    w.__slideDirections[carouselSelector] = [];
    w.jQuery(carouselSelector).on("slide.bs.carousel", (e: { direction: string }) =>
      w.__slideDirections![carouselSelector].push(e.direction)
    );
  });
}

export function shouldHaveSlideDirections(carouselSelector: string, expected: string[]) {
  cy.window().should((win) => {
    expect((win as unknown as CarouselWindow).__slideDirections![carouselSelector], "direções do slide.bs.carousel").to.deep.eq(
      expected
    );
  });
}

export function shouldHaveAutoplayTimer(carouselSelector: string, active: boolean) {
  cy.window().should((win) => {
    const data = (win as unknown as CarouselWindow).jQuery(carouselSelector).data("bs.carousel");
    expect(Boolean(data.interval), "timer do auto-play ativo").to.eq(active);
  });
}

export function shouldBeInViewport(chainable: Cypress.Chainable<JQuery<HTMLElement>>) {
  chainable.should(($el) => {
    const rect = $el[0].getBoundingClientRect();
    const viewportHeight = $el[0].ownerDocument.defaultView!.innerHeight;
    expect(rect.top, "topo dentro da janela").to.be.at.least(0);
    expect(rect.bottom, "base dentro da janela").to.be.at.most(viewportHeight);
  });
}

export function shouldBeOutOfViewport(chainable: Cypress.Chainable<JQuery<HTMLElement>>) {
  chainable.should(($el) => {
    const rect = $el[0].getBoundingClientRect();
    const viewportHeight = $el[0].ownerDocument.defaultView!.innerHeight;
    expect(rect.bottom <= 0 || rect.top >= viewportHeight, "elemento fora da janela").to.be.true;
  });
}

export function boundingRects($els: JQuery<HTMLElement>) {
  return $els.toArray().map((el) => el.getBoundingClientRect());
}

export function texts($els: JQuery<HTMLElement>) {
  return $els.toArray().map((el) => (el.textContent ?? "").trim().replace(/\s+/g, " "));
}
