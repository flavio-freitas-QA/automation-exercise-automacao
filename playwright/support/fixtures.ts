import { test as base, expect, BrowserContext, Page } from "@playwright/test";
import { AccountData, createAccountViaApi, deleteAccountViaApi } from "./api";
import accountFixture from "../fixtures/account.json";

const AD_URL_FRAGMENTS = [
  "googlesyndication.com",
  "doubleclick.net",
  "adtrafficquality.google",
  "googletagmanager.com",
  "google-analytics.com",
  "googleadservices.com",
  "adsbygoogle.js",
];

const GATEWAY_ERRORS = new Set([502, 503, 504, 520, 521, 522, 523, 524, 525, 526]);
const GOTO_ATTEMPTS = 3;

function retryGatewayErrors(page: Page) {
  const goto = page.goto.bind(page);
  page.goto = async (url, options) => {
    for (let attempt = 1; ; attempt++) {
      const response = await goto(url, options);
      if (!response || !GATEWAY_ERRORS.has(response.status()) || attempt === GOTO_ATTEMPTS) {
        return response;
      }
      await page.waitForTimeout(1000 * attempt);
    }
  };
}

export async function prepareContext(context: BrowserContext) {
  await context.route(
    (url) => AD_URL_FRAGMENTS.some((fragment) => url.href.includes(fragment)),
    (route) => route.abort()
  );
  context.pages().forEach(retryGatewayErrors);
  context.on("page", retryGatewayErrors);
}

type AccountsFixture = {
  accounts: {
    newEmail(prefix: string): string;
    createViaApi(prefix: string, account?: AccountData): Promise<string>;
  };
};

type AdBlockFixture = {
  adBlock: void;
};

export const test = base.extend<AccountsFixture & AdBlockFixture>({
  adBlock: [
    async ({ context }, use) => {
      await prepareContext(context);
      await use();
    },
    { auto: true },
  ],

  accounts: async ({ request }, use, testInfo) => {
    const tracked: { email: string; password: string }[] = [];

    const newEmail = (prefix: string) => {
      const unique = `${Date.now()}.w${testInfo.workerIndex}.${Math.random().toString(36).slice(2, 8)}`;
      const email = `flavio.pw.${prefix}.${unique}@example.com`;
      tracked.push({ email, password: accountFixture.validAccount.password });
      return email;
    };

    await use({
      newEmail,
      async createViaApi(prefix: string, account: AccountData = accountFixture.validAccount) {
        const email = newEmail(prefix);
        await createAccountViaApi(request, email, account);
        return email;
      },
    });

    for (const { email, password } of tracked) {
      await deleteAccountViaApi(request, email, password);
    }
  },
});

export { expect };

export async function expectHtml5Invalid(locator: import("@playwright/test").Locator) {
  const isValid = await locator.evaluate((el) => (el as HTMLInputElement).checkValidity());
  expect(isValid, "campo deve ser inválido para o browser bloquear o submit").toBe(false);
}
