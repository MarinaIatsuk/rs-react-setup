import type { CartItemMap } from '../features/cart/cartSlice';
import type { Theme } from '../types';

const CART_STORAGE_KEY = 'mini-shop:cart';
const THEME_STORAGE_KEY = 'mini-shop:theme';

/**
 * Reads the persisted cart from localStorage. Returns an empty map when
 * nothing is stored or parsing fails (private mode, corrupted data, …).
 */
export function loadCart(): CartItemMap {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as CartItemMap;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveCart(items: CartItemMap): void {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore write failures (e.g. private mode / quota).
  }
}

export function loadTheme(): Theme {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // Ignore read failures.
  }
  return 'light';
}

export function saveTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore write failures.
  }
}
