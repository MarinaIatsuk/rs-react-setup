import { configureStore } from '@reduxjs/toolkit';
import productsReducer from '../features/products/productsSlice';
import cartReducer from '../features/cart/cartSlice';
import { loadCart, saveCart } from '../utils/storage';

export const store = configureStore({
  reducer: {
    products: productsReducer,
    cart: cartReducer,
  },
  // Rehydrate the cart from localStorage on startup (separate slice → no product reload).
  preloadedState: {
    cart: {
      items: loadCart(),
    },
  },
});

// Persist only the cart slice. We track the last reference so we write to
// localStorage solely when the cart actually changes (not on every action).
let lastCartItems = store.getState().cart.items;
store.subscribe(() => {
  const current = store.getState().cart.items;
  if (current !== lastCartItems) {
    lastCartItems = current;
    saveCart(current);
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
