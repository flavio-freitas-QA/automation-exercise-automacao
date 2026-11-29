import { Page, Locator } from "@playwright/test";

export type ApiListEntry = { title: string; url: string; method: string; responseCode: number };

export class ApiListPage {
  readonly page: Page;
  readonly title: Locator;
  readonly apiToggles: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.locator("h2.title");
    this.apiToggles = page.locator(".panel-group .panel-title a[href^='#collapse']");
  }

  async visit() {
    await this.page.goto("/api_list");
  }

  async expandApi(index: number) {
    await this.page.locator(`.panel-title a[href='#collapse${index}']`).click();
  }

  apiPanel(index: number): Locator {
    return this.page.locator(`#collapse${index}`);
  }

  async apisText(): Promise<ApiListEntry[]> {
    return this.apiToggles.evaluateAll((toggles) =>
      toggles.map((toggle) => {
        const panel = document.querySelector(toggle.getAttribute("href") as string);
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
