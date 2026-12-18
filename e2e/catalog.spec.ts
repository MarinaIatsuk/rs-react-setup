import { test, expect } from '@playwright/test';

// Smoke test — proves the Playwright setup works end-to-end against the built app.
// Replace / expand with real user-journey specs as you build the app (see TASK.md, Feature 9):
// paginate the list, open and close a detail view, search, and hit a 404.

const rick = { id: 1, name: 'Rick Sanchez' };
const morty = { id: 2, name: 'Morty Smith' };

test.beforeEach(async ({ page }) => {
  await page.route('https://rickandmortyapi.com/api/character**', async (route) => {
    const url = new URL(route.request().url());
    const headers = { 'access-control-allow-origin': '*' };

    if (url.pathname === '/api/character/1') {
      await route.fulfill({
        headers,
        json: {
          ...rick,
          image: '/rick.png',
          status: 'Alive',
          species: 'Human',
        },
      });
      return;
    }

    const pageNumber = url.searchParams.get('page');
    const name = url.searchParams.get('name');
    const results = name === 'rick' || pageNumber !== '2' ? [rick] : [morty];

    await route.fulfill({
      headers,
      json: { info: { pages: name === 'rick' ? 1 : 2 }, results },
    });
  });
});

test('loads the next catalog page', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveURL(/\/\?page=1$/u);
  await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Previous' })).toBeDisabled();

  await page.getByRole('button', { name: 'Next' }).click();

  await expect(page).toHaveURL(/\/\?page=2$/u);
  await expect(page.getByRole('link', { name: 'Morty Smith' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Next' })).toBeDisabled();
});

test('opens and closes details without losing the catalog query', async ({ page }) => {
  await page.goto('/?page=2&search=rick');

  await page.getByRole('link', { name: 'Rick Sanchez' }).click();

  await expect(page).toHaveURL(/\/character\/1\?page=2&search=rick$/u);
  await expect(page.getByRole('heading', { name: 'Rick Sanchez' })).toBeVisible();
  await expect(page.getByRole('list', { name: 'Characters' })).toBeVisible();

  await page.getByRole('link', { name: 'Close details' }).click();

  await expect(page).toHaveURL(/\/\?page=2&search=rick$/u);
  await expect(page.getByRole('complementary', { name: 'Character details' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeVisible();
});

test('filters characters and resets pagination after search', async ({ page }) => {
  await page.goto('/?page=2');
  await expect(page.getByRole('link', { name: 'Morty Smith' })).toBeVisible();

  await page.getByRole('searchbox', { name: 'Search characters' }).fill('rick');
  await page.getByRole('button', { name: 'Search', exact: true }).click();

  await expect(page).toHaveURL((url) => {
    return url.searchParams.get('page') === '1' && url.searchParams.get('search') === 'rick';
  });
  await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Morty Smith' })).toHaveCount(0);
});

test('shows a 404 and links back to the catalog', async ({ page }) => {
  await page.goto('/no-such-page');

  await expect(page.getByRole('heading', { name: /404/u })).toBeVisible();
  await page.getByRole('link', { name: 'Back to catalog' }).click();

  await expect(page).toHaveURL(/\/\?page=1$/u);
  await expect(page.getByRole('heading', { name: 'Character Catalog' })).toBeVisible();
});
