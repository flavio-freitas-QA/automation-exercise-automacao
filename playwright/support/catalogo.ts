import { APIRequestContext, Locator, expect } from "@playwright/test";
import { ApiProduct } from "./api";

export const sortedIds = (products: Pick<ApiProduct, "id">[]) =>
  products.map((p) => p.id).sort((a, b) => a - b);

export function searchOracle(products: ApiProduct[], term: string): number[] {
  const needle = term.toLowerCase();
  return sortedIds(
    products.filter(
      (p) =>
        p.name.toLowerCase().includes(needle) || p.category.category.toLowerCase().includes(needle)
    )
  );
}

export const productsOfCategory = (products: ApiProduct[], user: string, category: string) =>
  products.filter((p) => p.category.usertype.usertype === user && p.category.category === category);

export const productsOfBrand = (products: ApiProduct[], brand: string) =>
  products.filter((p) => p.brand === brand);

export async function getBrandsApi(request: APIRequestContext) {
  const response = await request.get("/api/brandsList");
  const body = JSON.parse(await response.text());
  expect(body.responseCode, "brandsList via API").toBe(200);
  return body.brands as { id: number; brand: string }[];
}

export function countByBrand(entries: { brand: string }[]) {
  return entries.reduce<Record<string, number>>((acc, { brand }) => {
    acc[brand] = (acc[brand] ?? 0) + 1;
    return acc;
  }, {});
}

export async function expectValidity(locator: Locator, flag: "valueMissing" | "typeMismatch") {
  const state = await locator.evaluate((el, f) => {
    const input = el as HTMLInputElement;
    return { valid: input.checkValidity(), flag: input.validity[f as "valueMissing" | "typeMismatch"] };
  }, flag);
  expect(state.valid, "campo deve ser inválido para o browser bloquear o submit").toBe(false);
  expect(state.flag, `validity.${flag}`).toBe(true);
}
