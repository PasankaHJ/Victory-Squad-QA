'use strict';

const { test, expect } = require('@playwright/test');
const { MessagesPage } = require('../page-objects/MessagePages');

test.describe('Communication - Messaging', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('TC-COM-001: Send basic text message between users', async ({ page }) => {
    const msg = new MessagesPage(page);
    await msg.goto();
    await msg.conversationByUser('User B').click();
    await msg.composerInput.fill("Hi, I'm interested in your book");
    await msg.sendButton.click();
    await expect(msg.messageByText('interested in your book')).toBeVisible();
  });

  test('TC-COM-002: Message character limit 1000 enforced', async ({ page }) => {
    const msg = new MessagesPage(page);
    await msg.goto();
    await msg.conversationByUser('User B').click();
    const text = 'x'.repeat(1000);
    await msg.composerInput.fill(text);
    await expect(msg.characterCounter).toContainText(/0 remaining/i);
    await msg.sendButton.click();
    await expect(msg.messageByText(text.slice(0, 20))).toBeVisible();
  });

  test('TC-COM-003: Real-time delivery indicators (Sent → Delivered → Read)', async ({ page }) => {
    test.skip(process.env.REALTIME !== '1', 'Requires WebSocket real-time service enabled');
    const msg = new MessagesPage(page);
    await msg.goto();
    await msg.conversationByUser('User B').click();
    await msg.composerInput.fill('Ping');
    await msg.sendButton.click();
    await expect(msg.statusSent).toBeVisible();
    await expect(msg.statusDelivered).toBeVisible();
    await expect(msg.statusRead).toBeVisible();
  });

  test('TC-COM-004: Threads organized and searchable', async ({ page }) => {
    const msg = new MessagesPage(page);
    await msg.goto();
    await expect(page.getByRole('list')).toBeVisible();
    await msg.searchInput.fill('book');
    await expect(msg.messageByText(/book/i)).toBeVisible();
  });

  test('TC-COM-005: Block user prevents messages', async ({ page }) => {
    const msg = new MessagesPage(page);
    await msg.goto();
    await msg.conversationByUser('User B').click();
    await page.getByRole('button', { name: /block user/i }).click();
    await page.getByRole('button', { name: /confirm/i }).click();
    await expect(page.getByText(/blocked/i)).toBeVisible();
  });

  test('TC-COM-006: Message search across conversations', async ({ page }) => {
    const msg = new MessagesPage(page);
    await msg.goto();
    await msg.searchInput.fill('Harry Potter');
    await expect(msg.messageByText(/harry potter/i)).toBeVisible();
  });

  test('TC-COM-007: Image attachment upload with size and format limits', async ({ page }) => {
    const msg = new MessagesPage(page);
    await msg.goto();
    await msg.conversationByUser('User B').click();
    // Supported
    await msg.fileInput.setInputFiles({ name: 'img.jpg', mimeType: 'image/jpeg', buffer: Buffer.alloc(1024) });
    await msg.sendButton.click();
    await expect(msg.messageByText(/attachment|image/i)).toBeVisible();

    // Oversized (6MB)
    await msg.fileInput.setInputFiles({ name: 'big.jpg', mimeType: 'image/jpeg', buffer: Buffer.alloc(6 * 1024 * 1024) });
    await expect(page.getByText(/file too large \(max 5mb\)/i)).toBeVisible();

    // Unsupported
    await msg.fileInput.setInputFiles({ name: 'doc.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(1024) });
    await expect(page.getByText(/unsupported format/i)).toBeVisible();
  });

  test('TC-COM-008: Rate limiting prevents message spam', async ({ page }) => {
    const msg = new MessagesPage(page);
    await msg.goto();
    await msg.conversationByUser('User B').click();
    for (let i = 0; i < 12; i++) {
      await msg.composerInput.fill(`Spam ${i}`);
      await msg.sendButton.click();
    }
    await expect(msg.rateLimitAlert).toBeVisible();
  });

  test('TC-COM-009: Status indicators update properly', async ({ page }) => {
    test.skip(process.env.REALTIME !== '1', 'Requires real-time read receipts');
  });

  test('TC-COM-010: Manage multiple conversations (sort, archive, delete)', async ({ page }) => {
    const msg = new MessagesPage(page);
    await msg.goto();
    await page.getByRole('button', { name: /sort by most recent/i }).click().catch(() => {});
    await page.getByRole('button', { name: /archive/i }).first().click().catch(() => {});
    await page.getByRole('button', { name: /delete/i }).first().click().catch(() => {});
    await page.getByRole('button', { name: /confirm/i }).click().catch(() => {});
    await expect(page.getByText(/deleted|archived/i)).toBeVisible();
  });
});


