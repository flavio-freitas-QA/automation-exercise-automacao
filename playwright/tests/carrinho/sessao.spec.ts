import { test, expect, prepareContext } from "../../support/fixtures";
import { LoginSignupPage } from "../../pages/LoginSignupPage";
import { CartPage } from "../../pages/CartPage";
import { seedCart } from "../../support/cart";
import products from "../../fixtures/products.json";
import account from "../../fixtures/account.json";

test.describe("Carrinho e Sessão | AutomationExercise", () => {
  const { productA, productB, productC } = products.cart;
  const password = account.validAccount.password;
  const BASE_URL = "https://automationexercise.com";

  test("CART-07 - deve mesclar o carrinho de visitante no login, esvaziar no logout e restaurar no re-login", async ({ page, accounts }) => {
    const loginPage = new LoginSignupPage(page);
    const cartPage = new CartPage(page);

    await seedCart(page, [productA.id, productB.id]);
    await cartPage.visit();
    await expect(cartPage.rows).toHaveCount(2);

    const email = await accounts.createViaApi("carrinho.sessao");
    await loginPage.login(email, password);
    await expect(loginPage.getLoggedInUser(account.validAccount.name)).toBeVisible();

    await cartPage.visit();
    await expect(cartPage.rows).toHaveCount(2);
    await expect(cartPage.rowName(productA.id)).toHaveText(productA.name);
    await expect(cartPage.rowName(productB.id)).toHaveText(productB.name);

    await seedCart(page, [productC.id]);
    await cartPage.visit();
    await expect(cartPage.rows).toHaveCount(3);

    await loginPage.logout();
    await cartPage.visit();
    await expect(cartPage.emptyCartMessage).toBeVisible();

    await loginPage.login(email, password);
    await cartPage.visit();
    await expect(cartPage.rows).toHaveCount(3);
    await expect(cartPage.row(productA.id)).toBeVisible();
    await expect(cartPage.row(productB.id)).toBeVisible();
    await expect(cartPage.row(productC.id)).toBeVisible();
  });

  test("CART-08 - deve persistir o carrinho da conta entre sessões de browser distintas", async ({ browser, accounts }) => {
    const email = await accounts.createViaApi("carrinho.persist");

    const contextA = await browser.newContext({ baseURL: BASE_URL });
    await prepareContext(contextA);
    const pageA = await contextA.newPage();
    const loginA = new LoginSignupPage(pageA);
    const cartA = new CartPage(pageA);

    await loginA.login(email, password);
    await expect(loginA.getLoggedInUser(account.validAccount.name)).toBeVisible();
    await seedCart(pageA, [productA.id, productB.id]);
    await cartA.visit();
    await expect(cartA.rows).toHaveCount(2);
    await contextA.close();

    const contextB = await browser.newContext({ baseURL: BASE_URL });
    await prepareContext(contextB);
    const pageB = await contextB.newPage();
    const loginB = new LoginSignupPage(pageB);
    const cartB = new CartPage(pageB);

    await loginB.login(email, password);
    await cartB.visit();
    await expect(cartB.rows).toHaveCount(2);
    await expect(cartB.rowName(productA.id)).toHaveText(productA.name);
    await expect(cartB.rowName(productB.id)).toHaveText(productB.name);

    await cartB.removeItem(productA.id);
    await expect(cartB.row(productA.id)).toHaveCount(0);
    await contextB.close();

    const contextC = await browser.newContext({ baseURL: BASE_URL });
    await prepareContext(contextC);
    const pageC = await contextC.newPage();
    const loginC = new LoginSignupPage(pageC);
    const cartC = new CartPage(pageC);

    await loginC.login(email, password);
    await cartC.visit();
    await expect(cartC.rows).toHaveCount(1);
    await expect(cartC.row(productB.id)).toBeVisible();
    await expect(cartC.row(productA.id)).toHaveCount(0);
    await contextC.close();
  });

  test("CART-09 - deve somar as quantidades ao logar com carrinho de visitante sobre conta que já tem itens", async ({ page, browser, accounts }) => {
    const email = await accounts.createViaApi("carrinho.merge");

    const loginPage = new LoginSignupPage(page);
    const cartPage = new CartPage(page);

    await loginPage.login(email, password);
    await seedCart(page, [productA.id]);
    await cartPage.visit();
    await expect(cartPage.rowQuantity(productA.id)).toHaveText("1");
    await loginPage.logout();

    const context2 = await browser.newContext({ baseURL: BASE_URL });
    await prepareContext(context2);
    const page2 = await context2.newPage();
    const login2 = new LoginSignupPage(page2);
    const cart2 = new CartPage(page2);

    await seedCart(page2, [productA.id, productC.id]);
    await cart2.visit();
    await expect(cart2.rows).toHaveCount(2);
    await expect(cart2.rowQuantity(productA.id)).toHaveText("1");
    await expect(cart2.rowQuantity(productC.id)).toHaveText("1");

    await login2.login(email, password);
    await cart2.visit();

    await expect(cart2.rows).toHaveCount(2);
    await expect(cart2.rowQuantity(productA.id)).toHaveText("2");
    await expect(cart2.rowPrice(productA.id)).toHaveText(`Rs. ${productA.price}`);
    await expect(cart2.rowTotal(productA.id)).toHaveText(`Rs. ${productA.price * 2}`);
    await expect(cart2.rowQuantity(productC.id)).toHaveText("1");
    await expect(cart2.rowTotal(productC.id)).toHaveText(`Rs. ${productC.price * 1}`);

    await context2.close();
  });
});
