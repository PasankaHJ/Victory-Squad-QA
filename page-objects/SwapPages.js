'use strict';

class SwapRequestPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) { this.page = page; }
  async goto(bookId) { await this.page.goto(`/swaps/request/${bookId}`); }
  get offerSelect() { return this.page.getByLabel(/select your book|offer/i); }
  get messageTextarea() { return this.page.getByLabel(/message|note/i); }
  get deliverySelect() { return this.page.getByLabel(/delivery|meetup|options/i); }
  get locationDetails() { return this.page.getByLabel(/location details|where/i); }
  get sendButton() { return this.page.getByRole('button', { name: /send swap request|send/i }); }
  get successToast() { return this.page.getByText(/swap request created|pending/i); }
}

class SwapInboxPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) { this.page = page; }
  async goto() { await this.page.goto('/swaps'); }
  threadBy(title) { return this.page.getByRole('article').filter({ hasText: title }); }
  acceptButtonFor(title) { return this.threadBy(title).getByRole('button', { name: /accept/i }); }
  declineButtonFor(title) { return this.threadBy(title).getByRole('button', { name: /decline/i }); }
  counterOfferButtonFor(title) { return this.threadBy(title).getByRole('button', { name: /counter-offer|counter/i }); }
  get confirmButton() { return this.page.getByRole('button', { name: /confirm/i }); }
  get completeButton() { return this.page.getByRole('button', { name: /mark as completed|completed/i }); }
  get successToast() { return this.page.getByText(/accepted|declined|completed|expired/i); }
}

module.exports = { SwapRequestPage, SwapInboxPage };


