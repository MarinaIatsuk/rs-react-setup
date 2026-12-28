import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { addItem } from '../features/cart/cartSlice';

const CART_KEY = 'mini-shop:cart';

beforeEach(() => {
  vi.resetModules();
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('store (singleton)', () => {
  it('rehydrates the cart slice from localStorage on startup', async () => {
    localStorage.setItem(
      CART_KEY,
      JSON.stringify({
        1: { id: 1, title: 'Saved', price: 5, image: 'x.png', quantity: 3 },
      }),
    );
    const { store } = await import('../app/store');
    expect(store.getState().cart.items[1]).toMatchObject({
      title: 'Saved',
      quantity: 3,
    });
    // products slice always starts empty/idle — no product reload piggybacks on cart restore
    expect(store.getState().products).toEqual({
      items: [],
      status: 'idle',
      error: null,
    });
  });

  it('persists the cart to localStorage whenever the cart changes', async () => {
    const { store } = await import('../app/store');
    const { mockProduct } = await import('./testUtils');
    store.dispatch(addItem(mockProduct));

    const saved = JSON.parse(localStorage.getItem(CART_KEY) ?? '{}') as Record<
      string,
      { quantity: number }
    >;
    expect(saved['1'].quantity).toBe(1);
  });

  it('does not write to localStorage for actions that do not touch the cart', async () => {
    const { store } = await import('../app/store');
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');
    store.dispatch({
      type: 'products/fetchProducts/pending',
      meta: { requestId: 'x', arg: undefined },
    });
    const cartWrites = setItemSpy.mock.calls.filter(([key]) => key === CART_KEY);
    expect(cartWrites).toHaveLength(0);
    setItemSpy.mockRestore();
  });
});
