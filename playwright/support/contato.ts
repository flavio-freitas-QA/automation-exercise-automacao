import { Page, Locator, expect } from "@playwright/test";
import path from "path";

export const contactAttachmentPath = path.resolve(__dirname, "../fixtures/contato-anexo.txt");

export type DialogRecord = { type: string; message: string };

export function trackDialogs(page: Page, mode: "accept" | "dismiss"): DialogRecord[] {
  const dialogs: DialogRecord[] = [];
  page.on("dialog", async (dialog) => {
    dialogs.push({ type: dialog.type(), message: dialog.message() });
    await (mode === "accept" ? dialog.accept() : dialog.dismiss());
  });
  return dialogs;
}

const STATIC_PATH = /^\/(static|cdn-cgi)\//;

export function trackBackendRequests(page: Page): string[] {
  const requests: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.hostname.endsWith("automationexercise.com") && !STATIC_PATH.test(url.pathname)) {
      requests.push(`${request.method()} ${url.pathname}`);
    }
  });
  return requests;
}

export type EmailValidity = { valid: boolean; valueMissing: boolean; typeMismatch: boolean; value: string };

export async function emailValidity(locator: Locator): Promise<EmailValidity> {
  return locator.evaluate((el) => {
    const input = el as HTMLInputElement;
    return {
      valid: input.checkValidity(),
      valueMissing: input.validity.valueMissing,
      typeMismatch: input.validity.typeMismatch,
      value: input.value,
    };
  });
}

export async function trackSubmits(form: Locator): Promise<() => Promise<number>> {
  await form.evaluate((el) => {
    const win = window as unknown as { __submits: number };
    win.__submits = 0;
    el.addEventListener("submit", () => win.__submits++);
  });
  return () => form.page().evaluate(() => (window as unknown as { __submits: number }).__submits);
}

export async function markDocument(page: Page) {
  await page.evaluate(() => {
    (window as unknown as { __mesmoDocumento: boolean }).__mesmoDocumento = true;
  });
}

export async function isSameDocument(page: Page): Promise<boolean> {
  return page.evaluate(() => (window as unknown as { __mesmoDocumento?: boolean }).__mesmoDocumento === true);
}

export const QUIET_WINDOW_MS = 2000;

export async function expectNoRequestsDuring(requests: string[], windowMs = QUIET_WINDOW_MS) {
  const startedAt = Date.now();
  await expect
    .poll(
      () => (requests.length > 0 ? requests : Date.now() - startedAt >= windowMs ? "silêncio" : "aguardando"),
      { message: "nenhuma requisição ao backend na janela de silêncio", timeout: windowMs + 5000, intervals: [100] }
    )
    .toBe("silêncio");
}

export async function recordSubscriptionTimeline(page: Page) {
  await page.evaluate(() => {
    const win = window as unknown as { __timeline: { submits: number[]; hiddenAt: number[] } };
    win.__timeline = { submits: [], hiddenAt: [] };
    const alert = document.getElementById("success-subscribe")!;
    document.addEventListener(
      "submit",
      (event) => {
        if ((event.target as Element).matches(".searchform")) win.__timeline.submits.push(performance.now());
      },
      true
    );
    new MutationObserver(() => {
      if (alert.classList.contains("hide")) win.__timeline.hiddenAt.push(performance.now());
    }).observe(alert, { attributes: true, attributeFilter: ["class"] });
  });
}

export async function subscriptionTimeline(page: Page): Promise<{ submits: number[]; hiddenAt: number[] }> {
  return page.evaluate(() => (window as unknown as { __timeline: { submits: number[]; hiddenAt: number[] } }).__timeline);
}

export async function fitsHorizontally(locator: Locator): Promise<{ noHorizontalScroll: boolean; fits: boolean }> {
  return locator.evaluate((el) => {
    const rect = el.getBoundingClientRect();
    const root = document.documentElement;
    return {
      noHorizontalScroll: root.scrollWidth <= root.clientWidth,
      fits: rect.left >= 0 && rect.right <= window.innerWidth,
    };
  });
}

export function extractCsrfToken(html: string): string {
  const match = /name="csrfmiddlewaretoken" value="([^"]+)"/.exec(html);
  if (!match) throw new Error("csrfmiddlewaretoken não encontrado no HTML do Contact Us");
  return match[1];
}
