class ApiListPage {
  visit() {
    cy.visit("/api_list", { failOnStatusCode: false });
  }

  getTitle() {
    return cy.get("h2.title");
  }

  getApiToggles() {
    return cy.get(".panel-group .panel-title a[href^='#collapse']");
  }

  expandApi(index: number) {
    cy.get(`.panel-title a[href='#collapse${index}']`).click();
  }

  getApiPanel(index: number) {
    return cy.get(`#collapse${index}`);
  }

  getApisText() {
    return this.getApiToggles().then(($toggles) =>
      $toggles.toArray().map((toggle) => {
        const panel = toggle.ownerDocument.querySelector(toggle.getAttribute("href") as string);
        const field = (label: string) => {
          const item = Array.from(panel?.querySelectorAll("li") ?? []).find((li) =>
            (li.textContent ?? "").trim().startsWith(label)
          );
          return (item?.textContent ?? "").replace(label, "").trim();
        };
        return {
          title: (toggle.textContent ?? "").trim(),
          url: field("API URL:"),
          method: field("Request Method:"),
          responseCode: Number(field("Response Code:")),
        };
      })
    );
  }
}

export default new ApiListPage();
