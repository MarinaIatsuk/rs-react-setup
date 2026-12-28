import { describe, expect, it } from 'vitest';
import cartReducer, {
  addItem,
  clearCart,
  decrementQuantity,
  incrementQuantity,
  removeItem,
  selectCartCount,
  selectCartItems,
  selectCartItemsMap,
  selectCartTotal,
  setQuantity,
  type CartState,
} from '../features/cart/cartSlice';
import type { RootState } from '../app/store';
import { mockProduct, mockProduct2 } from './testUtils';

const empty: CartState = { items: {} };

function stateWith(items: CartState['items']): RootState {
  return {
    cart: { items },
    products: { items: [], status: 'idle', error: null },
  } as RootState;
}

describe('cartSlice reducers', () => {
  it('adds a new item with quantity 1', () => {
    const state = cartReducer(empty, addItem(mockProduct));
    expect(state.items[1]).toEqual({
      id: 1,
      title: mockProduct.title,
      price: 10,
      image: mockProduct.image,
      quantity: 1,
    });
  });

  it('increments quantity when adding the same product again', () => {
    const once = cartReducer(empty, addItem(mockProduct));
    const twice = cartReducer(once, addItem(mockProduct));
    expect(twice.items[1].quantity).toBe(2);
  });

  it('incrementQuantity increases and ignores unknown ids', () => {
    const state = cartReducer(empty, addItem(mockProduct));
    expect(cartReducer(state, incrementQuantity(1)).items[1].quantity).toBe(2);
    expect(cartReducer(state, incrementQuantity(999))).toEqual(state);
  });

  it('decrementQuantity decreases', () => {
    let state = cartReducer(empty, addItem(mockProduct));
    state = cartReducer(state, addItem(mockProduct));
    expect(cartReducer(state, decrementQuantity(1)).items[1].quantity).toBe(1);
  });

  it('decrementQuantity removes the item at quantity 1', () => {
    const state = cartReducer(empty, addItem(mockProduct));
    expect(cartReducer(state, decrementQuantity(1)).items).toEqual({});
  });

  it('decrementQuantity ignores unknown ids', () => {
    const state = cartReducer(empty, addItem(mockProduct));
    expect(cartReducer(state, decrementQuantity(999))).toEqual(state);
  });

  it('removeItem deletes the item', () => {
    const state = cartReducer(empty, addItem(mockProduct));
    expect(cartReducer(state, removeItem(1)).items).toEqual({});
  });

  it('setQuantity sets an explicit quantity', () => {
    const state = cartReducer(empty, addItem(mockProduct));
    expect(cartReducer(state, setQuantity({ id: 1, quantity: 5 })).items[1].quantity).toBe(5);
  });

  it('setQuantity with <= 0 removes the item', () => {
    const state = cartReducer(empty, addItem(mockProduct));
    expect(cartReducer(state, setQuantity({ id: 1, quantity: 0 })).items).toEqual({});
    expect(cartReducer(state, setQuantity({ id: 1, quantity: -3 })).items).toEqual({});
  });

  it('setQuantity ignores unknown ids', () => {
    const state = cartReducer(empty, addItem(mockProduct));
    expect(cartReducer(state, setQuantity({ id: 999, quantity: 3 }))).toEqual(state);
  });

  it('clearCart empties the cart', () => {
    let state = cartReducer(empty, addItem(mockProduct));
    state = cartReducer(state, addItem(mockProduct2));
    expect(cartReducer(state, clearCart()).items).toEqual({});
  });
});

describe('cart selectors', () => {
  it('selectCartItemsMap returns the map, selectCartItems returns values', () => {
    let state = cartReducer(empty, addItem(mockProduct));
    state = cartReducer(state, addItem(mockProduct2));
    const root = stateWith(state.items);
    expect(selectCartItemsMap(root)).toBe(state.items);
    expect(selectCartItems(root)).toHaveLength(2);
  });

  it('selectCartCount sums quantities', () => {
    let state = cartReducer(empty, addItem(mockProduct));
    state = cartReducer(state, addItem(mockProduct));
    state = cartReducer(state, addItem(mockProduct2));
    expect(selectCartCount(stateWith(state.items))).toBe(3);
    expect(selectCartCount(stateWith({}))).toBe(0);
  });

  it('selectCartTotal sums price * quantity', () => {
    let state = cartReducer(empty, addItem(mockProduct));
    state = cartReducer(state, addItem(mockProduct));
    state = cartReducer(state, addItem(mockProduct2));
    expect(selectCartTotal(stateWith(state.items))).toBe(40);
    expect(selectCartTotal(stateWith({}))).toBe(0);
  });

  it('memoized selectors return stable references for unchanged state', () => {
    const state = cartReducer(empty, addItem(mockProduct));
    const root = stateWith(state.items);
    expect(selectCartItems(root)).toBe(selectCartItems(root));
  });
});
