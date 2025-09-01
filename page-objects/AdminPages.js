'use strict';

class AdminLoginPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) { this.page = page; }
  async goto() { await this.page.goto('/admin/login'); }
  get emailInput() { return this.page.getByLabel(/email/i); }
  get passwordInput() { return this.page.getByLabel(/password/i); }
  get loginButton() { return this.page.getByRole('button', { name: /login/i }); }
}

class AdminDashboardPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) { this.page = page; }
  async goto() { await this.page.goto('/admin'); }
  get usersNav() { return this.page.getByRole('link', { name: /users/i }); }
  get moderationNav() { return this.page.getByRole('link', { name: /moderation|content/i }); }
  get reportsNav() { return this.page.getByRole('link', { name: /reports/i }); }
  get announcementsNav() { return this.page.getByRole('link', { name: /announcements/i }); }
  get genresNav() { return this.page.getByRole('link', { name: /genres|categories/i }); }
  get healthNav() { return this.page.getByRole('link', { name: /health|analytics/i }); }
  get auditNav() { return this.page.getByRole('link', { name: /audit|logs/i }); }
  get backupsNav() { return this.page.getByRole('link', { name: /backup/i }); }
  get adminUsersNav() { return this.page.getByRole('link', { name: /admin users|permissions/i }); }
}

module.exports = { AdminLoginPage, AdminDashboardPage };


