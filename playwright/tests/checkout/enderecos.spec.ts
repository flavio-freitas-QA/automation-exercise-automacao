import { test, expect } from "../../support/fixtures";
import { getUserByEmail, updateAccountViaApi } from "../../support/api";
import { LoginSignupPage } from "../../pages/LoginSignupPage";
import { AccountInfoPage } from "../../pages/AccountInfoPage";
import { CheckoutPage } from "../../pages/CheckoutPage";
import { seedCart } from "../../support/cart";
import {
  CheckoutAccount,
  addressLinesFromAccount,
  addressLinesFromApiUser,
} from "../../support/checkout";
import account from "../../fixtures/account.json";
import products from "../../fixtures/products.json";
import checkout from "../../fixtures/checkout.json";

test.describe("Checkout: Endereços | AutomationExercise", () => {
  const { validAccount, updatedAccount } = account;
  const { productA } = products.cart;
  const { title } = checkout;
  const fullAccount: CheckoutAccount = { ...validAccount, ...checkout.addressExtras };

  test("CHK-13 - deve exibir o endereço de entrega igual aos dados do cadastro feito pela UI", async ({ page, request, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfo = new AccountInfoPage(page);
    const checkoutPage = new CheckoutPage(page);
    const email = accounts.newEmail("checkout.endereco");

    await loginPage.startSignup(fullAccount.name, email);
    await accountInfo.completeRegistration(fullAccount);
    await expect(accountInfo.accountCreatedMessage).toBeVisible();
    await accountInfo.clickContinue();
    await expect(loginPage.getLoggedInUser(fullAccount.name)).toBeVisible();

    await seedCart(page, [productA.id]);
    await checkoutPage.visit();

    const delivery = await checkoutPage.addressLines(checkoutPage.deliveryAddress);
    expect(delivery).toEqual(addressLinesFromAccount(fullAccount, title));

    const apiUser = await getUserByEmail(request, email);
    expect(delivery.slice(0, 6)).toEqual(addressLinesFromApiUser(apiUser));
  });

  test("CHK-14 - deve exibir o endereço de cobrança idêntico ao de entrega e ao cadastro", async ({ page, request, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const accountInfo = new AccountInfoPage(page);
    const checkoutPage = new CheckoutPage(page);
    const email = accounts.newEmail("checkout.cobranca");

    await loginPage.startSignup(fullAccount.name, email);
    await accountInfo.completeRegistration(fullAccount);
    await expect(accountInfo.accountCreatedMessage).toBeVisible();
    await accountInfo.clickContinue();

    await seedCart(page, [productA.id]);
    await checkoutPage.visit();

    await expect(checkoutPage.billingAddress.locator(".address_title")).toHaveText(
      "Your billing address"
    );
    const billing = await checkoutPage.addressLines(checkoutPage.billingAddress);
    const delivery = await checkoutPage.addressLines(checkoutPage.deliveryAddress);

    expect(billing).toEqual(addressLinesFromAccount(fullAccount, title));
    expect(billing).toEqual(delivery);
    const apiUser = await getUserByEmail(request, email);
    expect(billing.slice(0, 6)).toEqual(addressLinesFromApiUser(apiUser));
  });

  test("CHK-15 - deve refletir no checkout o endereço atualizado depois do login", async ({ page, request, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const checkoutPage = new CheckoutPage(page);

    const email = await accounts.createViaApi("checkout.atualizado");
    await loginPage.login(email, validAccount.password);
    await expect(loginPage.getLoggedInUser(validAccount.name)).toBeVisible();
    await seedCart(page, [productA.id]);

    await checkoutPage.visit();
    expect(await checkoutPage.addressLines(checkoutPage.deliveryAddress)).toEqual(
      addressLinesFromAccount(validAccount, title)
    );

    await updateAccountViaApi(request, email, updatedAccount);
    await checkoutPage.visit();

    const expected = addressLinesFromAccount(updatedAccount, title);
    expect(await checkoutPage.addressLines(checkoutPage.deliveryAddress)).toEqual(expected);
    expect(await checkoutPage.addressLines(checkoutPage.billingAddress)).toEqual(expected);
  });

  test("CHK-16 - deve manter vazias as linhas de empresa e complemento de cadastro sem esses dados", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const checkoutPage = new CheckoutPage(page);

    const email = await accounts.createViaApi("checkout.semempresa");
    await loginPage.login(email, validAccount.password);
    await seedCart(page, [productA.id]);
    await checkoutPage.visit();

    const lines = await checkoutPage.addressLines(checkoutPage.deliveryAddress);
    expect(lines).toHaveLength(7);
    expect(lines[1], "linha de empresa").toBe("");
    expect(lines[3], "linha de complemento").toBe("");
    expect(lines).toEqual(addressLinesFromAccount(validAccount, title));
  });
});
