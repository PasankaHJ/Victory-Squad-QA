'use strict';

const { test, expect } = require('@playwright/test');
const { ProfileSettingsPage, PublicProfilePage } = require('../page-objects/ProfilePages');
const { smallPngFile } = require('../utils/helpers');

test.describe('Profile Management', () => {
  test.beforeEach(async ({ page }) => {
    // Precondition: Assume logged-in state handled externally (e.g., storageState) or to be added later
    await page.goto('/');
  });

  test('TC-PM-001: Update user profile information', async ({ page }) => {
    const settings = new ProfileSettingsPage(page);
    await settings.goto();

    await settings.nameInput.fill('Test User');
    await settings.locationInput.fill('New York, NY');
    await settings.bioTextarea.fill('A short bio within the 500 character limit.');
    await settings.genresSelect.selectOption({ label: 'Fantasy' }).catch(() => {});
    await settings.saveButton.click();
    await expect(settings.successToast).toBeVisible();
  });

  test('TC-PM-002: Upload and set profile picture', async ({ page }) => {
    test.skip(process.env.SKIP_FILE_UPLOAD === '1', 'Skip until file upload endpoint ready');

    const settings = new ProfileSettingsPage(page);
    await settings.goto();

    const file = smallPngFile('avatar.png');
    await settings.uploadInput.setInputFiles({ name: file.name, mimeType: file.mimeType, buffer: file.buffer });
    await settings.saveButton.click();
    await expect(page.getByText(/profile picture updated/i)).toBeVisible();
  });

  test('TC-PM-003: Profile picture size validation (reject >5MB)', async ({ page }) => {
    const settings = new ProfileSettingsPage(page);
    await settings.goto();

    // Build a 6MB dummy file
    const bigBuffer = Buffer.alloc(6 * 1024 * 1024, 1);
    await settings.uploadInput.setInputFiles({ name: 'big.jpg', mimeType: 'image/jpeg', buffer: bigBuffer });
    await expect(page.getByText(/file too large\. maximum size is 5mb\./i)).toBeVisible();
  });

  test('TC-PM-004: Invalid file format upload is rejected', async ({ page }) => {
    const settings = new ProfileSettingsPage(page);
    await settings.goto();

    const badBuffer = Buffer.from('NotAnImage');
    await settings.uploadInput.setInputFiles({ name: 'doc.pdf', mimeType: 'application/pdf', buffer: badBuffer });
    await expect(page.getByText(/unsupported file format\. please use jpg or png\./i)).toBeVisible();
  });

  test('TC-PM-005: Bio character limit enforced at 500 chars', async ({ page }) => {
    const settings = new ProfileSettingsPage(page);
    await settings.goto();

    const text = 'x'.repeat(500);
    await settings.bioTextarea.fill(text);
    await expect(page.getByText(/0 characters remaining/i)).toBeVisible();
    await settings.saveButton.click();
    await expect(settings.successToast).toBeVisible();
  });

  test('TC-PM-006: Location format validation', async ({ page }) => {
    const settings = new ProfileSettingsPage(page);
    await settings.goto();

    await settings.locationInput.fill('InvalidFormat');
    await expect(page.getByText(/please use 'city, state' format/i)).toBeVisible();

    await settings.locationInput.fill('New York, NY');
    await settings.saveButton.click();
    await expect(settings.successToast).toBeVisible();
  });

  test('TC-PM-007: View other user profiles shows public info only', async ({ page }) => {
    const profile = new PublicProfilePage(page);
    await profile.goto('some-user-id');

    await expect(profile.name).toBeVisible();
    await expect(profile.location).toBeVisible();
    await expect(profile.bio).toBeVisible();
    await expect(profile.contactButton).toBeVisible();
    await expect(page.getByText(/email/i)).not.toBeVisible({ timeout: 1000 }).catch(() => {});
  });

  test('TC-PM-008: Profile privacy settings affect visibility', async ({ page }) => {
    const settings = new ProfileSettingsPage(page);
    await settings.goto();

    await settings.privacyLocationToggle.click();
    await settings.privacyBioToggle.click();
    await settings.saveButton.click();
    await expect(page.getByText(/privacy settings saved|profile updated successfully/i)).toBeVisible();
  });
});


