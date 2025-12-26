import { defineConfig } from 'cypress';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '.env') });

export default defineConfig({
  e2e: {
    setupNodeEvents(on, config) {
      // implement node event listeners here
    },
    baseUrl: process.env.BASE_URL 
      ? (process.env.BASE_URL.startsWith('http') ? process.env.BASE_URL : `http://${process.env.BASE_URL}`)
      : 'http://localhost',
    specPattern: 'cypress/e2e/**/*.cy.{js,jsx,ts,tsx}',
    supportFile: 'cypress/support/e2e.ts',
    viewportWidth: 1280,
    viewportHeight: 720,
    video: true,
    screenshotOnRunFailure: true,
    defaultCommandTimeout: 10000,
    requestTimeout: 10000,
    responseTimeout: 10000,
    pageLoadTimeout: 30000,
    chromeWebSecurity: false, // Allow self-signed certificates
    experimentalStudio: true,
  },
  env: {
    LOGIN_EMAIL: process.env.LOGIN_EMAIL || 'admin@logforge.com',
    LOGIN_PASSWORD: process.env.LOGIN_PASSWORD || 'logforge@admin2025',
    BASE_URL: process.env.BASE_URL || 'localhost',
    LOGIN_PAGE_URL: process.env.LOGIN_PAGE_URL || 'localhost/login',
  },
});

