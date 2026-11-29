import { Page, Locator } from "@playwright/test";

export class TestCasesPage {
  readonly page: Page;
  readonly title: Locator;
  readonly caseToggles: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.locator("h2.title");
    this.caseToggles = page.locator(".panel-group .panel-title a[href^='#collapse']");
  }

  async visit() {
    await this.page.goto("/test_cases");
  }

  async caseTitlesText(): Promise<string[]> {
    return this.caseToggles.evaluateAll((els) =>
      els.map((el) => (el.textContent ?? "").trim().replace(/\s+/g, " "))
    );
  }

  async expandCase(index: number) {
    await this.page.locator(`.panel-title a[href='#collapse${index}']`).click();
  }

  casePanel(index: number): Locator {
    return this.page.locator(`#collapse${index}`);
  }

  caseSteps(index: number): Locator {
    return this.page.locator(`#collapse${index} li.list-group-item`);
  }
}
