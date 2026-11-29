import type { ApiProduct } from "./commands";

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

export function getBrandsApi() {
  return cy
    .request("GET", "/api/brandsList")
    .its("body")
    .then((body) => {
      const parsed = JSON.parse(body);
      expect(parsed.responseCode, "brandsList via API").to.eq(200);
      return parsed.brands as { id: number; brand: string }[];
    });
}

export function countByBrand(entries: { brand: string }[]) {
  return entries.reduce<Record<string, number>>((acc, { brand }) => {
    acc[brand] = (acc[brand] ?? 0) + 1;
    return acc;
  }, {});
}

export function searchIdsApi(term: string) {
  return cy.searchProductsApi(term).then((found) => sortedIds(found));
}

export function shouldHaveValidity(
  chainable: Cypress.Chainable<JQuery<HTMLElement>>,
  flag: "valueMissing" | "typeMismatch"
) {
  chainable.should(($el) => {
    const input = $el[0] as HTMLInputElement;
    expect(input.checkValidity(), `campo #${input.id} deve ser inválido`).to.be.false;
    expect(input.validity[flag], `campo #${input.id} com validity.${flag}`).to.be.true;
  });
}
