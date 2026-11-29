import { Locator, Page, expect } from "@playwright/test";

export async function settledSlideIndex(items: Locator): Promise<number> {
  return items.evaluateAll((els) => {
    if (els.some((el) => el.classList.contains("next") || el.classList.contains("prev"))) {
      return -1;
    }
    const active = els.filter((el) => el.classList.contains("active"));
    return active.length === 1 ? els.indexOf(active[0]) : -1;
  });
}

export async function expectSlide(items: Locator, index: number, timeout?: number) {
  await expect
    .poll(() => settledSlideIndex(items), { message: "slide ativo e assentado", timeout })
    .toBe(index);
}

export async function waitSettledSlide(items: Locator): Promise<number> {
  let index = -1;
  await expect
    .poll(async () => (index = await settledSlideIndex(items)), { message: "carousel assentado" })
    .toBeGreaterThanOrEqual(0);
  return index;
}

export async function recordSlideDirections(page: Page, carouselSelector: string) {
  await page.evaluate((selector) => {
    const w = window as unknown as { jQuery: any; __slideDirections: Record<string, string[]> };
    w.__slideDirections = w.__slideDirections ?? {};
    w.__slideDirections[selector] = [];
    w.jQuery(selector).on("slide.bs.carousel", (e: { direction: string }) =>
      w.__slideDirections[selector].push(e.direction)
    );
  }, carouselSelector);
  return () =>
    page.evaluate(
      (selector) => (window as unknown as { __slideDirections: Record<string, string[]> }).__slideDirections[selector],
      carouselSelector
    );
}

export async function autoplayTimerActive(page: Page, carouselSelector: string): Promise<boolean> {
  return page.evaluate((selector) => {
    const data = (window as unknown as { jQuery: any }).jQuery(selector).data("bs.carousel");
    return Boolean(data.interval);
  }, carouselSelector);
}

export async function scrollY(page: Page): Promise<number> {
  return page.evaluate(() => window.scrollY);
}

export async function texts(locator: Locator): Promise<string[]> {
  return locator.evaluateAll((els) => els.map((el) => (el.textContent ?? "").trim().replace(/\s+/g, " ")));
}

export async function hrefs(locator: Locator): Promise<(string | null)[]> {
  return locator.evaluateAll((els) => els.map((el) => el.getAttribute("href")));
}
