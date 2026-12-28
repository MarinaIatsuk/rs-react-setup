import { describe, expect, it } from 'vitest';
import productsReducer, {
  fetchProducts,
  selectProductsError,
  selectProductsItems,
  selectProductsStatus,
} from '../features/products/productsSlice';
import type { RootState } from '../app/store';
import { mockProduct } from './testUtils';
import type { ProductsState } from '../features/products/productsSlice';

const initial: ProductsState = { items: [], status: 'idle', error: null };

function rootWith(products: ProductsState): RootState {
  return { products, cart: { items: {} } } as RootState;
}

describe('productsSlice', () => {
  it('starts idle with no items', () => {
    expect(productsReducer(undefined, { type: 'unknown' })).toEqual(initial);
  });

  it('pending sets loading and clears error', () => {
    const state = productsReducer({ ...initial, error: 'old' }, fetchProducts.pending('req-1'));
    expect(state.status).toBe('loading');
    expect(state.error).toBeNull();
  });

  it('fulfilled stores items and sets succeeded', () => {
    const state = productsReducer(initial, fetchProducts.fulfilled([mockProduct], 'req-1'));
    expect(state.status).toBe('succeeded');
    expect(state.items).toEqual([mockProduct]);
  });

  it('rejected sets failed with the error message', () => {
    const error = new Error('Network down');
    const action = {
      type: fetchProducts.rejected.type,
      error: { message: error.message },
      meta: { requestId: 'req-1', arg: undefined },
      payload: undefined,
    };
    const state = productsReducer(initial, action as never);
    expect(state.status).toBe('failed');
    expect(state.error).toBe('Network down');
  });

  it('rejected without a message falls back to a default message', () => {
    const state = productsReducer(initial, {
      type: fetchProducts.rejected.type,
      error: {},
      meta: { requestId: 'req-1', arg: undefined },
      payload: undefined,
    } as never);
    expect(state.status).toBe('failed');
    expect(state.error).toBe('Failed to load products');
  });

  it('fetchProducts thunk resolves with the local product data', async () => {
    const { makeStore } = await import('./testUtils');
    const store = makeStore();
    const action = await store.dispatch(fetchProducts());
    expect(action.type).toBe(fetchProducts.fulfilled.type);
    expect(store.getState().products.status).toBe('succeeded');
    expect(store.getState().products.items.length).toBeGreaterThan(0);
    expect(store.getState().products.items[0]).toHaveProperty('title');
  });

  it('selectors read status, items and error', () => {
    const products: ProductsState = {
      items: [mockProduct],
      status: 'succeeded',
      error: null,
    };
    expect(selectProductsItems(rootWith(products))).toEqual([mockProduct]);
    expect(selectProductsStatus(rootWith(products))).toBe('succeeded');
    expect(selectProductsError(rootWith({ ...products, error: 'x' }))).toBe('x');
  });
});
