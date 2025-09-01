'use strict';

class RegistrationPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
  }

  async goto() {
    await this.page.goto('/register');
  }

  get emailInput() {
    // Prefer accessible labels; fallback to input[type=email]
    const byLabel = this.page.getByLabel(/email/i);
    return byLabel;
  }

  get passwordInput() {
    return this.page.getByLabel(/password/i).first();
  }

  get confirmPasswordInput() {
    // Some apps label confirm password distinctly
    return this.page.getByLabel(/confirm password|confirm/i);
  }

  get registerButton() {
    return this.page.getByRole('button', { name: /register/i });
  }

  get successAlert() {
    return this.page.getByText(/registration successful/i);
  }

  get emailError() {
    return this.page.getByText(/please enter a valid email address/i);
  }

  get passwordError() {
    return this.page.getByText(/password must be at least 8 characters/i);
  }

  async register(email, password, confirmPassword) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    if (confirmPassword !== undefined) {
      await this.confirmPasswordInput.fill(confirmPassword);
    }
    await this.registerButton.click();
  }
}

class LoginPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
  }

  async goto() {
    await this.page.goto('/login');
  }

  get emailInput() {
    return this.page.getByLabel(/email/i);
  }

  get passwordInput() {
    return this.page.getByLabel(/password/i);
  }

  get loginButton() {
    return this.page.getByRole('button', { name: /login/i });
  }

  get errorAlert() {
    return this.page.getByText(/invalid email or password/i);
  }

  async login(email, password) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}

module.exports = { RegistrationPage, LoginPage };


