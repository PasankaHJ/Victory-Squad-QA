'use strict';

const { test, expect } = require('@playwright/test');
const { RegistrationPage, LoginPage } = require('../page-objects/AuthPages');
const { generateRandomEmail, validPassword, invalidEmails, weakPasswords } = require('../utils/testData');

test.describe('User Management - Registration and Login', () => {
  test.beforeEach(async ({ page }) => {
    // Ensure we always start from a clean blank page
    await page.goto('/');
  });

  test('TC-UM-004: Registration with invalid email formats shows validation and prevents submission', async ({ page }) => {
    const reg = new RegistrationPage(page);
    await reg.goto();

    for (const badEmail of invalidEmails) {
      await test.step(`Try invalid email: ${badEmail}`, async () => {
        await reg.emailInput.fill('');
        await reg.emailInput.fill(badEmail);
        await reg.passwordInput.fill(validPassword);
        await reg.confirmPasswordInput.fill(validPassword);

        // Expect inline validation and disabled Register button OR error after click
        const disabled = await reg.registerButton.isDisabled();
        if (disabled) {
          await expect(reg.registerButton).toBeDisabled();
        } else {
          await reg.registerButton.click();
          await expect(reg.emailError).toBeVisible();
        }
      });
    }
  });

  test('TC-UM-005: Registration weak password validation and strength enforcement', async ({ page }) => {
    const reg = new RegistrationPage(page);
    await reg.goto();

    for (const weak of weakPasswords) {
      await test.step(`Try weak password: ${weak}`, async () => {
        const email = generateRandomEmail('weak');
        await reg.emailInput.fill(email);
        await reg.passwordInput.fill(weak);
        await reg.confirmPasswordInput.fill(weak);

        const disabled = await reg.registerButton.isDisabled();
        if (disabled) {
          await expect(reg.registerButton).toBeDisabled();
        } else {
          // If button is enabled, clicking should still show password error
          await reg.registerButton.click();
          await expect(reg.passwordError).toBeVisible();
        }
      });
    }
  });

  test('TC-UM-001: Registration with valid email and password shows success and redirects to verification', async ({ page }) => {
    const reg = new RegistrationPage(page);
    await reg.goto();

    const email = generateRandomEmail('user');
    await reg.register(email, validPassword, validPassword);

    // Expected UI confirmation
    await expect(page.getByText(/registration successful\. please check your email to verify your account\./i)).toBeVisible();
    // Redirect to verification page (URL fragment contains 'verify')
    await expect(page).toHaveURL(/verify/i);
  });

  test('TC-UM-007: Successful login with valid credentials redirects to dashboard', async ({ page }) => {
    test.skip(!process.env.TEST_USER_EMAIL || !process.env.TEST_USER_PASSWORD, 'Requires TEST_USER_EMAIL and TEST_USER_PASSWORD environment variables');

    const login = new LoginPage(page);
    await login.goto();

    await login.login(process.env.TEST_USER_EMAIL, process.env.TEST_USER_PASSWORD);

    // Assert dashboard access and welcome message if present
    await expect(page).toHaveURL(/dashboard|home/i);
    await expect.soft(page.getByText(/welcome/i)).toBeVisible({ timeout: 3000 });
  });

  test('TC-UM-008: Login with invalid credentials is rejected with error message', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();

    // Scenario: Valid email, wrong password
    await test.step('Valid email, wrong password', async () => {
      await login.emailInput.fill(process.env.TEST_USER_EMAIL || 'existing@example.com');
      await login.passwordInput.fill('WrongPassword1!');
      await login.loginButton.click();
      await expect(login.errorAlert).toBeVisible();
      await expect(page).toHaveURL(/login/i);
    });

    // Scenario: Invalid email format
    await test.step('Invalid email format, any password', async () => {
      await login.emailInput.fill('invalid-email');
      await login.passwordInput.fill('SomePass1!');
      const disabled = await login.loginButton.isDisabled();
      if (disabled) {
        await expect(login.loginButton).toBeDisabled();
      } else {
        await login.loginButton.click();
        await expect(login.errorAlert).toBeVisible();
      }
      await expect(page).toHaveURL(/login/i);
    });

    // Scenario: Empty email
    await test.step('Empty email field', async () => {
      await login.emailInput.fill('');
      await login.passwordInput.fill('SomePass1!');
      await expect(login.loginButton).toBeDisabled();
    });

    // Scenario: Empty password
    await test.step('Empty password field', async () => {
      await login.emailInput.fill(process.env.TEST_USER_EMAIL || 'user@example.com');
      await login.passwordInput.fill('');
      await expect(login.loginButton).toBeDisabled();
    });
  });
});


