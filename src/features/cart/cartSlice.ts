import { createSlice, createSelector, type PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';
import type { Product } from '../../types';

export interface CartItem {
  id: number;
  title: string;
  price: number;
  image: string;
  quantity: number;
}

/** Cart is keyed by product id so lookups/updates are O(1) and Immer keeps a
 *  stable reference until an item actually changes. */
export type CartItemMap = Record<number, CartItem>;

export interface CartState {
  items: CartItemMap;
}

const initialState: CartState = {
  items: {},
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addItem: (state, action: PayloadAction<Product>) => {
      const product = action.payload;
      const existing = state.items[product.id];
      if (existing) {
        existing.quantity += 1;
      } else {
        state.items[product.id] = {
          id: product.id,
          title: product.title,
          price: product.price,
          image: product.image,
          quantity: 1,
        };
      }
    },
    removeItem: (state, action: PayloadAction<number>) => {
      delete state.items[action.payload];
    },
    incrementQuantity: (state, action: PayloadAction<number>) => {
      const item = state.items[action.payload];
      if (item) {
        item.quantity += 1;
      }
    },
    decrementQuantity: (state, action: PayloadAction<number>) => {
      const item = state.items[action.payload];
      if (!item) return;
      if (item.quantity <= 1) {
        delete state.items[action.payload];
      } else {
        item.quantity -= 1;
      }
    },
    setQuantity: (state, action: PayloadAction<{ id: number; quantity: number }>) => {
      const { id, quantity } = action.payload;
      if (quantity <= 0) {
        delete state.items[id];
      } else if (state.items[id]) {
        state.items[id].quantity = quantity;
      }
    },
    clearCart: (state) => {
      state.items = {};
    },
  },
});

export const { addItem, removeItem, incrementQuantity, decrementQuantity, setQuantity, clearCart } =
  cartSlice.actions;

export default cartSlice.reducer;

// --- Selectors -------------------------------------------------------------
// The map selector returns the raw (stable) reference. Derived selectors are
// memoized with createSelector so components only re-render when the cart truly
// changes — this is what gives us "partial updates" across the app.
export const selectCartItemsMap = (state: RootState) => state.cart.items;
export const selectCartItems = createSelector(selectCartItemsMap, (items) => Object.values(items));
export const selectCartCount = createSelector(selectCartItems, (items) =>
  items.reduce((total, item) => total + item.quantity, 0),
);
export const selectCartTotal = createSelector(selectCartItems, (items) =>
  items.reduce((total, item) => total + item.price * item.quantity, 0),
);
