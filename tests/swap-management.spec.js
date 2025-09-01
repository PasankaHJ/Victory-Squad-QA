'use strict';

const { test, expect } = require('@playwright/test');
const { SwapRequestPage, SwapInboxPage } = require('../page-objects/SwapPages');

test.describe('Swap Management', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('TC-SM-001: Initiate swap request - valid scenario', async ({ page }) => {
    test.skip(process.env.MULTI_USER !== '1', 'Requires multi-user environment to validate notifications');
    const req = new SwapRequestPage(page);
    await req.goto('some-book-id');
    await req.offerSelect.selectOption({ index: 1 }).catch(() => {});
    await req.messageTextarea.fill('Interested in swapping for your book');
    await req.deliverySelect.selectOption({ label: /public location/i }).catch(() => {});
    await req.sendButton.click();
    await expect(req.successToast).toBeVisible();
  });

  test('TC-SM-002: Invalid swap request scenarios are prevented', async ({ page }) => {
    const req = new SwapRequestPage(page);
    await req.goto('some-book-id');

    // Self-swap
    await test.step('Self-swap prevented', async () => {
      await req.offerSelect.selectOption({ label: /my book/i }).catch(() => {});
      await req.sendButton.click();
      await expect(page.getByText(/you cannot swap with your own books/i)).toBeVisible();
    });

    // No offer
    await test.step('No offered book prevented', async () => {
      await req.offerSelect.selectOption('');
      await expect(req.sendButton).toBeDisabled();
    });
  });

  test('TC-SM-003: Accept swap request', async ({ page }) => {
    const inbox = new SwapInboxPage(page);
    await inbox.goto();
    await inbox.acceptButtonFor('Some Book').click();
    await inbox.confirmButton.click();
    await expect(inbox.successToast).toBeVisible();
  });

  test('TC-SM-004: Decline swap request', async ({ page }) => {
    const inbox = new SwapInboxPage(page);
    await inbox.goto();
    await inbox.declineButtonFor('Some Book').click();
    await inbox.confirmButton.click();
    await expect(inbox.successToast).toBeVisible();
  });

  test('TC-SM-005: Counter-offer during negotiation', async ({ page }) => {
    const inbox = new SwapInboxPage(page);
    await inbox.goto();
    await inbox.counterOfferButtonFor('Some Book').click();
    await page.getByLabel(/select different book/i).selectOption({ index: 2 }).catch(() => {});
    await page.getByRole('button', { name: /submit counter-offer/i }).click();
    await expect(page.getByText(/counter-offer/i)).toBeVisible();
  });

  test('TC-SM-006: Swap request expiration after 7 days', async ({ page }) => {
    test.skip(true, 'Time-based job; validate via API or cron simulation later');
  });

  test('TC-SM-007: Complete swap transaction', async ({ page }) => {
    const inbox = new SwapInboxPage(page);
    await inbox.goto();
    await inbox.completeButton.click();
    await inbox.confirmButton.click();
    await expect(inbox.successToast).toBeVisible();
  });

  test('TC-SM-008: Swap history and tracking view', async ({ page }) => {
    await page.goto('/swaps/history');
    await expect(page.getByText(/pending|active|completed|declined|expired/i)).toBeVisible();
    await page.getByLabel(/date range/i).fill('2024-01-01 - 2025-01-01').catch(() => {});
    await page.getByPlaceholder(/search swaps/i).fill('Some Book');
    await expect(page.getByRole('article')).toBeVisible();
  });

  test('TC-SM-009: Concurrent swap request handling', async ({ page }) => {
    test.skip(process.env.MULTI_USER !== '1', 'Requires multi-user concurrency testing');
  });

  test('TC-SM-010: Delivery and meetup options saved', async ({ page }) => {
    const req = new SwapRequestPage(page);
    await req.goto('some-book-id');
    await req.deliverySelect.selectOption({ label: 'Mail exchange' }).catch(() => {});
    await req.locationDetails.fill('P.O. Box 123');
    await req.sendButton.click();
    await expect(req.successToast).toBeVisible();
  });
});


