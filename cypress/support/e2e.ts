import "./commands";
import { resetTrackedAccounts, deleteTrackedAccounts } from "./accounts";

Cypress.on("uncaught:exception", (err) => {
  if (/Script error|adsbygoogle|googlesyndication|doubleclick/i.test(err.message)) {
    return false;
  }
  return true;
});

const AD_URL_PATTERN =
  /googlesyndication\.com|doubleclick\.net|adtrafficquality\.google|googletagmanager\.com|google-analytics\.com|googleadservices\.com|adsbygoogle\.js/;

beforeEach(() => {
  cy.intercept(AD_URL_PATTERN, { statusCode: 204, body: "" });
});

beforeEach(() => {
  resetTrackedAccounts();
});

afterEach(() => {
  deleteTrackedAccounts();
});
