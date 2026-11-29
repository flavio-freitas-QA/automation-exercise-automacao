import { APIRequestContext } from "@playwright/test";
import { test as base, expect } from "./fixtures";
import { AccountData, deleteAccountViaApi } from "./api";

type ApiBody = { responseCode: number; message?: string; user?: Record<string, string | number> };

export async function getUserDetailRaw(request: APIRequestContext, email: string): Promise<ApiBody> {
  const response = await request.get("/api/getUserDetailByEmail", { params: { email } });
  return JSON.parse(await response.text());
}

export async function updateAccountRaw(
  request: APIRequestContext,
  email: string,
  account: AccountData
): Promise<ApiBody> {
  const response = await request.put("/api/updateAccount", {
    form: {
      name: account.name,
      email,
      password: account.password,
      title: "Mr",
      birth_date: account.day,
      birth_month: account.month,
      birth_year: account.year,
      firstname: account.firstName,
      lastname: account.lastName,
      company: "",
      address1: account.address,
      address2: "",
      country: account.country,
      zipcode: account.zipcode,
      state: account.state,
      city: account.city,
      mobile_number: account.mobileNumber,
    },
  });
  return JSON.parse(await response.text());
}

type ExtraAccountsFixture = {
  extraAccounts: {
    newEmail(prefix: string, password: string): string;
    track(email: string, password: string): string;
  };
};

export const test = base.extend<ExtraAccountsFixture>({
  extraAccounts: async ({ request }, use, testInfo) => {
    const tracked: { email: string; password: string }[] = [];
    const track = (email: string, password: string) => {
      tracked.push({ email, password });
      return email;
    };

    await use({
      newEmail(prefix: string, password: string) {
        const unique = `${Date.now()}.w${testInfo.workerIndex}.${Math.random().toString(36).slice(2, 8)}`;
        return track(`flavio.pw.${prefix}.${unique}@example.com`, password);
      },
      track,
    });

    for (const { email, password } of tracked) {
      await deleteAccountViaApi(request, email, password);
    }
  },
});

export { expect };

export const textOfLength = (length: number, char = "A") => char.repeat(length);
