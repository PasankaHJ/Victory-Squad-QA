'use strict';

const { test, expect } = require('@playwright/test');
const { AdminLoginPage, AdminDashboardPage } = require('../page-objects/AdminPages');

test.describe('Administration', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('TC-ADM-001: Admin dashboard access control', async ({ page }) => {
    const adminLogin = new AdminLoginPage(page);
    await adminLogin.goto();

    // Invalid creds
    await adminLogin.emailInput.fill('notadmin@example.com');
    await adminLogin.passwordInput.fill('WrongPass1!');
    await adminLogin.loginButton.click();
    await expect(page.getByText(/invalid credentials/i)).toBeVisible();

    // Valid admin (gated)
    test.skip(!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD, 'Requires admin creds in env');
  });

  test('TC-ADM-002: Suspend and unsuspend user account', async ({ page }) => {
    test.skip(!process.env.ADMIN_EMAIL, 'Requires admin session');
    const admin = new AdminDashboardPage(page);
    await admin.goto();
    await admin.usersNav.click();
    await page.getByPlaceholder(/search users/i).fill('problem.user@example.com');
    await page.getByRole('button', { name: /suspend account/i }).click();
    await page.getByLabel(/reason/i).fill('Violation of terms');
    await page.getByLabel(/duration/i).selectOption({ label: '15 minutes' }).catch(() => {});
    await page.getByRole('button', { name: /confirm/i }).click();
    await expect(page.getByText(/user account suspended/i)).toBeVisible();

    await page.getByRole('button', { name: /unsuspend/i }).click();
    await expect(page.getByText(/unsuspended/i)).toBeVisible();
  });

  test('TC-ADM-003: Remove inappropriate books', async ({ page }) => {
    test.skip(!process.env.ADMIN_EMAIL, 'Requires admin session');
    const admin = new AdminDashboardPage(page);
    await admin.goto();
    await admin.moderationNav.click();
    await expect(page.getByText(/flagged/i)).toBeVisible();
    await page.getByRole('button', { name: /remove/i }).first().click();
    await page.getByLabel(/reason|notes/i).fill('Inappropriate content');
    await page.getByRole('button', { name: /confirm/i }).click();
    await expect(page.getByText(/removed/i)).toBeVisible();
  });

  test('TC-ADM-004: User reports management', async ({ page }) => {
    test.skip(!process.env.ADMIN_EMAIL, 'Requires admin session');
    const admin = new AdminDashboardPage(page);
    await admin.goto();
    await admin.reportsNav.click();
    await expect(page.getByText(/pending reports/i)).toBeVisible();
    await page.getByRole('button', { name: /investigate/i }).first().click();
    await page.getByRole('button', { name: /warn user|suspend/i }).first().click().catch(() => {});
    await page.getByRole('button', { name: /resolve/i }).click();
    await expect(page.getByText(/resolved/i)).toBeVisible();
  });

  test('TC-ADM-005: System-wide announcements', async ({ page }) => {
    test.skip(!process.env.ADMIN_EMAIL, 'Requires admin session');
    const admin = new AdminDashboardPage(page);
    await admin.goto();
    await admin.announcementsNav.click();
    await page.getByRole('button', { name: /new announcement/i }).click();
    await page.getByLabel(/subject/i).fill('Platform maintenance scheduled');
    await page.getByLabel(/content/i).fill('Detailed maintenance information');
    await page.getByRole('button', { name: /send|schedule/i }).click();
    await expect(page.getByText(/announcement created/i)).toBeVisible();
  });

  test('TC-ADM-006: Genre and category management', async ({ page }) => {
    test.skip(!process.env.ADMIN_EMAIL, 'Requires admin session');
    const admin = new AdminDashboardPage(page);
    await admin.goto();
    await admin.genresNav.click();
    await page.getByRole('button', { name: /add genre/i }).click();
    await page.getByLabel(/name/i).fill('Graphic Novels');
    await page.getByRole('button', { name: /save/i }).click();
    await expect(page.getByText(/added/i)).toBeVisible();
  });

  test('TC-ADM-007: System health and analytics metrics visible', async ({ page }) => {
    test.skip(!process.env.ADMIN_EMAIL, 'Requires admin session');
    const admin = new AdminDashboardPage(page);
    await admin.goto();
    await admin.healthNav.click();
    await expect(page.getByText(/total users|books listed|error rates/i)).toBeVisible();
    await page.getByRole('button', { name: /export/i }).click().catch(() => {});
  });

  test('TC-ADM-008: Admin activity audit log', async ({ page }) => {
    test.skip(!process.env.ADMIN_EMAIL, 'Requires admin session');
    const admin = new AdminDashboardPage(page);
    await admin.goto();
    await admin.auditNav.click();
    await expect(page.getByText(/timestamp|admin id|action/i)).toBeVisible();
    await page.getByLabel(/admin user/i).fill('admin@example.com').catch(() => {});
    await page.getByLabel(/action type/i).selectOption({ index: 1 }).catch(() => {});
    await page.getByRole('button', { name: /export/i }).click().catch(() => {});
  });

  test('TC-ADM-009: Database backup management', async ({ page }) => {
    test.skip(!process.env.ADMIN_EMAIL, 'Requires admin session');
    const admin = new AdminDashboardPage(page);
    await admin.goto();
    await admin.backupsNav.click();
    await page.getByRole('button', { name: /manual backup/i }).click();
    await expect(page.getByText(/backup complete|scheduled/i)).toBeVisible();
  });

  test('TC-ADM-010: Admin permission management', async ({ page }) => {
    test.skip(!process.env.ADMIN_EMAIL, 'Requires admin session');
    const admin = new AdminDashboardPage(page);
    await admin.goto();
    await admin.adminUsersNav.click();
    await page.getByRole('button', { name: /add admin/i }).click();
    await page.getByLabel(/email/i).fill('limited.admin@example.com');
    await page.getByLabel(/permissions/i).selectOption({ index: 1 }).catch(() => {});
    await page.getByRole('button', { name: /save/i }).click();
    await expect(page.getByText(/permission changes/i)).toBeVisible();
  });
});


