import { expect, test, type Page } from '@playwright/test';

/**
 * The cart flyout is always mounted (for its slide transition), so its rows
 * share data-testids with the cart page. Scope cart-page queries to the
 * page's <section aria-label="Shopping cart"> region to avoid ambiguity.
 */
function cartPage(page: Page) {
  return page.getByRole('region', { name: 'Shopping cart' });
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('add-to-cart-1')).toBeVisible();
});

test('adds a product to the cart and shows it in the flyout with the total', async ({ page }) => {
  await page.getByTestId('add-to-cart-1').click();
  await page.getByTestId('add-to-cart-1').click();

  await expect(page.getByTestId('cart-button')).toHaveText('Cart (2)');

  await page.getByTestId('cart-button').click();
  const flyout = page.getByTestId('cart-flyout');
  await expect(flyout).toHaveClass(/cart-flyout--open/u);
  await expect(flyout.getByTestId('cart-item-1')).toBeVisible();
  await expect(flyout.getByTestId('qty-1')).toHaveText('2');
  // 2 × $109.95
  await expect(page.getByTestId('cart-total')).toHaveText('$219.90');
});

test('changes quantity on the cart page: increment, decrement and removal', async ({ page }) => {
  await page.getByTestId('add-to-cart-2').click();
  await page.getByRole('link', { name: 'Cart' }).click();

  const cart = cartPage(page);
  await expect(cart.getByTestId('qty-2')).toHaveText('1');

  await cart.getByTestId('inc-2').click();
  await expect(cart.getByTestId('qty-2')).toHaveText('2');

  await cart.getByTestId('dec-2').click();
  await expect(cart.getByTestId('qty-2')).toHaveText('1');

  // decrementing at quantity 1 removes the item
  await cart.getByTestId('dec-2').click();
  await expect(cart.getByTestId('cart-item-2')).toHaveCount(0);
  await expect(cart.getByText('Your cart is empty.')).toBeVisible();
});

test('removes an item from the cart page with the Remove button', async ({ page }) => {
  await page.getByTestId('add-to-cart-3').click();
  await page.getByRole('link', { name: 'Cart' }).click();

  const cart = cartPage(page);
  await expect(cart.getByTestId('cart-item-3')).toBeVisible();
  await cart.getByTestId('remove-3').click();
  await expect(cart.getByTestId('cart-item-3')).toHaveCount(0);
  await expect(page.getByTestId('cart-button')).toHaveText('Cart (0)');
});

test('cart persists across navigation and a full page reload', async ({ page }) => {
  await page.getByTestId('add-to-cart-1').click();
  await page.getByTestId('add-to-cart-2').click();

  // navigate away to the cart page and back
  await page.getByRole('link', { name: 'Cart' }).click();
  let cart = cartPage(page);
  await expect(cart.getByTestId('cart-item-1')).toBeVisible();
  await expect(cart.getByTestId('cart-item-2')).toBeVisible();
  await page.getByRole('link', { name: 'Products' }).click();
  await expect(page.getByTestId('cart-button')).toHaveText('Cart (2)');

  // reload the app — the cart must be restored from localStorage
  await page.reload();
  await expect(page.getByTestId('add-to-cart-1')).toBeVisible();
  await expect(page.getByTestId('cart-button')).toHaveText('Cart (2)');

  await page.getByRole('link', { name: 'Cart' }).click();
  cart = cartPage(page);
  await expect(cart.getByTestId('cart-item-1')).toBeVisible();
  await expect(cart.getByTestId('qty-1')).toHaveText('1');
  await expect(cart.getByTestId('qty-2')).toHaveText('1');
});

test('theme toggle switches data-theme and persists after a reload', async ({ page }) => {
  const html = page.locator('html');

  await expect(html).toHaveAttribute('data-theme', 'light');

  await page.getByTestId('theme-toggle').click();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByTestId('theme-toggle')).toContainText('Light');

  await page.reload();
  await expect(page.getByTestId('add-to-cart-1')).toBeVisible();
  await expect(html).toHaveAttribute('data-theme', 'dark');

  await page.getByTestId('theme-toggle').click();
  await expect(html).toHaveAttribute('data-theme', 'light');
});
