'use strict';

class AddBookPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) { this.page = page; }
  async goto() { await this.page.goto('/books/add'); }
  get titleInput() { return this.page.getByLabel(/title/i); }
  get authorInput() { return this.page.getByLabel(/author/i); }
  get genreSelect() { return this.page.getByLabel(/genre/i); }
  get conditionSelect() { return this.page.getByLabel(/condition/i); }
  get descriptionTextarea() { return this.page.getByLabel(/description/i); }
  get availabilitySelect() { return this.page.getByLabel(/availability|status/i); }
  get coverInput() { return this.page.locator('input[type="file"]'); }
  get addButton() { return this.page.getByRole('button', { name: /add book/i }); }
  get successToast() { return this.page.getByText(/book added successfully/i); }
}

class MyBooksPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) { this.page = page; }
  async goto() { await this.page.goto('/books/my'); }
  get searchInput() { return this.page.getByPlaceholder(/search my books/i); }
  bookCardByTitle(title) { return this.page.getByRole('article').filter({ hasText: title }); }
  editButtonFor(title) { return this.bookCardByTitle(title).getByRole('button', { name: /edit/i }); }
  deleteButtonFor(title) { return this.bookCardByTitle(title).getByRole('button', { name: /delete/i }); }
  statusSelectFor(title) { return this.bookCardByTitle(title).getByLabel(/status|availability/i); }
}

class EditBookPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) { this.page = page; }
  async goto(bookId) { await this.page.goto(`/books/${bookId}/edit`); }
  get descriptionTextarea() { return this.page.getByLabel(/description/i); }
  get conditionSelect() { return this.page.getByLabel(/condition/i); }
  get statusSelect() { return this.page.getByLabel(/availability|status/i); }
  get coverInput() { return this.page.locator('input[type="file"]'); }
  get saveButton() { return this.page.getByRole('button', { name: /save/i }); }
  get successToast() { return this.page.getByText(/book updated successfully/i); }
}

class BookSearchPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) { this.page = page; }
  async goto() { await this.page.goto('/books'); }
  get searchInput() { return this.page.getByPlaceholder(/search by title or author|search books/i); }
  get submitSearch() { return this.page.getByRole('button', { name: /search/i }); }
  resultCardBy(title) { return this.page.getByRole('article').filter({ hasText: title }); }
  get genreFilter() { return this.page.getByLabel(/genre/i); }
  get conditionFilter() { return this.page.getByLabel(/condition/i); }
  get locationFilter() { return this.page.getByLabel(/within|miles|distance/i); }
  get sortSelect() { return this.page.getByLabel(/sort/i); }
  get pagination() { return this.page.getByRole('navigation', { name: /pagination/i }); }
}

module.exports = { AddBookPage, MyBooksPage, EditBookPage, BookSearchPage };


