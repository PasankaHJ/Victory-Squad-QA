'use strict';

class ProfileSettingsPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
  }
  async goto() { await this.page.goto('/profile/settings'); }
  get nameInput() { return this.page.getByLabel(/name/i); }
  get locationInput() { return this.page.getByLabel(/location/i); }
  get bioTextarea() { return this.page.getByLabel(/bio/i); }
  get genresSelect() { return this.page.getByLabel(/favorite genres|genres/i); }
  get saveButton() { return this.page.getByRole('button', { name: /save changes/i }); }
  get successToast() { return this.page.getByText(/profile updated successfully/i); }
  get privacyLocationToggle() { return this.page.getByRole('switch', { name: /location visibility/i }); }
  get privacyBioToggle() { return this.page.getByRole('switch', { name: /bio visibility|bio private/i }); }
  get uploadInput() { return this.page.locator('input[type="file"]'); }
  get uploadArea() { return this.page.getByText(/upload|profile picture/i); }
}

class PublicProfilePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) { this.page = page; }
  async goto(userId) { await this.page.goto(`/users/${userId}`); }
  get name() { return this.page.getByTestId('profile-name').or(this.page.getByRole('heading')); }
  get location() { return this.page.getByTestId('profile-location').or(this.page.getByText(/, /)); }
  get bio() { return this.page.getByTestId('profile-bio'); }
  get genres() { return this.page.getByTestId('profile-genres'); }
  get contactButton() { return this.page.getByRole('button', { name: /contact|message/i }); }
}

module.exports = { ProfileSettingsPage, PublicProfilePage };


