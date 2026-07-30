import { defineConfig } from "cypress";
import path from "path";

export default defineConfig({
  e2e: {
    baseUrl: "https://automationexercise.com",
    supportFile: "cypress/support/e2e.ts",
    specPattern: "cypress/e2e/**/*.cy.ts",
    fixturesFolder: "cypress/fixtures",
    viewportWidth: 1280,
    viewportHeight: 720,
    video: false,
    screenshotOnRunFailure: true,
    defaultCommandTimeout: 10000,
    retries: {
      runMode: 1,
      openMode: 0,
    },
    setupNodeEvents(on, config) {
      // Adiciona o node_modules do projeto ao NODE_PATH para que o
      // preprocessor do Cypress encontre pacotes como @babel/preset-typescript
      const projectNodeModules = path.resolve(__dirname, "node_modules");
      process.env.NODE_PATH = projectNodeModules;
      require("module").Module._initPaths();
      return config;
    },
  },
});