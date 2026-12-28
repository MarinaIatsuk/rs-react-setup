import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadCart, loadTheme, saveCart, saveTheme } from '../utils/storage';

const CART_KEY = 'mini-shop:cart';
const THEME_KEY = 'mini-shop:theme';

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('cart storage', () => {
  it('returns {} when nothing is stored', () => {
    expect(loadCart()).toEqual({});
  });

  it('round-trips a cart map', () => {
    const cart = {
      1: { id: 1, title: 'A', price: 5, image: 'x.png', quantity: 2 },
    };
    saveCart(cart);
    expect(JSON.parse(localStorage.getItem(CART_KEY) ?? '')).toEqual(cart);
    expect(loadCart()).toEqual(cart);
  });

  it('returns {} for corrupted JSON', () => {
    localStorage.setItem(CART_KEY, '{not json');
    expect(loadCart()).toEqual({});
  });

  it('returns {} for non-object JSON', () => {
    localStorage.setItem(CART_KEY, '42');
    expect(loadCart()).toEqual({});
    localStorage.setItem(CART_KEY, 'null');
    expect(loadCart()).toEqual({});
  });

  it('returns {} when getItem throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied');
    });
    expect(loadCart()).toEqual({});
  });

  it('saveCart does not throw when setItem throws', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });
    expect(() => saveCart({})).not.toThrow();
  });
});

describe('theme storage', () => {
  it("defaults to 'light' when nothing is stored", () => {
    expect(loadTheme()).toBe('light');
  });

  it('loads a stored dark theme', () => {
    localStorage.setItem(THEME_KEY, 'dark');
    expect(loadTheme()).toBe('dark');
  });

  it('ignores invalid stored values', () => {
    localStorage.setItem(THEME_KEY, 'sepia');
    expect(loadTheme()).toBe('light');
  });

  it('loadTheme falls back to light when getItem throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied');
    });
    expect(loadTheme()).toBe('light');
  });

  it('saveTheme writes the value and does not throw on failure', () => {
    saveTheme('dark');
    expect(localStorage.getItem(THEME_KEY)).toBe('dark');

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });
    expect(() => saveTheme('light')).not.toThrow();
  });
});
