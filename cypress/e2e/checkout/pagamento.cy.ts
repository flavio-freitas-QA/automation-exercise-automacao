import LoginSignupPage from "../../support/pages/LoginSignupPage";
import PaymentPage, { CardField } from "../../support/pages/PaymentPage";
import OrderPlacedPage from "../../support/pages/OrderPlacedPage";
import { uniqueEmail } from "../../support/accounts";
import { shouldBeHtml5Invalid } from "../../support/helpers";
import account from "../../fixtures/account.json";
import products from "../../fixtures/products.json";
import checkout from "../../fixtures/checkout.json";

const { validAccount } = account;
const { productA } = products.cart;
const { card } = checkout;

const requiredFields: { id: string; field: CardField; label: string }[] = [
  { id: "CHK-17", field: "nameOnCard", label: "o nome no cartão" },
  { id: "CHK-18", field: "cardNumber", label: "o número do cartão" },
  { id: "CHK-19", field: "cvc", label: "o CVC" },
  { id: "CHK-20", field: "expiryMonth", label: "o mês de expiração" },
  { id: "CHK-21", field: "expiryYear", label: "o ano de expiração" },
];

describe("Checkout: Pagamento | AutomationExercise", () => {
  beforeEach(() => {
    const email = uniqueEmail("checkout.pagamento", validAccount.password);
    cy.createAccountViaApi(email, validAccount);
    LoginSignupPage.login(email, validAccount.password);
    LoginSignupPage.getLoggedInUser(validAccount.name).should("be.visible");
    cy.seedCart([productA.id]);
  });

  requiredFields.forEach(({ id, field, label }) => {
    it(`${id} - deve bloquear o pagamento sem ${label} (validação HTML5)`, () => {
      PaymentPage.visit();
      PaymentPage.fillCard(card, [field]);
      PaymentPage.pay();

      shouldBeHtml5Invalid(PaymentPage.getField(field));
      PaymentPage.getSuccessMessage().should("have.class", "hide");
      cy.location("pathname").should("eq", "/payment");

      (Object.keys(card) as CardField[])
        .filter((other) => other !== field)
        .forEach((other) => {
          PaymentPage.getField(other).should(($el) => {
            expect(
              ($el[0] as HTMLInputElement).checkValidity(),
              `campo ${other} preenchido deve ser válido`
            ).to.be.true;
          });
        });
    });
  });

  it("CHK-22 - [BUG CONHECIDO] servidor aceita dados de cartão inválidos e confirma o pedido", () => {
    PaymentPage.visit();
    PaymentPage.payWith(checkout.invalidCard);

    cy.location("pathname").should("eq", `/payment_done/${productA.price}`);
    OrderPlacedPage.getTitle().should("have.text", "Order Placed!");
  });

  it("CHK-23 - [BUG CONHECIDO] campos de pagamento preenchidos só com espaços confirmam o pedido", () => {
    PaymentPage.visit();
    PaymentPage.payWith(checkout.blankCard);

    cy.location("pathname").should("eq", `/payment_done/${productA.price}`);
    OrderPlacedPage.getTitle().should("have.text", "Order Placed!");
  });
});
