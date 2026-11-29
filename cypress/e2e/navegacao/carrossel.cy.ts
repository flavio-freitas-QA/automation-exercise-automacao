import HomePage from "../../support/pages/HomePage";
import {
  recordSlideDirections,
  settledSlideIndex,
  shouldHaveAutoplayTimer,
  shouldHaveSlideDirections,
  shouldShowSlide,
  withSettledSlide,
} from "../../support/navegacao";
import { normalizeName } from "../../support/helpers";
import nav from "../../fixtures/navegacao.json";

const { home, recommended } = nav;
const next = (index: number, total: number) => (index + 1) % total;
const prev = (index: number, total: number) => (index - 1 + total) % total;

describe("Navegação: Carrosséis da Home | AutomationExercise", () => {
  beforeEach(() => {
    HomePage.visit();
  });

  it("NAV-08 - deve avançar o slider principal automaticamente", () => {
    withSettledSlide(HomePage.getSlides(), (start) => {
      HomePage.getSlides().should(($now) => {
        expect(settledSlideIndex($now.toArray()), "slide seguinte").to.eq(next(start, home.slides));
      });
    });
  });

  it("NAV-09 - deve exibir o slide escolhido ao clicar nos indicadores do slider", () => {
    const last = home.slides - 1;

    HomePage.clickIndicator(last);
    shouldShowSlide(HomePage.getSlides(), last);
    HomePage.getIndicators().filter(".active").should("have.attr", "data-slide-to", String(last));

    HomePage.clickIndicator(1);
    shouldShowSlide(HomePage.getSlides(), 1);
    HomePage.getIndicators().filter(".active").should("have.attr", "data-slide-to", "1");
  });

  it("NAV-10 - deve avançar e voltar o slider pelas setas com retorno circular", () => {
    const last = home.slides - 1;

    HomePage.clickIndicator(last);
    shouldShowSlide(HomePage.getSlides(), last);

    HomePage.getNextArrow().should("be.visible").click();
    shouldShowSlide(HomePage.getSlides(), next(last, home.slides));

    HomePage.getPrevArrow().should("be.visible").click();
    shouldShowSlide(HomePage.getSlides(), last);

    HomePage.getPrevArrow().click();
    shouldShowSlide(HomePage.getSlides(), prev(last, home.slides));
  });

  it("NAV-11 - deve alternar os produtos do carrossel recommended items pelas setas", () => {
    const total = recommended.slides.length;
    const carousel = "#recommended-item-carousel";
    const productIdsOf = ($slide: JQuery<HTMLElement>) =>
      $slide
        .find("a.add-to-cart")
        .toArray()
        .map((a) => Number(a.getAttribute("data-product-id")));

    HomePage.getRecommendedSection().scrollIntoView();
    HomePage.getRecommendedNextArrow().trigger("mouseover");
    shouldHaveAutoplayTimer(carousel, false);
    withSettledSlide(HomePage.getRecommendedSlides(), (start) => {
      const target = next(start, total);
      recordSlideDirections(carousel);

      HomePage.getRecommendedNextArrow().click();
      shouldShowSlide(HomePage.getRecommendedSlides(), target);
      HomePage.getRecommendedSlides()
        .filter(".active")
        .should(($active) => expect(productIdsOf($active)).to.deep.eq(recommended.slides[target]));
      shouldHaveSlideDirections(carousel, ["left"]);

      HomePage.getRecommendedPrevArrow().click();
      shouldShowSlide(HomePage.getRecommendedSlides(), start);
      HomePage.getRecommendedSlides()
        .filter(".active")
        .should(($active) => expect(productIdsOf($active)).to.deep.eq(recommended.slides[start]));
      shouldHaveSlideDirections(carousel, ["left", "right"]);
    });
  });

  it("NAV-12 - [BUG CONHECIDO] card do produto 3 em recommended items exibe o preço no lugar do nome", () => {
    const productId = recommended.buggyProductId;

    cy.getProductsApi().then((apiProducts) => {
      const apiProduct = apiProducts.find((p) => p.id === productId);
      expect(apiProduct, `produto ${productId} existe na API`).to.exist;

      HomePage.getRecommendedCard(productId).then(($card) => {
        const price = $card.find("h2").text().trim();
        const shownName = $card.find("p").text().trim();

        expect(price, "preço do card bate com a API").to.eq(apiProduct!.price);
        expect(shownName, "nome exibido é o preço (bug)").to.eq(price);
        expect(normalizeName(shownName)).not.to.eq(normalizeName(apiProduct!.name));
      });
    });
  });

  it("NAV-44 - deve pausar o slider principal com o ponteiro sobre ele e retomar o auto-play ao sair", () => {
    const carousel = "#slider-carousel";

    shouldHaveAutoplayTimer(carousel, true);
    HomePage.getSlider().trigger("mouseover");
    shouldHaveAutoplayTimer(carousel, false);

    withSettledSlide(HomePage.getSlides(), (start) => {
      recordSlideDirections(carousel);
      HomePage.getSlider().trigger("mouseout");
      shouldHaveAutoplayTimer(carousel, true);

      HomePage.getSlides().should(($now) => {
        expect(settledSlideIndex($now.toArray()), "auto-play retomado").to.eq(next(start, home.slides));
      });
      shouldHaveSlideDirections(carousel, ["left"]);
    });
  });
});
