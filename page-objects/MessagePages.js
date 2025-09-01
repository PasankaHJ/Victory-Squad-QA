'use strict';

class MessagesPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) { this.page = page; }
  async goto() { await this.page.goto('/messages'); }
  conversationByUser(nameOrId) { return this.page.getByRole('link', { name: new RegExp(nameOrId, 'i') }); }
  get composerInput() { return this.page.getByLabel(/message|type a message|write/i); }
  get sendButton() { return this.page.getByRole('button', { name: /send/i }); }
  get characterCounter() { return this.page.getByText(/remaining/i); }
  get searchInput() { return this.page.getByPlaceholder(/search messages|search/i); }
  messageByText(text) { return this.page.getByText(new RegExp(text, 'i')); }
  get attachButton() { return this.page.getByRole('button', { name: /attach|attachment|upload/i }); }
  get fileInput() { return this.page.locator('input[type="file"]'); }
  get rateLimitAlert() { return this.page.getByText(/too many messages/i); }
  get statusSent() { return this.page.getByTitle(/sent/i); }
  get statusDelivered() { return this.page.getByTitle(/delivered/i); }
  get statusRead() { return this.page.getByTitle(/read/i); }
}

module.exports = { MessagesPage };


