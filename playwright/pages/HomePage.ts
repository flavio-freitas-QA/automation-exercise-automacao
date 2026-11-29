import { Page, Locator } from "@playwright/test";

export class HomePage {
  readonly page: Page;
  readonly slider: Locator;
  readonly slides: Locator;
  readonly activeSlideHeading: Locator;
  readonly indicators: Locator;
  readonly nextArrow: Locator;
  readonly prevArrow: Locator;
  readonly leftSidebar: Locator;
  readonly categoryHeading: Locator;
  readonly brandsHeading: Locator;
  readonly brandLinks: Locator;
  readonly featuresItems: Locator;
  readonly featuresTitle: Locator;
  readonly featuresCards: Locator;
  readonly recommendedSection: Locator;
  readonly recommendedTitle: Locator;
  readonly recommendedSlides: Locator;
  readonly recommendedNextArrow: Locator;
  readonly recommendedPrevArrow: Locator;
  readonly footer: Locator;
  readonly subscriptionHeading: Locator;
  readonly copyright: Locator;
  readonly scrollUpArrow: Locator;

  constructor(page: Page) {
    this.page = page;
    this.slider = page.locator("#slider-carousel");
    this.slides = page.locator("#slider-carousel .carousel-inner > .item");
    this.activeSlideHeading = page.locator("#slider-carousel .carousel-inner > .item.active h2");
    this.indicators = page.locator("#slider-carousel .carousel-indicators li");
    this.nextArrow = page.locator("#slider-carousel a.right.control-carousel");
    this.prevArrow = page.locator("#slider-carousel a.left.control-carousel");
    this.leftSidebar = page.locator(".left-sidebar");
    this.categoryHeading = page.locator(".left-sidebar > h2");
    this.brandsHeading = page.locator(".brands_products > h2");
    this.brandLinks = page.locator(".brands_products .brands-name li a");
    this.featuresItems = page.locator(".features_items");
    this.featuresTitle = page.locator(".features_items h2.title");
    this.featuresCards = page.locator(".features_items .product-image-wrapper");
    this.recommendedSection = page.locator(".recommended_items");
    this.recommendedTitle = page.locator(".recommended_items h2.title");
    this.recommendedSlides = page.locator("#recommended-item-carousel .carousel-inner > .item");
    this.recommendedNextArrow = page.locator("#recommended-item-carousel a.right.recommended-item-control");
    this.recommendedPrevArrow = page.locator("#recommended-item-carousel a.left.recommended-item-control");
    this.footer = page.locator("#footer");
    this.subscriptionHeading = page.locator("#footer .single-widget h2");
    this.copyright = page.locator("#footer .footer-bottom p");
    this.scrollUpArrow = page.locator("#scrollUp");
  }

  async visit() {
    await this.page.goto("/");
  }

  async clickIndicator(index: number) {
    await this.page.locator(`#slider-carousel .carousel-indicators li[data-slide-to='${index}']`).click();
  }

  async clickSliderTestCases() {
    await this.page.locator("#slider-carousel .item.active a.test_cases_list").click();
  }

  async clickSliderApisList() {
    await this.page.locator("#slider-carousel .item.active a.apis_list").click();
  }

  categoryToggle(name: string): Locator {
    return this.page.locator(`.category-products a[href='#${name}']`);
  }

  categoryPanel(name: string): Locator {
    return this.page.locator(`.category-products #${name}`);
  }

  subcategoryLinks(name: string): Locator {
    return this.page.locator(`.category-products #${name} li a`);
  }

  async brandNamesText(): Promise<string[]> {
    return this.brandLinks.evaluateAll((links) =>
      links.map((link) => {
        const clone = link.cloneNode(true) as HTMLElement;
        clone.querySelector("span")?.remove();
        return (clone.textContent ?? "").trim();
      })
    );
  }

  async featuresNamesText(): Promise<string[]> {
    return this.page
      .locator(".features_items .product-overlay p")
      .evaluateAll((els) => els.map((el) => (el.textContent ?? "").trim().replace(/\s+/g, " ")));
  }

  async clickViewProduct(productId: number) {
    await this.page.locator(`.features_items a[href='/product_details/${productId}']`).click();
  }

  recommendedCard(productId: number): Locator {
    return this.page.locator("#recommended-item-carousel .productinfo", {
      has: this.page.locator(`a.add-to-cart[data-product-id='${productId}']`),
    });
  }
}
