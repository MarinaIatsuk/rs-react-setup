import type { ReactElement, ReactNode } from 'react';
import { render, type RenderOptions } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import productsReducer from '../features/products/productsSlice';
import cartReducer, { type CartItemMap } from '../features/cart/cartSlice';
import { ThemeProvider } from '../context/ThemeProvider';
import type { Product } from '../types';

export const mockProduct: Product = {
  id: 1,
  title: 'Test Backpack',
  price: 10,
  description: 'A test product',
  category: "men's clothing",
  image: 'https://example.com/backpack.jpg',
  rating: { rate: 4.5, count: 12 },
};

export const mockProduct2: Product = {
  ...mockProduct,
  id: 2,
  title: 'Test Jacket',
  price: 20,
  image: 'https://example.com/jacket.jpg',
};

export function makeStore(preloaded?: {
  products?: {
    items: Product[];
    status: 'idle' | 'loading' | 'succeeded' | 'failed';
    error: string | null;
  };
  cart?: { items: CartItemMap };
}) {
  return configureStore({
    reducer: {
      products: productsReducer,
      cart: cartReducer,
    },
    preloadedState: {
      products: preloaded?.products ?? {
        items: [],
        status: 'idle' as const,
        error: null,
      },
      cart: preloaded?.cart ?? { items: {} },
    },
  });
}

export function renderWithProviders(
  ui: ReactElement,
  options?: {
    store?: ReturnType<typeof makeStore>;
    initialEntries?: string[];
  } & RenderOptions,
) {
  const store = options?.store ?? makeStore();
  const initialEntries = options?.initialEntries ?? ['/'];

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <Provider store={store}>
        <ThemeProvider>
          <MemoryRouter initialEntries={initialEntries}>{children}</MemoryRouter>
        </ThemeProvider>
      </Provider>
    );
  }

  return { store, ...render(ui, { wrapper: Wrapper, ...options }) };
}
