import { test, expect } from "../../support/fixtures";
import { LoginSignupPage } from "../../pages/LoginSignupPage";
import { AccountInfoPage } from "../../pages/AccountInfoPage";
import { ProductsPage } from "../../pages/ProductsPage";
import { CartPage } from "../../pages/CartPage";
import { CartModal } from "../../pages/CartModal";
import { CheckoutPage } from "../../pages/CheckoutPage";
import { PaymentPage } from "../../pages/PaymentPage";
import { OrderPlacedPage } from "../../pages/OrderPlacedPage";
import { seedCart } from "../../support/cart";
import {
  addressLinesFromAccount,
  deleteAccountViaNavbar,
  orderTotal,
  rs,
  seedOrder,
} from "../../support/checkout";
import account from "../../fixtures/account.json";
import products from "../../fixtures/products.json";
import checkout from "../../fixtures/checkout.json";

test.describe("Checkout: Pedido Completo | AutomationExercise", () => {
  const { validAccount } = account;
  const { productA, productB } = products.cart;
  const { card, title, order } = checkout;

  test("CHK-01 - deve registrar durante o checkout, finalizar o pedido e excluir a conta pela UI", async ({ page, accounts }) => {
    test.slow();
    const productsPage = new ProductsPage(page);
    const cartModal = new CartModal(page);
    const cartPage = new CartPage(page);
    const loginPage = new LoginSignupPage(page);
    const accountInfo = new AccountInfoPage(page);
    const checkoutPage = new CheckoutPage(page);
    const paymentPage = new PaymentPage(page);
    const orderPlaced = new OrderPlacedPage(page);

    await productsPage.visit();
    await productsPage.addToCartFromGrid(productA.id);
    await expect(cartModal.modal).toBeVisible();
    await cartModal.clickContinueShopping();
    await productsPage.addToCartFromGrid(productB.id);
    await expect(cartModal.modal).toBeVisible();
    await cartModal.clickViewCart();
    await expect(page).toHaveURL(/\/view_cart$/);

    await cartPage.proceedToCheckoutButton.click();
    await expect(cartPage.checkoutModal).toBeVisible();
    await cartPage.checkoutModalLoginLink.click();
    await expect(page).toHaveURL(/\/login$/);

    await loginPage.fillSignupName(validAccount.name);
    await loginPage.fillSignupEmail(accounts.newEmail("checkout.tc14"));
    await loginPage.submitSignup();
    await accountInfo.completeRegistration(validAccount);
    await expect(accountInfo.accountCreatedMessage).toHaveText("Account Created!");
    await accountInfo.clickContinue();
    await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();

    await cartPage.visit();
    await expect(cartPage.rows).toHaveCount(2);
    await cartPage.proceedToCheckoutButton.click();
    await expect(page).toHaveURL(/\/checkout$/);

    expect(await checkoutPage.addressLines(checkoutPage.deliveryAddress)).toEqual(
      addressLinesFromAccount(validAccount, title)
    );
    await expect(checkoutPage.reviewRows).toHaveCount(2);
    await expect(checkoutPage.totalAmount).toHaveText(rs(productA.price + productB.price));

    await checkoutPage.fillComment(checkout.comment);
    await checkoutPage.placeOrder();
    await paymentPage.payWith(card);

    await expect(page).toHaveURL(new RegExp(`/payment_done/${productA.price + productB.price}$`));
    await expect(orderPlaced.title).toHaveText("Order Placed!");
    await expect(orderPlaced.confirmationMessage).toBeVisible();

    await deleteAccountViaNavbar(page);
  });

  test("CHK-02 - deve registrar antes do checkout, finalizar o pedido e excluir a conta pela UI", async ({ page, accounts }) => {
    test.slow();
    const productsPage = new ProductsPage(page);
    const cartModal = new CartModal(page);
    const cartPage = new CartPage(page);
    const loginPage = new LoginSignupPage(page);
    const accountInfo = new AccountInfoPage(page);
    const checkoutPage = new CheckoutPage(page);
    const paymentPage = new PaymentPage(page);
    const orderPlaced = new OrderPlacedPage(page);

    await loginPage.startSignup(validAccount.name, accounts.newEmail("checkout.tc15"));
    await accountInfo.completeRegistration(validAccount);
    await expect(accountInfo.accountCreatedMessage).toHaveText("Account Created!");
    await accountInfo.clickContinue();
    await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();

    await productsPage.visit();
    await productsPage.addToCartFromGrid(productA.id);
    await expect(cartModal.modal).toBeVisible();
    await cartModal.clickViewCart();

    await expect(cartPage.row(productA.id)).toBeVisible();
    await cartPage.proceedToCheckoutButton.click();
    await expect(page).toHaveURL(/\/checkout$/);

    expect(await checkoutPage.addressLines(checkoutPage.deliveryAddress)).toEqual(
      addressLinesFromAccount(validAccount, title)
    );
    await expect(checkoutPage.rowName(productA.id)).toHaveText(productA.name);
    await expect(checkoutPage.totalAmount).toHaveText(rs(productA.price));

    await checkoutPage.fillComment(checkout.comment);
    await checkoutPage.placeOrder();
    await paymentPage.payWith(card);

    await expect(orderPlaced.title).toHaveText("Order Placed!");
    await deleteAccountViaNavbar(page);
  });

  test("CHK-03 - deve logar antes do checkout, finalizar o pedido e excluir a conta pela UI", async ({ page, accounts }) => {
    test.slow();
    const productsPage = new ProductsPage(page);
    const cartModal = new CartModal(page);
    const cartPage = new CartPage(page);
    const loginPage = new LoginSignupPage(page);
    const checkoutPage = new CheckoutPage(page);
    const paymentPage = new PaymentPage(page);
    const orderPlaced = new OrderPlacedPage(page);

    const email = await accounts.createViaApi("checkout.tc16");
    await loginPage.login(email, validAccount.password);
    await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();

    await productsPage.visit();
    await productsPage.addToCartFromGrid(productB.id);
    await expect(cartModal.modal).toBeVisible();
    await cartModal.clickViewCart();

    await cartPage.proceedToCheckoutButton.click();
    await expect(page).toHaveURL(/\/checkout$/);
    expect(await checkoutPage.addressLines(checkoutPage.deliveryAddress)).toEqual(
      addressLinesFromAccount(validAccount, title)
    );
    await expect(checkoutPage.rowName(productB.id)).toHaveText(productB.name);
    await expect(checkoutPage.totalAmount).toHaveText(rs(productB.price));

    await checkoutPage.fillComment(checkout.comment);
    await checkoutPage.placeOrder();
    await paymentPage.payWith(card);

    await expect(orderPlaced.title).toHaveText("Order Placed!");
    await deleteAccountViaNavbar(page);
  });

  test("CHK-04 - deve ir direto para /checkout, sem o modal de login, ao clicar em Proceed To Checkout logado", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);

    const email = await accounts.createViaApi("checkout.proceed");
    await loginPage.login(email, validAccount.password);
    await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();

    await seedCart(page, [productA.id]);
    await cartPage.visit();
    await cartPage.proceedToCheckoutButton.click();

    await expect(page).toHaveURL(/\/checkout$/);
    await expect(cartPage.checkoutModal).not.toBeVisible();
    await expect(checkoutPage.addressName(checkoutPage.deliveryAddress)).toHaveText(
      `${title}. ${validAccount.firstName} ${validAccount.lastName}`
    );
    await expect(checkoutPage.placeOrderButton).toBeVisible();
  });

  test("CHK-05 - deve exibir a mensagem de sucesso ao submeter o pagamento", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const paymentPage = new PaymentPage(page);

    const email = await accounts.createViaApi("checkout.sucesso");
    await loginPage.login(email, validAccount.password);
    await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();
    await seedCart(page, [productA.id]);

    await paymentPage.visit();
    await expect(paymentPage.successMessage).toBeHidden();
    await paymentPage.fillCard(card);
    await paymentPage.holdSubmitOnPage();
    await paymentPage.pay();

    await expect(paymentPage.successMessage).toBeVisible();
    await expect(paymentPage.successMessage).toHaveText("Your order has been placed successfully!");
    await expect(page).toHaveURL(/\/payment$/);
  });

  test("CHK-06 - deve finalizar pedido com múltiplos produtos e quantidades levando o total calculado à confirmação", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const checkoutPage = new CheckoutPage(page);
    const paymentPage = new PaymentPage(page);
    const orderPlaced = new OrderPlacedPage(page);
    const expectedTotal = orderTotal(order.items);

    const email = await accounts.createViaApi("checkout.multi");
    await loginPage.login(email, validAccount.password);
    await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();
    await seedOrder(page, order.items);

    await checkoutPage.visit();
    await expect(checkoutPage.reviewRows).toHaveCount(order.items.length);
    await expect(checkoutPage.totalAmount).toHaveText(rs(expectedTotal));
    await checkoutPage.placeOrder();
    await paymentPage.payWith(card);

    await expect(page).toHaveURL(new RegExp(`/payment_done/${expectedTotal}$`));
    await expect(orderPlaced.title).toHaveText("Order Placed!");
    await expect(orderPlaced.downloadInvoiceLink).toHaveAttribute(
      "href",
      `/download_invoice/${expectedTotal}`
    );
  });

  test("CHK-07 - deve esvaziar o carrinho após o pedido concluído", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);
    const paymentPage = new PaymentPage(page);

    const email = await accounts.createViaApi("checkout.esvazia");
    await loginPage.login(email, validAccount.password);
    await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();
    await seedCart(page, [productA.id, productB.id]);

    await cartPage.visit();
    await expect(cartPage.rows).toHaveCount(2);

    await checkoutPage.visit();
    await checkoutPage.placeOrder();
    await paymentPage.payWith(card);

    await cartPage.visit();
    await expect(cartPage.emptyCartMessage).toBeVisible();
    await expect(cartPage.rows).toHaveCount(0);
  });

  test("CHK-08 - deve voltar à home ainda logado ao clicar em Continue após Order Placed!", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const checkoutPage = new CheckoutPage(page);
    const paymentPage = new PaymentPage(page);
    const orderPlaced = new OrderPlacedPage(page);

    const email = await accounts.createViaApi("checkout.continue");
    await loginPage.login(email, validAccount.password);
    await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();
    await seedCart(page, [productA.id]);

    await checkoutPage.visit();
    await checkoutPage.placeOrder();
    await paymentPage.payWith(card);
    await expect(orderPlaced.title).toBeVisible();

    await orderPlaced.clickContinue();
    await expect(page).toHaveURL(/automationexercise\.com\/$/);
    await expect(page.locator("#slider-carousel")).toBeVisible();
    await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();
  });
});
