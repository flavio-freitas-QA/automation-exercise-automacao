class TestCasesPage {
  visit() {
    cy.visit("/test_cases", { failOnStatusCode: false });
  }

  getTitle() {
    return cy.get("h2.title");
  }

  getCaseToggles() {
    return cy.get(".panel-group .panel-title a[href^='#collapse']");
  }

  getCaseTitlesText() {
    return this.getCaseToggles().then(($els) =>
      $els.toArray().map((el) => (el.textContent ?? "").trim().replace(/\s+/g, " "))
    );
  }

  expandCase(index: number) {
    cy.get(`.panel-title a[href='#collapse${index}']`).click();
  }

  getCasePanel(index: number) {
    return cy.get(`#collapse${index}`);
  }

  getCaseSteps(index: number) {
    return cy.get(`#collapse${index} li.list-group-item`);
  }
}

export default new TestCasesPage();
