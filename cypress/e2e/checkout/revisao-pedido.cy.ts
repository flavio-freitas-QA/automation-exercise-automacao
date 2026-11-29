import LoginSignupPage from "../../support/pages/LoginSignupPage";
import CartPage from "../../support/pages/CartPage";
import CheckoutPage from "../../support/pages/CheckoutPage";
import { uniqueEmail } from "../../support/accounts";
import { lineTotal, orderTotal, rs, seedOrder } from "../../support/checkout";
import account from "../../fixtures/account.json";
import checkout from "../../fixtures/checkout.json";

const { validAccount } = account;
const { order } = checkout;

describe("Checkout: Revisão do Pedido | AutomationExercise", () => {
  beforeEach(() => {
    const email = uniqueEmail("checkout.revisao", validAccount.password);
    cy.createAccountViaApi(email, validAccount);
    LoginSignupPage.login(email, validAccount.password);
    LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");
  });

  it("CHK-09 - deve listar cada item com nome, categoria, preço, quantidade e total por linha", () => {
    seedOrder(order.items);
    CheckoutPage.visit();

    CheckoutPage.getReviewRows().should("have.length", order.items.length);
    order.items.forEach((item) => {
      CheckoutPage.getRowName(item.id).should("have.text", item.name);
      CheckoutPage.getRowCategory(item.id).should("have.text", item.category);
      CheckoutPage.getRowPrice(item.id).should("have.text", rs(item.price));
      CheckoutPage.getRowQuantity(item.id).should("have.text", String(item.quantity));
      CheckoutPage.getRowTotal(item.id).should("have.text", rs(lineTotal(item)));
    });
  });

  it("CHK-10 - deve exibir Total Amount igual à soma dos totais por linha", () => {
    seedOrder(order.items);
    CheckoutPage.visit();
    CheckoutPage.getReviewRows().should("have.length", order.items.length);

    CheckoutPage.getReviewRows()
      .find("p.cart_total_price")
      .then(($totals) =>
        $totals.toArray().reduce((sum, el) => sum + Number((el.textContent ?? "").replace(/\D/g, "")), 0)
      )
      .then((uiSum) => {
        expect(uiSum).to.eq(orderTotal(order.items));
        CheckoutPage.getTotalAmount().should("have.text", rs(uiSum));
      });
  });

  it("CHK-11 - deve refletir na revisão a remoção de item feita no carrinho", () => {
    const [removed, ...kept] = order.items;

    seedOrder(order.items);
    CartPage.visit();
    CartPage.removeItem(removed.id);
    CartPage.getRow(removed.id).should("not.exist");

    CartPage.getProceedToCheckoutButton().click();
    cy.location("pathname").should("eq", "/checkout");

    CheckoutPage.getRow(removed.id).should("not.exist");
    CheckoutPage.getReviewRows().should("have.length", kept.length);
    CheckoutPage.getTotalAmount().should("have.text", rs(orderTotal(kept)));
  });

  it("CHK-12 - [BUG CONHECIDO] comentário do pedido é descartado e não chega ao servidor", () => {
    seedOrder(order.items.slice(0, 1));
    CheckoutPage.visit();
    CheckoutPage.fillComment(checkout.comment);
    CheckoutPage.getCommentInput().should("have.value", checkout.comment);

    cy.intercept({ pathname: "/payment" }).as("paymentNavigation");
    CheckoutPage.placeOrder();

    cy.wait("@paymentNavigation").then(({ request }) => {
      expect(request.method).to.eq("GET");
      expect(request.body ?? "").to.be.empty;
      expect(new URL(request.url).search).to.eq("");
    });
  });
});
