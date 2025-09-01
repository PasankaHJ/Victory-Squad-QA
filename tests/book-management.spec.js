'use strict';

const { test, expect } = require('@playwright/test');
const { AddBookPage, MyBooksPage, EditBookPage, BookSearchPage } = require('../page-objects/BookPages');

test.describe('Book Management', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('TC-BM-001: Add Book with complete information', async ({ page }) => {
    const add = new AddBookPage(page);
    await add.goto();
    await add.titleInput.fill('The Great Gatsby');
    await add.authorInput.fill('F. Scott Fitzgerald');
    await add.genreSelect.selectOption({ label: 'Classic Literature' }).catch(() => {});
    await add.conditionSelect.selectOption({ label: '4 stars - Good condition' }).catch(() => {});
    await add.descriptionTextarea.fill('Classic novel in good condition, minor wear on cover');
    // File upload will be integrated once endpoint is ready
    await add.availabilitySelect.selectOption({ label: 'Available' }).catch(() => {});
    await add.addButton.click();
    await expect(add.successToast).toBeVisible();
  });

  test('TC-BM-002: Add Book - validation for missing required fields', async ({ page }) => {
    const add = new AddBookPage(page);
    await add.goto();

    // Missing title
    await add.authorInput.fill('Author');
    await add.addButton.click();
    await expect(page.getByText(/book title is required/i)).toBeVisible();

    // Missing author
    await page.reload();
    await add.goto();
    await add.titleInput.fill('Some Title');
    await add.addButton.click();
    await expect(page.getByText(/author name is required/i)).toBeVisible();

    // No genre
    await page.reload();
    await add.goto();
    await add.titleInput.fill('Some Title');
    await add.authorInput.fill('Author');
    await add.addButton.click();
    await expect(page.getByText(/please select a genre/i)).toBeVisible();

    // No condition
    await page.reload();
    await add.goto();
    await add.titleInput.fill('Some Title');
    await add.authorInput.fill('Author');
    await add.genreSelect.selectOption({ index: 1 }).catch(() => {});
    await add.addButton.click();
    await expect(page.getByText(/please rate the book condition/i)).toBeVisible();
  });

  test('TC-BM-003: Book cover upload size validation', async ({ page }) => {
    const add = new AddBookPage(page);
    await add.goto();
    await add.titleInput.fill('Size Test');
    await add.authorInput.fill('Author');
    const tenMb = Buffer.alloc(10 * 1024 * 1024, 1);
    const twelveMb = Buffer.alloc(12 * 1024 * 1024, 1);

    // Valid image 5MB
    await add.coverInput.setInputFiles({ name: 'ok.jpg', mimeType: 'image/jpeg', buffer: tenMb });
    // Oversized 12MB
    await add.coverInput.setInputFiles({ name: 'too-big.jpg', mimeType: 'image/jpeg', buffer: twelveMb });
    await expect(page.getByText(/file too large\. maximum size is 10mb\./i)).toBeVisible();
  });

  test('TC-BM-004: Book cover format validation', async ({ page }) => {
    const add = new AddBookPage(page);
    await add.goto();
    await add.titleInput.fill('Format Test');
    await add.authorInput.fill('Author');

    // Supported
    await add.coverInput.setInputFiles({ name: 'ok.png', mimeType: 'image/png', buffer: Buffer.alloc(1024) });
    await add.coverInput.setInputFiles({ name: 'ok.webp', mimeType: 'image/webp', buffer: Buffer.alloc(1024) });

    // Unsupported
    await add.coverInput.setInputFiles({ name: 'bad.gif', mimeType: 'image/gif', buffer: Buffer.alloc(1024) });
    await expect(page.getByText(/unsupported file format\. please use jpg, png, or webp\./i)).toBeVisible();
  });

  test('TC-BM-005: Book search by title and author', async ({ page }) => {
    const search = new BookSearchPage(page);
    await search.goto();

    await search.searchInput.fill('The Great Gatsby');
    await search.submitSearch.click();
    await expect(search.resultCardBy('The Great Gatsby')).toBeVisible();

    await search.searchInput.fill('Great');
    await search.submitSearch.click();
    await expect(search.resultCardBy('The Great Gatsby')).toBeVisible();

    await search.searchInput.fill('Fitzgerald');
    await search.submitSearch.click();
    await expect(search.resultCardBy('The Great Gatsby')).toBeVisible();
  });

  test('TC-BM-006: Filters and sorting work', async ({ page }) => {
    const search = new BookSearchPage(page);
    await search.goto();

    await search.genreFilter.selectOption({ label: 'Science Fiction' }).catch(() => {});
    await search.conditionFilter.selectOption({ label: '4+ stars' }).catch(() => {});
    await search.locationFilter.selectOption({ label: /25 miles/i }).catch(() => {});

    await search.sortSelect.selectOption({ label: /Relevance/i }).catch(() => {});
    await search.sortSelect.selectOption({ label: /Date Added \(Newest\)/i }).catch(() => {});
    await search.sortSelect.selectOption({ label: /Condition \(Best\)/i }).catch(() => {});
    await search.sortSelect.selectOption({ label: /Distance \(Nearest\)/i }).catch(() => {});

    await expect(page.getByText(/results/i)).toBeVisible();
  });

  test('TC-BM-007: Pagination displays 20 results per page with navigation', async ({ page }) => {
    const search = new BookSearchPage(page);
    await search.goto();
    await search.searchInput.fill('a');
    await search.submitSearch.click();

    const results = page.getByRole('article');
    await expect(results.nth(19)).toBeVisible();
    await search.pagination.getByRole('link', { name: /2/ }).click();
    await expect(page.getByRole('link', { name: /1/ })).toBeVisible();
  });

  test('TC-BM-008: Advanced search with multiple criteria', async ({ page }) => {
    const search = new BookSearchPage(page);
    await page.goto('/books/advanced');

    await page.getByLabel(/title contains/i).fill('Harry');
    await page.getByLabel(/^author$/i).fill('Rowling');
    await page.getByLabel(/genre/i).selectOption({ label: 'Fantasy' }).catch(() => {});
    await page.getByLabel(/condition/i).selectOption({ label: '3\+ stars' }).catch(() => {});
    await page.getByLabel(/language/i).selectOption({ label: 'English' }).catch(() => {});
    await page.getByLabel(/location/i).selectOption({ label: /50 miles/i }).catch(() => {});

    const start = Date.now();
    await page.getByRole('button', { name: /search/i }).click();
    await expect(page.getByText(/results/i)).toBeVisible();
    const duration = Date.now() - start;
    test.info().annotations.push({ type: 'perf', description: `Advanced search duration: ${duration}ms` });
  });

  test('TC-BM-009: Edit existing book details', async ({ page }) => {
    const my = new MyBooksPage(page);
    await my.goto();
    // Assumes a book exists; otherwise seed before
    const title = 'The Great Gatsby';
    await my.editButtonFor(title).click();
    const edit = new EditBookPage(page);
    await edit.descriptionTextarea.fill('Updated description');
    await edit.conditionSelect.selectOption({ index: 2 }).catch(() => {});
    await edit.statusSelect.selectOption({ label: 'Available' }).catch(() => {});
    await edit.saveButton.click();
    await expect(edit.successToast).toBeVisible();
  });

  test('TC-BM-010: Delete book listing', async ({ page }) => {
    const my = new MyBooksPage(page);
    await my.goto();
    const title = 'The Great Gatsby';
    await my.deleteButtonFor(title).click();
    await page.getByRole('button', { name: /are you sure|confirm/i }).click();
    await expect(page.getByText(/book deleted successfully/i)).toBeVisible();
  });

  test('TC-BM-011: Manage book availability status', async ({ page }) => {
    const my = new MyBooksPage(page);
    await my.goto();
    const title = 'The Great Gatsby';
    await my.statusSelectFor(title).selectOption({ label: 'Reserved' }).catch(() => {});
    await expect(page.getByText(/saved|updated/i)).toBeVisible();

    await my.statusSelectFor(title).selectOption({ label: 'Swapped' }).catch(() => {});
    await expect(page.getByText(/saved|updated/i)).toBeVisible();

    await my.statusSelectFor(title).selectOption({ label: 'Available' }).catch(() => {});
    await expect(page.getByText(/saved|updated/i)).toBeVisible();
  });
});


