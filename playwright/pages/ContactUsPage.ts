import { Page, Locator } from "@playwright/test";

type FilePayload = { name: string; mimeType: string; buffer: Buffer };

export class ContactUsPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly note: Locator;
  readonly form: Locator;
  readonly formSection: Locator;
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly subjectInput: Locator;
  readonly messageInput: Locator;
  readonly uploadInput: Locator;
  readonly submitButton: Locator;
  readonly successMessage: Locator;
  readonly homeButton: Locator;
  readonly feedbackTitle: Locator;
  readonly feedbackEmailLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.locator("div.contact-form > h2.title");
    this.note = page.locator("div.contact-form > div").first();
    this.form = page.locator("#contact-us-form");
    this.formSection = page.locator("#form-section");
    this.nameInput = page.locator("[data-qa='name']");
    this.emailInput = page.locator("[data-qa='email']");
    this.subjectInput = page.locator("[data-qa='subject']");
    this.messageInput = page.locator("[data-qa='message']");
    this.uploadInput = page.locator("#contact-us-form input[name='upload_file']");
    this.submitButton = page.locator("[data-qa='submit-button']");
    this.successMessage = page.locator("div.contact-form > .status.alert-success");
    this.homeButton = page.locator("#form-section a.btn-success");
    this.feedbackTitle = page.locator(".contact-info h2.title");
    this.feedbackEmailLink = page.locator(".contact-info address a[href^='mailto:']");
  }

  async visit() {
    await this.page.goto("/contact_us");
  }

  async fillForm(data: { name?: string; email?: string; subject?: string; message?: string }) {
    if (data.name !== undefined) await this.nameInput.fill(data.name);
    if (data.email !== undefined) await this.emailInput.fill(data.email);
    if (data.subject !== undefined) await this.subjectInput.fill(data.subject);
    if (data.message !== undefined) await this.messageInput.fill(data.message);
  }

  async attachFile(file: string | FilePayload) {
    await this.uploadInput.setInputFiles(file);
  }

  async clearAttachment() {
    await this.uploadInput.setInputFiles([]);
  }

  async attachedFileSize(): Promise<number> {
    return this.uploadInput.evaluate((el) => (el as HTMLInputElement).files?.[0]?.size ?? -1);
  }

  async attachedFileName(): Promise<string> {
    return this.uploadInput.evaluate((el) => (el as HTMLInputElement).files?.[0]?.name ?? "");
  }

  async submit() {
    await this.submitButton.click();
  }

  async clickHome() {
    await this.homeButton.click();
  }
}
